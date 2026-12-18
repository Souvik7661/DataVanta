import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  collection,
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  firebaseAuth,
  firestoreDb,
  isFirebaseConfigured,
  employeeIdToAuthEmail,
  buildWorkspaceDbName,
} from './firebase';
import type {
  EmployeeWorkItem,
  WorkspaceAccessOverview,
  AdminDirectoryResponse,
  AdminEmployeeRecord,
} from '../types';

export interface FirebaseAuthSessionResult {
  success: boolean;
  message?: string;
  error?: string;
  uid?: string;
  employee_id?: string;
  employee_name?: string;
  workspace_db?: string;
  idToken?: string;
}

function parseJsonSafe<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapWorkDoc(data: Record<string, any>): EmployeeWorkItem {
  return {
    work_id: String(data.work_id || ''),
    owner_employee_id: String(data.owner_employee_id || ''),
    workspace_db: String(data.workspace_db || ''),
    title: String(data.title || data.filename || 'Untitled Work'),
    file_id: String(data.file_id || ''),
    filename: String(data.filename || ''),
    workflow_id: data.workflow_id || null,
    job_id: data.job_id || null,
    prompt: String(data.prompt || ''),
    status: String(data.status || 'succeeded'),
    row_count: Number(data.row_count || 0),
    column_count: Number(data.column_count || 0),
    quality_score: Number(data.quality_score || 100),
    key_results: parseJsonSafe<Record<string, any>>(data.key_results_json, {}),
    cleaned_preview_rows: parseJsonSafe<Record<string, any>[]>(data.cleaned_preview_json, []),
    summary_preview_rows: parseJsonSafe<Record<string, any>[]>(data.summary_preview_json, []),
    artifacts: parseJsonSafe<any[]>(data.artifacts_json, []),
    created_at: String(data.created_at || ''),
  };
}

export const firebaseService = {
  isEnabled(): boolean {
    return Boolean(isFirebaseConfigured && firebaseAuth && firestoreDb);
  },

  subscribeAuth(callback: (user: User | null) => void): () => void {
    if (!firebaseAuth) return () => {};
    return onAuthStateChanged(firebaseAuth, callback);
  },

  async getIdToken(): Promise<string | null> {
    if (!firebaseAuth?.currentUser) return null;
    try {
      return await firebaseAuth.currentUser.getIdToken();
    } catch {
      return null;
    }
  },

  async logout(): Promise<void> {
    if (!firebaseAuth) return;
    await signOut(firebaseAuth).catch(() => {});
  },

  async signInEmployee(
    employeeId: string,
    employeeName: string,
    password: string
  ): Promise<FirebaseAuthSessionResult> {
    if (!firebaseAuth || !firestoreDb) {
      return { success: false, error: 'Firebase is not configured.' };
    }

    const empId = employeeId.trim();
    const empName = employeeName.trim();
    const empKey = empId.toLowerCase();
    const workspaceDb = buildWorkspaceDbName(empId);
    const email = employeeIdToAuthEmail(empId);
    const nowIso = new Date().toISOString();

    try {
      const cred = await createUserWithEmailAndPassword(firebaseAuth, email, password);
      await updateProfile(cred.user, { displayName: empName });
      const idToken = await cred.user.getIdToken();

      // Create lookup index, admin registry entry, and isolated workspace root in Cloud Firestore
      await Promise.all([
        setDoc(doc(firestoreDb, 'employee_lookup', empKey), {
          employee_id: empId,
          employee_name: empName,
          workspace_db: workspaceDb,
          uid: cred.user.uid,
        }),
        setDoc(doc(firestoreDb, 'admin_employees', empKey), {
          employee_id: empId,
          employee_name: empName,
          workspace_db: workspaceDb,
          uid: cred.user.uid,
          role: 'employee',
          created_at: nowIso,
        }),
        setDoc(doc(firestoreDb, 'workspaces', workspaceDb), {
          owner_uid: cred.user.uid,
          owner_employee_id: empId,
          owner_name: empName,
          workspace_db: workspaceDb,
          created_at: nowIso,
        }),
      ]);

      return {
        success: true,
        uid: cred.user.uid,
        employee_id: empId,
        employee_name: empName,
        workspace_db: workspaceDb,
        idToken,
        message: `Welcome ${empName}`,
      };
    } catch (err: any) {
      const code = String(err?.code || '');
      if (code === 'auth/email-already-in-use') {
        return {
          success: false,
          error: `Employee ID '${empId}' is already registered. Please Log In instead.`,
        };
      }
      if (code === 'auth/weak-password') {
        return { success: false, error: 'Password must be at least 6 characters long.' };
      }
      return { success: false, error: err?.message || 'Firebase registration failed.' };
    }
  },

  async loginEmployee(employeeId: string, password: string): Promise<FirebaseAuthSessionResult> {
    if (!firebaseAuth || !firestoreDb) {
      return { success: false, error: 'Firebase is not configured.' };
    }

    const empId = employeeId.trim();
    const empKey = empId.toLowerCase();
    const email = employeeIdToAuthEmail(empId);

    try {
      const cred = await signInWithEmailAndPassword(firebaseAuth, email, password);
      const idToken = await cred.user.getIdToken();

      const empDoc = await getDoc(doc(firestoreDb, 'admin_employees', empKey));
      const data = empDoc.exists() ? empDoc.data() : null;
      const canonicalId = String(data?.employee_id || empId);
      const empName = String(data?.employee_name || cred.user.displayName || canonicalId);
      const workspaceDb = String(data?.workspace_db || buildWorkspaceDbName(canonicalId));

      // Backfill lookup/workspace metadata if account was created before provisioning
      if (!empDoc.exists()) {
        const nowIso = new Date().toISOString();
        await Promise.all([
          setDoc(doc(firestoreDb, 'employee_lookup', empKey), {
            employee_id: canonicalId,
            employee_name: empName,
            workspace_db: workspaceDb,
            uid: cred.user.uid,
          }),
          setDoc(doc(firestoreDb, 'admin_employees', empKey), {
            employee_id: canonicalId,
            employee_name: empName,
            workspace_db: workspaceDb,
            uid: cred.user.uid,
            role: 'employee',
            created_at: nowIso,
          }),
          setDoc(doc(firestoreDb, 'workspaces', workspaceDb), {
            owner_uid: cred.user.uid,
            owner_employee_id: canonicalId,
            owner_name: empName,
            workspace_db: workspaceDb,
            created_at: nowIso,
          }),
        ]);
      }

      return {
        success: true,
        uid: cred.user.uid,
        employee_id: canonicalId,
        employee_name: empName,
        workspace_db: workspaceDb,
        idToken,
        message: `Welcome ${empName}`,
      };
    } catch (err: any) {
      const code = String(err?.code || '');
      if (code === 'auth/user-not-found') {
        return { success: false, error: 'New user, first sign in' };
      }
      if (code === 'auth/wrong-password') {
        return { success: false, error: 'Incorrect password for this Employee ID' };
      }
      if (code === 'auth/invalid-credential') {
        return {
          success: false,
          error: 'Invalid Employee ID or Password. If you are a new user, please Sign In first.',
        };
      }
      return { success: false, error: err?.message || 'Unable to log in with Firebase.' };
    }
  },

  async getMyWorks(employeeId: string): Promise<{
    owner_employee_id: string;
    workspace_db: string;
    works: EmployeeWorkItem[];
  }> {
    if (!firestoreDb) throw new Error('Firestore not initialized');
    const empKey = employeeId.trim().toLowerCase();
    const lookupSnap = await getDoc(doc(firestoreDb, 'employee_lookup', empKey));
    const workspaceDb = String(lookupSnap.data()?.workspace_db || buildWorkspaceDbName(employeeId));
    const q = query(
      collection(firestoreDb, 'workspaces', workspaceDb, 'works'),
      orderBy('created_at', 'desc')
    );
    const snap = await getDocs(q);
    return {
      owner_employee_id: String(lookupSnap.data()?.employee_id || employeeId),
      workspace_db: workspaceDb,
      works: snap.docs.map((d) => mapWorkDoc(d.data())),
    };
  },

  async getEmployeeWorks(ownerEmployeeId: string): Promise<{
    owner_employee_id: string;
    workspace_db: string;
    works: EmployeeWorkItem[];
  }> {
    if (!firestoreDb) throw new Error('Firestore not initialized');
    const ownerKey = ownerEmployeeId.trim().toLowerCase();
    const lookupSnap = await getDoc(doc(firestoreDb, 'employee_lookup', ownerKey));
    if (!lookupSnap.exists()) {
      throw new Error(`Employee '${ownerEmployeeId}' does not exist.`);
    }
    const ownerData = lookupSnap.data();
    const workspaceDb = String(ownerData.workspace_db);
    try {
      const q = query(
        collection(firestoreDb, 'workspaces', workspaceDb, 'works'),
        orderBy('created_at', 'desc')
      );
      const snap = await getDocs(q);
      return {
        owner_employee_id: String(ownerData.employee_id || ownerEmployeeId),
        workspace_db: workspaceDb,
        works: snap.docs.map((d) => mapWorkDoc(d.data())),
      };
    } catch {
      throw new Error(
        `Access denied: Employee '${ownerData.employee_id || ownerEmployeeId}' has not granted you access to their workspace (${workspaceDb}).`
      );
    }
  },

  async getWorkspaceAccess(employeeId: string): Promise<WorkspaceAccessOverview> {
    if (!firestoreDb || !firebaseAuth?.currentUser) {
      return { workspace_db: null, granted_to: [], shared_with_me: [] };
    }
    const uid = firebaseAuth.currentUser.uid;
    const empKey = employeeId.trim().toLowerCase();
    const lookupSnap = await getDoc(doc(firestoreDb, 'employee_lookup', empKey));
    const workspaceDb = String(lookupSnap.data()?.workspace_db || buildWorkspaceDbName(employeeId));

    const [outgoingSnap, incomingSnap] = await Promise.all([
      getDocs(
        query(
          collection(firestoreDb, 'workspaces', workspaceDb, 'access_grants'),
          where('is_active', '==', true)
        )
      ),
      getDocs(
        query(
          collectionGroup(firestoreDb, 'access_grants'),
          where('grantee_uid', '==', uid),
          where('is_active', '==', true)
        )
      ).catch(() => null),
    ]);

    const granted_to = outgoingSnap.docs.map((d) => {
      const r = d.data();
      return {
        grantee_employee_id: String(r.grantee_employee_id || ''),
        permission: String(r.permission || 'use'),
        granted_by: String(r.granted_by || employeeId),
        is_active: 1,
        granted_at: String(r.granted_at || ''),
      };
    });

    const shared_with_me = incomingSnap
      ? incomingSnap.docs.map((d) => {
          const r = d.data();
          return {
            owner_employee_id: String(r.owner_employee_id || ''),
            owner_name: String(r.owner_employee_id || ''),
            workspace_db: String(r.workspace_db || ''),
            permission: String(r.permission || 'use'),
            granted_at: String(r.granted_at || ''),
          };
        })
      : [];

    return { workspace_db: workspaceDb, granted_to, shared_with_me };
  },

  async grantWorkspaceAccess(
    ownerEmployeeId: string,
    granteeEmployeeId: string,
    permission = 'use'
  ): Promise<{ message: string }> {
    if (!firestoreDb || !firebaseAuth?.currentUser) {
      throw new Error('Please log in first.');
    }
    const ownerId = ownerEmployeeId.trim();
    const granteeId = granteeEmployeeId.trim();
    if (ownerId.toLowerCase() === granteeId.toLowerCase()) {
      throw new Error('You already have full access to your own workspace.');
    }
    const [ownerLookup, granteeLookup] = await Promise.all([
      getDoc(doc(firestoreDb, 'employee_lookup', ownerId.toLowerCase())),
      getDoc(doc(firestoreDb, 'employee_lookup', granteeId.toLowerCase())),
    ]);
    if (!granteeLookup.exists()) {
      throw new Error(`Target employee '${granteeId}' is not registered.`);
    }
    const workspaceDb = String(ownerLookup.data()?.workspace_db || buildWorkspaceDbName(ownerId));
    const granteeUid = String(granteeLookup.data().uid);
    const canonicalGranteeId = String(granteeLookup.data().employee_id || granteeId);

    await setDoc(doc(firestoreDb, 'workspaces', workspaceDb, 'access_grants', granteeUid), {
      grantee_uid: granteeUid,
      grantee_employee_id: canonicalGranteeId,
      owner_uid: firebaseAuth.currentUser.uid,
      owner_employee_id: ownerId,
      workspace_db: workspaceDb,
      permission,
      granted_by: ownerId,
      is_active: true,
      granted_at: new Date().toISOString(),
      revoked_at: null,
    });

    return { message: `Granted '${permission}' access on ${workspaceDb} to ${canonicalGranteeId}` };
  },

  async revokeWorkspaceAccess(
    ownerEmployeeId: string,
    granteeEmployeeId: string
  ): Promise<{ message: string }> {
    if (!firestoreDb || !firebaseAuth?.currentUser) {
      throw new Error('Please log in first.');
    }
    const ownerId = ownerEmployeeId.trim();
    const granteeId = granteeEmployeeId.trim();
    const [ownerLookup, granteeLookup] = await Promise.all([
      getDoc(doc(firestoreDb, 'employee_lookup', ownerId.toLowerCase())),
      getDoc(doc(firestoreDb, 'employee_lookup', granteeId.toLowerCase())),
    ]);
    if (!granteeLookup.exists()) {
      throw new Error(`Target employee '${granteeId}' not found.`);
    }
    const workspaceDb = String(ownerLookup.data()?.workspace_db || buildWorkspaceDbName(ownerId));
    const granteeUid = String(granteeLookup.data().uid);

    await updateDoc(doc(firestoreDb, 'workspaces', workspaceDb, 'access_grants', granteeUid), {
      is_active: false,
      revoked_at: new Date().toISOString(),
    });

    return { message: `Revoked access on ${workspaceDb} from ${granteeId}` };
  },

  async getAdminEmployeesFromFirestore(): Promise<AdminDirectoryResponse | null> {
    if (!firestoreDb || !firebaseAuth?.currentUser) return null;
    try {
      const snap = await getDocs(
        query(collection(firestoreDb, 'admin_employees'), orderBy('created_at', 'desc'))
      );
      const employees: AdminEmployeeRecord[] = snap.docs.map((d) => {
        const r = d.data();
        return {
          employee_id: String(r.employee_id || d.id),
          employee_name: String(r.employee_name || ''),
          password: 'Protected by Firebase Auth',
          workspace_db: String(r.workspace_db || ''),
          role: String(r.role || 'employee'),
          created_at: String(r.created_at || ''),
        };
      });
      return {
        admin_database: 'Cloud Firestore (admin_employees)',
        total_employees: employees.length,
        employees,
      };
    } catch {
      return null;
    }
  },
};
