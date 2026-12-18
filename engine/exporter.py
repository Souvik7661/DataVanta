"""DataPilot Dataset Exporter.

Produces sanitized, production-ready spreadsheets and CSVs with formula injection guards.
Includes automated fallback if openpyxl is not installed in the host environment.
"""

from __future__ import annotations

import io
from typing import Optional
import pandas as pd

# Safe import for openpyxl
try:
    import openpyxl
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    from openpyxl.utils import get_column_letter
    HAS_OPENPYXL = True
except ImportError:
    HAS_OPENPYXL = False

# Safe import for xlsxwriter
try:
    import xlsxwriter
    HAS_XLSXWRITER = True
except ImportError:
    HAS_XLSXWRITER = False


class DatasetExporter:
    @staticmethod
    def sanitize_for_formula_injection(df: pd.DataFrame) -> pd.DataFrame:
        """Neutralizes formula injection by prefixing suspicious characters (=, +, -, @, tabs) with an apostrophe."""
        sanitized_df = df.copy()
        formula_triggers = ("=", "+", "-", "@", "\t", "\r")

        for col in sanitized_df.columns:
            if pd.api.types.is_string_dtype(sanitized_df[col]) or pd.api.types.is_object_dtype(sanitized_df[col]):
                sanitized_df[col] = sanitized_df[col].apply(
                    lambda val: (
                        f"'{val}"
                        if isinstance(val, str) and val.startswith(formula_triggers)
                        else val
                    )
                )
        return sanitized_df

    @staticmethod
    def export_excel(
        df: pd.DataFrame,
        summary_title: str = "DataPilot Cleaned Output",
        sheet_name: str = "Cleaned_Data",
    ) -> bytes:
        """Exports DataFrame to a professionally styled Excel (.xlsx) workbook."""
        clean_df = DatasetExporter.sanitize_for_formula_injection(df)
        output = io.BytesIO()
        safe_sheet_name = (sheet_name or "Sheet1")[:31]

        if HAS_XLSXWRITER:
            workbook = xlsxwriter.Workbook(output, {"in_memory": True, "nan_inf_to_errors": True})
            worksheet = workbook.add_worksheet(safe_sheet_name)

            header_fmt = workbook.add_format({
                "bold": True,
                "font_name": "Calibri",
                "font_size": 11,
                "font_color": "#F59E0B",
                "bg_color": "#18191F",
                "border": 1,
                "border_color": "#334155",
                "bottom": 2,
                "bottom_color": "#D97706",
                "align": "left",
                "valign": "vcenter",
            })
            cell_fmt = workbook.add_format({
                "font_name": "Calibri",
                "font_size": 10,
                "border": 1,
                "border_color": "#E2E8F0",
                "valign": "vcenter",
            })

            worksheet.set_row(0, 24)
            for col_idx, col_name in enumerate(clean_df.columns):
                header_str = str(col_name)
                worksheet.write(0, col_idx, header_str, header_fmt)

                # Compute column width cleanly
                col_values = clean_df[col_name].dropna().astype(str).head(200).tolist()
                max_data_len = max((len(v) for v in col_values), default=0)
                col_width = min(max(len(header_str), max_data_len, 10) + 4, 48)
                worksheet.set_column(col_idx, col_idx, col_width)

            for row_idx, row_tuple in enumerate(clean_df.itertuples(index=False, name=None), start=1):
                for col_idx, val in enumerate(row_tuple):
                    if pd.isna(val):
                        worksheet.write_blank(row_idx, col_idx, None, cell_fmt)
                    else:
                        worksheet.write(row_idx, col_idx, val, cell_fmt)

            workbook.close()
            output.seek(0)
            return output.getvalue()

        if HAS_OPENPYXL:
            with pd.ExcelWriter(output, engine="openpyxl") as writer:
                clean_df.to_excel(writer, sheet_name=safe_sheet_name, index=False)
                worksheet = writer.sheets[safe_sheet_name]

                header_fill = PatternFill(start_color="18191F", end_color="18191F", fill_type="solid")
                header_font = Font(name="Calibri", size=11, bold=True, color="D97706")
                thin_border = Border(
                    left=Side(style="thin", color="333333"),
                    right=Side(style="thin", color="333333"),
                    top=Side(style="thin", color="333333"),
                    bottom=Side(style="thin", color="D97706"),
                )

                for col_idx in range(1, len(clean_df.columns) + 1):
                    cell = worksheet.cell(row=1, column=col_idx)
                    cell.fill = header_fill
                    cell.font = header_font
                    cell.alignment = Alignment(horizontal="left", vertical="center")
                    cell.border = thin_border

                    max_len = max(len(str(cell.value or "")), 10)
                    col_letter = get_column_letter(col_idx)
                    worksheet.column_dimensions[col_letter].width = max_len + 5
            output.seek(0)
            return output.getvalue()

        # Fallback to UTF-8 CSV bytes only if neither xlsxwriter nor openpyxl is present
        return clean_df.to_csv(index=False).encode("utf-8")

    @staticmethod
    def export_csv(df: pd.DataFrame) -> bytes:
        """Exports sanitized DataFrame to CSV bytes."""
        clean_df = DatasetExporter.sanitize_for_formula_injection(df)
        return clean_df.to_csv(index=False).encode("utf-8")

    @staticmethod
    def export_pdf_report(title: str, lines: list[str]) -> bytes:
        """Builds a standards-compliant PDF 1.4 binary document with cross-reference table."""
        def esc(text: str) -> str:
            safe = text.encode("latin-1", "replace").decode("latin-1")
            return safe.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")

        stream_lines = [
            "BT",
            "/F1 16 Tf",
            "50 745 Td",
            f"({esc(title)}) Tj",
            "/F1 10 Tf",
            "0 -26 Td",
        ]
        for line in lines[:34]:
            stream_lines.append(f"({esc(line)}) Tj")
            stream_lines.append("0 -17 Td")
        stream_lines.append("ET")
        stream_bytes = ("\n".join(stream_lines) + "\n").encode("latin-1")

        header = b"%PDF-1.4\n"
        objs = [
            b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
            b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
            b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n",
            b"4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
            (
                f"5 0 obj\n<< /Length {len(stream_bytes)} >>\nstream\n".encode("ascii")
                + stream_bytes
                + b"\nendstream\nendobj\n"
            ),
        ]

        offsets = [0]
        body = b""
        for obj in objs:
            offsets.append(len(header) + len(body))
            body += obj

        xref_offset = len(header) + len(body)
        xref_lines = ["xref", "0 6", "0000000000 65535 f "]
        xref_lines.extend(f"{off:010d} 00000 n " for off in offsets[1:])
        xref = ("\n".join(xref_lines) + "\n").encode("ascii")
        trailer = f"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n{xref_offset}\n%%EOF\n".encode("ascii")
        return header + body + xref + trailer

