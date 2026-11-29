import {
  Award, BookOpen, Building2, Bus, Clock, Dumbbell, Eye, FlaskConical, Info, Library, Mail, MapPin, Music, Palette, Phone, ShieldCheck, Target, Trophy,
  type LucideIcon,
} from "lucide-react";import { GlassCard, PageHeader, PageShell, SectionHeader } from "../../common/ParentUi";
/* Replace the placeholder values below with your school's real details. */
const SCHOOL = {
  name: "Elora International School",
  address: "[Add your school address here]",
  phone: "[Add phone number]",
  email: "[Add school email]",
  hours: "Monday – Friday, 8:30 AM – 4:00 PM",
};

const FACILITIES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: FlaskConical, title: "Science Laboratories", text: "Well-equipped physics, chemistry and biology labs for hands-on learning." },
  { icon: Library, title: "Library & Reading Room", text: "A quiet space with books, journals and digital resources." },
  { icon: Building2, title: "Smart Classrooms", text: "Digital boards and a comfortable, well-lit learning environment." },
  { icon: Dumbbell, title: "Sports Ground", text: "Track, courts and a playground for sports and physical education." },
  { icon: Bus, title: "School Transport", text: "Safe and reliable bus service across major routes." },
  { icon: ShieldCheck, title: "Safe Campus", text: "Secure entry, supervised areas and a caring staff." },
];

const ACTIVITIES = ["Sports & Athletics", "Music & Choir", "Art & Craft", "Debate & Public Speaking", "Science Club", "Robotics & Coding", "Cultural Events", "Community Service"];

const STATS = [
  { value: "15+", label: "Years of excellence" },
  { value: "40+", label: "Qualified teachers" },
  { value: "1:20", label: "Teacher–student ratio" },
  { value: "95%", label: "Students scoring first class" },
];

const ACHIEVEMENTS = [
  "Strong board examination results year after year",
  "Inter-school champions in athletics and debate",
  "Students placed in state-level science exhibitions",
  "Recognised for a safe, caring and inclusive campus",
];

export default function ParentAbout() {
  return (
    <PageShell>
      <PageHeader icon={Info} title="About Us" subtitle={`Get to know ${SCHOOL.name}`} />

      {/* ---------- Introduction ---------- */}
      <GlassCard className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[#D4AF37]/15 blur-3xl" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#F5C76B]">Welcome</p>
          <h2 className="mt-2 font-serif text-3xl font-bold">{SCHOOL.name}</h2>
          <p className="mt-3 max-w-3xl leading-7 text-slate-200">
            {SCHOOL.name} is a place where curiosity meets character. We bring together strong academics, caring teachers and a wide range of activities,
            so every child can discover their strengths and grow into a confident, responsible and kind young person.
          </p>
        </div>
      </GlassCard>

      {/* ---------- Vision & mission ---------- */}
      <div className="grid gap-5 md:grid-cols-2">
        <GlassCard>
          <SectionHeader icon={Eye} title="Our Vision" />
          <p className="leading-7 text-slate-200">
            To nurture thoughtful, creative and compassionate learners who lead with integrity and contribute positively to society.
          </p>
        </GlassCard>
        <GlassCard>
          <SectionHeader icon={Target} title="Our Mission" />
          <p className="leading-7 text-slate-200">
            To provide a safe and inspiring environment with high-quality teaching, strong values and opportunities for every student to shine, in the classroom and beyond.
          </p>
        </GlassCard>
      </div>

      {/* ---------- Academic excellence ---------- */}
      <GlassCard>
        <SectionHeader icon={BookOpen} title="Academic Excellence" />
        <p className="mb-5 max-w-3xl text-slate-300">
          A balanced curriculum, regular assessments and personal attention help every student build a strong foundation and aim higher.
        </p>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="rounded-xl border border-[#F5C76B]/20 bg-white/[0.04] p-4 text-center transition duration-300 hover:-translate-y-1 hover:shadow-[0_0_28px_-8px_rgba(245,199,107,0.5)]">
              <b className="font-serif text-3xl text-[#F5C76B]">{s.value}</b>
              <p className="mt-1 text-sm text-slate-300">{s.label}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-500">Figures shown are sample values. Replace them with your school's real numbers.</p>
      </GlassCard>

      {/* ---------- Facilities ---------- */}
      <GlassCard>
        <SectionHeader icon={Building2} title="Facilities" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {FACILITIES.map((f) => (
            <div key={f.title} className="flex gap-4 rounded-xl bg-white/[0.04] p-4 ring-1 ring-white/10 transition duration-300 hover:-translate-y-1 hover:bg-white/[0.07]">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#F5C76B]/10 text-[#F5C76B] ring-1 ring-[#F5C76B]/30">
                <f.icon size={24} />
              </span>
              <div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-400">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* ---------- Extracurricular ---------- */}
        <GlassCard>
          <SectionHeader icon={Palette} title="Extracurricular Activities" />
          <div className="flex flex-wrap gap-2.5">
            {ACTIVITIES.map((a) => (
              <span key={a} className="flex items-center gap-2 rounded-full border border-[#F5C76B]/25 bg-white/[0.05] px-4 py-2 text-sm text-slate-100">
                <Music size={14} className="text-[#F5C76B]" /> {a}
              </span>
            ))}
          </div>
        </GlassCard>

        {/* ---------- Achievements ---------- */}
        <GlassCard>
          <SectionHeader icon={Trophy} title="School Achievements" />
          <ul className="space-y-3">
            {ACHIEVEMENTS.map((a) => (
              <li key={a} className="flex items-start gap-3 text-slate-200">
                <Award size={20} className="mt-0.5 shrink-0 text-[#F5C76B]" /> {a}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">Sample content. Replace with your school's real achievements.</p>
        </GlassCard>
      </div>

      {/* ---------- Contact ---------- */}
      <GlassCard>
        <SectionHeader icon={Phone} title="Contact Information" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { icon: MapPin, label: "Address", value: SCHOOL.address },
            { icon: Phone, label: "Phone", value: SCHOOL.phone },
            { icon: Mail, label: "Email", value: SCHOOL.email },
            { icon: Clock, label: "Office hours", value: SCHOOL.hours },
          ].map((c) => (
            <div key={c.label} className="flex items-start gap-3 rounded-xl bg-white/[0.04] p-4 ring-1 ring-white/10">
              <c.icon size={22} className="mt-0.5 shrink-0 text-[#F5C76B]" />
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-slate-400">{c.label}</p>
                <p className="mt-0.5 break-words text-slate-100">{c.value}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </PageShell>
  );
}
