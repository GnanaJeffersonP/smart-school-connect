import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Home,
  Users,
  CreditCard,
  Info,
  Bell,
  ChevronDown,
  LogOut,
  CheckCheck,
  type LucideIcon,
} from "lucide-react";
import logo from "../assets/logo.png"; // adjust the path to your school logo

/* ---------- Menu ---------- */
interface NavItem { label: string; to: string; icon: LucideIcon; end?: boolean }

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", to: "/parent", icon: Home, end: true }, // "end": active only on exactly /parent
  { label: "My Child", to: "/parent/child", icon: Users },
  { label: "Fees", to: "/parent/fees", icon: CreditCard },
  { label: "About Us", to: "/parent/about", icon: Info },
];

/* ---------- Sample notifications (replace with real data later) ---------- */
interface Note { id: number; text: string; time: string; read: boolean }

const SAMPLE_NOTES: Note[] = [
  { id: 1, text: "Mid-Term results for Jefferson are published", time: "2 hours ago", read: false },
  { id: 2, text: "Fee reminder: Term 2 fees are due on Dec 5", time: "Yesterday", read: false },
  { id: 3, text: "Parent–Teacher meeting on Dec 10", time: "2 days ago", read: true },
];

/* Closes a dropdown when you click outside it or press Escape */
function useClickOutside(ref: { current: HTMLElement | null }, onOutside: () => void) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onOutside();
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  });
}

interface Props {
  parentName?: string;       // later: the signed-in parent's name
  photoUrl?: string;
  onSignOut?: () => void;    // authentication isn't built in here; connect your logout
}

export default function ParentNavbar({ parentName = "Mr. Benjamin P", photoUrl, onSignOut }: Props) {
  const navigate = useNavigate();
  const [open, setOpen] = useState<"notes" | "profile" | null>(null);
  const [notes, setNotes] = useState<Note[]>(SAMPLE_NOTES);
  const notesRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useClickOutside(notesRef, () => setOpen((o) => (o === "notes" ? null : o)));
  useClickOutside(profileRef, () => setOpen((o) => (o === "profile" ? null : o)));

  const unread = notes.filter((n) => !n.read).length;
  const initial = parentName.replace(/^(Mr|Mrs|Ms|Dr)\.?\s+/i, "").charAt(0).toUpperCase();

  const handleSignOut = () => {
    setOpen(null);
    if (onSignOut) onSignOut();
    else navigate("/login");
  };

  const Avatar = () =>
    photoUrl ? (
      <img src={photoUrl} alt="" className="h-11 w-11 rounded-full border-2 border-amber-300/70 object-cover" />
    ) : (
      <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-slate-200 to-slate-400 font-bold text-[#0a1a3a]">
        {initial}
      </span>
    );

  return (
    <header className="sticky top-0 z-50 border-b border-amber-300/20 bg-[#050d1f]/90 text-white shadow-[0_8px_30px_rgba(0,0,0,0.45)] backdrop-blur-xl">
      <div className="h-0.5 bg-gradient-to-r from-transparent via-amber-300 to-transparent" />

      {/* ---------- Top row ---------- */}
      <div className="mx-auto flex max-w-[1500px] items-center gap-4 px-4 py-3 sm:px-6">
        {/* School */}
        <NavLink to="/parent" className="flex shrink-0 items-center gap-3 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">
          <div className="flex h-12 w-12 items-center justify-center sm:h-14 sm:w-14">
            <img src={logo} alt="Elora logo" className="pointer-events-none h-full w-full origin-center scale-[1.7] object-contain" />
          </div>
          <div className="leading-none">
            <p className="font-serif text-2xl font-bold tracking-[0.1em] sm:text-3xl">ELORA</p>
            <p className="mt-1.5 hidden text-[10px] tracking-[0.3em] text-slate-300 sm:block">INTERNATIONAL SCHOOL</p>
          </div>
        </NavLink>

        <span className="hidden h-10 w-px bg-amber-300/30 md:block" />

        {/* Parent Portal title */}
        <div className="hidden items-center gap-3 md:flex">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-300/10 text-amber-300 ring-1 ring-amber-300/30">
            <Users size={24} />
          </span>
          <div className="leading-tight">
            <p className="text-lg font-bold">Parent Portal</p>
            <p className="hidden text-sm text-slate-300 lg:block">Stay connected with your child's academic journey</p>
          </div>
        </div>

        {/* Right side */}
        <div className="ml-auto flex items-center gap-3 sm:gap-4">
          {/* Notifications */}
          <div className="relative" ref={notesRef}>
            <button
              onClick={() => setOpen(open === "notes" ? null : "notes")}
              aria-label={`Notifications, ${unread} unread`}
              aria-expanded={open === "notes"}
              className="relative grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/5 text-slate-100 transition hover:border-amber-300/40 hover:bg-white/10 hover:text-amber-300 hover:shadow-[0_0_20px_-4px_rgba(251,191,36,0.6)]"
            >
              <Bell size={21} />
              {unread > 0 && <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border-2 border-[#050d1f] bg-red-500" />}
            </button>

            {open === "notes" && (
              <div className="absolute right-0 mt-3 w-80 max-w-[88vw] overflow-hidden rounded-2xl border border-white/10 bg-[#0a1630]/95 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                  <b>Notifications</b>
                  <button
                    onClick={() => setNotes((ns) => ns.map((n) => ({ ...n, read: true })))}
                    disabled={unread === 0}
                    className="flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-amber-300 disabled:opacity-40"
                  >
                    <CheckCheck size={14} /> Mark all read
                  </button>
                </div>
                <ul className="max-h-80 overflow-y-auto">
                  {notes.map((n) => (
                    <li key={n.id}>
                      <button
                        onClick={() => setNotes((ns) => ns.map((x) => (x.id === n.id ? { ...x, read: true } : x)))}
                        className={`flex w-full gap-3 px-4 py-3 text-left text-sm transition hover:bg-white/5 ${n.read ? "" : "bg-amber-300/5"}`}
                      >
                        <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-amber-300"}`} />
                        <span>
                          <span className="block text-slate-100">{n.text}</span>
                          <small className="text-slate-400">{n.time}</small>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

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
                <span className="block text-sm font-bold">{parentName}</span>
                <span className="block text-xs text-slate-300">Parent</span>
              </span>
              <ChevronDown size={18} className={`text-slate-300 transition-transform ${open === "profile" ? "rotate-180" : ""}`} />
            </button>

            {open === "profile" && (
              <div role="menu" className="absolute right-0 mt-3 w-60 overflow-hidden rounded-2xl border border-white/10 bg-[#0a1630]/95 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center gap-3 border-b border-white/10 px-4 py-4">
                  <Avatar />
                  <div className="min-w-0">
                    <p className="truncate font-bold">{parentName}</p>
                    <p className="text-xs text-amber-300">Parent account</p>
                  </div>
                </div>
                <button
                  role="menuitem"
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold text-red-300 transition hover:bg-red-500/10"
                >
                  <LogOut size={18} /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ---------- Navigation row (scrolls sideways on small screens) ---------- */}
      <nav aria-label="Parent portal navigation" className="border-t border-white/10 bg-black/20">
        <ul className="mx-auto flex max-w-[1500px] items-center gap-2 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] sm:justify-center sm:px-6 [&::-webkit-scrollbar]:hidden">
          {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
            <li key={to} className="shrink-0">
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-[15px] font-semibold transition duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                    isActive
                      ? "bg-gradient-to-b from-amber-300 to-amber-500 text-[#0a1a3a] shadow-[0_0_22px_rgba(251,191,36,0.4)]"
                      : "text-slate-200 hover:-translate-y-0.5 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
