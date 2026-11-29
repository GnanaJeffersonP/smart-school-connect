
import { DAYS, useTimetable } from "./TimetableStore.js";
/* Student view: read-only */
export default function Timetable({ className = "Grade XII" }) {

  // Correctly extract the values returned by the hook
  const {
    rows,
    loading,
    error
  } = useTimetable(className);

  /* ---------- Download as CSV ---------- */
  const downloadTimetable = () => {
    if (!Array.isArray(rows)) return;

    const lines = [["Time", ...DAYS].join(",")];

    rows.forEach((row) => {
      if (row.breakName) {
        lines.push([
          row.time,
          row.breakName,
          "",
          "",
          "",
          ""
        ].join(","));
      } else {
        lines.push([
          row.time,
          ...(row.subjects || [])
        ].join(","));
      }
    });

    const blob = new Blob(
      [lines.join("\n")],
      { type: "text/csv" }
    );

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "timetable.csv";
    a.click();

    URL.revokeObjectURL(a.href);
  };

  /* ---------- Browser notification ---------- */
  const setReminder = async () => {
    if (!("Notification" in window)) {
      return alert("Notifications are not supported in this browser.");
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      new Notification("Timetable reminder", {
        body: "Your first class starts at 08:30."
      });
    }
  };

  /* ---------- Export to calendar ---------- */
  const syncToCalendar = () => {
    const pad = (n) => String(n).padStart(2, "0");

    const now = new Date();
    const monday = new Date(now);

    monday.setDate(
      now.getDate() - ((now.getDay() + 6) % 7)
    );

    const events = [];

    rows.forEach((row) => {
      if (row.breakName) return;

      const [start, end] = row.time.split("–").map(
        (t) => t.trim()
      );

      const toHM = (time) => {
        let [h, m] = time.split(":").map(Number);

        if (h < 8) h += 12;

        return [h, m];
      };

      const [sh, sm] = toHM(start);
      const [eh, em] = toHM(end);

      (row.subjects || []).forEach((subject, dayIndex) => {
        const day = new Date(monday);

        day.setDate(monday.getDate() + dayIndex);

        const fmt = (h, m) =>
          `${day.getFullYear()}${pad(day.getMonth() + 1)}${pad(day.getDate())}T${pad(h)}${pad(m)}00`;

        events.push([
          "BEGIN:VEVENT",
          `SUMMARY:${subject}`,
          `DTSTART:${fmt(sh, sm)}`,
          `DTEND:${fmt(eh, em)}`,
          "RRULE:FREQ=WEEKLY",
          "END:VEVENT"
        ].join("\n"));
      });
    });

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//School Timetable//EN",
      ...events,
      "END:VCALENDAR"
    ].join("\n");

    const blob = new Blob(
      [ics],
      { type: "text/calendar" }
    );

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "timetable.ics";
    a.click();

    URL.revokeObjectURL(a.href);
  };

  // Loading state
  if (loading) {
    return (
      <div className="tt-wrap">
        <p>Loading timetable...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="tt-wrap">
        <div className="tt-card">
          <p className="text-red-600">
            Unable to load timetable: {error}
          </p>
        </div>
      </div>
    );
  }

  // Safety check
  if (!Array.isArray(rows)) {
    return (
      <div className="tt-wrap">
        <p>Invalid timetable data received.</p>
      </div>
    );
  }

  return (
    <div className="tt-wrap">
      <style>{css}</style>

      <div className="tt-card">

        <h2 className="text-2xl font-bold mb-4">
          {className} Timetable
        </h2>

        <table className="tt-table">
          <thead>
            <tr>
              <th>Time</th>

              {DAYS.map((day) => (
                <th key={day}>{day}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) =>
              row.breakName ? (
                <tr key={row.id}>
                  <td className="time">
                    {row.time}
                  </td>

                  <td colSpan={DAYS.length} className="break">
                    <span className="break-icon">
                      {row.icon}
                    </span>
                    {row.breakName}
                  </td>
                </tr>
              ) : (
                <tr key={row.id}>
                  <td className="time">
                    {row.time}
                  </td>

                  {(row.subjects || []).map(
                    (subject, dayIndex) => (
                      <td key={dayIndex} className="cell">
                        {subject || "—"}
                      </td>
                    )
                  )}
                </tr>
              )
            )}
          </tbody>
        </table>

        <div className="tt-actions">
          <button
            className="gold"
            onClick={downloadTimetable}
          >
            ⬇ Download Timetable
          </button>

          <button onClick={() => window.print()}>
            🖨 Print
          </button>

          <button onClick={setReminder}>
            🔔 Set Reminder
          </button>

          <button onClick={syncToCalendar}>
            📅 Sync to Calendar
          </button>
        </div>

      </div>
    </div>
  );
}

const css = `
.tt-wrap {
  padding: 24px;
  min-height: 100vh;
  background: linear-gradient(to bottom, #0a1a3a, #040a17);
  color: #f8fafc;
  font-family: "Segoe UI", system-ui, sans-serif;
}
.tt-card{
  max-width:900px;
  margin:auto;
  background:#fff;
  border-radius:18px;
  padding:18px;
  box-shadow:0 8px 24px rgba(10,30,70,.15);
  overflow-x:auto
}
.tt-table{
  width:100%;
  min-width:640px;
  border-collapse:separate;
  border-spacing:4px;
  font-size:14px;
  text-align:center
}
.tt-table th{
  background:#0f2750;
  color:#fff;
  padding:12px 8px;
  border-radius:6px;
  font-weight:700
}
.tt-table td{
  padding:10px 6px;
  border-radius:6px
}
.time{
  background:#f6ecc9;
  color:#1b2a4a;
  font-weight:600;
  white-space:nowrap
}
.cell{
  background:#f7f9fc;
  border:1px solid #e3e8f1;
  color:#1b2a4a
}
.break{
  background:#fbf0cf;
  color:#0f2750;
  font-weight:700;
  letter-spacing:.3em;
  text-transform:uppercase
}
.break-icon{
  margin-right:10px;
  letter-spacing:0
}
.tt-actions{
  display:flex;
  gap:10px;
  flex-wrap:wrap;
  justify-content:center;
  margin-top:16px
}
.tt-actions button{
  font:inherit;
  font-size:14px;
  padding:9px 16px;
  border-radius:20px;
  border:1px solid #c8d1e2;
  background:#fff;
  color:#0f2750;
  cursor:pointer
}
.tt-actions button:hover{
  background:#eef2fa
}
.tt-actions .gold{
  background:#f2b632;
  border-color:#f2b632;
  font-weight:600
}
@media print{
  .tt-actions{display:none}
  .tt-wrap{background:#fff;padding:0}
  .tt-card{box-shadow:none}
}
`;
