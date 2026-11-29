import axios from "axios";
import { onAuthStateChanged, signOut, type Auth, type User } from "firebase/auth";
// @ts-ignore -- your firebase file default-exports `auth` (as in StudentAnnounce); adjust the path if needed
import firebaseAuth from "../../../firebase";
import { DEMO_FEES, DEMO_OVERVIEW } from "./parentDemoData";
import type { ChildOverview, FeeSummary, ParentProfile } from "./parentTypes";

export type LinkedChild = {
  _id: string;
  username: string;
  email: string;
  profileImage?: string;
  role: "student";
};

export type ParentChildLink = {
  child: LinkedChild;
  relationship: "father" | "mother" | "guardian" | "other";
};
export type ParentAttendanceRecord = {
  date: string;
  className: string;
  studentName: string;
  status: "present" | "absent";
};
const auth = firebaseAuth as Auth;

const API = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:3000";

/* Demo mode is ON unless .env contains  VITE_PARENT_DEMO=false
   In demo mode NO backend request is made and the screens show DEMO_ data. */
export const IS_DEMO = import.meta.env.VITE_PARENT_DEMO !== "false";

export const ACADEMIC_YEARS = ["2026 – 2027", "2025 – 2026"];

/* ---------- Firebase helpers ---------- */
export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

function getCurrentUser(): Promise<User | null> {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    });
  });
}

export const signOutParent = () => signOut(auth);

/* ---------- authenticated GET (sends the Firebase ID token) ---------- */
async function authedGet<T>(path: string, params?: Record<string, string>): Promise<T> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Please sign in again.");
  const token = await user.getIdToken(); // never hard-coded; refreshed by Firebase when needed
  const response = await axios.get<T>(`${API}${path}`, {
    params,
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

const pause = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms)); // lets loading states show in demo mode

/* Turns any error into a message a parent can understand */
export function errorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) return "Cannot reach the server. Check that the backend is running.";
    const status = err.response.status;
    if (status === 401) return "Your session expired. Please sign in again.";
    if (status === 403) return "This account is not a parent account, or has no access to this information.";
    if (status === 404) return "No child is linked to your account yet. Please contact the school office.";
    const data = err.response.data as { message?: string; error?: string } | undefined;
    return data?.message || data?.error || "Something went wrong. Please try again.";
  }
  return err instanceof Error ? err.message : "Something went wrong. Please try again.";
}

/* ---------- the data ---------- */

// PROPOSED: GET /api/parent/me  ->  { parent: { name, email, photoUrl? } }
export async function fetchParent(): Promise<ParentProfile> {
  if (IS_DEMO) {
    // Even in demo mode the name comes from the REAL signed-in Firebase account
    const user = await getCurrentUser();
    return {
      name: user?.displayName || user?.email?.split("@")[0] || "Parent",
      email: user?.email || "",
      photoUrl: user?.photoURL || undefined,
    };
  }
  const data = await authedGet<{ parent: ParentProfile }>("/api/parent/me");
  return data.parent;
}

/* PROPOSED: GET /api/parent/child/overview?academicYear=2026 – 2027  ->  ChildOverview
   There is no student id in the request. The server finds the linked child from the parent's token. */
export async function fetchChildOverview(academicYear: string): Promise<ChildOverview> {
  if (IS_DEMO) {
    await pause();
    return { ...DEMO_OVERVIEW, child: { ...DEMO_OVERVIEW.child, academicYear } };
  }
  return authedGet<ChildOverview>("/api/parent/child/overview", { academicYear });
}

// PROPOSED: GET /api/parent/fees?academicYear=2026 – 2027  ->  FeeSummary
export async function fetchFees(academicYear: string): Promise<FeeSummary> {
  if (IS_DEMO) {
    await pause();
    return { ...DEMO_FEES, academicYear };
  }
  return authedGet<FeeSummary>("/api/parent/fees", { academicYear });
}

/* ---------- REAL LINKED CHILD API ---------- */

export async function fetchLinkedChild(): Promise<ParentChildLink> {
  const data = await authedGet<{
    message: string;
    child: LinkedChild;
    relationship: ParentChildLink["relationship"];
  }>("/api/parents/my-child");

  return {
    child: data.child,
    relationship: data.relationship,
  };
}

/* ---------- REAL PARENT ATTENDANCE API ---------- */

export async function fetchParentAttendance(): Promise<ParentAttendanceRecord[]> {
  const data = await authedGet<{
    message: string;
    records: ParentAttendanceRecord[];
  }>("/api/attendance/parent");

  return data.records;
}
