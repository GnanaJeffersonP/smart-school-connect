import { useEffect, useMemo, useState } from "react";
import { Check, X, Search, RotateCcw, CheckCheck, CalendarDays, Users } from "lucide-react";
import { useAuth } from "../../AuthContext";              // your existing auth context (adjust the path)
import { getStudents, getAttendance, saveAttendance, getMonthOverview } from "./attendanceApi";
import AttendanceCalendar from "./AttendanceCalendar";

/* ---------- small helpers ---------- */
const pad = (n) => String(n).padStart(2, "0");
const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; // local date, not UTC
const longDate = (iso) =>
  new Date(iso + "T00:00").toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

const GRADIENTS = [
  "from-indigo-500 to-purple-500", "from-sky-500 to-indigo-500", "from-emerald-500 to-teal-500",
  "from-fuchsia-500 to-pink-500", "from-amber-500 to-orange-500",
];
const initials = (name = "") => name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
const gradientFor = (name = "") => GRADIENTS[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % GRADIENTS.length];

const glass = "rounded-2xl border border-white/10 bg-white/5 backdrop-blur";
const buttonBase = "rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40";

const Spinner = () => <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />;

export default function TeacherAttendance() {
  const { user } = useAuth();
  const today = useMemo(() => toIso(new Date()), []);

  // students
  const [students, setStudents] = useState([]);
  const [className, setClassName] = useState("Grade XII");
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState("");
  const [studentsKey, setStudentsKey] = useState(0);     // change it to reload

  // attendance of the chosen date
  const [date, setDate] = useState(today);
  const [statuses, setStatuses] = useState({});          // what the teacher sees now: { studentId: "present" | "absent" }
  const [saved, setSaved] = useState({});                // what is stored in the database
  const [dayLoading, setDayLoading] = useState(false);
  const [dayError, setDayError] = useState("");
  const [dayKey, setDayKey] = useState(0);

  // calendar
  const [viewMonth, setViewMonth] = useState(today.slice(0, 7));
  const [days, setDays] = useState({});                  // { "2026-11-25": { present, absent } }
  const [monthLoading, setMonthLoading] = useState(false);
  const [monthUnavailable, setMonthUnavailable] = useState(false);

  // saving and searching
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);            // { type: "ok" | "error", text }
  const [search, setSearch] = useState("");

  /* ---------- load students ---------- */
  useEffect(() => {
    let cancelled = false;
    setStudentsLoading(true);
    setStudentsError("");
    getStudents()
      .then((data) => {
        if (cancelled) return;
        setStudents(data.students || []);
        if (data.className) setClassName(data.className);
      })
      .catch((err) => !cancelled && setStudentsError(err.message))
      .finally(() => !cancelled && setStudentsLoading(false));
    return () => { cancelled = true; };
  }, [studentsKey]);

  /* ---------- load attendance for the chosen date ---------- */
  useEffect(() => {
    if (studentsLoading || students.length === 0) return;
    let cancelled = false;
    setDayLoading(true);
    setDayError("");
    setStatuses({});
    setSaved({});

    getAttendance(date)
      .then((data) => {
        if (cancelled) return;
        const map = {};
        (data.records || []).forEach((r) => {
          if (r.status === "present" || r.status === "absent") map[r.studentId] = r.status;
        });
        setStatuses(map);
        setSaved(map);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 404) return; // nothing saved for this date yet
        setDayError(err.message);
      })
      .finally(() => !cancelled && setDayLoading(false));
    return () => { cancelled = true; };
  }, [date, students, studentsLoading, dayKey]);

  /* ---------- load the monthly overview ---------- */
  useEffect(() => {
    let cancelled = false;
    setMonthLoading(true);
    getMonthOverview(viewMonth)
      .then((data) => {
        if (cancelled) return;
        setMonthUnavailable(false);
        setDays((prev) => {
          const next = { ...prev };
          Object.keys(next).forEach((k) => k.startsWith(viewMonth) && delete next[k]);
          (data.days || []).forEach((d) => { next[d.date] = { present: d.present, absent: d.absent }; });
          return next;
        });
      })
      .catch(() => !cancelled && setMonthUnavailable(true))
      .finally(() => !cancelled && setMonthLoading(false));
    return () => { cancelled = true; };
  }, [viewMonth]);

  /* ---------- numbers ---------- */
  const total = students.length;
  const present = students.filter((s) => statuses[s._id] === "present").length;
  const absent = students.filter((s) => statuses[s._id] === "absent").length;
  const unmarked = total - present - absent;
  const percent = total ? Math.round((present / total) * 1000) / 10 : 0;

  const dirty = useMemo(() => {
    const a = Object.keys(statuses), b = Object.keys(saved);
    return a.length !== b.length || a.some((k) => statuses[k] !== saved[k]);
  }, [statuses, saved]);

  const query = search.trim().toLowerCase();
  const visible = students.filter((s) => `${s.username} ${s.email || ""}`.toLowerCase().includes(query));

  /* ---------- actions ---------- */
  const setStatus = (id, status) => setStatuses((prev) => ({ ...prev, [id]: status }));

  const markAll = (status) => {
    const all = {};
    students.forEach((s) => { all[s._id] = status; });
    setStatuses(all);
  };

  const changeDate = (next) => {
    if (!next || next === date || next > today) return;
    if (dirty && !window.confirm("You have unsaved changes. Switch date and lose them?")) return;
    setDate(next);
    setViewMonth(next.slice(0, 7));
    setNotice(null);
  };

  const showNotice = (type, text) => {
    setNotice({ type, text });
    if (type === "ok") setTimeout(() => setNotice(null), 4000);
  };

  const handleSave = async () => {
    if (unmarked > 0) {
      showNotice("error", `${unmarked} student${unmarked > 1 ? "s are" : " is"} still unmarked. Mark everyone before saving.`);
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const records = students.map((s) => ({
        studentId: s._id,
        firebaseUid: s.firebaseUid,
        studentName: s.username,
        status: statuses[s._id],
      }));
      await saveAttendance(date, records);
      setSaved(statuses);
      setDays((prev) => ({ ...prev, [date]: { present, absent } })); // update the calendar straight away
      showNotice("ok", `Attendance for ${longDate(date)} saved.`);
    } catch (err) {
      showNotice("error", err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setStatuses(saved);
    setNotice(null);
  };

  /* ---------- screen ---------- */
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#0a1630] to-[#050b18] px-4 py-6 text-slate-100 sm:px-6">
      {/* soft glow in the background */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-600/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-40 h-80 w-80 rounded-full bg-violet-600/20 blur-3xl" />

      <div className="relative mx-auto flex max-w-[1300px] flex-col gap-5">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-3xl font-bold text-transparent sm:text-4xl">
              Attendance
            </h1>
            <p className="mt-1 text-sm text-slate-400">Mark and manage daily attendance for {className}</p>
          </div>
          <div className={`${glass} flex items-center gap-3 py-2 pl-2 pr-4`}>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 font-bold">
              {initials(user?.name || "T")}
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold">{user?.name || "Teacher"}</span>
              <span className="block text-xs text-slate-400">Class teacher · {className}</span>
            </span>
          </div>
        </header>

        {/* Controls */}
<section className={`${glass} flex flex-wrap items-end gap-4 p-5`}>
  {/* Class Selector */}
  <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
    Class

    <select
      value={className}
      className="min-w-[160px] rounded-xl border border-slate-600 bg-[#1e293b] px-3.5 py-3 text-sm normal-case tracking-normal text-white focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
      style={{
        color: "#ffffff",
        backgroundColor: "#1e293b",
      }}
    >
      <option
        value={className}
        style={{
          color: "#ffffff",
          backgroundColor: "#1e293b",
        }}
      >
        {className}
      </option>
    </select>
  </label>

  {/* Date Selector */}
  <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
    Date

    <input
      type="date"
      value={date}
      max={today}
      onChange={(e) => changeDate(e.target.value)}
      style={{
        color: "#ffffff",
        backgroundColor: "#1e293b",
        colorScheme: "dark",
      }}
      className="rounded-xl border border-slate-600 px-4 py-3 text-sm text-white focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
    />
  </label>

  {/* Selected Date Display */}
  <p className="hidden pb-2.5 text-sm text-slate-400 lg:block">
    <CalendarDays size={15} className="mr-1.5 inline" />
    {longDate(date)}
  </p>

  {/* Quick Actions */}
  <div className="ml-auto flex flex-wrap gap-3">
    <button
      onClick={() => markAll("present")}
      disabled={total === 0 || dayLoading}
      className={`${buttonBase} bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/40 hover:bg-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-40`}
    >
      <CheckCheck size={16} className="mr-1.5 inline" />
      Mark All Present
    </button>

    <button
      onClick={() => markAll("absent")}
      disabled={total === 0 || dayLoading}
      className={`${buttonBase} bg-red-500/15 text-red-200 ring-1 ring-red-400/40 hover:bg-red-500/30 disabled:cursor-not-allowed disabled:opacity-40`}
    >
      <X size={16} className="mr-1.5 inline" />
      Mark All Absent
    </button>
  </div>
</section>

        {/* Summary */}
        <section className={`${glass} grid items-center gap-5 p-5 sm:grid-cols-[auto_1fr]`}>
          <div
            className="mx-auto grid h-28 w-28 place-items-center rounded-full"
            style={{ background: `conic-gradient(#34d399 ${percent * 3.6}deg, rgba(255,255,255,0.1) 0)` }}
            aria-label={`Attendance ${percent} percent`}
          >
            <div className="grid h-[88px] w-[88px] place-content-center rounded-full bg-[#0b1733] text-center">
              <b className="text-2xl">{percent}%</b>
              <small className="text-[11px] text-slate-400">Attendance</small>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: "Total Students", value: total, tone: "from-indigo-500/25 text-indigo-200" },
              { label: "Present", value: present, tone: "from-emerald-500/25 text-emerald-200" },
              { label: "Absent", value: absent, tone: "from-red-500/25 text-red-200" },
              { label: "Not marked", value: unmarked < 0 ? 0 : unmarked, tone: "from-slate-500/25 text-slate-300" },
            ].map((s) => (
              <div key={s.label} className={`rounded-xl border border-white/10 bg-gradient-to-br ${s.tone} to-transparent px-4 py-3`}>
                <b className="block text-3xl text-white">{s.value}</b>
                <small>{s.label}</small>
              </div>
            ))}
          </div>
        </section>

        <div className="grid items-start gap-5 xl:grid-cols-[1fr_380px]">
          {/* Student list */}
          <section className={`${glass} p-5`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Users size={20} className="text-indigo-300" /> Students
                {total > 0 && <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium">{total}</span>}
              </h2>
              <div className="relative w-full sm:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name or email"
                  aria-label="Search students"
                  className="w-full rounded-xl border border-white/10 bg-[#0d1b38] py-2 pl-9 pr-3 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>
            </div>

            {(studentsError || dayError) && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200" role="alert">
                <span>{studentsError || dayError}</span>
                <button
                  onClick={() => (studentsError ? setStudentsKey((k) => k + 1) : setDayKey((k) => k + 1))}
                  className="rounded-lg bg-red-500/20 px-3 py-1.5 font-semibold hover:bg-red-500/30"
                >
                  Try again
                </button>
              </div>
            )}

            {studentsLoading ? (
              <ul className="flex flex-col gap-2" aria-busy="true">
                {Array.from({ length: 6 }, (_, i) => (
                  <li key={i} className="h-16 animate-pulse rounded-xl bg-white/5" />
                ))}
              </ul>
            ) : !studentsError && total === 0 ? (
              <div className="py-14 text-center">
                <div className="text-5xl">🎓</div>
                <h3 className="mb-1 mt-3 text-lg font-bold">No students found</h3>
                <p className="mx-auto max-w-xs text-sm text-slate-400">
                  There are no students in {className} yet. Students appear here after they sign up.
                </p>
              </div>
            ) : (
              <ul className={`flex flex-col gap-2 transition-opacity ${dayLoading ? "pointer-events-none opacity-50" : ""}`}>
                {visible.length === 0 && total > 0 && (
                  <li className="py-8 text-center text-sm text-slate-400">No student matches “{search}”.</li>
                )}
                {visible.map((s) => {
                  const status = statuses[s._id];
                  const number = students.indexOf(s) + 1;
                  return (
                    <li
                      key={s._id}
                      className={`flex items-center gap-3 rounded-xl border-l-4 bg-white/5 px-3 py-2.5 transition hover:bg-white/10 ${
                        status === "present" ? "border-emerald-400" : status === "absent" ? "border-red-400" : "border-transparent"
                      }`}
                    >
                      <span className="w-6 shrink-0 text-center text-sm text-slate-500">{number}</span>
                      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br text-sm font-bold ${gradientFor(s.username)}`}>
                        {initials(s.username)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{s.username}</span>
                        {s.email && <span className="block truncate text-xs text-slate-400">{s.email}</span>}
                      </span>

                      <span className="flex shrink-0 gap-1.5">
                        <button
                          onClick={() => setStatus(s._id, "present")}
                          aria-pressed={status === "present"}
                          aria-label={`Mark ${s.username} present`}
                          className={`flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                            status === "present"
                              ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                              : "bg-white/5 text-slate-300 hover:bg-emerald-500/20 hover:text-emerald-200"
                          }`}
                        >
                          <Check size={16} /><span className="hidden sm:inline">Present</span>
                        </button>
                        <button
                          onClick={() => setStatus(s._id, "absent")}
                          aria-pressed={status === "absent"}
                          aria-label={`Mark ${s.username} absent`}
                          className={`flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                            status === "absent"
                              ? "bg-red-500 text-white shadow-lg shadow-red-500/30"
                              : "bg-white/5 text-slate-300 hover:bg-red-500/20 hover:text-red-200"
                          }`}
                        >
                          <X size={16} /><span className="hidden sm:inline">Absent</span>
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Bottom actions */}
            {total > 0 && (
              <div className="sticky bottom-3 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0b1733]/90 px-4 py-3 shadow-xl backdrop-blur">
                <p className={`text-sm ${notice?.type === "error" ? "text-red-300" : notice?.type === "ok" ? "text-emerald-300" : "text-slate-400"}`} role="status">
                  {notice
                    ? `${notice.type === "ok" ? "✅ " : "⚠️ "}${notice.text}`
                    : dirty
                    ? "You have unsaved changes."
                    : "All changes saved."}
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={handleReset}
                    disabled={!dirty || saving}
                    className={`${buttonBase} border border-white/15 bg-white/5 hover:bg-white/10`}
                  >
                    <RotateCcw size={15} className="mr-1.5 inline" />Reset
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={!dirty || saving || dayLoading}
                    className={`${buttonBase} min-w-[160px] bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/30 hover:brightness-110`}
                  >
                    {saving ? (<><Spinner /> <span className="ml-2">Saving…</span></>) : "Save Attendance"}
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Monthly overview */}
          <div className="xl:sticky xl:top-24">
            <AttendanceCalendar
              viewMonth={viewMonth}
              onMonthChange={setViewMonth}
              selectedDate={date}
              onSelect={changeDate}
              days={days}
              today={today}
              loading={monthLoading}
              unavailable={monthUnavailable}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
