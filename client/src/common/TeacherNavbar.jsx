import { useState, useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Home,
  ClipboardList,
  Layers,
  Megaphone,
  Clock,
  Bell,
  ChevronDown,
  Menu,
  X,
  LogOut,
  CheckCheck,
  CalendarCheck,
  Users,
} from "lucide-react";
import logo from "../assets/logo.png";      // adjust the path to your logo
import { useAuth } from "../AuthContext";
import { signOut } from "firebase/auth";
import auth from "../firebase";

/* The menu. To add a page, add one line here (and a route in App.jsx).
   For example:  { label: "Attendance", to: "/teacher/attendance", icon: CalendarCheck } */
const NAV_ITEMS = [
  { label: "Dashboard", to: "/teacher", icon: Home, end: true },
  { label: "Assignments", to: "/teacher/assignments", icon: ClipboardList },
  { label: "Timetable", to: "/teacher/timetable", icon: Clock },
  { label: "Examinations", to: "/teacher/examinations", icon: Layers },
  { label: "Attendance", to: "/teacher/attendance", icon: CalendarCheck },
  { label: "Announcements", to: "/teacher/announcements", icon: Megaphone },
  { label: "Parent Linking", to: "/teacher/parent-linking", icon: Users },
];
// Sample notifications. Replace with real data from your database later.
const SAMPLE_NOTES = [
  { id: 1, text: "3 students submitted “Linear Programming – Worksheet”", time: "10 min ago", to: "/teacher/assignments", read: false },
  { id: 2, text: "Term 1 Examination marks are ready to publish", time: "1 hr ago", to: "/teacher/examinations", read: false },
  { id: 3, text: "School Meeting – Monday at 10 AM", time: "Yesterday", to: "/teacher/announcements", read: true },
];

/* Closes a dropdown when you click outside it or press Escape */
function useClickOutside(ref, onOutside) {
  useEffect(() => {
    const onClick = (e) => ref.current && !ref.current.contains(e.target) && onOutside();
    const onKey = (e) => e.key === "Escape" && onOutside();
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  });
}

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

export default function TeacherNavbar() {
  const navigate = useNavigate();
const { user, profile } = useAuth();

  const [open, setOpen] = useState(null);          // which dropdown is open: "notes" | "profile" | null
  const [menuOpen, setMenuOpen] = useState(false); // mobile menu
  const [scrolled, setScrolled] = useState(false);
  const [notes, setNotes] = useState(SAMPLE_NOTES);

  const notesRef = useRef(null);
  const profileRef = useRef(null);
  useClickOutside(notesRef, () => setOpen((o) => (o === "notes" ? null : o)));
  useClickOutside(profileRef, () => setOpen((o) => (o === "profile" ? null : o)));

  // Stronger shadow once the page is scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const unread = notes.filter((n) => !n.read).length;
  const title = profile?.title || "";                       // e.g. "Mr."
  const firstName =
  profile?.username ||
  user?.displayName ||
  user?.email?.split("@")[0] ||
  "Teacher";
  const displayName = `${title ? title + " " : ""}${firstName}`;
  const initial = firstName.charAt(0).toUpperCase();

  const markAllRead = () => setNotes((ns) => ns.map((n) => ({ ...n, read: true })));
  const openNote = (note) => {
    setNotes((ns) => ns.map((n) => (n.id === note.id ? { ...n, read: true } : n)));
    setOpen(null);
    navigate(note.to);
  };

const handleLogout = () => {
  signOut(auth)
    .then(() => {
      setOpen(null);
      navigate("/login", { replace: true });
    })
    .catch((error) => {
      console.error("Logout Error:", error.message);
      alert("Could not sign out. Please try again.");
    });
};

  const Avatar = ({ size = "h-10 w-10" }) =>
    user?.photoURL ? (
      <img src={user.photo} alt="" className={`${size} rounded-full border-2 border-amber-400 object-cover`} />
    ) : (
      <span className={`${size} grid place-items-center rounded-full bg-gradient-to-b from-amber-300 to-amber-500 font-bold text-[#0b1d3a]`}>
        {initial}
      </span>
    );

  // Menu link style: gold pill when active
  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-[15px] font-semibold transition ${
      isActive
        ? "bg-gradient-to-b from-amber-300 to-amber-500 text-[#0b1d3a] shadow-md"
        : "text-white/85 hover:-translate-y-0.5 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <header className={`sticky top-0 z-50 bg-[#0b1d3a] text-white transition-shadow ${scrolled ? "shadow-xl shadow-black/30" : "shadow-md"}`}>
      {/* thin gold line on top */}
      <div className="h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

      <div className="mx-auto flex h-[88px] max-w-[1500px] items-center gap-6 px-4 sm:px-6">
        {/* Brand */}
        <NavLink to="/teacher" className="flex shrink-0 items-center gap-3">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center sm:h-[72px] sm:w-[72px]">
            <img src={logo} alt="Elora logo" className="pointer-events-none h-full w-full origin-center scale-[1.7] object-contain" />
          </div>
          <div className="leading-tight">
            <p className="text-lg font-bold sm:text-xl">Elora International School</p>
            <p className="text-sm text-white/70">Teacher Portal</p>
          </div>
        </NavLink>

        <span className="hidden h-9 w-px bg-white/20 lg:block" />

        {/* Menu (desktop) */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1.5 lg:flex">
          {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>

        {/* Right side */}
        <div className="ml-auto flex items-center gap-3 sm:gap-4">
          {/* Notifications */}
          <div className="relative" ref={notesRef}>
            <button
              onClick={() => setOpen(open === "notes" ? null : "notes")}
              aria-label={`Notifications, ${unread} unread`}
              aria-expanded={open === "notes"}
              className="relative grid h-11 w-11 place-items-center rounded-full bg-white/5 text-white/90 transition hover:bg-white/15 hover:text-amber-300"
            >
              <Bell size={22} className={unread ? "origin-top animate-pulse" : ""} />
              {unread > 0 && <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border-2 border-[#0b1d3a] bg-red-500" />}
            </button>

            {open === "notes" && (
              <div className="absolute right-0 mt-3 w-80 max-w-[85vw] overflow-hidden rounded-2xl bg-white text-[#10213f] shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <b>Notifications {unread > 0 && <span className="ml-1 rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">{unread} new</span>}</b>
                  <button onClick={markAllRead} disabled={unread === 0} className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#0b1d3a] disabled:opacity-40">
                    <CheckCheck size={14} /> Mark all read
                  </button>
                </div>
                {notes.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-slate-500">You're all caught up 🎉</p>
                ) : (
                  <ul className="max-h-80 overflow-y-auto">
                    {notes.map((n) => (
                      <li key={n.id}>
                        <button onClick={() => openNote(n)} className={`flex w-full gap-3 px-4 py-3 text-left text-sm hover:bg-slate-50 ${n.read ? "" : "bg-amber-50"}`}>
                          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-amber-500"}`} />
                          <span>
                            <span className="block">{n.text}</span>
                            <small className="text-slate-500">{n.time}</small>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <span className="hidden h-9 w-px bg-white/20 sm:block" />

          {/* Profile */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setOpen(open === "profile" ? null : "profile")}
              aria-haspopup="menu"
              aria-expanded={open === "profile"}
              className="flex items-center gap-3 rounded-full py-1 pl-1 pr-2 transition hover:bg-white/10 sm:pr-3"
            >
              <Avatar />
              <span className="hidden text-left leading-tight sm:block">
                <span className="block text-sm font-bold">{displayName}</span>
                <span className="block text-xs text-white/70">Teacher</span>
              </span>
              <ChevronDown size={18} className={`text-white/70 transition-transform ${open === "profile" ? "rotate-180" : ""}`} />
            </button>

            {open === "profile" && (
              <div role="menu" className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl bg-white text-[#10213f] shadow-2xl">
                <div className="flex items-center gap-3 bg-gradient-to-r from-[#0b1d3a] to-[#17335c] px-4 py-4 text-white">
                  <Avatar size="h-12 w-12" />
                  <div className="min-w-0">
                    <p className="text-xs text-amber-300">{greeting()},</p>
                    <p className="truncate font-bold">{displayName}</p>
                    <p className="truncate text-xs text-white/70">{user?.email}</p>
                  </div>
                </div>
                <p className="px-4 pt-3 text-xs text-slate-500">
                  {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                </p>
                <button role="menuitem" onClick={handleLogout} className="mt-1 flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50">
                  <LogOut size={18} /> Sign out
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className="grid h-11 w-11 place-items-center rounded-lg text-amber-300 hover:bg-white/10 lg:hidden"
          >
            {menuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* Menu (mobile) */}
      {menuOpen && (
        <nav className="border-t border-white/10 bg-[#091730] px-4 pb-4 pt-3 lg:hidden">
          <ul className="grid gap-2 sm:grid-cols-2">
            {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
              <li key={to}>
                <NavLink to={to} end={end} onClick={() => setMenuOpen(false)} className={linkClass}>
                  <Icon size={18} /> {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
