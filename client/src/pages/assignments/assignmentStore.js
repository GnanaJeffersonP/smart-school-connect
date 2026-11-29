import { useEffect, useState } from "react";

/* Shared data layer for the Student and Teacher assignment pages.
   Today it uses localStorage so both pages work together in one browser.
   To go live, replace read()/write() and the functions below with API calls
   (GET /assignments, POST /assignments, DELETE /assignments/:id, POST /submissions). */

const A_KEY = "assignments-v1";
const S_KEY = "submissions-v1";
const EVENT = "assignments-changed";

export const SUBJECTS = ["Mathematics", "Physics", "Chemistry", "Biology", "English", "Computer Sci."];
export const CLASSES = ["Grade X", "Grade XI", "Grade XII"];

// No sample data: until a teacher assigns homework, the student page shows an empty state.
function read(key) {
  const fallback = key === A_KEY ? [] : {};
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
  window.dispatchEvent(new Event(EVENT)); // tells open pages to refresh
}

const pad = (n) => String(n).padStart(2, "0");

export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function formatDate(iso) {
  const d = new Date(iso + "T00:00");
  return `${pad(d.getDate())} ${d.toLocaleString("en", { month: "short" })} ${d.getFullYear()}`;
}

/* "submitted" if the student handed it in, "overdue" if the due date has passed, else "pending" */
export function getStatus(assignment, submission) {
  if (submission) return "submitted";
  return assignment.dueDate < today() ? "overdue" : "pending";
}

/* ---------- Teacher actions ---------- */
export function addAssignment(data) {
  const list = read(A_KEY);
  list.unshift({ id: String(Date.now()), createdAt: Date.now(), ...data });
  write(A_KEY, list);
}

export function deleteAssignment(id) {
  write(A_KEY, read(A_KEY).filter((a) => a.id !== id));
}

/* ---------- Student actions ---------- */
export function submitAssignment(studentId, assignmentId, { fileName, note }) {
  const subs = read(S_KEY);
  subs[`${studentId}:${assignmentId}`] = { fileName, note, submittedOn: today() };
  write(S_KEY, subs);
}

/* ---------- Hook: re-renders the page when data changes ---------- */
export function useAssignments() {
  const [, refresh] = useState(0);
  useEffect(() => {
    const onChange = () => refresh((n) => n + 1);
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onChange); // changes from another tab
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  // Newest first, so a freshly assigned homework appears at the top
  const assignments = read(A_KEY).sort((a, b) => b.createdAt - a.createdAt);
  const submissions = read(S_KEY);
  return { assignments, submissions };
}
