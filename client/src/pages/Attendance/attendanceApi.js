import auth from "../../firebase";// your existing Firebase setup (adjust the path if needed)

/* Attendance API calls.
   Every request sends the signed-in user's Firebase ID token:
   Authorization: Bearer <token>
   If your project already has an API/Axios helper, you can swap request() for it. */

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";

async function authHeaders() {
  if (auth.authStateReady) await auth.authStateReady(); // wait until Firebase has restored the login
  const user = auth.currentUser;
  if (!user) throw new Error("You are signed out. Please sign in again.");
  const token = await user.getIdToken(); // refreshed automatically when it is about to expire
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
}

async function request(path, options = {}) {
  const headers = await authHeaders();

  let res;
  try {
    res = await fetch(`${API}/api/attendance${path}`, { ...options, headers });
  } catch {
    throw new Error("Cannot reach the server. Check that the backend is running.");
  }

  if (!res.ok) {
    let message = "Something went wrong. Please try again.";
    try {
      const body = await res.json();
      message = body.error || body.message || message;
    } catch {}
    if (res.status === 401) message = "Your session expired. Please sign in again.";
    if (res.status === 403) message = "Only teachers can do this.";
    const error = new Error(message);
    error.status = res.status;
    throw error;
  }
  return res.json();
}

// GET /api/attendance/students  ->  { className, students: [{ _id, firebaseUid, username, email }] }
export const getStudents = () => request("/students");

// GET /api/attendance/2026-11-25  ->  { className, date, records: [{ studentId, firebaseUid, studentName, status }] }
export const getAttendance = (date) => request(`/${date}`);

// POST /api/attendance  with  { date, records: [...] }
export const saveAttendance = (date, records) =>
  request("", { method: "POST", body: JSON.stringify({ date, records }) });

/* OPTIONAL: GET /api/attendance/month/2026-11
   -> { month: "2026-11", days: [{ date: "2026-11-25", present: 35, absent: 5 }] }
   Used only for the colors on the monthly calendar (see the notes about adding this endpoint). */
export const getMonthOverview = (month) => request(`/month/${month}`);
// GET /api/attendance/student
// Fetch attendance records for the currently logged-in student

export const getStudentAttendance = () => request("/student");