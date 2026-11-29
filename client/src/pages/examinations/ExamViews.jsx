
import { useEffect, useState } from "react";

import {
  useExams,
  examStatus,
  computeResult,
  gradeFor,
  formatDate,
  formatTime,
  dayName,
  today,
  fetchStudentResults,
} from "../../components/ExamStore";

import { ui } from "../../components/ExamUi";

const TABS = ["Overview", "Exam Schedule", "Results", "Performance"];

/* ================= THEMES ================= */

const LIGHT = {
  card: ui.card,
  cardTitle: ui.cardTitle,
  muted: ui.muted,
  table: ui.table,
  th: ui.th,
  td: ui.td,
  input: ui.input,
  tabs: ui.tabs,
  tab: ui.tab,
  totalRow: "bg-slate-50 font-bold",
  emptyTitle: "",
  emptyText: "text-slate-500",
  barTrack: "bg-slate-100",
  barValue: "",
  barLabel: "text-slate-500",
  soft: "text-slate-500",
  big: "text-green-700",
  stat: {
    box: "flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-sm",
    label: "text-slate-500",
    green: "bg-green-100",
    amber: "bg-amber-100",
    blue: "bg-indigo-100",
  },
  chip: {
    upcoming: "bg-indigo-100 text-indigo-700",
    today: "bg-indigo-100 text-indigo-700",
    ongoing: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    pass: "bg-green-100 text-green-700",
    published: "bg-purple-100 text-purple-700",
    "not-yet": "bg-slate-200 text-slate-600",
    fail: "bg-red-100 text-red-700",
    fallback: "bg-slate-200 text-slate-600",
  },
};

const DARK = {
  card:
    "rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-slate-100 shadow-lg shadow-black/20 backdrop-blur-md sm:p-5",
  cardTitle: "mb-3 text-lg font-bold text-white",
  muted: "text-sm text-slate-400",
  table: "w-full border-collapse text-sm text-slate-100",
  th:
    "whitespace-nowrap bg-white/[0.06] px-2 py-2.5 text-left font-semibold text-slate-300",
  td: "border-t border-white/10 px-2 py-2.5",
  input:
    "rounded-lg border border-white/15 bg-[#0d1b38] px-2.5 py-2 text-sm text-slate-100 [color-scheme:dark] focus:border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-300/40",
  tabs: "mb-4 flex flex-wrap gap-2.5 print:hidden",
  tab: (on) =>
    `rounded-xl px-5 py-2.5 font-semibold transition duration-300 ${
      on
        ? "bg-gradient-to-b from-amber-300 to-amber-500 text-[#0a1a3a] shadow-[0_0_20px_rgba(251,191,36,0.35)]"
        : "bg-white/[0.06] text-slate-200 hover:bg-white/10"
    }`,
  totalRow: "bg-white/[0.06] font-bold",
  emptyTitle: "text-white",
  emptyText: "text-slate-400",
  barTrack: "bg-white/10",
  barValue: "text-slate-200",
  barLabel: "text-slate-400",
  soft: "text-slate-400",
  big: "text-emerald-300",
  stat: {
    box:
      "flex items-center gap-3 rounded-2xl border px-4 py-3.5 shadow-lg shadow-black/20 transition duration-300 hover:-translate-y-1",
    label: "text-slate-300",
    green:
      "border-emerald-400/30 bg-gradient-to-br from-emerald-500/20 to-emerald-950/10 hover:shadow-[0_0_28px_-6px_rgba(52,211,153,0.55)]",
    amber:
      "border-amber-300/30 bg-gradient-to-br from-amber-400/20 to-amber-950/10 hover:shadow-[0_0_28px_-6px_rgba(251,191,36,0.55)]",
    blue:
      "border-sky-400/30 bg-gradient-to-br from-sky-500/20 to-sky-950/10 hover:shadow-[0_0_28px_-6px_rgba(56,189,248,0.55)]",
  },
  chip: {
    upcoming: "bg-indigo-400/15 text-indigo-200",
    today: "bg-indigo-400/15 text-indigo-200",
    ongoing: "bg-sky-400/15 text-sky-200",
    completed: "bg-emerald-400/15 text-emerald-200",
    pass: "bg-emerald-400/15 text-emerald-200",
    published: "bg-violet-400/15 text-violet-200",
    "not-yet": "bg-white/10 text-slate-300",
    fail: "bg-red-400/15 text-red-200",
    fallback: "bg-white/10 text-slate-300",
  },
};

const theme = (dark) => (dark ? DARK : LIGHT);

/* ================= SMALL COMPONENTS ================= */

export function Chip({ text, dark = false }) {
  const chip = theme(dark).chip;

  const color =
    chip[text.toLowerCase().replace(/ /g, "-")] || chip.fallback;

  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-3 py-0.5 text-xs font-semibold ${color}`}
    >
      {text}
    </span>
  );
}

export function Empty({
  icon = "📝",
  title,
  text,
  dark = false,
}) {
  const t = theme(dark);

  return (
    <div className="px-4 py-10 text-center">
      <div className="text-4xl">{icon}</div>

      <h3
        className={`mb-1.5 mt-2.5 text-lg font-bold ${t.emptyTitle}`}
      >
        {title}
      </h3>

      <p className={`mx-auto max-w-sm text-sm leading-relaxed ${t.emptyText}`}>
        {text}
      </p>
    </div>
  );
}

export function ExamPicker({
  exams,
  value,
  onChange,
  dark = false,
}) {
  return (
    <select
      className={theme(dark).input}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Choose exam"
    >
      {exams.map((e) => (
        <option
          key={e.id}
          value={e.id}
          className={dark ? "bg-[#0d1b38] text-slate-100" : ""}
        >
          {e.name}
        </option>
      ))}
    </select>
  );
}

/* ================= BAR CHART ================= */

export function Bars({ rows, dark = false }) {
  const t = theme(dark);

  if (rows.length === 0) {
    return <p className={t.muted}>No data yet.</p>;
  }

  return (
    <div className="mt-3 flex items-end gap-2.5">
      {rows.map((r) => (
        <div key={r.label} className="min-w-0 flex-1 text-center">
          <span
            className={`mb-1 block text-xs font-semibold ${t.barValue}`}
          >
            {Math.round(r.value)}%
          </span>

          <div
            className={`flex h-36 items-end overflow-hidden rounded-t-lg ${t.barTrack}`}
          >
            <i
              className="block w-full bg-gradient-to-b from-amber-300 to-amber-500"
              style={{ height: `${r.value}%` }}
            />
          </div>

          <small
            className={`mt-1.5 block truncate text-xs ${t.barLabel}`}
          >
            {r.label}
          </small>
        </div>
      ))}
    </div>
  );
}

/* ================= CARD ================= */

function Card({ title, children, dark }) {
  const t = theme(dark);

  return (
    <section className={t.card}>
      <h3 className={t.cardTitle}>{title}</h3>
      {children}
    </section>
  );
}

/* ================= STAT ================= */

function Stat({ icon, value, label, tone, dark }) {
  const t = theme(dark).stat;

  return (
    <div className={t.box + (dark ? ` ${t[tone]}` : "")}>
      <span
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl ${
          dark ? "bg-white/10" : t[tone]
        }`}
      >
        {icon}
      </span>

      <div>
        <b className={`block text-2xl ${dark ? "text-white" : ""}`}>
          {value}
        </b>

        <small className={t.label}>{label}</small>
      </div>
    </div>
  );
}

/* ==================================================
   EXAM DASHBOARD
================================================== */

export default function ExamDashboard({
  studentId,
  className,
  dark = false,
  externalExams = null,
}) {
  const T = theme(dark);

  // Parent receives exams directly from the secure parent API.
  // Disable the normal exams API fetch in that mode.
const {
  exams: fetchedExams,
  marks,
} = useExams(
  externalExams !== null
    ? "external"
    : studentId
    ? "student"
    : "teacher"
);

const allExams =
  externalExams !== null
    ? externalExams
    : fetchedExams;

   console.log("Parent external exams:", externalExams);
console.log("All exams:", allExams);
console.log("Child class:", className);
console.log(
  "Exam classes:",
  allExams.map((e) => e.className)
);
  

  const [tab, setTab] = useState("Overview");
  const [examId, setExamId] = useState("");

  const [studentMarks, setStudentMarks] = useState({});
  const [resultsLoading, setResultsLoading] = useState(false);

  /* Only this student's class */
 /* Parent API already filters exams by the linked child's class */
const exams =
  externalExams !== null
    ? allExams
    : allExams.filter((e) => e.className === className);

  /* Fetch published student results from MongoDB (student mode only) */
  useEffect(() => {
    let cancelled = false;

    async function loadStudentMarks() {
      // Parent API already supplies the child's marks inside each exam.
      if (externalExams !== null) {
        setStudentMarks({});
        setResultsLoading(false);
        return;
      }

      const publishedExams = exams.filter(
        (exam) => exam.published
      );

  if (!studentId || publishedExams.length === 0) {
        setStudentMarks({});
        setResultsLoading(false);
        return;
      }

      try {
        setResultsLoading(true);

        const resultsData = await Promise.all(
          publishedExams.map(async (exam) => {
            try {
              const data = await fetchStudentResults(exam.id);

              return {
                examId: exam.id,
                marks: data.marks || {},
              };
            } catch (error) {
              console.error(
                `Failed to load results for ${exam.name}:`,
                error.message
              );

              return {
                examId: exam.id,
                marks: {},
              };
            }
          })
        );

        const formattedMarks = {};

        resultsData.forEach((item) => {
          formattedMarks[item.examId] = {
            [studentId]: item.marks,
          };
        });

        if (!cancelled) {
          setStudentMarks(formattedMarks);
        }
      } finally {
        if (!cancelled) {
          setResultsLoading(false);
        }
      }
    }

    loadStudentMarks();

    return () => {
      cancelled = true;
    };
  }, [studentId, className, allExams, externalExams]);

  /* Results only for published exams */
  const results = exams
    .filter((e) => e.published)
    .map((exam) => ({
      exam,
      res: computeResult(exam, studentMarks, studentId),
    }))
    .filter((r) => r.res);
    console.log("PARENT EXAM DEBUG:", exams.map((exam) => ({
  name: exam.name,
  published: exam.published,
  studentMode: exam.studentMode,
  marks: exam.marks,
  papers: exam.papers?.map((paper) => ({
    subject: paper.subject,
    maxMarks: paper.maxMarks,
  })),
  calculatedResult: computeResult(exam, studentMarks, studentId),
})));

  /* No examinations */
  if (exams.length === 0) {
    return (
      <div className={T.card}>
        <Empty
          dark={dark}
          icon="📭"
          title="No examinations yet"
          text="Your school hasn't scheduled any exams for this class. They will appear here as soon as a teacher creates one."
        />
      </div>
    );
  }

  /* Overview calculations */
  const byStartAsc = [...exams].sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  );

  const ongoing = exams.find(
    (e) => examStatus(e) === "Ongoing"
  );

  const nextUp = byStartAsc.find(
    (e) => examStatus(e) === "Upcoming"
  );

  const featured = ongoing || nextUp || exams[0];

  const completed = exams.filter((e) =>
    ["Completed", "Published"].includes(examStatus(e))
  ).length;

  const upcoming = exams.filter((e) =>
    ["Upcoming", "Ongoing"].includes(examStatus(e))
  ).length;

  const average = results.length
    ? results.reduce((sum, r) => sum + r.res.percent, 0) /
      results.length
    : null;

  const currentGrade =
    average === null ? "–" : gradeFor(average).charAt(0);

  /* Upcoming papers */
  const upcomingPapers = exams
    .filter((e) => !e.published)
    .flatMap((e) =>
      e.papers.map((p) => ({ exam: e, paper: p }))
    )
    .filter((x) => x.paper.date >= today())
    .sort((a, b) =>
      (
        a.paper.date + a.paper.startTime
      ).localeCompare(
        b.paper.date + b.paper.startTime
      )
    )
    .slice(0, 5);

  const latest = results[0];

  const best =
    latest &&
    [...latest.res.rows].sort(
      (a, b) => b.percent - a.percent
    )[0];

  const scheduleExam =
    exams.find((e) => e.id === examId) || exams[0];

  const resultItem =
    results.find((r) => r.exam.id === examId) || results[0];

  /* ==================================================
     UI
  ================================================== */

  return (
    <div>
      <nav className={T.tabs}>
        {TABS.map((t) => (
          <button
            key={t}
            className={T.tab(tab === t)}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </nav>

      <div className="flex flex-col gap-4">

        {/* ================= OVERVIEW ================= */}

        {tab === "Overview" && (
          <>
            <div className="relative flex items-center gap-4 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-[#0f2750] to-[#27456f] px-6 py-5 text-white">
              <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-amber-400/20 blur-3xl" />

              <span className="relative text-4xl">🎓</span>

              <div className="relative">
                <h2 className="text-2xl font-bold">
                  {featured.name}
                </h2>

                <p className="mt-1 text-sm text-slate-300">
                  {formatDate(featured.startDate)} –{" "}
                  {formatDate(featured.endDate)} • {className}
                </p>
              </div>
            </div>

            <div className={ui.stats}>
              <Stat
                dark={dark}
                icon="🗓️"
                tone="green"
                value={exams.length}
                label="Total Exams"
              />

              <Stat
                dark={dark}
                icon="✅"
                tone="green"
                value={completed}
                label="Completed"
              />

              <Stat
                dark={dark}
                icon="⏳"
                tone="amber"
                value={upcoming}
                label="Upcoming"
              />

              <Stat
                dark={dark}
                icon="📄"
                tone="blue"
                value={currentGrade}
                label="Current Grade"
              />
            </div>

            <div className={ui.grid2}>
              <Card dark={dark} title="Upcoming Exams">
                {upcomingPapers.length === 0 ? (
                  <p className={T.muted}>
                    No upcoming papers. Papers appear here once
                    the timetable is added.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className={T.table}>
                      <thead>
                        <tr>
                          {[
                            "Subject",
                            "Date",
                            "Time",
                            "Venue",
                            "Status",
                          ].map((h) => (
                            <th key={h} className={T.th}>
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {upcomingPapers.map(({ paper }) => (
                          <tr key={paper.id}>
                            <td className={T.td}>
                              {paper.subject}
                            </td>

                            <td className={T.td}>
                              {formatDate(paper.date)} (
                              {dayName(paper.date)})
                            </td>

                            <td className={T.td}>
                              {formatTime(paper.startTime)} –{" "}
                              {formatTime(paper.endTime)}
                            </td>

                            <td className={T.td}>
                              {paper.venue || "—"}
                            </td>

                            <td className={T.td}>
                              <Chip
                                dark={dark}
                                text={
                                  paper.date === today()
                                    ? "Today"
                                    : "Upcoming"
                                }
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>

              <Card dark={dark} title="Recent Result">
                {!latest ? (
                  <p className={T.muted}>
                    {resultsLoading
                      ? "Loading your results..."
                      : "No results yet. They appear here once your teacher publishes them."}
                  </p>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <small className={`block ${T.soft}`}>
                        {latest.exam.name}
                      </small>

                      <b className="mt-1.5 block text-lg">
                        {best.subject}
                      </b>

                      <div
                        className={`my-1 text-3xl font-bold ${T.big}`}
                      >
                        {best.score} / {best.max}
                      </div>

                      <small className={T.soft}>
                        Overall: {latest.res.percent}% · Grade{" "}
                        {latest.res.grade}
                      </small>
                    </div>

                    <span className="text-6xl">🏆</span>
                  </div>
                )}
              </Card>
            </div>

            <div className={ui.grid2}>
              <Card dark={dark} title="Performance Overview">
                {latest ? (
                  <>
                    <p className={T.muted}>
                      {latest.exam.name} · subject wise
                    </p>

                    <Bars
                      dark={dark}
                      rows={latest.res.rows.map((r) => ({
                        label: r.subject,
                        value: r.percent,
                      }))}
                    />
                  </>
                ) : (
                  <p className={T.muted}>
                    Your subject scores will be shown here after
                    results are published.
                  </p>
                )}
              </Card>

              <Card dark={dark} title="Term-wise Results">
                <div className="overflow-x-auto">
                  <table className={T.table}>
                    <thead>
                      <tr>
                        {[
                          "Exam",
                          "Total Marks",
                          "Percentage",
                          "Grade",
                          "Result",
                        ].map((h) => (
                          <th key={h} className={T.th}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody>
                      {byStartAsc.map((exam) => {
                        const res = results.find(
                          (r) => r.exam.id === exam.id
                        )?.res;

                        const label = res
                          ? "Completed"
                          : examStatus(exam) === "Completed"
                          ? "Not Yet"
                          : "Upcoming";

                        return (
                          <tr key={exam.id}>
                            <td className={T.td}>
                              {exam.name}
                            </td>

                            <td className={T.td}>
                              {res
                                ? `${res.total} / ${res.maxTotal}`
                                : "—"}
                            </td>

                            <td className={T.td}>
                              {res ? `${res.percent}%` : "—"}
                            </td>

                            <td className={T.td}>
                              {res ? res.grade : "—"}
                            </td>

                            <td className={T.td}>
                              <Chip dark={dark} text={label} />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </>
        )}

        {/* ================= EXAM SCHEDULE ================= */}

        {tab === "Exam Schedule" && (
          <Card dark={dark} title="Exam Schedule">
            <div className="mb-3 print:hidden">
              <ExamPicker
                dark={dark}
                exams={exams}
                value={scheduleExam.id}
                onChange={setExamId}
              />
            </div>

            <p className={`${T.muted} mb-3`}>
              {formatDate(scheduleExam.startDate)} –{" "}
              {formatDate(scheduleExam.endDate)} ·{" "}
              <Chip
                dark={dark}
                text={examStatus(scheduleExam)}
              />
            </p>

            {scheduleExam.papers.length === 0 ? (
              <Empty
                dark={dark}
                icon="🗓️"
                title="Timetable not added yet"
                text="The teacher hasn't added the papers for this exam."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className={T.table}>
                  <thead>
                    <tr>
                      {[
                        "Date",
                        "Day",
                        "Subject",
                        "Time",
                        "Venue",
                        "Max Marks",
                      ].map((h) => (
                        <th key={h} className={T.th}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {scheduleExam.papers.map((p) => (
                      <tr key={p.id}>
                        <td className={T.td}>
                          {formatDate(p.date)}
                        </td>

                        <td className={T.td}>
                          {dayName(p.date)}
                        </td>

                        <td className={T.td}>
                          {p.subject}
                        </td>

                        <td className={T.td}>
                          {formatTime(p.startTime)} –{" "}
                          {formatTime(p.endTime)}
                        </td>

                        <td className={T.td}>
                          {p.venue || "—"}
                        </td>

                        <td className={T.td}>
                          {p.maxMarks}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {/* ================= RESULTS ================= */}

        {tab === "Results" && (
          <Card dark={dark} title="Results">
            {!resultItem ? (
              <Empty
                dark={dark}
                icon="📊"
                title="No results yet"
                text={
                  resultsLoading
                    ? "Loading your published results..."
                    : "Results will appear here once your teacher publishes them."
                }
              />
            ) : (
              <>
                <div className="mb-3 print:hidden">
                  <ExamPicker
                    dark={dark}
                    exams={results.map((r) => r.exam)}
                    value={resultItem.exam.id}
                    onChange={setExamId}
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className={T.table}>
                    <thead>
                      <tr>
                        {[
                          "Subject",
                          "Marks",
                          "Percentage",
                          "Grade",
                          "Result",
                        ].map((h) => (
                          <th key={h} className={T.th}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody>
                      {resultItem.res.rows.map((r) => (
                        <tr key={r.subject}>
                          <td className={T.td}>
                            {r.subject}
                          </td>

                          <td className={T.td}>
                            {r.score} / {r.max}
                          </td>

                          <td className={T.td}>
                            {r.percent}%
                          </td>

                          <td className={T.td}>
                            {r.grade}
                          </td>

                          <td className={T.td}>
                            <Chip
                              dark={dark}
                              text={r.pass ? "Pass" : "Fail"}
                            />
                          </td>
                        </tr>
                      ))}

                      <tr className={T.totalRow}>
                        <td className={T.td}>Total</td>

                        <td className={T.td}>
                          {resultItem.res.total} /{" "}
                          {resultItem.res.maxTotal}
                        </td>

                        <td className={T.td}>
                          {resultItem.res.percent}%
                        </td>

                        <td className={T.td}>
                          {resultItem.res.grade}
                        </td>

                        <td className={T.td}>
                          <Chip
                            dark={dark}
                            text={
                              resultItem.res.pass
                                ? "Pass"
                                : "Fail"
                            }
                          />
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </Card>
        )}

        {/* ================= PERFORMANCE ================= */}

        {tab === "Performance" &&
          (!resultItem ? (
            <Card dark={dark} title="Performance">
              <Empty
                dark={dark}
                icon="📈"
                title="Nothing to show yet"
                text={
                  resultsLoading
                    ? "Loading your performance data..."
                    : "Your performance charts will appear once results are published."
                }
              />
            </Card>
          ) : (
            <div className={ui.grid2}>
              <Card dark={dark} title="Subject-wise">
                <div className="mb-3 print:hidden">
                  <ExamPicker
                    dark={dark}
                    exams={results.map((r) => r.exam)}
                    value={resultItem.exam.id}
                    onChange={setExamId}
                  />
                </div>

                <Bars
                  dark={dark}
                  rows={resultItem.res.rows.map((r) => ({
                    label: r.subject,
                    value: r.percent,
                  }))}
                />

                {(() => {
                  const sorted = [
                    ...resultItem.res.rows,
                  ].sort((a, b) => b.percent - a.percent);

                  const top = sorted[0];
                  const low = sorted[sorted.length - 1];

                  return sorted.length > 1 ? (
                    <p className={`${T.muted} mt-3`}>
                      Strongest: {top.subject} ({top.percent}%)
                      {" · "}
                      Needs focus: {low.subject} ({low.percent}%)
                    </p>
                  ) : null;
                })()}
              </Card>

              <Card dark={dark} title="Exam-by-exam trend">
                <Bars
                  dark={dark}
                  rows={[...results].reverse().map((r) => ({
                    label: r.exam.name,
                    value: r.res.percent,
                  }))}
                />
              </Card>
            </div>
          ))}
      </div>
    </div>
  );
}
