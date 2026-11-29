import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { GraduationCap, type LucideIcon } from "lucide-react";
import type { ClassSlot, Tone, UpdateItem } from "./dashboardData";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

import type1 from "../assets/type1.png";
import type2 from "../assets/type2.png";
import type3 from "../assets/type3.png";
import type4 from "../assets/type4.png";
import type5 from "../assets/type5.png";

/* Colors for each tone. Class names are written out in full so Tailwind can find them. */
const TONES: Record<Tone, { card: string; glow: string; icon: string }> = {
  green: {
    card: "border-emerald-400/30 bg-gradient-to-br from-emerald-500/20 to-emerald-950/10",
    glow: "hover:shadow-[0_0_32px_-6px_rgba(52,211,153,0.55)]",
    icon: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/30",
  },
  purple: {
    card: "border-violet-400/30 bg-gradient-to-br from-violet-500/20 to-violet-950/10",
    glow: "hover:shadow-[0_0_32px_-6px_rgba(167,139,250,0.55)]",
    icon: "bg-violet-400/15 text-violet-300 ring-violet-400/30",
  },
  blue: {
    card: "border-sky-400/30 bg-gradient-to-br from-sky-500/20 to-sky-950/10",
    glow: "hover:shadow-[0_0_32px_-6px_rgba(56,189,248,0.55)]",
    icon: "bg-sky-400/15 text-sky-300 ring-sky-400/30",
  },
  gold: {
    card: "border-amber-300/30 bg-gradient-to-br from-amber-400/20 to-amber-950/10",
    glow: "hover:shadow-[0_0_32px_-6px_rgba(251,191,36,0.55)]",
    icon: "bg-amber-300/15 text-amber-300 ring-amber-300/30",
  },
};

/* ---------- Glass card wrapper + section title ---------- */
export function GlassCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-lg shadow-black/20 backdrop-blur-md ${className}`}>
      {children}
    </section>
  );
}

export function SectionTitle({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <h2 className="mb-4 flex items-center gap-2.5 text-lg font-bold text-white">
      <Icon size={20} className="text-amber-300" />
      {children}
    </h2>
  );
}

/* ---------- Welcome banner with sliding image carousel ---------- */

const slides = [
  { src: type1, label: "School Entrance" },
  { src: type2, label: "Campus" },
  { src: type3, label: "Classrooms" },
  { src: type4, label: "Library" },
  { src: type5, label: "Playground" },
];

interface BannerProps {
  name: string;
  classLabel: string;
  image?: string;
}

export function WelcomeBanner({ name, classLabel }: BannerProps) {
  const [current, setCurrent] = useState(0);

  const goNext = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const goPrev = () => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  // Automatically slide every 4 seconds
  useEffect(() => {
    const timer = setInterval(goNext, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0a1a3a] via-[#102a43] to-[#040a17] shadow-xl shadow-black/30">
      <div className="flex flex-col md:flex-row md:min-h-[320px]">

        {/* LEFT: Welcome section */}
        <div className="relative z-10 flex flex-col justify-center px-6 py-8 sm:px-10 md:w-5/12">
          <p className="text-sm font-semibold tracking-[0.3em] text-slate-200">
            WELCOME BACK,
          </p>

          <h1 className="mt-2 text-4xl font-extrabold text-amber-300 sm:text-5xl">
            {name}
            <span className="ml-2 inline-block animate-pulse">👋</span>
          </h1>

          <p className="mt-3 text-slate-300">
            {classLabel}
          </p>

          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300 sm:text-base">
            Continue your learning journey, explore new opportunities, and move
            closer to your goals.
          </p>

          <Link
            to="/student/assignments"
            className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-amber-300 px-6 py-3 font-bold text-[#0a1a3a] shadow-md transition hover:bg-amber-400 hover:-translate-y-0.5"
          >
            Continue Learning
            <ArrowRight size={18} />
          </Link>

          <span className="mt-5 block h-1 w-16 rounded-full bg-amber-300" />
        </div>

        {/* RIGHT: SLIDING CAROUSEL */}
        <div className="relative h-64 overflow-hidden md:h-auto md:min-h-[320px] md:w-7/12">
          {/* Gold curved border */}
          <div className="absolute inset-0 z-10 border-l-4 border-amber-300 md:[border-radius:80px_0_0_80px]" />

          {/* Slide track */}
          <div
            className="flex h-full transition-transform duration-700 ease-in-out"
            style={{
              transform: `translateX(-${current * 100}%)`,
            }}
          >
            {slides.map((slide, index) => (
              <div
                key={index}
                className="relative h-full min-w-full"
              >
                <img
                  src={slide.src}
                  alt={slide.label}
                  className="h-full w-full object-cover"
                />

                {/* Image overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#061326]/70 via-transparent to-transparent" />
              </div>
            ))}
          </div>

          {/* Previous button */}
          <button
            onClick={goPrev}
            aria-label="Previous image"
            className="absolute left-4 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0a1a3a] shadow-lg transition hover:scale-110 hover:bg-white"
          >
            <ChevronLeft size={22} />
          </button>

          {/* Next button */}
          <button
            onClick={goNext}
            aria-label="Next image"
            className="absolute right-4 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0a1a3a] shadow-lg transition hover:scale-110 hover:bg-white"
          >
            <ChevronRight size={22} />
          </button>

          {/* Caption + dots */}
          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full bg-black/45 px-4 py-2 backdrop-blur-md">
            <div className="flex gap-2">
              {slides.map((slide, index) => (
                <button
                  key={index}
                  onClick={() => setCurrent(index)}
                  aria-label={`Go to image ${index + 1}`}
                  className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                    index === current
                      ? "scale-125 bg-amber-300"
                      : "bg-white/70 hover:bg-white"
                  }`}
                />
              ))}
            </div>

            <span className="h-4 w-px bg-amber-300" />

            <span className="text-sm font-medium text-white">
              {slides[current].label}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
/* ---------- Summary card ---------- */
export function StatCard({ label, value, icon: Icon, tone }: { label: string; value: string; icon: LucideIcon; tone: Tone }) {
  const t = TONES[tone];
  return (
    <div className={`flex flex-col items-center gap-2 rounded-2xl border px-3 py-5 text-center shadow-lg shadow-black/20 transition duration-300 hover:-translate-y-1 ${t.card} ${t.glow}`}>
      <span className={`grid h-11 w-11 place-items-center rounded-xl ring-1 ${t.icon}`}>
        <Icon size={22} />
      </span>
      <b className="text-3xl font-bold leading-none text-white">{value}</b>
      <span className="text-sm text-slate-200">{label}</span>
    </div>
  );
}

/* ---------- Quick access card ---------- */
export function QuickAccessCard({ label, to, icon: Icon, tone }: { label: string; to: string; icon: LucideIcon; tone: Tone }) {
  const t = TONES[tone];
  return (
    <Link
      to={to}
      className="group flex flex-col items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-2 py-4 text-center text-sm font-medium text-slate-100 transition duration-300 hover:-translate-y-1 hover:border-amber-300/40 hover:bg-white/[0.08] hover:shadow-[0_0_28px_-8px_rgba(251,191,36,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
    >
      <span className={`grid h-11 w-11 place-items-center rounded-xl ring-1 transition duration-300 group-hover:scale-110 ${t.icon}`}>
        <Icon size={22} />
      </span>
      {label}
    </Link>
  );
}

/* ---------- Recent update row ---------- */
export function UpdateRow({ item }: { item: UpdateItem }) {
  const t = TONES[item.tone];
  const Icon = item.icon;
  return (
    <li className="flex items-center gap-3 rounded-xl px-2 py-3 transition hover:bg-white/[0.05]">
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ${t.icon}`}>
        <Icon size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-white">{item.title}</span>
        <span className="block truncate text-sm text-slate-400">{item.detail}</span>
      </span>
      <span className="shrink-0 text-xs text-slate-400">{item.date}</span>
    </li>
  );
}

/* ---------- Today's schedule (vertical timeline) ---------- */
const nowHHMM = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export function ScheduleTimeline({ slots }: { slots: ClassSlot[] }) {
  const nextId = slots.find((s) => s.start > nowHHMM())?.id; // the next class still to come today

  return (
    <ol className="relative flex flex-col gap-3">
      {/* the vertical line */}
      <span aria-hidden className="absolute bottom-4 left-[5.06rem] top-4 w-px bg-gradient-to-b from-amber-300/70 to-amber-300/10" />

      {slots.map((s) => {
        const isNext = s.id === nextId;
        return (
          <li key={s.id} className="flex items-center gap-3">
            <span className="w-16 shrink-0 text-xs font-semibold text-slate-200">{s.time}</span>
            <span
              className={`relative z-10 h-2.5 w-2.5 shrink-0 rounded-full bg-amber-300 ${
                isNext ? "ring-4 ring-amber-300/30 shadow-[0_0_12px_rgba(251,191,36,0.9)]" : ""
              }`}
            />
            <span
              className={`flex flex-1 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm transition hover:border-amber-300/40 ${
                isNext ? "border-amber-300/40 bg-amber-300/10 text-white" : "border-white/10 bg-white/[0.05] text-slate-100"
              }`}
            >
              {s.subject}
              {isNext && <em className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-bold not-italic text-[#0a1a3a]">NEXT</em>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
