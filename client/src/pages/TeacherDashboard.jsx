
import {
  GraduationCap, Users, Layers, ClipboardList, CalendarCheck, CalendarDays,
  FilePlus, Megaphone, Clock, Zap, ArrowUp, ArrowRight, DoorOpen,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import auth from "../firebase";
import { useAssignments } from "./assignments/assignmentStore";

/* ---------- Sample data ----------
   Replace these with data from your database (Firestore) later.
   Assignments are already real: they come from assignmentStore. */
const MY_CLASSES = ["VI-A", "VII-B", "VIII-A"];
const TOTAL_STUDENTS = 124;
const NEW_THIS_MONTH = 6;

const SCHEDULE = [
  { id: 1, start: "09:00", end: "09:45", className: "Class VI-A", subject: "Mathematics", room: "Room 201", color: "blue" },
  { id: 2, start: "10:00", end: "10:45", className: "Class VIII-A", subject: "Mathematics", room: "Room 203", color: "amber" },
  { id: 3, start: "11:30", end: "12:15", className: "Class VII-B", subject: "Mathematics", room: "Room 202", color: "purple" },
  { id: 4, start: "13:00", end: "13:45", className: "Class VI-A", subject: "Activity / Review", room: "Room 201", color: "green" },
];

const ANNOUNCEMENTS = [
  { id: 1, type: "Important", title: "School Meeting – Monday at 10 AM", date: "Nov 23" },
  { id: 2, type: "General", title: "Science Exhibition – Register by Nov 25", date: "Nov 22" },
  { id: 3, type: "Event", title: "Children's Day Celebration", date: "Nov 14" },
];

/* ---------- Colors (full class names so Tailwind can find them) ---------- */
const TONE = {
  blue: { card: "bg-blue-50", icon: "bg-blue-100 text-blue-600" },
  amber: { card: "bg-amber-50", icon: "bg-amber-100 text-amber-600" },
  purple: { card: "bg-purple-50", icon: "bg-purple-100 text-purple-600" },
  green: { card: "bg-green-50", icon: "bg-green-100 text-green-600" },
};
const SLOT = {
  blue: { bar: "border-l-blue-500", dot: "bg-blue-500" },
  amber: { bar: "border-l-amber-500", dot: "bg-amber-500" },
  purple: { bar: "border-l-purple-500", dot: "bg-purple-500" },
  green: { bar: "border-l-green-500", dot: "bg-green-500" },
};
const TYPE_CHIP = {
  Important: "bg-red-100 text-red-700",
  General: "bg-sky-100 text-sky-700",
  Event: "bg-purple-100 text-purple-700",
};

/* ---------- Small helpers ---------- */
const to12h = (t) => {
  let [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
};
const nowHHMM = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening";
};

/* bannerImage: optional school photo, e.g. import school from "../assets/school.jpg" */
export default function TeacherDashboard({ bannerImage }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

const { assignments, submissions } = useAssignments();

useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
    setUser(currentUser);
  });

  return () => unsubscribe();
}, []);

const name = user?.displayName || user?.email || "Teacher";
  const todayText = new Date().toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric", year: "numeric",
  });

  // This teacher's assignments, and how many student submissions they have received
  const mine = assignments.filter((a) => a.teacher === user?.name);
  const submissionCount = mine.reduce(
    (total, a) => total + Object.keys(submissions).filter((k) => k.endsWith(`:${a.id}`)).length,
    0
  );

  const next = SCHEDULE.find((c) => c.start > nowHHMM());
  const nextText = next ? `Next: ${next.className} at ${to12h(next.start)}` : "No more classes today";

  const stats = [
    { label: "Total Students", value: TOTAL_STUDENTS, icon: Users, tone: "blue",
      note: (
        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
          <ArrowUp size={12} /> +{NEW_THIS_MONTH} this month
        </span>
      ) },
    { label: "My Classes", value: MY_CLASSES.length, icon: Layers, tone: "amber", note: MY_CLASSES.join(", ") },
    { label: "Assignments", value: mine.length, icon: ClipboardList, tone: "purple",
      note: submissionCount ? `${submissionCount} submitted by students` : "No submissions yet" },
    { label: "Today's Classes", value: SCHEDULE.length, icon: CalendarCheck, tone: "green", note: nextText },
  ];

  const actions = [
    { label: "Mark Attendance", icon: CalendarCheck, tone: "blue", to: "/teacher/attendance" },
    { label: "Create Assignment", icon: FilePlus, tone: "amber", to: "/teacher/assignments" },
    { label: "Manage Announcements", icon: Megaphone, tone: "purple", to: "/teacher/announcements" },
    { label: "View Timetable", icon: Clock, tone: "green", to: "/teacher/timetable" },
  ];

  return (
  <div className="w-full min-w-0 overflow-x-hidden min-h-screen bg-gradient-to-b from-sky-100 to-slate-100 p-4 text-[#10213f] sm:p-6">
  <div className="mx-auto flex w-full min-w-0 max-w-[1400px] flex-col gap-5">
        {/* Page heading */}
        <header className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-sky-100 text-[#0f2750]">
            <GraduationCap size={26} />
          </span>
          <div>
            <h1 className="text-3xl font-bold">Teacher Dashboard</h1>
            <p className="text-sm text-slate-500">Manage your classes, students, and academic activities.</p>
          </div>
        </header>

        {/* Welcome banner */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0b1d3a] to-[#17335c] px-7 py-8 text-white">
          {bannerImage && (
            <img
              src={bannerImage}
              alt=""
              className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-3/5 object-cover [mask-image:linear-gradient(to_right,transparent,black_35%)] md:block"
            />
          )}
          <div className="relative">
            <p className="font-serif text-2xl">{greeting()},</p>
            <h2 className="my-1 font-serif text-4xl font-bold text-amber-400 sm:text-5xl">{name} 👋</h2>
            <p className="mt-3 text-lg">Here's what's happening at Elora International School today.</p>
          </div>
        </section>

        {/* Stat cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(({ label, value, icon: Icon, tone, note }) => (
            <div key={label} className={`flex items-center gap-4 rounded-2xl p-5 shadow-sm ${TONE[tone].card}`}>
              <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-xl ${TONE[tone].icon}`}>
                <Icon size={28} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{label}</p>
                <p className="text-3xl font-bold leading-tight">{value}</p>
                <div className="truncate text-sm text-slate-600">{note}</div>
              </div>
            </div>
          ))}
        </section>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* Today's schedule */}
          <section className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold">
                <CalendarDays size={20} /> Today's Schedule
              </h3>
              <span className="text-sm text-slate-500">{todayText}</span>
            </div>

            {SCHEDULE.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No classes scheduled for today.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {SCHEDULE.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-center gap-4 rounded-xl bg-slate-50 p-3">
                    <span className={`rounded-lg border-l-4 bg-white px-3 py-2 text-sm font-semibold shadow-sm ${SLOT[c.color].bar}`}>
                      {to12h(c.start)} – {to12h(c.end)}
                    </span>
                    <span className={`h-3 w-3 rounded-full ${SLOT[c.color].dot}`} />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold">{c.className}</p>
                      <p className="text-sm text-slate-500">{c.subject}</p>
                    </div>
                    <span className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm shadow-sm">
                      <DoorOpen size={16} /> {c.room}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="flex flex-col gap-5">
            {/* Quick actions */}
            <section className="rounded-2xl bg-white p-5 shadow-sm">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-bold">
                <Zap size={20} className="text-amber-500" /> Quick Actions
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {actions.map(({ label, icon: Icon, tone, to }) => (
                  <button
                    key={label}
                    onClick={() => navigate(to)}
                    className={`flex flex-col items-center gap-2 rounded-xl p-4 text-center text-sm font-semibold transition hover:-translate-y-0.5 hover:shadow-md ${TONE[tone].card}`}
                  >
                    <span className={TONE[tone].icon.split(" ")[1]}><Icon size={30} /></span>
                    {label}
                  </button>
                ))}
              </div>
            </section>

            {/* Recent announcements */}
            <section className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-lg font-bold">
                  <Megaphone size={20} className="text-amber-500" /> Recent Announcements
                </h3>
                <button
                  onClick={() => navigate("/teacher/announcements")}
                  className="flex items-center gap-1 text-sm font-semibold hover:text-amber-600"
                >
                  View All <ArrowRight size={16} />
                </button>
              </div>

              {ANNOUNCEMENTS.length === 0 ? (
                <p className="py-4 text-center text-sm text-slate-500">No announcements yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {ANNOUNCEMENTS.map((a) => (
                    <li key={a.id} className="flex items-center gap-3 py-3 text-sm">
                      <span className={`w-24 shrink-0 rounded-full px-3 py-1 text-center text-xs font-semibold ${TYPE_CHIP[a.type]}`}>
                        {a.type}
                      </span>
                      <span className="flex-1 font-medium">{a.title}</span>
                      <span className="shrink-0 text-slate-500">{a.date}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
