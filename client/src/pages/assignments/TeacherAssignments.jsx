import { useState } from "react";
import {
  useAssignments, addAssignment, deleteAssignment, formatDate, today, SUBJECTS, CLASSES,
} from "./assignmentStore";

const ICONS = {
  Mathematics: "🧮", Physics: "⚛️", Chemistry: "🧪", Biology: "🧬", English: "📖", "Computer Sci.": "💻",
};
const EMPTY_FORM = { subject: SUBJECTS[0], className: CLASSES[2], title: "", description: "", dueDate: "" };
const QUICK_DATES = [
  { label: "Tomorrow", days: 1 },
  { label: "In 3 days", days: 3 },
  { label: "Next week", days: 7 },
];

/* ---------- date helpers ---------- */
const toIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDays = (n) => {
  const d = new Date(today() + "T00:00");
  d.setDate(d.getDate() + n);
  return toIso(d);
};

const daysLeft = (iso) => Math.round((new Date(iso + "T00:00") - new Date(today() + "T00:00")) / 86400000);

// Text and color for "how soon is it due"
function dueInfo(iso) {
  const n = daysLeft(iso);
  if (n < 0) return { text: `Overdue by ${-n} day${-n > 1 ? "s" : ""}`, color: "bg-red-100 text-red-700" };
  if (n === 0) return { text: "Due today", color: "bg-orange-100 text-orange-700" };
  if (n === 1) return { text: "Due tomorrow", color: "bg-amber-100 text-amber-700" };
  if (n <= 7) return { text: `Due in ${n} days`, color: "bg-amber-100 text-amber-700" };
  return { text: `Due in ${n} days`, color: "bg-green-100 text-green-700" };
}

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm placeholder:text-slate-400 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300/60";

/* Props: teacherName comes from your login data. */
export default function TeacherAssignments({ teacherName = "Teacher" }) {
  const { assignments, submissions } = useAssignments();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("All");
  const [confirmId, setConfirmId] = useState(null); // which assignment is asking "Sure?"

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const validate = () => {
    const err = {};
    if (!form.title.trim()) err.title = "Enter a title.";
    if (!form.dueDate) err.dueDate = "Choose a due date.";
    else if (form.dueDate < today()) err.dueDate = "The due date can't be in the past.";
    return err;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const err = validate();
    setErrors(err);
    if (Object.keys(err).length) return;

    addAssignment({ ...form, title: form.title.trim(), description: form.description.trim(), teacher: teacherName });
    setForm({ ...EMPTY_FORM, subject: form.subject, className: form.className }); // keep subject/class for the next one
    setMessage(`Assigned to ${form.className}. Students can see it now.`);
    setTimeout(() => setMessage(""), 3500);
  };

  // How many submissions this assignment has received
  const submittedCount = (id) => Object.keys(submissions).filter((k) => k.endsWith(`:${id}`)).length;

  /* numbers for the top banner */
  const totalSubmissions = assignments.reduce((sum, a) => sum + submittedCount(a.id), 0);
  const dueThisWeek = assignments.filter((a) => {
    const n = daysLeft(a.dueDate);
    return n >= 0 && n <= 7;
  }).length;

  const visible = assignments.filter((a) => filter === "All" || a.className === filter);
  const previewDue = form.dueDate ? dueInfo(form.dueDate) : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 to-slate-100 p-4 text-[#10213f] sm:p-6">
      <div className="mx-auto flex max-w-[1300px] flex-col gap-5">
        {/* ---------- Banner ---------- */}
        <header className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0b1d3a] via-[#10294d] to-[#1b3a66] p-6 text-white sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-12 h-52 w-52 rounded-full bg-amber-400/25 blur-3xl" />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-amber-300">Assignments</p>
              <h1 className="mt-1 text-3xl font-bold sm:text-4xl">Assign homework 📚</h1>
              <p className="mt-2 max-w-md text-sm text-slate-300">
                Hi {teacherName}! Post an assignment for a class. It appears at the top of each student's list right away.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {[
                { label: "Assigned", value: assignments.length, icon: "📝" },
                { label: "Due this week", value: dueThisWeek, icon: "⏰" },
                { label: "Submissions", value: totalSubmissions, icon: "✅" },
              ].map((s) => (
                <div key={s.label} className="min-w-[110px] rounded-2xl bg-white/10 px-4 py-3 backdrop-blur">
                  <div className="text-xl">{s.icon}</div>
                  <b className="block text-2xl leading-tight">{s.value}</b>
                  <small className="text-slate-300">{s.label}</small>
                </div>
              ))}
            </div>
          </div>
        </header>

        <div className="grid items-start gap-5 lg:grid-cols-[440px_1fr]">
          {/* ---------- Form ---------- */}
          <form onSubmit={handleSubmit} noValidate className="rounded-3xl bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 text-xl font-bold">New assignment</h2>

            {/* Subject */}
            <p className="mb-2 text-sm font-semibold">Subject</p>
            <div className="grid grid-cols-3 gap-2">
              {SUBJECTS.map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => set("subject", s)}
                  aria-pressed={form.subject === s}
                  className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-xs font-semibold transition ${
                    form.subject === s
                      ? "border-amber-400 bg-amber-50 ring-2 ring-amber-300"
                      : "border-slate-200 bg-white hover:-translate-y-0.5 hover:bg-slate-50"
                  }`}
                >
                  <span className="text-2xl">{ICONS[s] || "📘"}</span>
                  {s}
                </button>
              ))}
            </div>

            {/* Class */}
            <p className="mb-2 mt-5 text-sm font-semibold">Class</p>
            <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
              {CLASSES.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => set("className", c)}
                  aria-pressed={form.className === c}
                  className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    form.className === c ? "bg-[#0f2750] text-white shadow" : "text-slate-600 hover:bg-white"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Title */}
            <div className="mb-2 mt-5 flex items-center justify-between text-sm">
              <label htmlFor="title" className="font-semibold">Title</label>
              <span className="text-xs text-slate-400">{form.title.length}/80</span>
            </div>
            <input
              id="title"
              className={inputClass}
              value={form.title}
              maxLength={80}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Linear Programming – Worksheet"
            />
            {errors.title && <p className="mt-1 text-sm text-red-700">{errors.title}</p>}

            {/* Instructions */}
            <div className="mb-2 mt-5 flex items-center justify-between text-sm">
              <label htmlFor="desc" className="font-semibold">Instructions <span className="font-normal text-slate-400">(optional)</span></label>
              <span className="text-xs text-slate-400">{form.description.length}/300</span>
            </div>
            <textarea
              id="desc"
              rows={4}
              maxLength={300}
              className={inputClass}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="What should students do?"
            />

            {/* Due date */}
            <label htmlFor="due" className="mb-2 mt-5 block text-sm font-semibold">Due date</label>
            <div className="mb-2 flex flex-wrap gap-2">
              {QUICK_DATES.map((q) => (
                <button
                  type="button"
                  key={q.label}
                  onClick={() => set("dueDate", addDays(q.days))}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    form.dueDate === addDays(q.days)
                      ? "border-amber-400 bg-amber-100"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
            <input id="due" type="date" className={inputClass} min={today()} value={form.dueDate} onChange={(e) => set("dueDate", e.target.value)} />
            {errors.dueDate && <p className="mt-1 text-sm text-red-700">{errors.dueDate}</p>}

            <button
              type="submit"
              className="mt-6 w-full rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 py-3.5 text-base font-bold text-[#10213f] shadow-md transition hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0"
            >
              Assign to students 🚀
            </button>
          </form>

          <div className="flex flex-col gap-5">
            {/* ---------- Live preview ---------- */}
            <section className="rounded-3xl border-2 border-dashed border-amber-300 bg-amber-50/60 p-5">
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-amber-700">Live preview · what students will see</p>
              <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-indigo-50 text-2xl">{ICONS[form.subject] || "📘"}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{form.title.trim() || "Your title appears here"}</p>
                  <p className="text-sm text-slate-500">
                    {form.subject} · {form.className} · {form.dueDate ? `Due ${formatDate(form.dueDate)}` : "Pick a due date"}
                  </p>
                </div>
                {previewDue && (
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${previewDue.color}`}>{previewDue.text}</span>
                )}
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">Pending</span>
              </div>
            </section>

            {/* ---------- Assigned list ---------- */}
            <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold">Assigned homework ({assignments.length})</h2>
                <div className="flex flex-wrap gap-2">
                  {["All", ...CLASSES].map((c) => (
                    <button
                      key={c}
                      onClick={() => setFilter(c)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        filter === c ? "bg-[#0f2750] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {assignments.length === 0 ? (
                <div className="px-4 py-12 text-center">
                  <div className="text-5xl">📭</div>
                  <h3 className="mb-1 mt-3 text-lg font-bold">Nothing assigned yet</h3>
                  <p className="mx-auto max-w-xs text-sm text-slate-500">
                    Fill in the form and your first assignment will show up here and on your students' pages.
                  </p>
                </div>
              ) : visible.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">No assignments for {filter}.</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {visible.map((a) => {
                    const due = dueInfo(a.dueDate);
                    const count = submittedCount(a.id);
                    return (
                      <li key={a.id} className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:shadow-md">
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-indigo-50 text-2xl">{ICONS[a.subject] || "📘"}</span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <b>{a.title}</b>
                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${due.color}`}>{due.text}</span>
                          </div>
                          <p className="mt-1 text-sm text-slate-500">
                            {a.subject} · {a.className} · Due {formatDate(a.dueDate)}
                          </p>
                          {a.description && <p className="mt-1 line-clamp-2 text-sm text-slate-600">{a.description}</p>}
                          <p className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${count ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                            ✅ {count} submitted
                          </p>
                        </div>

                        {confirmId === a.id ? (
                          <div className="flex shrink-0 items-center gap-2 text-sm">
                            <span className="text-slate-500">Sure?</span>
                            <button
                              onClick={() => { deleteAssignment(a.id); setConfirmId(null); }}
                              className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700"
                            >
                              Yes
                            </button>
                            <button onClick={() => setConfirmId(null)} className="rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmId(a.id)}
                            className="shrink-0 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>

      {/* Success message */}
      {message && (
        <div role="status" className="fixed bottom-6 right-6 z-50 rounded-xl bg-[#0b1d3a] px-5 py-3 text-sm font-semibold text-white shadow-xl">
          ✅ {message}
        </div>
      )}
    </div>
  );
}
