"""Integration tests for DataVanta REST API.

Compatible with both standard library `unittest` (zero setup) and `pytest`.
"""

import io
import unittest
from fastapi.testclient import TestClient
from services.api.main import app


class TestDataVantaAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    def test_health_check_endpoint(self):
        response = self.client.get("/v1/health")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "healthy")
        self.assertEqual(data["service"], "datavanta-api")
        self.assertEqual(response.headers.get("x-content-type-options"), "nosniff")
        self.assertEqual(response.headers.get("x-frame-options"), "DENY")

        bot_resp = self.client.post(
            "/v1/auth/login",
            json={"employee_id": "BOT-1", "password": "pw", "website": "https://spam.example"},
        )
        self.assertEqual(bot_resp.status_code, 400)

    def test_file_upload_metadata_and_profiling(self):
        # 1. Upload a real CSV file
        csv_content = b"Order_ID,Region,Sales_Amount\nORD_1,North,500\nORD_2,South,750\nORD_1,North,500\n"
        upload_resp = self.client.post(
            "/v1/uploads",
            files={"file": ("test_data.csv", csv_content, "text/csv")},
        )
        self.assertEqual(upload_resp.status_code, 200)
        upload_data = upload_resp.json()
        file_id = upload_data["file_id"]
        self.assertEqual(upload_data["filename"], "test_data.csv")
        self.assertEqual(upload_data["row_count"], 3)
        self.assertEqual(upload_data["column_count"], 3)

        # 2. Get File Metadata
        response = self.client.get(f"/v1/files/{file_id}")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["filename"], "test_data.csv")

        # 3. Get Dataset Profile
        profile_resp = self.client.get(f"/v1/files/{file_id}/profile")
        self.assertEqual(profile_resp.status_code, 200)
        profile = profile_resp.json()
        self.assertEqual(profile["total_rows"], 3)
        self.assertEqual(profile["total_columns"], 3)
        self.assertEqual(profile["duplicate_rows_count"], 1)
        self.assertGreater(len(profile["columns"]), 0)

        # 4. Upload an Excel (.xlsx) file
        import io, xlsxwriter
        buf = io.BytesIO()
        wb = xlsxwriter.Workbook(buf)
        ws = wb.add_worksheet("Sales")
        ws.write(0, 0, "Product")
        ws.write(0, 1, "Price")
        ws.write(1, 0, "Software")
        ws.write(1, 1, 1500)
        wb.close()
        buf.seek(0)

        xlsx_resp = self.client.post(
            "/v1/uploads",
            files={"file": ("report.xlsx", buf.getvalue(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")},
        )
        self.assertEqual(xlsx_resp.status_code, 200)
        xlsx_data = xlsx_resp.json()
        self.assertEqual(xlsx_data["filename"], "report.xlsx")
        self.assertEqual(xlsx_data["row_count"], 1)
        self.assertEqual(xlsx_data["column_count"], 2)

    def test_workflow_plan_and_approval_flow(self):
        # 1. First upload a test dataset
        csv_content = b"Order_ID,Region,Sales_Amount\nORD_1,North,500\nORD_2,South,750\n"
        upload_resp = self.client.post(
            "/v1/uploads",
            files={"file": ("sales_pipeline.csv", csv_content, "text/csv")},
        )
        self.assertEqual(upload_resp.status_code, 200)
        file_id = upload_resp.json()["file_id"]

        # 2. AI Planning on the uploaded file
        plan_resp = self.client.post(
            "/v1/workflows/plan",
            json={
                "file_id": file_id,
                "prompt": "Clean sales report and calculate regional revenue",
            },
        )
        self.assertEqual(plan_resp.status_code, 200)
        plan = plan_resp.json()
        wf_id = plan["workflow_id"]
        content_hash = plan["content_hash"]
        self.assertGreaterEqual(len(plan["steps"]), 3)

        # 3. Cryptographic Approval
        appr_resp = self.client.post(
            f"/v1/workflows/{wf_id}/approve",
            json={
                "workflow_id": wf_id,
                "content_hash": content_hash,
                "execution_mode": "cloud",
                "notify_on_completion": True,
            },
        )
        self.assertEqual(appr_resp.status_code, 200)
        appr_data = appr_resp.json()
        self.assertEqual(appr_data["status"], "approved")

        # 4. Job Dispatch and Execution
        job_resp = self.client.post(
            "/v1/jobs",
            json={
                "workflow_id": wf_id,
                "file_id": file_id,
            },
        )
        self.assertEqual(job_resp.status_code, 200)
        job = job_resp.json()
        self.assertEqual(job["status"], "succeeded")
        self.assertEqual(job["progress_pct"], 100)
        self.assertGreaterEqual(len(job["artifacts"]), 2)
        self.assertGreater(len(job["logs"]), 3)
        self.assertEqual(len(job["cleaned_preview_rows"]), 2)
        self.assertEqual(job["key_results"]["duplicate_rows_removed"], 0)

        # 5. Download real .xlsx and .pdf artifacts
        for art in job["artifacts"]:
            dl_resp = self.client.get(f"/v1/artifacts/{art['artifact_id']}/download")
            self.assertEqual(dl_resp.status_code, 200)
            if art["filename"].endswith(".xlsx"):
                self.assertTrue(dl_resp.content.startswith(b"PK"))
            elif art["filename"].endswith(".pdf"):
                self.assertTrue(dl_resp.content.startswith(b"%PDF-1.4"))
                self.assertIn(b"%%EOF", dl_resp.content)

    def test_auth_registration_and_login_flow(self):
        from services.api.database import ADMIN_ID, ADMIN_PASSWORD, DBConnection, EMPLOYEE_DBS_DIR

        # Clean up any leftover test employees first
        for emp_id in ("EMP-TEST-1001", "EMP-TEST-1002"):
            rec = DBConnection.get_employee_record(emp_id)
            if rec:
                with DBConnection._get_admin_sqlite() as conn:
                    conn.execute("DELETE FROM employees WHERE employee_id = ?;", (emp_id,))
                    conn.commit()
                db_file = EMPLOYEE_DBS_DIR / f"{rec['workspace_db']}.db"
                if db_file.exists():
                    db_file.unlink()

        # 1. Unknown employee ID should return 404 with 'New user, first sign in'
        unknown_resp = self.client.post(
            "/v1/auth/login",
            json={"employee_id": "EMP-UNKNOWN-999", "password": "anypassword"},
        )
        self.assertEqual(unknown_resp.status_code, 404)
        self.assertEqual(unknown_resp.json()["detail"], "New user, first sign in")

        # 2. Sign in new employee (Name + Employee ID + Password) -> creates personal DB
        signin_resp = self.client.post(
            "/v1/auth/signin",
            json={
                "employee_id": "EMP-TEST-1001",
                "employee_name": "XYZ",
                "password": "SecurePassword123!",
            },
        )
        self.assertEqual(signin_resp.status_code, 201)
        signin_data = signin_resp.json()
        self.assertEqual(signin_data["status"], "success")
        self.assertEqual(signin_data["employee_name"], "XYZ")
        self.assertEqual(signin_data["message"], "Welcome XYZ")
        self.assertEqual(signin_data["workspace_db"], "emp_work_emp_test_1001")

        # 3. Duplicate registration for same employee ID returns 409 conflict
        dup_resp = self.client.post(
            "/v1/auth/signin",
            json={
                "employee_id": "EMP-TEST-1001",
                "employee_name": "Other Name",
                "password": "AnotherPassword",
            },
        )
        self.assertEqual(dup_resp.status_code, 409)

        # 4. Login with only Employee ID + Password -> returns Welcome XYZ
        login_resp = self.client.post(
            "/v1/auth/login",
            json={"employee_id": "EMP-TEST-1001", "password": "SecurePassword123!"},
        )
        self.assertEqual(login_resp.status_code, 200)
        login_data = login_resp.json()
        self.assertEqual(login_data["employee_id"], "EMP-TEST-1001")
        self.assertEqual(login_data["employee_name"], "XYZ")
        self.assertEqual(login_data["message"], "Welcome XYZ")

        # 5. Incorrect password returns 401
        bad_pw_resp = self.client.post(
            "/v1/auth/login",
            json={"employee_id": "EMP-TEST-1001", "password": "WrongPassword"},
        )
        self.assertEqual(bad_pw_resp.status_code, 401)

        # 6. Upload & execute a work as EMP-TEST-1001 -> saved in emp_work_emp_test_1001
        csv_bytes = b"region,amount\nNorth,100\nSouth,200\n"
        up_resp = self.client.post(
            "/v1/uploads",
            files={"file": ("emp1_work.csv", io.BytesIO(csv_bytes), "text/csv")},
            headers={"X-Employee-ID": "EMP-TEST-1001"},
        )
        self.assertEqual(up_resp.status_code, 200)
        file_id = up_resp.json()["file_id"]

        plan_resp = self.client.post(
            "/v1/workflows/plan",
            json={"file_id": file_id, "prompt": "Standardize dataset"},
            headers={"X-Employee-ID": "EMP-TEST-1001"},
        )
        self.assertEqual(plan_resp.status_code, 200)
        wf_id = plan_resp.json()["workflow_id"]

        job_resp = self.client.post(
            "/v1/jobs",
            json={"workflow_id": wf_id, "file_id": file_id},
            headers={"X-Employee-ID": "EMP-TEST-1001"},
        )
        self.assertEqual(job_resp.status_code, 200)

        my_works_resp = self.client.get(
            "/v1/workspace/works",
            headers={"X-Employee-ID": "EMP-TEST-1001"},
        )
        self.assertEqual(my_works_resp.status_code, 200)
        self.assertEqual(len(my_works_resp.json()["works"]), 1)

        # 7. Register second employee EMP-TEST-1002 -> cannot access EMP-TEST-1001 works yet
        signin2 = self.client.post(
            "/v1/auth/signin",
            json={
                "employee_id": "EMP-TEST-1002",
                "employee_name": "ABC",
                "password": "Pass2!",
            },
        )
        self.assertEqual(signin2.status_code, 201)

        denied_resp = self.client.get(
            "/v1/workspace/employee/EMP-TEST-1001/works",
            headers={"X-Employee-ID": "EMP-TEST-1002"},
        )
        self.assertEqual(denied_resp.status_code, 403)

        # 8. EMP-TEST-1001 grants access -> now EMP-TEST-1002 can read EMP-TEST-1001 works
        grant_resp = self.client.post(
            "/v1/workspace/access/grant",
            json={"grantee_employee_id": "EMP-TEST-1002", "permission": "use"},
            headers={"X-Employee-ID": "EMP-TEST-1001"},
        )
        self.assertEqual(grant_resp.status_code, 200)

        allowed_resp = self.client.get(
            "/v1/workspace/employee/EMP-TEST-1001/works",
            headers={"X-Employee-ID": "EMP-TEST-1002"},
        )
        self.assertEqual(allowed_resp.status_code, 200)
        self.assertEqual(len(allowed_resp.json()["works"]), 1)

        # 9. Revoking access blocks EMP-TEST-1002 again
        revoke_resp = self.client.post(
            "/v1/workspace/access/revoke",
            json={"grantee_employee_id": "EMP-TEST-1002"},
            headers={"X-Employee-ID": "EMP-TEST-1001"},
        )
        self.assertEqual(revoke_resp.status_code, 200)

        re_denied = self.client.get(
            "/v1/workspace/employee/EMP-TEST-1001/works",
            headers={"X-Employee-ID": "EMP-TEST-1002"},
        )
        self.assertEqual(re_denied.status_code, 403)

        # 10. Admin registry is forbidden without admin credentials, allowed with admin credentials
        non_admin_resp = self.client.get("/v1/admin/employees")
        self.assertEqual(non_admin_resp.status_code, 403)

        admin_resp = self.client.get(
            "/v1/admin/employees",
            headers={"X-Admin-Id": ADMIN_ID, "X-Admin-Password": ADMIN_PASSWORD},
        )
        self.assertEqual(admin_resp.status_code, 200)
        admin_data = admin_resp.json()
        self.assertEqual(admin_data["admin_database"], "datavanta_admin")
        emp_ids = {e["employee_id"] for e in admin_data["employees"]}
        self.assertIn("EMP-TEST-1001", emp_ids)
        self.assertIn("EMP-TEST-1002", emp_ids)

        # 11. Clean up test employees & personal DBs
        for emp_id in ("EMP-TEST-1001", "EMP-TEST-1002"):
            with DBConnection._get_admin_sqlite() as conn:
                conn.execute("DELETE FROM employees WHERE employee_id = ?;", (emp_id,))
                conn.commit()
        for db_name in ("emp_work_emp_test_1001", "emp_work_emp_test_1002"):
            db_file = EMPLOYEE_DBS_DIR / f"{db_name}.db"
            if db_file.exists():
                db_file.unlink()
            mysql_conn = DBConnection.get_mysql_connection()
            if mysql_conn:
                try:
                    with mysql_conn.cursor() as cur:
                        cur.execute(f"DROP DATABASE IF EXISTS `{db_name}`;")
                        cur.execute("DELETE FROM datavanta_admin.employees WHERE employee_id LIKE 'EMP-TEST%';")
                        mysql_conn.commit()
                finally:
                    mysql_conn.close()



if __name__ == "__main__":
    unittest.main()
