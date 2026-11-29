
import { useEffect, useState } from "react";
import auth from "../firebase";

const API =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

const EVENT = "timetable-changed";
const POLL_MS = 15000;

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday"
];

export const DEFAULT_ROWS = [
  { id: 1, time: "08:30 – 09:20", subjects: ["Mathematics", "Physics", "Mathematics", "Chemistry", "Physics"] },
  { id: 2, time: "09:20 – 10:10", subjects: ["Chemistry", "Mathematics", "Physics", "Mathematics", "Chemistry"] },
  { id: 3, time: "10:10 – 10:30", breakName: "Short Break", icon: "☕" },
  { id: 4, time: "10:30 – 11:20", subjects: ["English", "Chemistry", "English", "Physics", "Mathematics"] },
  { id: 5, time: "11:20 – 12:10", subjects: ["Physics", "English", "Chemistry", "English", "Computer Sci."] },
  { id: 6, time: "12:10 – 01:00", subjects: ["Computer Sci.", "Biology", "Computer Sci.", "Biology", "English"] },
  { id: 7, time: "01:00 – 01:45", breakName: "Lunch Break", icon: "🍴" },
  { id: 8, time: "01:45 – 02:35", subjects: ["Biology", "Computer Sci.", "Biology", "Mathematics", "Biology"] },
  { id: 9, time: "02:35 – 03:25", subjects: ["Life Skills", "PE", "Library", "PE", "Life Skills"] },
  { id: 10, time: "03:25 – 04:00", subjects: ["Revision", "Project Work", "Revision", "Club Activity", "Class Meeting"] },
];

// Common API request
async function request(className, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers
  };

  try {
    const token = await auth.currentUser?.getIdToken();

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    console.error("Firebase token error:", error);
    throw new Error("Could not verify your login.");
  }

  const response = await fetch(
    `${API}/api/timetable/${encodeURIComponent(className)}`,
    {
      ...options,
      headers
    }
  );

if (!response.ok) {
  const responseText = await response.text();

  console.error("Timetable API Error:", {
    status: response.status,
    response: responseText
  });

  throw new Error(
    `API Error ${response.status}: ${responseText}`
  );
}

  return response.json();
}

// Fetch timetable
export function fetchTimetable(className) {
  return request(className).then(data => data.rows);
}

// Save timetable
export function saveTimetable(className, rows) {
  return request(className, {
    method: "PUT",
    body: JSON.stringify({ rows })
  }).then(data => {
    window.dispatchEvent(new Event(EVENT));
    return data;
  });
}

// Reset timetable
export function resetTimetable(className) {
  return request(className, {
    method: "DELETE"
  }).then(data => {
    window.dispatchEvent(new Event(EVENT));
    return data;
  });
}

// Timetable hook
export function useTimetable(className) {
  const [rows, setRows] = useState(DEFAULT_ROWS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = (showLoading = false) => {
  if (showLoading) setLoading(true);

  fetchTimetable(className)
        .then(saved => {
          if (cancelled) return;

          const next = saved || DEFAULT_ROWS;

          setRows(prev =>
            JSON.stringify(prev) === JSON.stringify(next)
              ? prev
              : next
          );

          setError("");
        })
        .catch(err => {
          if (!cancelled) {
            setError(err.message || "Could not load timetable.");
          }
        })
        .finally(() => {
          if (!cancelled) {
            setLoading(false);
          }
        });
    }

   load(true);

const timer = setInterval(() => load(false), POLL_MS);

    window.addEventListener("focus", load);
    window.addEventListener(EVENT, load);

    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener("focus", load);
      window.removeEventListener(EVENT, load);
    };
  }, [className]);

  return { rows, loading, error };
}
