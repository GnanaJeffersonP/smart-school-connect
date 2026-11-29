import { useOutletContext } from "react-router-dom";
import { BarChart3 } from "lucide-react";
import ExamDashboard from "./ExamViews";

export default function StudentExams() {
  const { student } = useOutletContext();

  const studentId = student.firebaseUid;
  const className = student.grade || student.className || "Grade XII";

  console.log("Student ID:", studentId);
console.log("Student Grade:", student.grade);
console.log("Student ClassName:", student.className);
console.log("Class passed to ExamDashboard:", className);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#0a1a3a] to-[#040a17] px-4 py-6 text-white sm:px-6">
      {/* soft glows in the background */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-indigo-600/15 blur-3xl" />

      <div className="relative mx-auto max-w-[1300px]">
        <header className="mb-6 flex items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-300/10 text-amber-300 ring-1 ring-amber-300/30 shadow-[0_0_24px_-6px_rgba(251,191,36,0.5)]">
            <BarChart3 size={28} />
          </span>
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">Examinations</h1>
            <p className="mt-1 text-sm text-slate-300">View your exam schedule, results and performance.</p>
            <span className="mt-2 block h-1 w-14 rounded-full bg-amber-300" />
          </div>
        </header>

        {/* dark = the navy and gold look */}
        <ExamDashboard studentId={studentId} className={className} dark />
      </div>
    </div>
  );
}
