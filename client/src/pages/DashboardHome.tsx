import { useOutletContext } from "react-router-dom";
import StudentDashboardHome from "./StudentDashboardHome";

interface Student {
  username?: string;
  name?: string;
  email?: string;
  className?: string;
}

interface OutletContext {
  student: Student;
}

export default function DashboardHome() {
  const { student } = useOutletContext<OutletContext>();

  return (
    <StudentDashboardHome
      studentName={student?.username || student?.name || "Student"}
      classLabel={student?.className || "Grade XII – Section A"}
    />
  );
}