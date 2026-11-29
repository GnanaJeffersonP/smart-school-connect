import type { ReactNode } from "react";
import { AlertTriangle, ArrowRight, FlaskConical, Inbox, RefreshCw, type LucideIcon } from "lucide-react";

/* Reusable pieces for every Parent Portal page.
   Colors: navy #050d1f / #0a1a3a, gold #F5C76B / #D4AF37. */

export type Tone = "green" | "red" | "amber" | "violet" | "sky" | "gold" | "slate";

export const TONE: Record<Tone, { pill: string; icon: string; tile: string }> = {
  green: {
    pill: "bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-400/30",
    icon: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/30",
    tile: "border-emerald-400/30 bg-gradient-to-br from-emerald-500/20 to-emerald-950/20 hover:shadow-[0_0_30px_-8px_rgba(52,211,153,0.55)]",
  },
  red: {
    pill: "bg-red-400/15 text-red-200 ring-1 ring-red-400/30",
    icon: "bg-red-400/15 text-red-300 ring-red-400/30",
    tile: "border-red-400/30 bg-gradient-to-br from-red-500/20 to-red-950/20 hover:shadow-[0_0_30px_-8px_rgba(248,113,113,0.55)]",
  },
  amber: {
    pill: "bg-amber-400/15 text-amber-200 ring-1 ring-amber-400/30",
    icon: "bg-amber-400/15 text-amber-300 ring-amber-400/30",
    tile: "border-amber-300/30 bg-gradient-to-br from-amber-400/20 to-amber-950/20 hover:shadow-[0_0_30px_-8px_rgba(251,191,36,0.55)]",
  },
  violet: {
    pill: "bg-violet-400/15 text-violet-200 ring-1 ring-violet-400/30",
    icon: "bg-violet-400/15 text-violet-300 ring-violet-400/30",
    tile: "border-violet-400/30 bg-gradient-to-br from-violet-500/20 to-violet-950/20 hover:shadow-[0_0_30px_-8px_rgba(167,139,250,0.55)]",
  },
  sky: {
    pill: "bg-sky-400/15 text-sky-200 ring-1 ring-sky-400/30",
    icon: "bg-sky-400/15 text-sky-300 ring-sky-400/30",
    tile: "border-sky-400/30 bg-gradient-to-br from-sky-500/20 to-sky-950/20 hover:shadow-[0_0_30px_-8px_rgba(56,189,248,0.55)]",
  },
  gold: {
    pill: "bg-[#F5C76B]/15 text-[#F5C76B] ring-1 ring-[#F5C76B]/30",
    icon: "bg-[#F5C76B]/15 text-[#F5C76B] ring-[#F5C76B]/30",
    tile: "border-[#F5C76B]/30 bg-gradient-to-br from-[#F5C76B]/20 to-[#D4AF37]/5 hover:shadow-[0_0_30px_-8px_rgba(245,199,107,0.55)]",
  },
  slate: {
    pill: "bg-white/10 text-slate-200 ring-1 ring-white/15",
    icon: "bg-white/10 text-slate-300 ring-white/15",
    tile: "border-white/15 bg-white/5",
  },
};

/* ---------- formatting ---------- */
export function formatDate(iso: string): string {
  const d = new Date(iso.length === 10 ? `${iso}T00:00` : iso); // date-only strings are read as local time
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export const formatMoney = (amount: number): string => `₹${amount.toLocaleString("en-IN")}`;

/* ---------- page frame ---------- */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#0a1a3a] to-[#050d1f] text-white">
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#D4AF37]/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-indigo-600/15 blur-3xl" />
      <div className="relative mx-auto flex max-w-[1400px] flex-col gap-5 px-4 py-6 sm:px-6">{children}</div>
    </div>
  );
}

export function PageHeader({ icon: Icon, title, subtitle, children }: { icon: LucideIcon; title: string; subtitle: string; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#F5C76B]/10 text-[#F5C76B] shadow-[0_0_24px_-6px_rgba(245,199,107,0.5)] ring-1 ring-[#F5C76B]/30">
          <Icon size={28} />
        </span>
        <div>
          <h1 className="font-serif text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="mt-0.5 text-slate-300">{subtitle}</p>
        </div>
      </div>
      {children}
    </header>
  );
}

export function GlassCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-[#F5C76B]/20 bg-white/[0.04] p-5 shadow-lg shadow-black/30 backdrop-blur-md ${className}`}>
      {children}
    </section>
  );
}

export function SectionHeader({ icon: Icon, title, actionLabel, onAction }: { icon: LucideIcon; title: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/10 pb-3">
      <h2 className="flex items-center gap-2.5 font-serif text-xl font-bold">
        <Icon size={22} className="text-[#F5C76B]" />
        {title}
      </h2>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-sm text-slate-200 transition hover:bg-white/10 hover:text-[#F5C76B]"
        >
          {actionLabel} <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}

export function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-3 py-0.5 text-xs font-semibold ${TONE[tone].pill}`}>{children}</span>;
}

/* Summary tile (the four cards at the top of My Child, and on the dashboard) */
export function StatTile({ icon: Icon, label, value, sub, tone }: { icon: LucideIcon; label: string; value: ReactNode; sub?: ReactNode; tone: Tone }) {
  return (
    <div className={`flex items-center gap-4 rounded-2xl border p-4 shadow-lg shadow-black/30 transition duration-300 hover:-translate-y-1 ${TONE[tone].tile}`}>
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ring-1 ${TONE[tone].icon}`}>
        <Icon size={24} />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-slate-200">{label}</p>
        <p className="truncate text-3xl font-bold leading-tight">{value}</p>
        {sub && <p className="truncate text-sm text-slate-300">{sub}</p>}
      </div>
    </div>
  );
}

export function ProgressBar({ value, tone = "gold" }: { value: number; tone?: "gold" | "green" }) {
  const width = Math.max(0, Math.min(100, value));
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={Math.round(width)} aria-valuemin={0} aria-valuemax={100}>
      <div
        className={`h-full rounded-full transition-all duration-700 ${tone === "green" ? "bg-gradient-to-r from-emerald-400 to-emerald-300" : "bg-gradient-to-r from-[#D4AF37] to-[#F5C76B]"}`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

/* Ring: green = present, amber = absent */
export function ProgressRing({ percent, label }: { percent: number; label: string }) {
  const p = Math.max(0, Math.min(100, percent));
  return (
    <div
      className="grid h-40 w-40 shrink-0 place-items-center rounded-full"
      style={{ background: `conic-gradient(#34d399 0 ${p}%, #fbbf24 ${p}% 100%)` }}
      role="img"
      aria-label={`${p}% ${label}`}
    >
      <div className="grid h-[8.4rem] w-[8.4rem] place-content-center rounded-full bg-[#0a1a3a] text-center">
        <b className="text-3xl">{p}%</b>
        <small className="text-slate-300">{label}</small>
      </div>
    </div>
  );
}

/* ---------- states ---------- */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-white/[0.06] ${className}`} />;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-400/30 bg-red-500/10 p-5 text-red-100">
      <span className="flex items-center gap-3">
        <AlertTriangle className="shrink-0 text-red-300" size={22} />
        {message}
      </span>
      {onRetry && (
        <button onClick={onRetry} className="flex items-center gap-2 rounded-lg bg-red-500/20 px-4 py-2 text-sm font-semibold hover:bg-red-500/30">
          <RefreshCw size={15} /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, text }: { icon?: LucideIcon; title: string; text: string }) {
  return (
    <div className="px-4 py-10 text-center">
      <Icon className="mx-auto text-[#F5C76B]/70" size={40} />
      <h3 className="mb-1 mt-3 text-lg font-bold">{title}</h3>
      <p className="mx-auto max-w-sm text-sm text-slate-400">{text}</p>
    </div>
  );
}

/* Shown whenever demo data is on, so nobody mistakes it for real information */
export function DemoBanner() {
  return (
    <div role="note" className="flex items-start gap-3 rounded-xl border border-amber-300/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
      <FlaskConical size={18} className="mt-0.5 shrink-0 text-amber-300" />
      <p>
        <b>Demo data.</b> This page shows made-up sample information. It is not connected to the school database yet.
      </p>
    </div>
  );
}
