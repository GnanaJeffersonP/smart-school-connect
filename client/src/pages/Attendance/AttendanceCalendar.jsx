import { ChevronLeft, ChevronRight } from "lucide-react";

const WEEK = ["S", "M", "T", "W", "T", "F", "S"];

const pad = (n) => String(n).padStart(2, "0");

/* How one day looks:
   gray  = not marked
   green = marked, and most students were present
   red   = marked, and most students were absent */
function dayLook(info) {
  if (!info) return { tone: "bg-white/5 text-slate-300 hover:bg-white/10", ring: "", label: "Not marked" };
  if (info.present >= info.absent)
    return { tone: "bg-emerald-500/25 text-emerald-100 hover:bg-emerald-500/35", ring: "ring-1 ring-emerald-400/40", label: `${info.present} present, ${info.absent} absent` };
  return { tone: "bg-red-500/25 text-red-100 hover:bg-red-500/35", ring: "ring-1 ring-red-400/40", label: `${info.present} present, ${info.absent} absent` };
}

/* Props
   viewMonth    "2026-11"           the month being shown
   selectedDate "2026-11-25"        highlighted day
   days         { "2026-11-25": { present, absent } }
   today        "2026-11-25"        later days can't be picked
*/
export default function AttendanceCalendar({ viewMonth, onMonthChange, selectedDate, onSelect, days, today, loading, unavailable }) {
  const [y, m] = viewMonth.split("-").map(Number);
  const firstWeekday = new Date(y, m - 1, 1).getDay();
  const dayCount = new Date(y, m, 0).getDate();
  const title = new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const shift = (delta) => {
    const d = new Date(y, m - 1 + delta, 1);
    onMonthChange(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
      <div className="mb-4 flex items-center justify-between">
        <button
          onClick={() => shift(-1)}
          aria-label="Previous month"
          className="grid h-9 w-9 place-items-center rounded-lg bg-white/5 text-slate-200 transition hover:bg-white/15"
        >
          <ChevronLeft size={18} />
        </button>
        <h3 className="font-semibold text-white">{title}</h3>
        <button
          onClick={() => shift(1)}
          disabled={viewMonth >= today.slice(0, 7)}
          aria-label="Next month"
          className="grid h-9 w-9 place-items-center rounded-lg bg-white/5 text-slate-200 transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className={`grid grid-cols-7 gap-1.5 text-center transition-opacity ${loading ? "opacity-50" : ""}`}>
        {WEEK.map((w, i) => (
          <div key={i} className={`py-1 text-xs font-semibold ${i === 0 ? "text-red-300/80" : "text-slate-400"}`}>{w}</div>
        ))}

        {Array.from({ length: firstWeekday }, (_, i) => <div key={`b${i}`} />)}

        {Array.from({ length: dayCount }, (_, i) => {
          const day = i + 1;
          const dateStr = `${viewMonth}-${pad(day)}`;
          const future = dateStr > today;
          const selected = dateStr === selectedDate;
          const look = dayLook(days[dateStr]);

          return (
            <button
              key={dateStr}
              disabled={future}
              onClick={() => onSelect(dateStr)}
              title={future ? "Future date" : `${dateStr}: ${look.label}`}
              aria-label={`${dateStr}, ${look.label}`}
              aria-pressed={selected}
              className={`mx-auto grid h-9 w-9 place-items-center rounded-full text-sm font-medium transition ${
                future ? "cursor-not-allowed text-slate-600" : look.tone
              } ${selected ? "scale-110 font-bold ring-2 ring-sky-400" : look.ring}`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-400">
        <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-emerald-400" />Mostly present</span>
        <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-red-400" />Mostly absent</span>
        <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-slate-500" />Not marked</span>
      </div>

      {unavailable && (
        <p className="mt-3 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          The monthly overview isn't available from the server yet, so only dates saved in this session are colored.
        </p>
      )}
    </section>
  );
}
