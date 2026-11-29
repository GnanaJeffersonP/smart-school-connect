import { useState, useEffect, useCallback } from "react";
import {
    ChevronLeft,
    ChevronRight,
    ArrowRight,
    BookOpen,
    ClipboardCheck,
    CalendarCheck,
    Trophy,
    GraduationCap,
    CalendarDays,
    ClipboardList,
    Bell,
} from "lucide-react";

import type1 from "../assets/type1.png";
import type2 from "../assets/type2.png";
import type3 from "../assets/type3.png";
import type4 from "../assets/type4.png";
import type5 from "../assets/type5.png";

// Image + caption shown at the bottom of the picture
const slides = [
    { src: type1, label: "School Entrance" },
    { src: type2, label: "Campus" },
    { src: type3, label: "Classrooms" },
    { src: type4, label: "Library" },
    { src: type5, label: "Playground" },
];

const stats = [
    { icon: BookOpen, value: "12", label: "Subjects" },
    { icon: ClipboardCheck, value: "5", label: "Assignments" },
    { icon: CalendarCheck, value: "98%", label: "Attendance" },
    { icon: Trophy, value: "A+", label: "Performance" },
];

const cards = [
    {
        icon: GraduationCap,
        title: "Class",
        value: "Grade XII",
        bg: "bg-blue-100",
        iconBg: "bg-blue-200",
        iconColor: "text-blue-700",
        titleColor: "text-blue-600",
    },
    {
        icon: CalendarDays,
        title: "Today's Classes",
        value: "6 Scheduled",
        bg: "bg-amber-50",
        iconBg: "bg-amber-100",
        iconColor: "text-amber-600",
        titleColor: "text-gray-700",
    },
    {
        icon: ClipboardList,
        title: "Pending Assignments",
        value: "2",
        bg: "bg-purple-100",
        iconBg: "bg-purple-200",
        iconColor: "text-purple-700",
        titleColor: "text-gray-700",
    },
    {
        icon: Bell,
        title: "New Announcements",
        value: "3",
        bg: "bg-green-100",
        iconBg: "bg-green-200",
        iconColor: "text-green-700",
        titleColor: "text-gray-700",
    },
];


const curve = { borderRadius: "18% 0 0 18% / 50% 0 0 50%" };

function WelcomeBanner({ student }) {
    const [current, setCurrent] = useState(0);

    // Jump to a RANDOM slide (never the one already showing)
    const goRandom = useCallback(() => {
        setCurrent((prev) => {
            let next;
            do {
                next = Math.floor(Math.random() * slides.length);
            } while (next === prev);
            return next;
        });
    }, []);

    const goNext = () => setCurrent((p) => (p + 1) % slides.length);
    const goPrev = () => setCurrent((p) => (p - 1 + slides.length) % slides.length);

    // Auto-change every 4 seconds. Resets the timer whenever the slide changes,
    // so clicking arrows/dots doesn't cause a double jump.
    useEffect(() => {
        const timer = setInterval(goRandom, 4000);
        return () => clearInterval(timer);
    }, [current, goRandom]);

    return (
        <div className="mt-3 mx-3">
            {/* ===== Banner ===== */}
            <div className="relative bg-gradient-to-br from-blue-950 via-blue-950 to-slate-900 rounded-3xl overflow-hidden flex flex-col md:flex-row md:h-80 shadow-lg">
                {/* Left side - text */}
                <div className="md:w-5/12 flex flex-col justify-center px-8 py-6 z-10">
                    <p className="text-white text-sm font-semibold tracking-[0.3em]">
                        WELCOME BACK,
                    </p>

                    <h1 className="text-yellow-300 text-4xl font-bold mt-2 font-serif">
                    {student.username}<span className="text-3xl">👋</span>
                    </h1>

                    <p className="text-blue-100 italic mt-3 text-base leading-relaxed max-w-sm">
                        Continue your learning journey, explore new opportunities, and
                        move closer to your goals.
                    </p>

                    <div>
                        <button className="mt-4 bg-amber-300 hover:bg-amber-400 transition text-blue-950 font-bold px-6 py-2.5 rounded-full inline-flex items-center gap-2 shadow-md">
                            Continue Learning
                            <ArrowRight size={18} />
                        </button>
                    </div>

                    {/* Stats row */}
                    <div className="flex items-center mt-5">
                        {stats.map((s, i) => (
                            <div
                                key={s.label}
                                className={`flex flex-col items-center text-white px-3 ${
                                    i !== 0 ? "border-l border-blue-400/40" : "pl-0"
                                }`}
                            >
                                <s.icon size={20} className="text-yellow-300 mb-1" />
                                <span className="font-bold text-sm leading-none">{s.value}</span>
                                <span className="text-[11px] text-blue-100 mt-0.5">
                                    {s.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right side - carousel (gold curved border) */}
                <div
                    className="md:w-7/12 h-64 md:h-full bg-gradient-to-b from-yellow-300 to-yellow-600 pl-1"
                    style={curve}
                >
                    <div className="relative w-full h-full overflow-hidden" style={curve}>
                        {/* Slides – all stacked, only the active one is visible (fade) */}
                        {slides.map((slide, i) => (
                            <img
                                key={i}
                                src={slide.src}
                                alt={slide.label}
                                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                                    i === current ? "opacity-100" : "opacity-0"
                                }`}
                            />
                        ))}

                        {/* Prev arrow */}
                        <button
                            onClick={goPrev}
                            aria-label="Previous image"
                            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white hover:bg-gray-100 rounded-full w-9 h-9 flex items-center justify-center shadow-md"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        {/* Next arrow */}
                        <button
                            onClick={goNext}
                            aria-label="Next image"
                            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white hover:bg-gray-100 rounded-full w-9 h-9 flex items-center justify-center shadow-md"
                        >
                            <ChevronRight size={20} />
                        </button>

                        {/* Dots + caption */}
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-black/40 backdrop-blur-sm rounded-full px-4 py-2">
                            <div className="flex gap-2">
                                {slides.map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrent(i)}
                                        aria-label={`Go to image ${i + 1}`}
                                        className={`w-3 h-3 rounded-full transition ${
                                            i === current ? "bg-yellow-300" : "bg-white/70"
                                        }`}
                                    />
                                ))}
                            </div>
                            <span className="w-px h-4 bg-yellow-300" />
                            <span className="text-white text-sm font-medium">
                                {slides[current].label}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ===== Summary cards ===== */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                {cards.map((c) => (
                    <div
                        key={c.title}
                        className={`${c.bg} rounded-2xl p-5 flex items-center gap-4 shadow-sm`}
                    >
                        <div
                            className={`${c.iconBg} ${c.iconColor} w-14 h-14 rounded-full flex items-center justify-center shrink-0`}
                        >
                            <c.icon size={26} />
                        </div>
                        <div>
                            <p className={`${c.titleColor} text-sm`}>{c.title}</p>
                            <p className="text-gray-900 font-bold text-lg">{c.value}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default WelcomeBanner;
