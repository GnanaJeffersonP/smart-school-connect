import { useState, useEffect, useRef } from "react";
import logo from "../assets/logo.png";
import { useNavigate, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import auth from "../firebase.js";

/* ---------- Icons (inline SVG, consistent stroke style) ---------- */
const Icon = ({ children }) => (
    <svg
        viewBox="0 0 24 24"
        className="h-5 w-5 shrink-0 xl:h-[22px] xl:w-[22px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        {children}
    </svg>
);

const icons = {
    Dashboard: (
        <Icon>
            <rect x="3" y="3" width="7" height="9" rx="1.5" />
            <rect x="14" y="3" width="7" height="5" rx="1.5" />
            <rect x="14" y="12" width="7" height="9" rx="1.5" />
            <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </Icon>
    ),
    "My Profile": (
        <Icon>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
        </Icon>
    ),
    Attendance: (
        <Icon>
            <rect x="3" y="4" width="18" height="17" rx="2" />
            <path d="M8 2v4M16 2v4M3 10h18M9 15l2 2 4-4" />
        </Icon>
    ),
    Timetable: (
        <Icon>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </Icon>
    ),
    Assignments: (
        <Icon>
            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
            <path d="M14 3v5h5M9 13h6M9 17h6" />
        </Icon>
    ),
    Examinations: (
        <Icon>
            <path d="M12 3 2 8l10 5 10-5z" />
            <path d="M6 10.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5" />
        </Icon>
    ),
    Announcements: (
        <Icon>
            <path d="M3 11v2a1 1 0 0 0 1 1h3l7 4V6L7 10H4a1 1 0 0 0-1 1z" />
            <path d="M18 8a5 5 0 0 1 0 8" />
        </Icon>
    ),
};

const BellIcon = () => (
    <svg
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" />
        <path d="M10.3 20a1.9 1.9 0 0 0 3.4 0" />
    </svg>
);

const Chevron = ({ open }) => (
    <svg
        viewBox="0 0 24 24"
        className={`h-5 w-5 text-white/70 transition-transform duration-200 ${
            open ? "rotate-180" : ""
        }`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <path d="m6 9 6 6 6-6" />
    </svg>
);

/* ---------- Data ---------- */
const navItems = [
    "Dashboard",
    "My Profile",
    "Attendance",
    "Timetable",
    "Assignments",
    "Examinations",
    "Announcements",
];

// Which URL each nav item opens.
// Add the others here when you create those pages.
const routes = {
    Dashboard: "/student",
    "My Profile": "/student/profile",
    "Attendance": "/student/attendance",
  "Timetable": "/student/timetable",
  "Assignments": "/student/assignments",
  "Examinations": "/student/examinations",
  "Announcements": "/student/announcements",
};



const quotes = [
    { text: "Education is the most powerful weapon which you can use to change the world.", author: "Nelson Mandela" },
    { text: "The expert in anything was once a beginner.", author: "Helen Hayes" },
    { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
    { text: "Genius is one percent inspiration and ninety-nine percent perspiration.", author: "Thomas Edison" },
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "It always seems impossible until it’s done.", author: "Nelson Mandela" },
    { text: "Small steps every day lead to big results.", author: "" },
    { text: "Don’t watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
    { text: "Your effort today is the confidence you carry into tomorrow’s exam.", author: "" },
    { text: "Mistakes are proof that you are trying.", author: "" },
];

function Navbar({student}) {
    const navigate = useNavigate();
    const location = useLocation();

    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const profileRef = useRef(null);

    // Active tab is worked out from the URL, so it stays correct
    // when the page changes (the navbar itself never reloads).
    const activeItem =
        Object.keys(routes).find((name) => routes[name] === location.pathname) ||
        "Dashboard";

    // Go to the page for a nav item
    const goTo = (name) => {
        if (routes[name]) navigate(routes[name]);
    };

    // Random motivational quote that fades out and in every 8 seconds
    const [quoteIndex, setQuoteIndex] = useState(() =>
        Math.floor(Math.random() * quotes.length)
    );
    const [quoteVisible, setQuoteVisible] = useState(true);

    useEffect(() => {
        let swapTimer;
        const interval = setInterval(() => {
            setQuoteVisible(false);
            swapTimer = setTimeout(() => {
                setQuoteIndex((prev) => {
                    let next;
                    do {
                        next = Math.floor(Math.random() * quotes.length);
                    } while (next === prev);
                    return next;
                });
                setQuoteVisible(true);
            }, 500);
        }, 8000);

        return () => {
            clearInterval(interval);
            clearTimeout(swapTimer);
        };
    }, []);

    const quote = quotes[quoteIndex];

    // Close the profile dropdown when clicking outside it
    useEffect(() => {
        const handler = (e) => {
            if (profileRef.current && !profileRef.current.contains(e.target)) {
                setProfileOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const focusRing =
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#102A43]";

        

const handleLogout = () => {
  signOut(auth)
    .then(() => {
      navigate("/login", { replace: true });
    })
    .catch((error) => {
      console.error("Logout failed:", error);
    });
};

    return (
        <header className="sticky top-0 z-50 w-full bg-[#102A43] text-white shadow-xl shadow-black/25">
            {/* Thin gold accent line */}
            <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#F5C76B] to-transparent" />

            {/* ---------- Top tier: brand + notifications + profile ---------- */}
            <div className="mx-auto flex h-[88px] max-w-[1600px] items-center justify-between gap-6 px-4 sm:px-8 lg:h-[96px]">
                {/* Brand */}
                <a href="/" className={`flex shrink-0 items-center gap-4 rounded-md ${focusRing}`}>
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center sm:h-16 sm:w-16 lg:h-[72px] lg:w-[72px]">
                        <img
                            src={logo}
                            alt="Elora logo"
                            className="pointer-events-none h-full w-full origin-center scale-[1.9] object-contain"
                        />
                    </div>
                    <div className="leading-none">
                        <h1 className="font-serif text-3xl font-bold tracking-[0.08em] text-white sm:text-4xl lg:text-[2.5rem]">
                            ELORA
                        </h1>
                        <p className="mt-2 whitespace-nowrap text-[10px] tracking-[0.3em] text-white/75 sm:text-xs lg:text-[13px]">
                            INTERNATIONAL SCHOOL
                        </p>
                    </div>
                </a>

                {/* Motivational quote (fills the middle space) */}
                <div className="hidden min-w-0 flex-1 justify-center px-4 xl:flex">
                    <figure
                        aria-live="off"
                        className={`max-w-xl border-l-2 border-[#F5C76B] pl-5 transition-all duration-500 motion-reduce:transition-none ${
                            quoteVisible ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
                        }`}
                    >
                        <blockquote className="font-serif text-lg italic leading-snug text-white/90 2xl:text-xl">
                            “{quote.text}”
                        </blockquote>
                        {quote.author && (
                            <figcaption className="mt-1.5 text-sm font-semibold text-[#F5C76B]">
                                {quote.author}
                            </figcaption>
                        )}
                    </figure>
                </div>

                {/* Right side (desktop) */}
                <div className="hidden shrink-0 items-center gap-5 lg:flex">
                    <button
                        aria-label="Notifications, you have unread items"
                        className={`relative flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-white/85 transition hover:bg-white/10 hover:text-[#F5C76B] ${focusRing}`}
                    >
                        <BellIcon />
                        <span className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full border-2 border-[#102A43] bg-red-500" />
                    </button>

                    <span className="h-10 w-px bg-white/15" aria-hidden="true" />

                    <div className="relative" ref={profileRef}>
                        <button
                            onClick={() => setProfileOpen(!profileOpen)}
                            aria-haspopup="menu"
                            aria-expanded={profileOpen}
                            className={`flex items-center gap-3.5 rounded-full py-1.5 pl-1.5 pr-4 transition hover:bg-white/10 ${focusRing}`}
                        >
                           
                            <div className="text-left leading-tight">
                                <p className="whitespace-nowrap text-lg font-bold">{student?.username ||"Student"}</p>
                                <p className="whitespace-nowrap text-sm text-white/70">
                                    {student.role}
                                </p>
                            </div>
                            <Chevron open={profileOpen} />
                        </button>

                        {profileOpen && (
                            <div
                                role="menu"
                                className="absolute right-0 mt-3 w-56 overflow-hidden rounded-xl border border-white/10 bg-[#0d2235] py-1.5 shadow-2xl shadow-black/40"
                            >
                              
{["View profile", "Settings", "Sign out"].map((label) => (
    <button
        key={label}
        role="menuitem"
        onClick={() => {
            setProfileOpen(false);

            if (label === "View profile") {
                goTo("My Profile");
            }

            if (label === "Settings") {
                navigate("/student/settings");
            }

            if (label === "Sign out") {
                handleLogout();
            }
        }}
        className="block w-full px-5 py-3 text-left text-base text-white/85 transition hover:bg-white/10 hover:text-[#F5C76B] focus:bg-white/10 focus:outline-none"
    >
        {label}
    </button>
))}

                            </div>
                        )}
                    </div>
                </div>

                {/* Mobile / tablet toggle */}
                <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                    className={`flex h-12 w-12 items-center justify-center rounded-lg text-[#F5C76B] transition hover:bg-white/10 lg:hidden ${focusRing}`}
                >
                    <svg
                        viewBox="0 0 24 24"
                        className="h-7 w-7"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        {menuOpen ? (
                            <path d="M6 6l12 12M18 6 6 18" />
                        ) : (
                            <path d="M4 7h16M4 12h16M4 17h16" />
                        )}
                    </svg>
                </button>
            </div>

            {/* ---------- Bottom tier: main links (desktop) ---------- */}
            <nav
                aria-label="Main navigation"
                className="hidden border-t border-white/10 bg-[#0d2235] lg:block"
            >
                <ul className="mx-auto flex max-w-[1600px] items-center justify-center gap-2 px-8 py-3 xl:gap-3">
                    {navItems.map((name) => {
                        const active = activeItem === name;
                        return (
                            <li key={name}>
                                <button
                                    onClick={() => goTo(name)}
                                    aria-current={active ? "page" : undefined}
                                    className={`flex items-center gap-2.5 whitespace-nowrap rounded-full px-4 py-3 text-[15px] font-semibold transition-colors duration-200 xl:px-6 xl:text-base ${focusRing} ${
                                        active
                                            ? "bg-[#F5C76B] text-[#102A43] shadow-md shadow-black/30"
                                            : "text-white/85 hover:bg-white/10 hover:text-white"
                                    }`}
                                >
                                    {icons[name]}
                                    {name}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* ---------- Mobile / tablet menu ---------- */}
            {menuOpen && (
                <div className="border-t border-white/10 bg-[#0d2235] px-4 pb-5 pt-4 sm:px-8 lg:hidden">
                    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {navItems.map((name) => {
                            const active = activeItem === name;
                            return (
                                <li key={name}>
                                    <button
                                        onClick={() => {
                                            goTo(name);
                                            setMenuOpen(false);
                                        }}
                                        aria-current={active ? "page" : undefined}
                                        className={`flex w-full items-center gap-3 rounded-xl px-5 py-3.5 text-base font-semibold transition ${focusRing} ${
                                            active
                                                ? "bg-[#F5C76B] text-[#102A43]"
                                                : "text-white/90 hover:bg-white/10"
                                        }`}
                                    >
                                        {icons[name]}
                                        {name}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                        <div className="flex items-center gap-3">
                           
                            <div className="leading-tight">
                                <p className="text-base font-bold">{student.username ||"student"}</p>
                                <p className="text-sm text-white/70">{student.role}</p>
                            </div>
                        </div>

                        <button
                            aria-label="Notifications, you have unread items"
                            className={`relative flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-white/85 hover:text-[#F5C76B] ${focusRing}`}
                        >
                            <BellIcon />
                            <span className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full border-2 border-[#102A43] bg-red-500" />
                        </button>
                    </div>
                </div>
            )}
        </header>
    );
}

export default Navbar;
