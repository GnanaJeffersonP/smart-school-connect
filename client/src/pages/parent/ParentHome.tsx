
import { Link } from "react-router-dom";
import {
  CalendarCheck,
  CheckCircle2,
  FileText,
  Megaphone,
  Pencil,
  Users,
  Wallet,
  History,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";

import { useParentData } from "./shared/parentContext";
import { AnnouncementList } from "../../common/ChildSections";

import {
  DemoBanner,
  EmptyState,
  ErrorState,
  GlassCard,
  PageShell,
  Pill,
  ProgressBar,
  SectionHeader,
  Skeleton,
  StatTile,
  formatDate,
  formatMoney,
} from "../../common/ParentUi";

import type { ChildOverview } from "./shared/parentTypes";

/* ---------- Activity type ---------- */

interface Activity {
  id: string;
  title: string;
  detail: string;
  date: string;
  icon: LucideIcon;
}

/* ---------- Recent Activity ---------- */

function buildActivity(data: ChildOverview): Activity[] {
  const items: Activity[] = [];

  // Attendance activity
  const att = data.attendance.recent[0];

  if (att) {
    items.push({
      id: "att",
      title: "Attendance marked",
      detail: att.status === "present" ? "Present" : "Absent",
      date: att.date,
      icon: CalendarCheck,
    });
  }

  // Latest exam activity
  const exam = [...data.exams].sort((a, b) =>
    b.date.localeCompare(a.date)
  )[0];

  if (exam) {
    items.push({
      id: "exam",
      title: "Exam result published",
      detail: `${exam.examName} · Grade ${exam.grade}`,
      date: exam.date,
      icon: FileText,
    });
  }

  // Latest assignment activity
  const assignment = [...data.assignments].sort((a, b) =>
    b.assignedDate.localeCompare(a.assignedDate)
  )[0];

  if (assignment) {
    items.push({
      id: "asg",
      title: "New assignment",
      detail: `${assignment.title} · Due ${formatDate(
        assignment.dueDate
      )}`,
      date: assignment.assignedDate,
      icon: Pencil,
    });
  }

  // Latest announcement activity
  const notice = [...data.announcements].sort((a, b) =>
    b.date.localeCompare(a.date)
  )[0];

  if (notice) {
    items.push({
      id: "ann",
      title: "School announcement",
      detail: notice.title,
      date: notice.date,
      icon: Megaphone,
    });
  }

  return items.sort((a, b) => b.date.localeCompare(a.date));
}

/* ---------- Parent Home Page ---------- */

export default function ParentHome() {
  const { parent, overview, fees, isDemo } = useParentData();

  const firstName = parent.data?.name ?? "";

  return (
    <PageShell>
      {/* ---------- Welcome ---------- */}

      <header className="relative overflow-hidden rounded-3xl border border-[#F5C76B]/20 bg-gradient-to-r from-[#0a1a3a] to-[#10294d] px-6 py-8 shadow-xl shadow-black/30 sm:px-10">
        <div className="pointer-events-none absolute -right-10 -top-16 h-60 w-60 rounded-full bg-[#D4AF37]/20 blur-3xl" />

        <div className="relative">
          <p className="text-xl font-bold sm:text-2xl">
            Welcome,
          </p>

          <h1 className="mt-1 font-serif text-4xl font-extrabold text-[#F5C76B] drop-shadow-[0_0_18px_rgba(245,199,107,0.35)] sm:text-5xl">
            {parent.loading ? "…" : firstName || "Parent"}{" "}
            <span aria-hidden>👋</span>
          </h1>

          <p className="mt-3 max-w-xl text-slate-200">
            Here is a quick look at your child's school life at
            Elora International School.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/parent/child"
              className="flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#F5C76B] to-[#D4AF37] px-5 py-2.5 font-bold text-[#0a1a3a] shadow-lg transition hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(245,199,107,0.5)]"
            >
              <Users size={18} />
              My Child
            </Link>

            <Link
              to="/parent/fees"
              className="flex items-center gap-2 rounded-xl border border-[#F5C76B]/40 px-5 py-2.5 font-semibold text-[#F5C76B] transition hover:-translate-y-0.5 hover:bg-[#F5C76B]/10"
            >
              <Wallet size={18} />
              Fees
            </Link>
          </div>
        </div>
      </header>

      {/* ---------- Demo Banner ---------- */}

      {isDemo && <DemoBanner />}

      {/* ---------- Overview Loading ---------- */}

      {overview.loading ? (
        <div
          className="grid gap-5 lg:grid-cols-3"
          aria-busy="true"
        >
          <Skeleton className="h-64 lg:col-span-3" />

          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      ) : overview.error ? (
        <ErrorState
          message={overview.error}
          onRetry={overview.reload}
        />
      ) : !overview.data ? (
        <EmptyState
          icon={Users}
          title="No child linked"
          text="Your account isn't linked to a student yet. Please contact the school office."
        />
      ) : (
        <HomeContent
          data={overview.data}
          fees={fees}
        />
      )}
    </PageShell>
  );
}

/* ---------- Dashboard Content ---------- */

function HomeContent({
  data,
  fees,
}: {
  data: ChildOverview;
  fees: ReturnType<typeof useParentData>["fees"];
}) {
  const {
    child,
    attendance,
    exams,
    assignments,
    announcements,
  } = data;

  /* ---------- Latest Exam ---------- */

  const latestExam = [...exams].sort((a, b) =>
    b.date.localeCompare(a.date)
  )[0];

  /* ---------- Pending Assignments ---------- */

  const pending = assignments.filter(
    (assignment) => assignment.status === "pending"
  ).length;

  /* ---------- Recent Activity ---------- */

  const activity = buildActivity(data);

  /* ---------- Fee Data ---------- */

  const feeData = fees.data;

  const feePending = feeData
    ? Math.max(0, feeData.total - feeData.paid)
    : 0;

  const feePercent =
    feeData && feeData.total > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round((feeData.paid / feeData.total) * 100)
          )
        )
      : 0;

  /* ---------- Recent Assignments ---------- */

  const recentAssignments = [...assignments]
    .sort((a, b) =>
      b.assignedDate.localeCompare(a.assignedDate)
    )
    .slice(0, 5);

  return (
    <>
      {/* ---------- Child Summary + Stat Tiles ---------- */}

      <div className="grid gap-5 xl:grid-cols-[340px_1fr]">
        <GlassCard className="flex items-center gap-4">
          {child.photoUrl ? (
            <img
              src={child.photoUrl}
              alt={child.name}
              className="h-20 w-20 rounded-full border-2 border-[#F5C76B]/70 object-cover"
            />
          ) : (
            <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full border-2 border-[#F5C76B]/70 bg-gradient-to-br from-indigo-500 to-violet-600 text-3xl font-bold">
              {child.name.charAt(0).toUpperCase()}
            </span>
          )}

          <div className="min-w-0">
            <p className="text-xs uppercase tracking-widest text-[#F5C76B]">
              Your child
            </p>

            <h2 className="truncate font-serif text-2xl font-bold">
              {child.name}
            </h2>

            <p className="text-sm text-slate-300">
              {child.className} – {child.section} · Adm.{" "}
              {child.admissionNo}
            </p>

            <div className="mt-1.5">
              <Pill
                tone={
                  child.status === "Active"
                    ? "green"
                    : "slate"
                }
              >
                ● {child.status}
              </Pill>
            </div>
          </div>
        </GlassCard>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatTile
            icon={CalendarCheck}
            tone="green"
            label="Attendance"
            value={`${attendance.percentage}%`}
            sub={`${attendance.presentDays} of ${attendance.totalDays} days`}
          />

          <StatTile
            icon={FileText}
            tone="violet"
            label="Latest Exam"
            value={latestExam ? latestExam.grade : "–"}
            sub={
              latestExam
                ? `${latestExam.examName} · ${latestExam.obtained}/${latestExam.total}`
                : "No results yet"
            }
          />

          <StatTile
            icon={Pencil}
            tone="gold"
            label="Pending Assignments"
            value={pending}
            sub={
              pending === 0
                ? "All done 🎉"
                : "Need attention"
            }
          />
        </div>
      </div>

      {/* ---------- Announcements + Fee Summary ---------- */}

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Latest Announcements */}

        <GlassCard className="lg:col-span-2">
          <SectionHeader
            icon={Megaphone}
            title="Latest Announcements"
          />

          <AnnouncementList
            items={announcements}
            limit={3}
          />

          <Link
            to="/parent/child?tab=announcements"
            className="mt-3 inline-flex items-center gap-1 text-sm text-[#F5C76B] hover:underline"
          >
            See all in My Child
            <ArrowRight size={14} />
          </Link>
        </GlassCard>

        {/* Fee Payment Summary */}

        <GlassCard>
          <SectionHeader
            icon={Wallet}
            title="Fee Summary"
          />

          {fees.loading ? (
            <Skeleton className="h-40" />
          ) : fees.error ? (
            <ErrorState
              message={fees.error}
              onRetry={fees.reload}
            />
          ) : !feeData ? (
            <EmptyState
              icon={Wallet}
              title="No fee details"
              text="Fee information isn't available yet."
            />
          ) : (
            <div className="space-y-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-sm text-slate-400">
                    Pending amount
                  </p>

                  <p className="text-3xl font-bold text-[#F5C76B]">
                    {formatMoney(feePending)}
                  </p>
                </div>

                <Pill
                  tone={
                    feePending === 0
                      ? "green"
                      : "amber"
                  }
                >
                  {feePending === 0
                    ? "Fully paid"
                    : "Payment due"}
                </Pill>
              </div>

              <ProgressBar value={feePercent} />

              <p className="text-sm text-slate-300">
                {formatMoney(feeData.paid)} paid of{" "}
                {formatMoney(feeData.total)} (
                {feePercent}%)
              </p>

              {feeData.nextDueDate &&
                feePending > 0 && (
                  <p className="text-sm text-slate-300">
                    Next due date:{" "}
                    <b>
                      {formatDate(feeData.nextDueDate)}
                    </b>
                  </p>
                )}

              <Link
                to="/parent/fees"
                className="flex items-center justify-center gap-2 rounded-xl border border-[#F5C76B]/40 py-2.5 text-sm font-semibold text-[#F5C76B] transition hover:bg-[#F5C76B]/10"
              >
                View fee details
                <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </GlassCard>
      </div>

      {/* ---------- Recent Assignments ---------- */}

      <GlassCard>
        <SectionHeader
          icon={Pencil}
          title="Recent Assignments"
        />

        {recentAssignments.length === 0 ? (
          <EmptyState
            icon={Pencil}
            title="No assignments yet"
            text="Assignments given by teachers will appear here."
          />
        ) : (
          <div className="space-y-3">
            {recentAssignments.map((assignment) => (
              <div
                key={assignment.id}
                className="rounded-xl bg-white/[0.04] p-4 ring-1 ring-white/10"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-white">
                      {assignment.title}
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      {assignment.subject}
                    </p>

                    <p className="mt-2 text-sm text-slate-300">
                      Due: {formatDate(assignment.dueDate)}
                    </p>
                  </div>

                  <Pill
                    tone={
                      assignment.status === "submitted"
                        ? "green"
                        : assignment.status === "overdue"
                        ? "red"
                        : "amber"
                    }
                  >
                    {assignment.status === "submitted"
                      ? "Submitted"
                      : assignment.status === "overdue"
                      ? "Overdue"
                      : "Pending"}
                  </Pill>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      {/* ---------- Recent Activity ---------- */}

      <GlassCard>
        <SectionHeader
          icon={History}
          title="Recent Activity"
        />

        {activity.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="No activity yet"
            text="Updates about your child will appear here."
          />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {activity.map((a) => (
              <li
                key={a.id}
                className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3 py-3 ring-1 ring-white/10 transition hover:bg-white/[0.07]"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#F5C76B]/10 text-[#F5C76B] ring-1 ring-[#F5C76B]/30">
                  <a.icon size={20} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">
                    {a.title}
                  </span>

                  <span className="block truncate text-sm text-slate-400">
                    {a.detail}
                  </span>
                </span>

                <span className="shrink-0 text-xs text-slate-400">
                  {formatDate(a.date)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>
    </>
  );
}
