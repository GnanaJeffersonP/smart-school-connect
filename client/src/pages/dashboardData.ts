import {
  CalendarCheck, CalendarDays, BarChart3, FileText, User, Clock, Megaphone, CheckCircle2,
  type LucideIcon,
} from "lucide-react";

/* Sample data for the dashboard (no backend yet).
   Later, replace these constants with data from your API. */

export type Tone = "green" | "purple" | "blue" | "gold";

export interface SummaryStat { label: string; value: string; icon: LucideIcon; tone: Tone }
export interface QuickLink { label: string; to: string; icon: LucideIcon; tone: Tone }
export interface UpdateItem { id: number; title: string; detail: string; date: string; icon: LucideIcon; tone: Tone }
export interface ClassSlot { id: number; time: string; start: string; subject: string } // start = 24h "HH:MM"

export const STUDENT = { name: "Jefferson P", classLabel: "Grade XII – Section A" };

export const SUMMARY: SummaryStat[] = [
  { label: "Attendance", value: "93.3%", icon: CalendarCheck, tone: "green" },
  { label: "Latest Grade", value: "A", icon: BarChart3, tone: "purple" },
  { label: "Pending Assignments", value: "3", icon: FileText, tone: "blue" },
  { label: "Upcoming Events", value: "2", icon: CalendarDays, tone: "gold" },
];

// Links go to your existing student routes
export const QUICK_LINKS: QuickLink[] = [
  { label: "My Profile", to: "/student/profile", icon: User, tone: "blue" },
  { label: "Attendance", to: "/student/attendance", icon: CalendarCheck, tone: "gold" },
  { label: "Assignments", to: "/student/assignments", icon: FileText, tone: "blue" },
  { label: "Examinations", to: "/student/examinations", icon: BarChart3, tone: "purple" },
  { label: "Timetable", to: "/student/timetable", icon: Clock, tone: "blue" },
  { label: "Announcements", to: "/student/announcements", icon: Megaphone, tone: "gold" },
];

export const UPDATES: UpdateItem[] = [
  { id: 1, title: "Attendance Marked", detail: "Today – Present", date: "Today", icon: CheckCircle2, tone: "green" },
  { id: 2, title: "New Assignment", detail: "Mathematics – Due Nov 28", date: "Nov 24", icon: FileText, tone: "purple" },
  { id: 3, title: "Exam Result Published", detail: "Mid-Term – Grade A", date: "Nov 20", icon: BarChart3, tone: "blue" },
  { id: 4, title: "School Announcement", detail: "Annual Sports Day – Dec 12", date: "Nov 18", icon: Megaphone, tone: "gold" },
];

export const SCHEDULE: ClassSlot[] = [
  { id: 1, time: "08:30 AM", start: "08:30", subject: "Mathematics" },
  { id: 2, time: "09:30 AM", start: "09:30", subject: "Physics" },
  { id: 3, time: "10:30 AM", start: "10:30", subject: "English" },
  { id: 4, time: "11:30 AM", start: "11:30", subject: "Computer Science" },
  { id: 5, time: "01:30 PM", start: "13:30", subject: "Chemistry" },
];
