import { CalendarDays, CheckCircle2, FileText, Megaphone } from "lucide-react";
import { EmptyState, Pill, ProgressBar, ProgressRing, formatDate, type Tone } from "./ParentUi";
import type { AssignmentStatus, AttendanceSummary, ChildAnnouncement, ChildAssignment, ExamResult } from "./parentTypes";

/* Sections shared by ParentChild.tsx (full) and ParentHome.tsx (short versions).
   Pass  limit  to show only the first few rows. */

export const gradeTone = (grade: string): Tone => {
  const g = grade.toUpperCase();
  if (g.startsWith("A")) return "green";
  if (g.startsWith("B")) return "sky";
  if (g.startsWith("C") || g.startsWith("D")) return "amber";
  return "red";
};

const STATUS: Record<AssignmentStatus, { label: string; tone: Tone }> = {
  pending: { label: "Pending", tone: "red" },
  completed: { label: "Completed", tone: "green" },
  overdue: { label: "Overdue", tone: "amber" },
};

/* ---------- Examination results ---------- */
export function ExamResultsTable({ results, limit, compact = false }: { results: ExamResult[]; limit?: number; compact?: boolean }) {
  const rows = limit ? results.slice(0, limit) : results;
  if (rows.length === 0) {
    return <EmptyState icon={FileText} title="No results yet" text="Examination results will appear here once the school publishes them." />;
  }

  const th = "px-3 py-2.5 text-left font-semibold text-slate-300";
  const td = "px-3 py-3";

  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full min-w-[420px] border-collapse text-sm">
        <thead className="bg-white/[0.06]">
          <tr>
            <th className={th}>Exam</th>
            {!compact && <th className={th}>Subject</th>}
            <th className={`${th} text-center`}>Total</th>
            <th className={`${th} text-center`}>Obtained</th>
            <th className={`${th} text-center`}>Grade</th>
            {!compact && <th className={`${th} text-center`}>Result</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-white/10 transition hover:bg-white/[0.04]">
              <td className={`${td} font-medium`}>{r.examName}</td>
              {!compact && <td className={`${td} text-slate-300`}>{r.subject}</td>}
              <td className={`${td} text-center`}>{r.total}</td>
              <td className={`${td} text-center font-semibold`}>{r.obtained}</td>
              <td className={`${td} text-center`}><Pill tone={gradeTone(r.grade)}>{r.grade}</Pill></td>
              {!compact && <td className={`${td} text-center`}><Pill tone={r.status === "Pass" ? "green" : "red"}>{r.status}</Pill></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Attendance ---------- */
export function AttendancePanel({ attendance, showRecent = false }: { attendance: AttendanceSummary; showRecent?: boolean }) {
  const legend = [
    { label: "Present", value: attendance.presentDays, dot: "bg-emerald-400" },
    { label: "Absent", value: attendance.absentDays, dot: "bg-amber-400" },
    { label: "Total", value: attendance.totalDays, dot: "bg-violet-400" },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-center gap-6 sm:justify-around">
        <ProgressRing percent={attendance.percentage} label="Present" />
        <ul className="min-w-[180px] flex-1 space-y-3">
          {legend.map((l) => (
            <li key={l.label} className="flex items-center gap-3 text-sm">
              <i className={`h-3 w-3 rounded-full ${l.dot}`} />
              <span className="text-slate-200">{l.label}</span>
              <b className="ml-auto">{l.value} Days</b>
            </li>
          ))}
        </ul>
      </div>

      {showRecent && (
        <>
          <ProgressBar value={attendance.percentage} tone="green" />
          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-300">Recent attendance</h3>
            {attendance.recent.length === 0 ? (
              <p className="text-sm text-slate-400">No attendance records yet.</p>
            ) : (
              <ul className="divide-y divide-white/10 rounded-xl border border-white/10">
                {attendance.recent.map((r) => (
                  <li key={r.date} className="flex items-center justify-between px-4 py-2.5 text-sm">
                    <span className="flex items-center gap-2 text-slate-200"><CalendarDays size={15} className="text-[#F5C76B]" />{formatDate(r.date)}</span>
                    <Pill tone={r.status === "present" ? "green" : "red"}>{r.status === "present" ? "Present" : "Absent"}</Pill>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- Assignments ---------- */
export function AssignmentList({ items, limit }: { items: ChildAssignment[]; limit?: number }) {
  const rows = limit ? items.slice(0, limit) : items;
  if (rows.length === 0) {
    return <EmptyState icon={FileText} title="No assignments" text="Nothing to show here right now." />;
  }
  return (
    <ul className="divide-y divide-white/10">
      {rows.map((a) => (
        <li key={a.id} className="flex items-center gap-3 py-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-slate-200 ring-1 ring-white/10">
            <FileText size={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">{a.title}</span>
            <span className="block truncate text-sm text-slate-400">
              {a.subject} · Assigned {formatDate(a.assignedDate)} · Due {formatDate(a.dueDate)}
            </span>
          </span>
          <Pill tone={STATUS[a.status].tone}>{STATUS[a.status].label}</Pill>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Announcements ---------- */
export function AnnouncementList({ items, limit }: { items: ChildAnnouncement[]; limit?: number }) {
  const rows = limit ? items.slice(0, limit) : items;
  if (rows.length === 0) {
    return <EmptyState icon={Megaphone} title="No announcements" text="School announcements will appear here." />;
  }
  return (
    <ul className="divide-y divide-white/10">
      {rows.map((n) => (
        <li key={n.id} className="flex items-start gap-3 py-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-[#F5C76B] ring-1 ring-white/10">
            {n.isNew ? <Megaphone size={20} /> : <CheckCircle2 size={20} className="text-slate-400" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <b className="truncate">{n.title}</b>
              <Pill tone={n.category.toLowerCase() === "important" ? "red" : "slate"}>{n.category}</Pill>
            </span>
            <span className="mt-0.5 line-clamp-2 block text-sm text-slate-300">{n.description}</span>
            <span className="mt-1 flex items-center gap-1.5 text-xs text-slate-400"><CalendarDays size={13} />{formatDate(n.date)}</span>
          </span>
          {n.isNew && <Pill tone="violet">New</Pill>}
        </li>
      ))}
    </ul>
  );
}
