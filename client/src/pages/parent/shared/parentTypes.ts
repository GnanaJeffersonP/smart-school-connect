/* Data shapes used by the Parent Portal.

   IMPORTANT: these describe the PROPOSED parent API (see PARENT_BACKEND.md).
   They are not copied from your existing backend, because I can't see it.
   If your existing responses differ, change the mapping in parentApi.ts,
   not the pages. */

export type AssignmentStatus = "pending" | "completed" | "overdue";
export type AttendanceStatus = "present" | "absent";

export interface ParentProfile {
  name: string;
  email: string;
  photoUrl?: string;
}

export interface ChildProfile {
  studentId?: string;
  name: string;
  photoUrl?: string;
  className: string;      // e.g. "Grade XII"
  section: string;        // e.g. "A"
  admissionNo: string;
  academicYear: string;   // e.g. "2026 – 2027"
  schoolName: string;
  status: "Active" | "Inactive";
}

export interface AttendanceRecord {
  date: string;           // "2026-11-27"
  status: AttendanceStatus;
}

export interface AttendanceSummary {
  percentage: number;
  presentDays: number;
  absentDays: number;
  totalDays: number;
  recent: AttendanceRecord[]; // newest first
}

export interface ExamResult {
  id: string;
  examName: string;
  subject: string;        // "All subjects" for a whole-term result
  date: string;
  total: number;
  obtained: number;
  grade: string;          // "A", "A-", "B+" ...
  status: "Pass" | "Fail";
}

export interface ChildAssignment {
  id: string;
  title: string;
  subject: string;
  assignedDate: string;
  dueDate: string;
  status: AssignmentStatus;
}

export interface ChildAnnouncement {
  id: string;
  title: string;
  description: string;
  date: string;
  category: string;       // "Important", "Event", "Finance" ...
  isNew: boolean;
}

/* One response with everything about the linked child.
   The server decides WHICH child from the logged-in parent. The browser never sends a student id. */
export interface ChildOverview {
  child: ChildProfile;
  attendance: AttendanceSummary;
  exams: ExamResult[];
  assignments: ChildAssignment[];
  announcements: ChildAnnouncement[];
}

export interface FeeItem {
  id: string;
  label: string;
  amount: number;
  paid: number;
}

export interface FeePayment {
  id: string;
  date: string;
  description: string;
  amount: number;
  method: string;
  receiptNo: string;
  status: "Success" | "Pending" | "Failed";
  receiptUrl?: string;    // set by the backend when a receipt file exists
}

export interface FeeSummary {
  academicYear: string;
  total: number;          // total annual fee
  paid: number;
  nextDueDate: string | null;
  breakdown: FeeItem[];
  payments: FeePayment[];
}

export interface Resource<T> {
  data: T | null;
  loading: boolean;
  error: string;
  reload: () => void;
}
