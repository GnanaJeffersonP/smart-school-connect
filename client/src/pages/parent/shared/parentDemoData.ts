import type { ChildOverview, FeeSummary } from "./parentTypes";

/* ============================================================
   DEMO DATA ONLY.
   This is made-up sample data so the screens can be built and tested.
   It is NOT read from your database and is not any real student's information.
   It is used only while  VITE_PARENT_DEMO  is not "false"  (see parentApi.ts).
   ============================================================ */

export const DEMO_OVERVIEW: ChildOverview = {
  child: {
    name: "Jefferson P",
    className: "Class X",
    section: "A",
    admissionNo: "EI0265",
    academicYear: "2026 – 2027",
    schoolName: "Elora International School",
    status: "Active",
  },
  attendance: {
    percentage: 92,
    presentDays: 184,
    absentDays: 16,
    totalDays: 200,
    recent: [
      { date: "2026-11-27", status: "present" },
      { date: "2026-11-26", status: "present" },
      { date: "2026-11-25", status: "present" },
      { date: "2026-11-24", status: "absent" },
      { date: "2026-11-23", status: "present" },
      { date: "2026-11-20", status: "present" },
      { date: "2026-11-19", status: "present" },
    ],
  },
  exams: [
    { id: "e1", examName: "Mid-Term Examination", subject: "All subjects", date: "2026-11-20", total: 500, obtained: 438, grade: "A", status: "Pass" },
    { id: "e2", examName: "Unit Test – III", subject: "Mathematics", date: "2026-11-05", total: 100, obtained: 88, grade: "A", status: "Pass" },
    { id: "e3", examName: "Unit Test – II", subject: "Physics", date: "2026-10-12", total: 100, obtained: 82, grade: "A-", status: "Pass" },
    { id: "e4", examName: "Quarterly Examination", subject: "All subjects", date: "2026-09-28", total: 500, obtained: 405, grade: "A-", status: "Pass" },
    { id: "e5", examName: "Unit Test – I", subject: "English", date: "2026-09-15", total: 100, obtained: 79, grade: "B+", status: "Pass" },
  ],
  assignments: [
    { id: "a1", title: "Maths – Linear Equations", subject: "Mathematics", assignedDate: "2026-11-24", dueDate: "2026-11-28", status: "pending" },
    { id: "a2", title: "Science – Chapter 8", subject: "Science", assignedDate: "2026-11-23", dueDate: "2026-11-30", status: "pending" },
    { id: "a3", title: "English – Essay Writing", subject: "English", assignedDate: "2026-11-18", dueDate: "2026-11-25", status: "completed" },
    { id: "a4", title: "Computer – Practical Record", subject: "Computer Science", assignedDate: "2026-11-12", dueDate: "2026-11-22", status: "overdue" },
    { id: "a5", title: "Social – Map Work", subject: "Social Science", assignedDate: "2026-11-10", dueDate: "2026-11-20", status: "completed" },
    { id: "a6", title: "Hindi – Letter Writing", subject: "Hindi", assignedDate: "2026-11-08", dueDate: "2026-11-17", status: "completed" },
    { id: "a7", title: "Chemistry – Lab Report", subject: "Chemistry", assignedDate: "2026-11-05", dueDate: "2026-11-14", status: "completed" },
    { id: "a8", title: "Physics – Numericals Set 4", subject: "Physics", assignedDate: "2026-11-02", dueDate: "2026-11-10", status: "completed" },
  ],
  announcements: [
    { id: "n1", title: "Parent–Teacher Meeting", description: "The Term II parent–teacher meeting will be held in the school auditorium. Please carry your ID card.", date: "2026-12-10", category: "Important", isNew: true },
    { id: "n2", title: "Term II Fee Reminder", description: "The Term II fee installment is due on 05 Dec 2026. Please pay before the due date to avoid a late fee.", date: "2026-12-05", category: "Finance", isNew: true },
    { id: "n3", title: "Christmas Celebration", description: "Students are invited to take part in the annual Christmas celebration with songs, skits and a feast.", date: "2026-12-20", category: "Event", isNew: false },
    { id: "n4", title: "Annual Sports Day", description: "Registration for track and field events closes this Friday. Please contact your class teacher.", date: "2026-11-18", category: "Event", isNew: false },
  ],
};

export const DEMO_FEES: FeeSummary = {
  academicYear: "2026 – 2027",
  total: 85000,
  paid: 55000,
  nextDueDate: "2026-12-05",
  breakdown: [
    { id: "f1", label: "Tuition Fee", amount: 60000, paid: 40000 },
    { id: "f2", label: "Transport Fee", amount: 12000, paid: 8000 },
    { id: "f3", label: "Activities & Sports", amount: 5000, paid: 5000 },
    { id: "f4", label: "Lab & Library", amount: 4000, paid: 2000 },
    { id: "f5", label: "Examination Fee", amount: 4000, paid: 0 },
  ],
  payments: [
    { id: "p3", date: "2026-08-02", description: "Transport & Lab fees – Term I", amount: 10000, method: "Card", receiptNo: "DEMO-R-1003", status: "Success" },
    { id: "p2", date: "2026-07-05", description: "Tuition balance – Term I", amount: 10000, method: "Net banking", receiptNo: "DEMO-R-1002", status: "Success" },
    { id: "p1", date: "2026-06-10", description: "Term I fee", amount: 35000, method: "UPI", receiptNo: "DEMO-R-1001", status: "Success" },
  ],
};
