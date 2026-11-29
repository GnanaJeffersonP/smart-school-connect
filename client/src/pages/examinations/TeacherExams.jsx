
import { useState, useEffect } from "react";

import {
  useExams,
  useClassStudents, // ✅ ADD THIS
  createExam,
  deleteExam,
  addPaper,
  removePaper,
  setPublished,
  saveMarks,
  fetchMarks,
  computeResult,
  examStatus,
  formatDate,
  formatTime,
  dayName,
  STUDENTS,
  SUBJECTS,
  CLASSES,
  EXAM_TYPES
} from "../../components/ExamStore";
import { ui } from "../../components/ExamUi";
import { Chip, Empty, ExamPicker, Bars } from "./ExamViews";
const TABS = ["Manage Exams", "Timetable", "Marks Entry", "Results", "Reports"];



/* Teacher view. Only show this page to teacher accounts
   (and check the role on your backend too). */
export default function TeacherExams() {
  const { exams, marks } = useExams();
  const [tab, setTab] = useState("Manage Exams");




  return (
    <div className={ui.page}>
      <header className="mb-5">
        <h1 className={ui.h1}>Examinations</h1>
        <p className={ui.sub}>Create exams, add the timetable, enter marks and publish results.</p>
      </header>

      <nav className={ui.tabs}>
        {TABS.map((t) => (
          <button key={t} className={ui.tab(tab === t)} onClick={() => setTab(t)}>{t}</button>
        ))}
      </nav>

      {tab === "Manage Exams" && <ManageExams exams={exams} />}
      {tab === "Timetable" && <TimetableTab exams={exams} />}
      {tab === "Marks Entry" && <MarksTab exams={exams} marks={marks} />}
      {tab === "Results" && <ResultsTab exams={exams} marks={marks} />}
      {tab === "Reports" && <ReportsTab exams={exams} marks={marks} />}
    </div>
  );
}

/* Keeps track of which exam is chosen in a tab (defaults to the newest) */
function useSelectedExam(exams) {
  const [id, setId] = useState("");
  const exam = exams.find((e) => e.id === id) || exams[0];
  return [exam, setId];
}

const noExams = (
  <div className={ui.card}>
    <Empty icon="📭" title="No exams yet" text="Create an examination in the Manage Exams tab first." />
  </div>
);

/* Students of the exam's class, with their result (or null), highest first */
/* Students of the exam's class, with their result (or null), highest first */
function classResults(exam, marks, roster) {
  return roster
    .map((s) => ({
      student: s,
      res: computeResult(exam, marks, s.id),
    }))
    .sort(
      (a, b) =>
        (b.res?.percent ?? -1) - (a.res?.percent ?? -1)
    );
}

/* ================= Manage Exams ================= */
const EMPTY_EXAM = { name: "", type: EXAM_TYPES[0], className: CLASSES[2], startDate: "", endDate: "" };

function ManageExams({ exams }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_EXAM);
  const [errors, setErrors] = useState({});
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

const handleCreate = async (e) => {
  e.preventDefault();

  const err = {};

  if (!form.name.trim()) {
    err.name = "Enter an exam name.";
  }

  if (!form.startDate) {
    err.startDate = "Choose a start date.";
  }

  if (!form.endDate) {
    err.endDate = "Choose an end date.";
  } else if (form.startDate && form.endDate < form.startDate) {
    err.endDate = "End date can't be before the start date.";
  }

  setErrors(err);

  if (Object.keys(err).length) return;

  try {
    await createExam({
      ...form,
      name: form.name.trim()
    });

    setForm(EMPTY_EXAM);
    setOpen(false);
    setErrors({});
  } catch (error) {
    setErrors({
      submit: error.message || "Failed to create examination."
    });
  }
};
 const handleDelete = async (exam) => {
  if (
    !window.confirm(
      `Delete "${exam.name}" along with its timetable and marks?`
    )
  ) {
    return;
  }

  try {
    await deleteExam(exam.id);
  } catch (error) {
    alert(error.message || "Failed to delete examination.");
  }
};

  return (
    <section className={ui.card}>
      <div className={`${ui.row} mb-3`}>
        <h3 className="text-lg font-bold">Examination List</h3>
        <button className={ui.btnGold} onClick={() => setOpen(true)}>+ Create Examination</button>
      </div>

      {exams.length === 0 ? (
        <Empty icon="📝" title="No examinations yet" text="Click Create Examination to schedule your first exam." />
      ) : (
        <div className="overflow-x-auto">
          <table className={ui.table}>
            <thead>
              <tr>
                {["Exam Name", "Type", "Class", "Start Date", "End Date", "Status", "Actions"].map((h) => (
                  <th key={h} className={ui.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {exams.map((e) => (
                <tr key={e.id}>
                  <td className={ui.td}>{e.name}</td>
                  <td className={ui.td}>{e.type}</td>
                  <td className={ui.td}>{e.className}</td>
                  <td className={ui.td}>{formatDate(e.startDate)}</td>
                  <td className={ui.td}>{formatDate(e.endDate)}</td>
                  <td className={ui.td}><Chip text={examStatus(e)} /></td>
                  <td className={ui.td}><button className={ui.btnDanger} onClick={() => handleDelete(e)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {open && (
        <div className={ui.overlay} onClick={() => setOpen(false)}>
          <form className={ui.modal} onClick={(e) => e.stopPropagation()} onSubmit={handleCreate} noValidate>
            <h3 className="text-lg font-bold">Create examination</h3>

            <label className={ui.label}>Exam name
              <input className={ui.input} value={form.name} onChange={set("name")} placeholder="Term 1 Examination" />
              {errors.name && <span className={ui.err}>{errors.name}</span>}
            </label>

            <div className={ui.two}>
              <label className={ui.label}>Type
                <select className={ui.input} value={form.type} onChange={set("type")}>
                  {EXAM_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              <label className={ui.label}>Class
                <select className={ui.input} value={form.className} onChange={set("className")}>
                  {CLASSES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
            </div>

            <div className={ui.two}>
              <label className={ui.label}>Start date
                <input className={ui.input} type="date" value={form.startDate} onChange={set("startDate")} />
                {errors.startDate && <span className={ui.err}>{errors.startDate}</span>}
              </label>
              <label className={ui.label}>End date
                <input className={ui.input} type="date" value={form.endDate} min={form.startDate} onChange={set("endDate")} />
                {errors.endDate && <span className={ui.err}>{errors.endDate}</span>}
              </label>
            </div>
{errors.submit && (
  <span className={ui.err}>{errors.submit}</span>
)}
            <div className="mt-2 flex justify-end gap-2.5">
              <button type="button" className={ui.btn} onClick={() => setOpen(false)}>Cancel</button>
              <button type="submit" className={ui.btnGold}>Create</button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

/* ================= Timetable ================= */
const EMPTY_PAPER = { subject: SUBJECTS[0], date: "", startTime: "09:00", endTime: "12:00", venue: "", maxMarks: 100 };

function TimetableTab({ exams }) {
  const [exam, setExamId] = useSelectedExam(exams);
  const [form, setForm] = useState(EMPTY_PAPER);
  const [error, setError] = useState("");
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  if (!exam) return noExams;

  const handleAdd = async (e) => {
  e.preventDefault();

  if (!form.date) return setError("Choose the exam date.");

  if (form.date < exam.startDate || form.date > exam.endDate) {
    return setError(
      `The date must be between ${formatDate(exam.startDate)} and ${formatDate(exam.endDate)}.`
    );
  }

  if (form.endTime <= form.startTime) {
    return setError("End time must be after the start time.");
  }

  if (exam.papers.some((p) => p.subject === form.subject)) {
    return setError(`${form.subject} is already in this timetable.`);
  }

  if (!(Number(form.maxMarks) > 0)) {
    return setError("Max marks must be more than 0.");
  }

  try {
    await addPaper(exam.id, {
      ...form,
      venue: form.venue.trim(),
      maxMarks: Number(form.maxMarks),
    });

    setError("");
    setForm({ ...EMPTY_PAPER, date: form.date });
  } catch (error) {
    setError(error.message || "Failed to add paper.");
  }
};

  return (
    <div className={ui.grid2}>
      <section className={ui.card}>
        <h3 className={ui.cardTitle}>Add a paper</h3>
        <ExamPicker exams={exams} value={exam.id} onChange={setExamId} />
        <p className={`${ui.muted} mt-2`}>{exam.className} · {formatDate(exam.startDate)} – {formatDate(exam.endDate)}</p>

        <form className="mt-4 flex flex-col gap-3" onSubmit={handleAdd} noValidate>
          <div className={ui.two}>
            <label className={ui.label}>Subject
              <select className={ui.input} value={form.subject} onChange={set("subject")}>
                {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label className={ui.label}>Date
              <input className={ui.input} type="date" value={form.date} min={exam.startDate} max={exam.endDate} onChange={set("date")} />
            </label>
          </div>
          <div className={ui.two}>
            <label className={ui.label}>Start time
              <input className={ui.input} type="time" value={form.startTime} onChange={set("startTime")} />
            </label>
            <label className={ui.label}>End time
              <input className={ui.input} type="time" value={form.endTime} onChange={set("endTime")} />
            </label>
          </div>
          <div className={ui.two}>
            <label className={ui.label}>Venue
              <input className={ui.input} value={form.venue} onChange={set("venue")} placeholder="Hall – A" />
            </label>
            <label className={ui.label}>Max marks
              <input className={ui.input} type="number" min="1" value={form.maxMarks} onChange={set("maxMarks")} />
            </label>
          </div>
          {error && <span className={ui.err}>{error}</span>}
          <button type="submit" className={ui.btnGold}>Add paper</button>
        </form>
      </section>

      <section className={ui.card}>
        <h3 className={ui.cardTitle}>Timetable ({exam.papers.length})</h3>
        {exam.papers.length === 0 ? (
          <p className={ui.muted}>No papers yet. Add the first one using the form.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className={ui.table}>
              <thead>
                <tr>
                  {["Date", "Subject", "Time", "Venue", "Max", ""].map((h, i) => <th key={i} className={ui.th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {exam.papers.map((p) => (
                  <tr key={p.id}>
                    <td className={ui.td}>{formatDate(p.date)} ({dayName(p.date)})</td>
                    <td className={ui.td}>{p.subject}</td>
                    <td className={ui.td}>{formatTime(p.startTime)} – {formatTime(p.endTime)}</td>
                    <td className={ui.td}>{p.venue || "—"}</td>
                    <td className={ui.td}>{p.maxMarks}</td>
                    <td className={ui.td}>
                      <button className={ui.btnDanger} onClick={() => removePaper(exam.id, p.id)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

/* ================= Marks Entry ================= */
function MarksTab({ exams, marks }) {
  const [exam, setExamId] = useSelectedExam(exams);
  const [draft, setDraft] = useState({}); // what the teacher is typing: { studentId: { subject: value } }
  const [msg, setMsg] = useState(null);

// Load saved marks from MongoDB whenever a different exam is chosen
const examId = exam?.id;

useEffect(() => {
  let cancelled = false;

  async function loadMarks() {
    if (!examId) {
      setDraft({});
      setMsg(null);
      return;
    }

    try {
      setMsg(null);

      const savedMarks = await fetchMarks(examId);

      if (!cancelled) {
        setDraft(savedMarks || {});
      }
    } catch (error) {
      console.error("Load marks error:", error);

      if (!cancelled) {
        setDraft({});
        setMsg({
          type: "err",
          text: error.message || "Failed to load saved marks.",
        });
      }
    }
  }

  loadMarks();

  return () => {
    cancelled = true;
  };
}, [examId]);

  

  const {
  students: roster,
  loading: studentsLoading,
  error: studentsError
} = useClassStudents(exam?.className);

if (!exam) return noExams;
  const setCell = (studentId, subject, value) =>
    setDraft((d) => ({ ...d, [studentId]: { ...d[studentId], [subject]: value } }));

  const handleSave = async () => {
  const clean = {};

  for (const s of roster) {
    for (const p of exam.papers) {
      const v = draft[s.id]?.[p.subject];

      if (v === undefined || v === "") continue;

      const n = Number(v);

      if (Number.isNaN(n) || n < 0 || n > p.maxMarks) {
        return setMsg({
          type: "err",
          text: `${s.name}, ${p.subject}: enter a mark from 0 to ${p.maxMarks}.`,
        });
      }

      clean[s.id] = {
        ...clean[s.id],
        [p.subject]: n,
      };
    }
  }

  try {
    setMsg({ type: "info", text: "Saving marks..." });

    await saveMarks(exam.id, clean);

    setMsg({ type: "ok", text: "Marks saved successfully!" });
  } catch (error) {
    setMsg({
      type: "err",
      text: error.message || "Failed to save marks.",
    });
  }
};
  return (
    <section className={ui.card}>
      <div className={`${ui.row} mb-3`}>
        <h3 className="text-lg font-bold">Marks Entry</h3>
        <ExamPicker exams={exams} value={exam.id} onChange={setExamId} />
      </div>

     {exam.papers.length === 0 ? (
  <Empty
    icon="🗓️"
    title="Add the timetable first"
    text="Marks are entered per paper. Add the papers in the Timetable tab."
  />
) : studentsLoading ? (
  <div className="py-8 text-center text-slate-500">
    Loading students from MongoDB...
  </div>
) : studentsError ? (
  <div className="py-8 text-center">
    <p className="text-red-500 font-medium">{studentsError}</p>
    <p className="text-sm text-slate-500 mt-1">
      Check your login and backend connection.
    </p>
  </div>
) : roster.length === 0 ? (
  <Empty
    icon="👥"
    title="No students in this class"
    text={`No students found for ${exam.className}.`}
  />
) : (
        <>
          <div className="overflow-x-auto">
            <table className={ui.table}>
              <thead>
                <tr>
                  <th className={ui.th}>Student</th>
                  {exam.papers.map((p) => (
                    <th key={p.id} className={ui.th}>
                      {p.subject}<br /><small className="font-normal">/ {p.maxMarks}</small>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {roster.map((s) => (
                  <tr key={s.id}>
                    <td className={ui.td}>{s.name}</td>
                    {exam.papers.map((p) => (
                      <td key={p.id} className={ui.td}>
                        <input
                          className={`${ui.input} w-[72px]`}
                          type="number"
                          min="0"
                          max={p.maxMarks}
                          value={draft[s.id]?.[p.subject] ?? ""}
                          onChange={(e) => setCell(s.id, p.subject, e.target.value)}
                          aria-label={`${s.name} ${p.subject}`}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex items-center justify-end gap-3">
            {msg && <span className={msg.type === "ok" ? ui.ok : ui.err}>{msg.text}</span>}
            <button className={ui.btnGold} onClick={handleSave}>Save marks</button>
          </div>
        </>
      )}
    </section>
  );
}

/* ================= Results (and publishing) ================= */
function ResultsTab({ exams, marks }) {
  const [exam, setExamId] = useSelectedExam(exams);
  const [publishMsg, setPublishMsg] = useState("");
  const [publishing, setPublishing] = useState(false);

  const {
    students: roster,
    loading: studentsLoading,
    error: studentsError,
  } = useClassStudents(exam?.className);
  const [resultMarks, setResultMarks] = useState({});
const [marksLoading, setMarksLoading] = useState(false);

const examId = exam?.id;

useEffect(() => {
  if (!examId) {
    if (!examId) {
  setResultMarks({});
  setMarksLoading(false);
  return;
}
  }

  let cancelled = false;

  async function loadMarks() {
    try {
      setMarksLoading(true);

      const savedMarks = await fetchMarks(examId);

      if (!cancelled) {
        setResultMarks(savedMarks || {});
      }
    } catch (error) {
      console.error("Results marks loading error:", error);

      if (!cancelled) {
        setResultMarks({});
      }
    } finally {
      if (!cancelled) {
        setMarksLoading(false);
      }
    }
  }

  loadMarks();

  return () => {
    cancelled = true;
  };
}, [examId]);

  if (!exam) return noExams;

 const rows = classResults(exam, resultMarks, roster);

  const entered = rows.filter((r) => r.res).length;
  const handlePublish = async () => {
  try {
    setPublishing(true);
    setPublishMsg("");

    await setPublished(exam.id, !exam.published);

    setPublishMsg(
      exam.published
        ? "Results unpublished successfully!"
        : "Results published successfully!"
    );
  } catch (error) {
    setPublishMsg(error.message || "Failed to update results.");
  } finally {
    setPublishing(false);
  }
};

  return (
    <section className={ui.card}>
      <div className={`${ui.row} mb-3`}>
        <h3 className="text-lg font-bold">Results</h3>
        <div className="flex flex-wrap items-center gap-3">
          <ExamPicker exams={exams} value={exam.id} onChange={setExamId} />
         <button
  className={exam.published ? ui.btn : ui.btnGold}
  disabled={publishing || (!exam.published && entered === 0)}
  onClick={handlePublish}
>
  {publishing
    ? "Updating..."
    : exam.published
      ? "Unpublish results"
      : "Publish results"}
</button>
        </div>
      </div>

      <p className={`${ui.muted} mb-3`}>
        Status: <Chip text={examStatus(exam)} /> · Students and parents see results only after you publish them.
      </p>

     {studentsLoading ? (
  <div className="py-8 text-center text-slate-500">
    Loading students from MongoDB...
  </div>
) : studentsError ? (
  <div className="py-8 text-center">
    <p className="text-red-500 font-medium">{studentsError}</p>
    <p className="text-sm text-slate-500 mt-1">
      Check your login and backend connection.
    </p>
  </div>
) : roster.length === 0 ? (
  <Empty
    icon="👥"
    title="No students in this class"
    text={`No students found for ${exam.className}.`}
  />
) : entered === 0 ? (
  <Empty
    icon="✏️"
    title="No marks entered"
    text="Enter marks in the Marks Entry tab to see results here."
  />
) : (
  <div className="overflow-x-auto">
    <table className={ui.table}>
      <thead>
        <tr>
          {["Rank", "Student", "Total", "Percentage", "Grade", "Result"].map((h) => (
            <th key={h} className={ui.th}>{h}</th>
          ))}
        </tr>
      </thead>

      <tbody>
        {rows.map(({ student, res }, i) => (
          <tr key={student.id}>
            <td className={ui.td}>{res ? i + 1 : "—"}</td>
            <td className={ui.td}>{student.name}</td>
            <td className={ui.td}>
              {res ? `${res.total} / ${res.maxTotal}` : "Not entered"}
            </td>
            <td className={ui.td}>{res ? `${res.percent}%` : "—"}</td>
            <td className={ui.td}>{res ? res.grade : "—"}</td>
            <td className={ui.td}>
              {res ? <Chip text={res.pass ? "Pass" : "Fail"} /> : "—"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}
      
    </section>
  );
}

/* ================= Reports ================= */
function ReportsTab({ exams, marks }) {
  const [exam, setExamId] = useSelectedExam(exams);

  const {
    students: roster,
    loading: studentsLoading,
    error: studentsError,
  } = useClassStudents(exam?.className);

  if (!exam) return noExams;

  const done = classResults(exam, marks, roster).filter((r) => r.res);
  const round1 = (n) => Math.round(n * 10) / 10;

  const average = done.length
    ? round1(
        done.reduce((sum, r) => sum + r.res.percent, 0) / done.length
      )
    : 0;

  const passRate = done.length
    ? Math.round(
        (done.filter((r) => r.res.pass).length / done.length) * 100
      )
    : 0;

  const subjectAverages = exam.papers.map((p) => {
    const scores = done
      .map((r) => r.res.rows.find((x) => x.subject === p.subject))
      .filter(Boolean);

    const value = scores.length
      ? scores.reduce((sum, x) => sum + x.percent, 0) / scores.length
      : 0;

    return { label: p.subject, value };
  });

  const downloadCsv = () => {
    const lines = [
      [
        "Student",
        ...exam.papers.map((p) => p.subject),
        "Total",
        "Percentage",
        "Grade",
        "Result",
      ].join(","),
    ];

    done.forEach(({ student, res }) => {
      const scores = exam.papers.map(
        (p) => res.rows.find((x) => x.subject === p.subject)?.score ?? ""
      );

      lines.push(
        [
          student.name,
          ...scores,
          `${res.total}/${res.maxTotal}`,
          res.percent,
          res.grade,
          res.pass ? "Pass" : "Fail",
        ].join(",")
      );
    });

    const a = document.createElement("a");

    a.href = URL.createObjectURL(
      new Blob([lines.join("\n")], { type: "text/csv" })
    );

    a.download = `${exam.name.replace(/\s+/g, "-")}-report.csv`;
    a.click();

    URL.revokeObjectURL(a.href);
  };

  const Box = ({ value, label }) => (
    <div className="rounded-xl bg-slate-50 px-4 py-3">
      <b className="block text-2xl">{value}</b>
      <small className="text-slate-500">{label}</small>
    </div>
  );

  return (
    <section className={ui.card}>
      <div className={`${ui.row} mb-3`}>
        <h3 className="text-lg font-bold">Reports</h3>

        <div className="flex flex-wrap items-center gap-3">
          <ExamPicker
            exams={exams}
            value={exam.id}
            onChange={setExamId}
          />

          <button
            className={ui.btn}
            onClick={downloadCsv}
            disabled={done.length === 0}
          >
            ⬇ Download CSV
          </button>
        </div>
      </div>

      {studentsLoading ? (
        <div className="py-8 text-center text-slate-500">
          Loading students from MongoDB...
        </div>
      ) : studentsError ? (
        <div className="py-8 text-center">
          <p className="text-red-500 font-medium">{studentsError}</p>
          <p className="text-sm text-slate-500 mt-1">
            Check your login and backend connection.
          </p>
        </div>
      ) : roster.length === 0 ? (
        <Empty
          icon="👥"
          title="No students in this class"
          text={`No students found for ${exam.className}.`}
        />
      ) : done.length === 0 ? (
        <Empty
          icon="📊"
          title="No data for this report"
          text="Enter marks for this exam to see class statistics."
        />
      ) : (
        <>
          <div className={`${ui.stats} mb-4`}>
            <Box value={done.length} label="Students marked" />
            <Box value={`${average}%`} label="Class average" />
            <Box
              value={`${done[0].res.percent}%`}
              label={`Highest (${done[0].student.name})`}
            />
            <Box value={`${passRate}%`} label="Pass rate" />
          </div>

          <h4 className="font-bold">Subject-wise class average</h4>
          <Bars rows={subjectAverages} />
        </>
      )}
    </section>
  );
}
