
import { useEffect, useState } from "react";

import {
  today,
  formatDate,
  SUBJECTS,
  CLASSES
} from "../pages/assignments/assignmentStore";

export {
  today,
  formatDate,
  SUBJECTS,
  CLASSES
};

import auth from "../firebase.js";
import { getIdToken, onAuthStateChanged } from "firebase/auth";

/* ==================================================
   SHARED EXAM DATA
================================================== */

const E_KEY = "exams-v1";
const M_KEY = "marks-v1";
const EVENT = "exams-changed";

export const EXAM_TYPES = ["Term", "Unit", "Model"];
export const PASS_PERCENT = 33;

export const STUDENTS = [
  { id: "student1", name: "Leo Mathew", className: "Grade XII" },
  { id: "student2", name: "Anita Raj", className: "Grade XII" },
  { id: "student3", name: "Karthik S", className: "Grade XII" },
  { id: "student4", name: "Ria Mathew", className: "Grade X" },
  { id: "student5", name: "Sana Fathima", className: "Grade X" },
];

/* ==================================================
   LOCAL STORAGE HELPERS
================================================== */

function read(key) {
  const fallback = key === E_KEY ? [] : {};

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

  window.dispatchEvent(new Event(EVENT));
}

/* ==================================================
   REAL STUDENTS FROM MONGODB
================================================== */

export function useClassStudents(className) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!className) {
      setStudents([]);
      setLoading(false);
      setError("");
      return;
    }

    let cancelled = false;

    async function fetchStudents() {
      try {
        setLoading(true);
        setError("");

        const user = auth.currentUser;

        if (!user) {
          throw new Error("Please log in again.");
        }

        const token = await getIdToken(user);

        const response = await fetch(
          `https://smart-school-connect-7b1m.onrender.com/api/exams/students?className=${encodeURIComponent(className)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch students.");
        }

        if (!cancelled) {
          setStudents(data.students || []);
        }
      } catch (err) {
        if (!cancelled) {
          setStudents([]);
          setError(err.message || "Unable to load students.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchStudents();

    return () => {
      cancelled = true;
    };
  }, [className]);

  return {
    students,
    loading,
    error,
  };
}

/* ==================================================
   SMALL HELPERS
================================================== */

export const dayName = (iso) =>
  new Date(iso + "T00:00").toLocaleDateString("en-GB", {
    weekday: "short",
  });

// "09:00" -> "9:00 AM"
export function formatTime(t) {
  if (!t) return "";

  let [h, m] = t.split(":").map(Number);

  const ampm = h >= 12 ? "PM" : "AM";

  h = h % 12 || 12;

  return `${h}:${String(m).padStart(2, "0")} ${ampm}`;
}

// Upcoming / Ongoing / Completed come from dates
// Published is set by the teacher
export function examStatus(exam) {
  if (exam.published) return "Published";

  const t = today();

  if (t < exam.startDate) return "Upcoming";
  if (t > exam.endDate) return "Completed";

  return "Ongoing";
}

export function gradeFor(percent) {
  if (percent >= 91) return "A1";
  if (percent >= 81) return "A2";
  if (percent >= 71) return "B1";
  if (percent >= 61) return "B2";
  if (percent >= 51) return "C1";
  if (percent >= 41) return "C2";
  if (percent >= PASS_PERCENT) return "D";

  return "E";
}

/* ==================================================
   COMPUTE ONE STUDENT'S RESULT
================================================== */

export function computeResult(exam, marks, studentId) {
  /*
    Student mode:
    The student endpoint returns the student's own marks directly
    inside exam.marks.

    Teacher / legacy mode:
    Marks are stored in this structure:
    marks[examId][studentId][subject]
  */

  let scores;

  if (exam?.studentMode && exam.marks) {
    scores = exam.marks;
  } else {
    const examMarks = marks?.[exam.id] || marks;
    scores = examMarks?.[studentId];
  }

  if (!scores) return null;

  const rows = (exam.papers || [])
    .filter(
      (paper) =>
        scores[paper.subject] !== undefined &&
        scores[paper.subject] !== ""
    )
    .map((paper) => {
      const score = Number(scores[paper.subject]);
      const max = Number(paper.maxMarks) || 100;

      const percent =
        Math.round((score / max) * 1000) / 10;

      return {
        subject: paper.subject,
        score,
        max,
        percent,
        grade: gradeFor(percent),
        pass: percent >= PASS_PERCENT,
      };
    });

  if (rows.length === 0) return null;

  const total = rows.reduce(
    (sum, row) => sum + row.score,
    0
  );

  const maxTotal = rows.reduce(
    (sum, row) => sum + row.max,
    0
  );

  const percent =
    Math.round((total / maxTotal) * 1000) / 10;

  return {
    rows,
    total,
    maxTotal,
    percent,
    grade: gradeFor(percent),
    pass: rows.every((row) => row.pass),
  };
}

/* ==================================================
   TEACHER: CREATE EXAM
================================================== */

export async function createExam(data) {
  try {
    const user = auth.currentUser;

    if (!user) {
      throw new Error("Please log in again.");
    }

    const token = await getIdToken(user);

    const response = await fetch(
      "https://smart-school-connect-7b1m.onrender.com/api/exams",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Failed to create examination."
      );
    }

    window.dispatchEvent(new Event(EVENT));

    return result.exam;
  } catch (error) {
    console.error("Create examination error:", error);
    throw error;
  }
}

/* ==================================================
   TEACHER: DELETE EXAM
================================================== */

export async function deleteExam(id) {
  try {
    const user = auth.currentUser;

    if (!user) {
      throw new Error("Please log in again.");
    }

    const token = await getIdToken(user);

    const response = await fetch(
      `https://smart-school-connect-7b1m.onrender.com/api/exams/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to delete examination."
      );
    }

    const marks = read(M_KEY);

    delete marks[id];

    write(M_KEY, marks);

    window.dispatchEvent(new Event(EVENT));

    return true;
  } catch (error) {
    console.error("Delete examination error:", error);
    throw error;
  }
}

function updateExam(id, change) {
  write(
    E_KEY,
    read(E_KEY).map((exam) =>
      exam.id === id ? change(exam) : exam
    )
  );
}

/* ==================================================
   TEACHER: ADD PAPER
================================================== */

export const addPaper = async (examId, paper) => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in again.");
  }

  const token = await getIdToken(user);

  const response = await fetch(
    `https://smart-school-connect-7b1m.onrender.com/api/exams/${examId}/papers`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(paper),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to add timetable paper."
    );
  }

  window.dispatchEvent(new Event(EVENT));

  return data;
};

/* ==================================================
   TEACHER: REMOVE PAPER
================================================== */

export const removePaper = async (examId, paperId) => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in again.");
  }

  const token = await getIdToken(user);

  const response = await fetch(
    `https://smart-school-connect-7b1m.onrender.com/api/exams/${examId}/papers/${paperId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to remove timetable paper."
    );
  }

  window.dispatchEvent(new Event(EVENT));

  return data;
};

/* ==================================================
   TEACHER: PUBLISH / UNPUBLISH RESULTS
================================================== */

export async function setPublished(examId, published) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in again.");
  }

  const token = await getIdToken(user);

  const response = await fetch(
    `https://smart-school-connect-7b1m.onrender.com/api/exams/${examId}/publish`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ published }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to update publication status."
    );
  }

  window.dispatchEvent(new Event(EVENT));

  return data;
}

/* ==================================================
   TEACHER: SAVE MARKS
================================================== */

export async function saveMarks(examId, scores) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in again.");
  }

  const token = await getIdToken(user);

  const response = await fetch(
    `https://smart-school-connect-7b1m.onrender.com/api/exams/${examId}/marks`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ scores }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to save marks."
    );
  }

  window.dispatchEvent(new Event(EVENT));

  return data;
}

/* ==================================================
   TEACHER: FETCH SAVED MARKS
================================================== */

export async function fetchMarks(examId) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in again.");
  }

  const token = await getIdToken(user);

  const response = await fetch(
    `https://smart-school-connect-7b1m.onrender.com/api/exams/${examId}/marks`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch marks."
    );
  }

  return data.marks || {};
}

/* ==================================================
   STUDENT: FETCH PUBLISHED RESULTS
================================================== */

export async function fetchStudentResults(examId) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in again.");
  }

  const token = await getIdToken(user);

  const response = await fetch(
    `https://smart-school-connect-7b1m.onrender.com/api/exams/student/${examId}/results`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch student results."
    );
  }

  return data;
}

/* ==================================================
   FETCH EXAMINATIONS FROM MONGODB

   role = "student":
   /api/exams/student/exams

   role = "teacher":
   /api/exams
================================================== */

/* ==================================================
   FETCH EXAMINATIONS FROM MONGODB

   role = "student":
   /api/exams/student/exams

   role = "teacher":
   /api/exams

   role = "parent":
   /api/parents/exams
================================================== */

export function useExams(role = "teacher") {
  const [exams, setExams] = useState([]);
  const [refreshCount, refresh] = useState(0);

  useEffect(() => {
    let cancelled = false;

   async function fetchExams(user) {
  try {
    // Parent exams are supplied externally by ParentExams.jsx.
    // No API request is needed for this mode.
    if (role === "external") {
      if (!cancelled) {
        setExams([]);
      }
      return;
    }

    if (!user) {
      if (!cancelled) {
        setExams([]);
      }

      return;
    }

        const token = await getIdToken(user);

        let endpoint;

        if (role === "student") {
          endpoint = "https://smart-school-connect-7b1m.onrender.com/api/exams/student/exams";
        } else if (role === "parent") {
          endpoint = "https://smart-school-connect-7b1m.onrender.com/api/parents/exams";
        } else {
          endpoint = "https://smart-school-connect-7b1m.onrender.com/api/exams";
        }

        const response = await fetch(endpoint, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch examinations."
          );
        }

        const formattedExams = (data.exams || []).map((exam) => ({
          ...exam,

          id: exam.id || exam._id,

          /*
            Student and Parent endpoints provide
            the student's own marks directly.
          */
          studentMode:
            role === "student" || role === "parent",

          papers: (exam.papers || []).map((paper) => ({
            ...paper,
            id: paper.id || paper._id,
          })),
        }));

        if (!cancelled) {
          setExams(formattedExams);
        }
      } catch (error) {
        console.error(
          `Fetch ${role} examinations error:`,
          error
        );

        if (!cancelled) {
          setExams([]);
        }
      }
    }

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      fetchExams(user);
    });

    const onChange = () => {
      refresh((n) => n + 1);
    };

    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onChange);

    return () => {
      cancelled = true;

      unsubscribeAuth();

      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, [refreshCount, role]);

  return {
    exams,

    // Teacher's existing marks storage remains unchanged.
    marks: read(M_KEY),
  };
}

export const fetchParentExams = async () => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("User not authenticated");
  }

  const token = await getIdToken(user);

  const response = await fetch(
    "https://smart-school-connect-7b1m.onrender.com/api/parents/exams",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch child exams");
  }

  return data;
};