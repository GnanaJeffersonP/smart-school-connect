import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";

import StudentAnnounce from "./pages/announcements/StudentAnnounce";
import TeacherAnnouncements from "./pages/announcements/TeacherAnnouncements";

// Main components
import Welcomecard from "./components/welcomecard";
import Login from "./components/Login";
import Signup from "./components/Signup";
import TeacherDashboard from "./pages/TeacherDashboard";
import TeacherTimetable from "./pages/TeacherTimetable";
import TeacherAttendance from "./pages/Attendance/TeacherAttendance";
import ParentLinking from "./pages/ParentLinking";

// Teacher navbar and authentication provider
import TeacherNavbar from "./common/TeacherNavbar";
import { AuthProvider } from "./AuthContext";

// Parent Portal pages
import ParentDashboard from "./pages/parent/ParentDashboard";
import ParentHome from "./pages/parent/ParentHome";
import ParentChild from "./pages/parent/ParentChild";
import ParentFees from "./pages/parent/ParentFees";
import ParentAbout from "./pages/parent/ParentAbout";

// Student pages

import DashboardHome from "./pages/DashboardHome";
import StudentDashboard from "./pages/studentDashboard.jsx";
import Profile from "./pages/profile.jsx";
import Attendance from "./pages/attendance.jsx";
import Timetable from "./pages/timetable.jsx";
// Assignment pages
import StudentAssignments from "./pages/assignments/StudentAssignments";
import TeacherAssignments from "./pages/assignments/TeacherAssignments";

// Examination pages
import StudentExams from "./pages/examinations/StudentExams";
import ParentExams from "./pages/examinations/ParentExams";
import TeacherExams from "./pages/examinations/TeacherExams";

// Shared layout for teacher pages
function TeacherLayout() {
  return (
    <AuthProvider>
      <TeacherNavbar />
      <Outlet />
    </AuthProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ================= PUBLIC ROUTES ================= */}
        <Route path="/" element={<Welcomecard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* ================= STUDENT ROUTES ================= */}
        <Route path="/student" element={<StudentDashboard />}>
          <Route index element={<DashboardHome />} />
          <Route path="profile" element={<Profile />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="timetable" element={<Timetable />} />
          <Route path="assignments" element={<StudentAssignments />} />
          <Route path="examinations" element={<StudentExams />} />

          <Route path="announcements" element={<StudentAnnounce />} />
        </Route>

        {/* ================= TEACHER ROUTES ================= */}
        <Route path="/teacher" element={<TeacherLayout />}>
          {/* Teacher Dashboard */}
          <Route index element={<TeacherDashboard />} />

          {/* Assignments */}
          <Route
            path="assignments"
            element={<TeacherAssignments teacherName="Elora Teacher" />}
          />

          {/* Timetable */}
          <Route path="timetable" element={<TeacherTimetable />} />

          {/* Examinations */}
          <Route path="examinations" element={<TeacherExams />} />

          {/* Attendance */}
          <Route path="attendance" element={<TeacherAttendance />} />

          {/* Announcements */}
          <Route path="announcements" element={<TeacherAnnouncements />} />

          <Route path="parent-linking" element={<ParentLinking />} />
        </Route>

        {/* ================= PARENT ROUTES ================= */}
        <Route
          path="/parent/examinations"
          element={<ParentExams />}
        />


        {/* ================= PARENT ROUTES ================= */}
<Route path="/parent" element={<ParentDashboard />}>
  {/* Parent dashboard home */}
  <Route index element={<ParentHome />} />

  {/* Complete child academic information */}
  <Route path="child" element={<ParentChild />} />

  {/* Fees */}
  <Route path="fees" element={<ParentFees />} />

  {/* School information */}
  <Route path="about" element={<ParentAbout />} />
  
</Route>


      </Routes>
    </BrowserRouter>
  );
}

export default App;