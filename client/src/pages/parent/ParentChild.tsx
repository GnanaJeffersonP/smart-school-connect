
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CalendarCheck,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutGrid,
  Megaphone,
  Pencil,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";

import { useParentData } from "./shared/parentContext";
import { ACADEMIC_YEARS } from "./shared/parentApi";

import {
  AnnouncementList,
  AssignmentList,
  AttendancePanel,
  ExamResultsTable,
  gradeTone,
} from "../../common/ChildSections";

import {
  DemoBanner,
  EmptyState,
  ErrorState,
  GlassCard,
  PageHeader,
  PageShell,
  Pill,
  SectionHeader,
  Skeleton,
  StatTile,
} from "../../common/ParentUi";

import type {
  AssignmentStatus,
  ChildOverview,
} from "./shared/parentTypes";

import ExamDashboard from "../examinations/ExamViews";
import { fetchParentExams } from "../../components/ExamStore";

/* ===================== TABS ===================== */

type TabId =
  | "overview"
  | "exams"
  | "attendance"
  | "assignments"
  | "announcements";

const TABS: {
  id: TabId;
  label: string;
  icon: LucideIcon;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "exams", label: "Examinations", icon: FileText },
  { id: "attendance", label: "Attendance", icon: CalendarDays },
  { id: "assignments", label: "Assignments", icon: Pencil },
  { id: "announcements", label: "Announcements", icon: Megaphone },
];

const isTab = (value: string | null): value is TabId =>
  TABS.some((t) => t.id === value);

/* ===================== MAIN PAGE ===================== */

export default function ParentChild() {
  const {
    overview,
    academicYear,
    setAcademicYear,
    isDemo,
  } = useParentData();

  const [params, setParams] = useSearchParams();

  const raw = params.get("tab");
  const tab: TabId = isTab(raw) ? raw : "overview";

  const setTab = (id: TabId) =>
    setParams(
      id === "overview" ? {} : { tab: id },
      { replace: true }
    );

  return (
    <PageShell>
      <PageHeader
        icon={Users}
        title="My Child"
        subtitle="Complete academic overview of your child"
      >
        <label className="relative">
          <span className="sr-only">Academic year</span>

          <CalendarDays
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#F5C76B]"
          />

          <select
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="appearance-none rounded-full border border-[#F5C76B]/30 bg-[#0a1a3a] py-3 pl-11 pr-10 text-sm text-slate-100 [color-scheme:dark] focus:outline-none focus:ring-2 focus:ring-[#F5C76B]/60"
          >
            {ACADEMIC_YEARS.map((y) => (
              <option key={y} value={y}>
                Academic Year: {y}
              </option>
            ))}
          </select>

          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-300"
          />
        </label>
      </PageHeader>

      {isDemo && <DemoBanner />}

      {overview.loading ? (
        <LoadingLayout />
      ) : overview.error ? (
        <ErrorState
          message={overview.error}
          onRetry={overview.reload}
        />
      ) : !overview.data ? (
        <EmptyState
          icon={GraduationCap}
          title="No child linked"
          text="Your account isn't linked to a student yet. Please contact the school office."
        />
      ) : (
        <ChildContent
          data={overview.data}
          tab={tab}
          setTab={setTab}
        />
      )}
    </PageShell>
  );
}

/* ===================== LOADING ===================== */

function LoadingLayout() {
  return (
    <div
      className="grid gap-5 lg:grid-cols-[300px_1fr]"
      aria-busy="true"
    >
      <Skeleton className="h-96" />

      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-28" />
          ))}
        </div>

        <Skeleton className="h-72" />
      </div>
    </div>
  );
}

/* ===================== CHILD CONTENT ===================== */

function ChildContent({
  data,
  tab,
  setTab,
}: {
  data: ChildOverview;
  tab: TabId;
  setTab: (id: TabId) => void;
}) {
  const {
    child,
    attendance,
    exams,
    assignments,
    announcements,
  } = data;

  /* ---------- Real examination data ---------- */

  const [realExams, setRealExams] = useState<any[]>([]);
  const [realExamsLoading, setRealExamsLoading] = useState(false);
  const [realExamsError, setRealExamsError] = useState("");

  useEffect(() => {
    if (tab !== "exams") return;

    let cancelled = false;

    async function loadExams() {
      try {
        setRealExamsLoading(true);
        setRealExamsError("");

        const result = await fetchParentExams();

        if (!cancelled) {
          setRealExams(result.exams || []);
        }
      } catch (error: any) {
        if (!cancelled) {
          setRealExamsError(
            error.message || "Unable to load examination data."
          );
        }
      } finally {
        if (!cancelled) {
          setRealExamsLoading(false);
        }
      }
    }

    loadExams();

    return () => {
      cancelled = true;
    };
  }, [tab, child.studentId]);

  /* ---------- Existing page state ---------- */

  const [showAllExams, setShowAllExams] = useState(false);

  const [assignmentFilter, setAssignmentFilter] =
    useState<"all" | AssignmentStatus>("all");

  /* ---------- Summary calculations ---------- */

  const latestExam = [...exams].sort(
    (a, b) => b.date.localeCompare(a.date)
  )[0];

  const count = (s: AssignmentStatus) =>
    assignments.filter((a) => a.status === s).length;

  const newNotices = announcements.filter(
    (n) => n.isNew
  ).length;

  const importantNotices = announcements.filter(
    (n) => n.category.toLowerCase() === "important"
  ).length;

  const average = exams.length
    ? Math.round(
        (
          exams.reduce(
            (sum, e) => sum + e.obtained / e.total,
            0
          ) /
          exams.length) *
          1000
      ) / 10
    : null;

  const filteredAssignments = assignments.filter(
    (a) =>
      assignmentFilter === "all" ||
      a.status === assignmentFilter
  );

  const visibleExams = showAllExams
    ? exams
    : exams.slice(0, 5);

  /* ---------- Tab button ---------- */

  const tabButton = (
    t: (typeof TABS)[number],
    layout: "side" | "top"
  ) => (
    <button
      key={t.id}
      onClick={() => setTab(t.id)}
      aria-current={tab === t.id ? "page" : undefined}
      className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left font-medium transition duration-300 ${
        layout === "side" ? "w-full" : ""
      } ${
        tab === t.id
          ? "border border-[#F5C76B]/50 bg-gradient-to-r from-[#D4AF37]/40 to-[#F5C76B]/20 text-white shadow-[0_0_22px_-6px_rgba(245,199,107,0.6)]"
          : "border border-transparent text-slate-200 hover:bg-white/10"
      }`}
    >
      <t.icon
        size={20}
        className={
          tab === t.id
            ? "text-[#F5C76B]"
            : "text-slate-300"
        }
      />

      {t.label}
    </button>
  );

  /* ===================== UI ===================== */

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[300px_1fr]">

      {/* ---------- Child profile ---------- */}

      <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
        <GlassCard className="text-center">

          {child.photoUrl ? (
            <img
              src={child.photoUrl}
              alt={child.name}
              className="mx-auto h-32 w-32 rounded-full border-4 border-[#F5C76B]/70 object-cover"
            />
          ) : (
            <span className="mx-auto grid h-32 w-32 place-items-center rounded-full border-4 border-[#F5C76B]/70 bg-gradient-to-br from-indigo-500 to-violet-600 text-5xl font-bold">
              {child.name.charAt(0).toUpperCase()}
            </span>
          )}

          <h2 className="mt-4 font-serif text-2xl font-bold">
            {child.name}
          </h2>

          <p className="mt-1 text-slate-300">
            {child.className} – {child.section}
          </p>

          <p className="text-slate-300">
            Adm. No: {child.admissionNo}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {child.schoolName} · {child.academicYear}
          </p>

          <div className="mt-3">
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

          <nav
            className="mt-5 hidden flex-col gap-1.5 lg:flex"
            aria-label="My Child sections"
          >
            {TABS.map((t) => tabButton(t, "side"))}
          </nav>
        </GlassCard>
      </aside>

      {/* ---------- Main content ---------- */}

      <div className="flex min-w-0 flex-col gap-5">

        {/* Mobile tabs */}

        <nav
          className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
          aria-label="My Child sections"
        >
          {TABS.map((t) => tabButton(t, "top"))}
        </nav>

        {/* ---------- Summary cards ---------- */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatTile
            icon={CalendarCheck}
            tone="green"
            label="Attendance"
            value={`${attendance.percentage}%`}
            sub={`${attendance.presentDays} of ${attendance.totalDays} Days`}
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
            label="Assignments"
            value={`${count("pending")} Pending`}
            sub={`${count("completed")} Completed${
              count("overdue")
                ? ` · ${count("overdue")} Overdue`
                : ""
            }`}
          />

          <StatTile
            icon={Megaphone}
            tone="sky"
            label="Announcements"
            value={`${newNotices} New`}
            sub={
              importantNotices
                ? `${importantNotices} important notice${
                    importantNotices > 1 ? "s" : ""
                  }`
                : "School Updates"
            }
          />
        </div>

        {/* ================= OVERVIEW ================= */}

        {tab === "overview" && (
          <div className="grid gap-5 xl:grid-cols-2">

            <GlassCard>
              <SectionHeader
                icon={Trophy}
                title="Recent Examination Results"
                actionLabel="View All"
                onAction={() => setTab("exams")}
              />

              <ExamResultsTable
                results={exams}
                limit={3}
                compact
              />
            </GlassCard>

            <GlassCard>
              <SectionHeader
                icon={CalendarDays}
                title="Attendance Overview"
                actionLabel="View Details"
                onAction={() => setTab("attendance")}
              />

              <AttendancePanel attendance={attendance} />
            </GlassCard>

            <GlassCard>
              <SectionHeader
                icon={ClipboardList}
                title="Recent Assignments"
                actionLabel="View All"
                onAction={() => setTab("assignments")}
              />

              <AssignmentList
                items={assignments}
                limit={3}
              />
            </GlassCard>

            <GlassCard>
              <SectionHeader
                icon={Megaphone}
                title="Latest Announcements"
                actionLabel="View All"
                onAction={() => setTab("announcements")}
              />

              <AnnouncementList
                items={announcements}
                limit={3}
              />
            </GlassCard>
          </div>
        )}

        {/* ================= REAL EXAMINATIONS ================= */}

        {tab === "exams" && (
          <GlassCard>
            <SectionHeader
              icon={Trophy}
              title="Examination Results"
            />

            {realExamsLoading ? (
              <div className="py-16 text-center text-slate-300">
                <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-[#F5C76B]/30 border-t-[#F5C76B]" />

                <p>Loading your child's examinations...</p>
              </div>
            ) : realExamsError ? (
              <div className="rounded-xl border border-red-400/20 bg-red-500/10 p-5 text-center">
                <p className="font-semibold text-red-300">
                  Unable to load examinations
                </p>

                <p className="mt-2 text-sm text-slate-300">
                  {realExamsError}
                </p>

                <button
                  onClick={() => setTab("exams")}
                  className="mt-4 rounded-xl border border-[#F5C76B]/30 px-4 py-2 text-sm font-semibold text-[#F5C76B] hover:bg-[#F5C76B]/10"
                >
                  Retry
                </button>
              </div>
            ) : realExams.length === 0 ? (
              <EmptyState
                icon={GraduationCap}
                title="No examinations yet"
                text="There are currently no examinations available for your child's class."
              />
            ) : (
              <ExamDashboard
                key={child.studentId}
                studentId={child.studentId}
                className={child.className}
                externalExams={realExams}
              />
            )}
          </GlassCard>
        )}

        {/* ================= ATTENDANCE ================= */}

        {tab === "attendance" && (
          <GlassCard>
            <SectionHeader
              icon={CalendarDays}
              title="Attendance Overview"
            />

            <AttendancePanel
              attendance={attendance}
              showRecent
            />
          </GlassCard>
        )}

        {/* ================= ASSIGNMENTS ================= */}

        {tab === "assignments" && (
          <GlassCard>
            <SectionHeader
              icon={ClipboardList}
              title="Assignments"
            />

            <div className="mb-3 flex flex-wrap gap-2">
              {(
                ["all", "pending", "completed", "overdue"] as const
              ).map((f) => {
                const n =
                  f === "all"
                    ? assignments.length
                    : count(f);

                return (
                  <button
                    key={f}
                    onClick={() => setAssignmentFilter(f)}
                    aria-pressed={assignmentFilter === f}
                    className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize transition ${
                      assignmentFilter === f
                        ? "bg-gradient-to-b from-[#F5C76B] to-[#D4AF37] text-[#0a1a3a]"
                        : "bg-white/[0.06] text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    {f} ({n})
                  </button>
                );
              })}
            </div>

            <AssignmentList items={filteredAssignments} />
          </GlassCard>
        )}

        {/* ================= ANNOUNCEMENTS ================= */}

        {tab === "announcements" && (
          <GlassCard>
            <SectionHeader
              icon={Megaphone}
              title="Announcements"
            />

            <AnnouncementList items={announcements} />
          </GlassCard>
        )}
      </div>
    </div>
  );
}
