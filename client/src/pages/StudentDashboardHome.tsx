import { CalendarClock, Zap, RefreshCw } from "lucide-react";
import { SUMMARY, QUICK_LINKS, UPDATES, SCHEDULE, STUDENT } from "./dashboardData";
import { GlassCard, SectionTitle, WelcomeBanner, StatCard, QuickAccessCard, UpdateRow, ScheduleTimeline } from "./DashboardParts";

interface Props {
  studentName?: string;   // later: pass the signed-in student's name
  classLabel?: string;    // e.g. "Grade XII – Section A"
  bannerImage?: string;   // e.g. import school from "../assets/school.jpg"
}

/* Student dashboard home. Use it as the index page of /student. */
export default function StudentDashboardHome({
  studentName = STUDENT.name,
  classLabel = STUDENT.classLabel,
  bannerImage,
}: Props) {
  return (
   <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-b from-[#0a1a3a] to-[#040a17] px-4 py-6 text-white sm:px-6">
      {/* soft glow in the background */}
      <div className="pointer-events-none absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-indigo-600/15 blur-3xl" />

     <div className="relative mx-auto flex max-w-[1400px] flex-col gap-5 pt-4">
        <WelcomeBanner name={studentName} classLabel={classLabel} image={bannerImage} />

        <div className="grid items-start gap-5 xl:grid-cols-[1fr_320px]">
          {/* ---------- Left: summary, quick access, recent updates ---------- */}
          <div className="flex flex-col gap-5">
            <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Summary">
              {SUMMARY.map((s) => (
                <StatCard key={s.label} {...s} />
              ))}
            </section>

            <div className="grid gap-5 lg:grid-cols-2">
              <GlassCard>
                <SectionTitle icon={Zap}>Quick Access</SectionTitle>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {QUICK_LINKS.map((q) => (
                    <QuickAccessCard key={q.label} {...q} />
                  ))}
                </div>
              </GlassCard>

              <GlassCard>
                <SectionTitle icon={RefreshCw}>Recent Updates</SectionTitle>
                <ul className="divide-y divide-white/10">
                  {UPDATES.map((u) => (
                    <UpdateRow key={u.id} item={u} />
                  ))}
                </ul>
              </GlassCard>
            </div>
          </div>

          {/* ---------- Right: today's schedule ---------- */}
          <GlassCard className="xl:sticky xl:top-24">
            <SectionTitle icon={CalendarClock}>Today's Schedule</SectionTitle>
            <ScheduleTimeline slots={SCHEDULE} />
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
