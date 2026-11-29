import { useEffect, useState } from "react";
import ExamDashboard, { Empty } from "./ExamViews";
import { ui } from "../../components/ExamUi";
import { useParentData } from "../parent/shared/parentContext";
import { fetchParentExams } from "../../components/ExamStore";

export default function ParentExams() {
  const { overview } = useParentData();

  const child = overview.data?.child;

  const [parentExams, setParentExams] = useState([]);
  const [examsLoading, setExamsLoading] = useState(true);
  const [examsError, setExamsError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadParentExams() {
      try {
        setExamsLoading(true);
        setExamsError("");

       const data = await fetchParentExams();

console.log("PARENT EXAMS API RESPONSE:", data);
console.log("CHILD CLASS:", child.className);
console.log("EXAMS RECEIVED:", data.exams);

if (!cancelled) {
  setParentExams(data.exams || []);
}
      } catch (error) {
        if (!cancelled) {
          setExamsError(
            error.message || "Failed to load examinations."
          );
        }
      } finally {
        if (!cancelled) {
          setExamsLoading(false);
        }
      }
    }

    if (child?.studentId) {
      loadParentExams();
    } else {
      setExamsLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [child?.studentId]);

  if (overview.loading) {
    return (
      <div className={ui.page}>
        <div className={ui.card}>
          <p className="text-center text-slate-500">
            Loading your child's examination details...
          </p>
        </div>
      </div>
    );
  }

  if (overview.error || !child || !child.studentId) {
    return (
      <div className={ui.page}>
        <div className={ui.card}>
          <Empty
            icon="👨‍👩‍👧"
            title="Child information unavailable"
            text={
              overview.error ||
              "Unable to find the linked child's information. Please contact the school office."
            }
          />
        </div>
      </div>
    );
  }

  if (examsLoading) {
    return (
      <div className={ui.page}>
        <div className={ui.card}>
          <p className="text-center text-slate-500">
            Loading examinations...
          </p>
        </div>
      </div>
    );
  }

  if (examsError) {
    return (
      <div className={ui.page}>
        <div className={ui.card}>
          <Empty
            icon="⚠️"
            title="Unable to load examinations"
            text={examsError}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={ui.page}>
      <header className={`${ui.row} mb-5`}>
        <div>
          <h1 className={ui.h1}>Examinations</h1>
          <p className={ui.sub}>
            Track your child's exam schedule, results and performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <button className={ui.btn} onClick={() => window.print()}>
            🖨 Print report
          </button>
        </div>
      </header>

      <p className="mb-3 text-sm text-slate-500">
        Viewing: <b className="text-[#10213f]">{child.name}</b>
        {" · "}
        {child.className}
      </p>

      <ExamDashboard
        key={child.studentId}
        studentId={child.studentId}
        className={child.className}
        externalExams={parentExams}
      />
    </div>
  );
}