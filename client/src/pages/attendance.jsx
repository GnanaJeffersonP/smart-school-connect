import { useState, useEffect, useMemo } from "react";
import { getStudentAttendance } from "./Attendance/attendanceApi";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const LABEL = {
  P: "Present",
  A: "Absent",
};

const pad = (n) => String(n).padStart(2, "0");

const makeKey = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

// Academic year: June to May
const acYear = (y, m) => (m >= 5 ? y : y - 1);

function count(data, filter) {
  let p = 0;
  let a = 0;

  for (const k in data) {
    if (!filter(k)) continue;

    if (data[k] === "P") p++;
    else if (data[k] === "A") a++;
  }

  const w = p + a;

  return {
    p,
    a,
    w,
    rate: w ? Math.round((1000 * p) / w) / 10 : 0,
  };
}

export default function Attendance() {
  const [data, setData] = useState({});
  const [view, setView] = useState(() => {
    const today = new Date();
    return { y: today.getFullYear(), m: today.getMonth() };
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch real attendance from backend
  const loadAttendance = () => {
    setLoading(true);
    setError("");

    getStudentAttendance()
      .then((response) => {
        const attendanceData = {};

        response.records.forEach((record) => {
          // Convert backend status to calendar status
          const key = record.date;

          attendanceData[key] =
            record.status === "present" ? "P" : "A";
        });

        setData(attendanceData);
      })
      .catch((err) => {
        console.error("Student attendance error:", err);
        setError(err.message || "Failed to load attendance records.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadAttendance();
  }, []);

  const ay = acYear(view.y, view.m);

  // Attendance for the selected academic year
  const total = useMemo(
    () =>
      count(data, (key) => {
        const [y, m] = key.split("-").map(Number);
        return acYear(y, m - 1) === ay;
      }),
    [data, ay]
  );

  // Attendance for the selected month
  const prefix = `${view.y}-${pad(view.m + 1)}-`;

  const month = useMemo(
    () => count(data, (key) => key.startsWith(prefix)),
    [data, prefix]
  );

  // Latest 5 records
  const recent = useMemo(
    () =>
      Object.keys(data)
        .sort()
        .reverse()
        .slice(0, 5),
    [data]
  );

  const changeMonth = (delta) => {
    setView(({ y, m }) => {
      const n = m + delta;

      if (n < 0) return { y: y - 1, m: 11 };
      if (n > 11) return { y: y + 1, m: 0 };

      return { y, m: n };
    });
  };

  const firstDay = new Date(view.y, view.m, 1).getDay();
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();

  return (
    <div className="att-page">
      <style>{css}</style>

      <div className="att-wrap">
        {/* Header */}
        <header className="att-head">
          <div>
            <h1>Attendance</h1>
            <p className="muted">
              Track your daily attendance and view monthly records.
            </p>
          </div>

          <div className="ctrl">
            <label>
              Academic year{" "}
              <select
                value={ay}
                onChange={(e) =>
                  setView({
                    y: Number(e.target.value),
                    m: 5,
                  })
                }
              >
                {[2024, 2025, 2026, 2027, 2028].map((y) => (
                  <option key={y} value={y}>
                    {y} – {y + 1}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </header>

        {/* Loading */}
        {loading && (
          <div className="card loading">
            <p>Loading your attendance...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="card error-box">
            <p>{error}</p>
            <button onClick={loadAttendance}>Try again</button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Statistics */}
            <section className="stats">
              <Stat cls="s1" label="Present days" value={total.p} />
              <Stat cls="s2" label="Absent days" value={total.a} />
              <Stat cls="s3" label="Attendance rate" value={`${total.rate}%`} />
              <Stat cls="s4" label="Total working days" value={total.w} />
            </section>

            <div className="grid">
              {/* Calendar */}
              <div>
                <div className="card">
                  <div className="mh">
                    <button
                      onClick={() => changeMonth(-1)}
                      aria-label="Previous month"
                    >
                      &lt;
                    </button>

                    <strong>
                      {MONTHS[view.m]} {view.y}
                    </strong>

                    <button
                      onClick={() => changeMonth(1)}
                      aria-label="Next month"
                    >
                      &gt;
                    </button>
                  </div>

                  <div className="cal">
                    {DAYS.map((d, i) => (
                      <div
                        key={i}
                        className={"dn" + (i === 0 ? " sun" : "")}
                      >
                        {d}
                      </div>
                    ))}

                    {Array.from({ length: firstDay }, (_, i) => (
                      <div key={"b" + i} />
                    ))}

                    {Array.from({ length: daysInMonth }, (_, i) => {
                      const d = i + 1;
                      const k = makeKey(view.y, view.m, d);
                      const status = data[k] || "";
                      const isSunday =
                        new Date(view.y, view.m, d).getDay() === 0;

                      return (
                        <div
                          key={k}
                          title={status ? LABEL[status] : "Not marked"}
                          className={`d ${status} ${
                            isSunday ? "sun" : ""
                          }`}
                        >
                          {d}
                        </div>
                      );
                    })}
                  </div>

                  <div className="legend">
                    <span>
                      <i
                        className="dot"
                        style={{ background: "var(--green)" }}
                      />
                      Present
                    </span>

                    <span>
                      <i
                        className="dot"
                        style={{ background: "var(--red)" }}
                      />
                      Absent
                    </span>

                    <span>
                      <i
                        className="dot"
                        style={{ background: "var(--grey)" }}
                      />
                      Not marked
                    </span>
                  </div>
                </div>
              </div>

              {/* Monthly summary and recent records */}
              <div>
                <div className="card">
                  <h2>Monthly summary</h2>

                  <div className="sum">
                    <div
                      className="ring"
                      style={{
                        background: `conic-gradient(
                          var(--green) ${month.rate * 3.6}deg,
                          rgba(255,255,255,.12) 0
                        )`,
                      }}
                    >
                      <div>
                        <b>{month.rate}%</b>
                        Attendance
                      </div>
                    </div>

                    <div className="rows">
                      <p>
                        <span>
                          <i
                            className="dot"
                            style={{ background: "var(--green)" }}
                          />
                          Present
                        </span>
                        <b>{month.p} days</b>
                      </p>

                      <p>
                        <span>
                          <i
                            className="dot"
                            style={{ background: "var(--red)" }}
                          />
                          Absent
                        </span>
                        <b>{month.a} days</b>
                      </p>

                      <p>
                        <span>
                          <i
                            className="dot"
                            style={{ background: "var(--grey)" }}
                          />
                          Working days
                        </span>
                        <b>{month.w} days</b>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <h2>Recent records</h2>

                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Day</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recent.length === 0 && (
                        <tr>
                          <td colSpan={3}>No attendance records yet.</td>
                        </tr>
                      )}

                      {recent.map((k) => {
                        const dt = new Date(`${k}T00:00`);

                        return (
                          <tr key={k}>
                            <td>
                              {pad(dt.getDate())}{" "}
                              {MONTHS[dt.getMonth()].slice(0, 3)}{" "}
                              {dt.getFullYear()}
                            </td>

                            <td>{DAYS[dt.getDay()]}</td>

                            <td>
                              <span className={`pill ${data[k]}`}>
                                {LABEL[data[k]]}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Stat({ cls, label, value }) {
  return (
    <div className={`stat ${cls}`}>
      <small>{label}</small>
      <b>{value}</b>
    </div>
  );
}

const css = `
.att-page{
  --panel:rgba(20,40,72,.75);
  --line:rgba(255,255,255,.1);
  --text:#eaf0fa;
  --muted:#9fb0cb;
  --green:#3ddc84;
  --green-d:#1f6b3f;
  --red:#ff7a85;
  --red-d:#7a2a33;
  --gold:#f5b942;
  --grey:#b9c0cc;
  --grey-d:#3b465a;
  font-family:"Segoe UI",system-ui,sans-serif;
  color:var(--text);
  min-height:100vh;
  padding:20px;
  background:linear-gradient(160deg,#0e2a4d,#07111f 70%);
}

.att-page *{
  box-sizing:border-box;
  margin:0;
}

.att-wrap{
  max-width:1150px;
  margin:auto;
  background:var(--panel);
  border:1px solid var(--line);
  border-radius:22px;
  padding:24px;
}

.att-head{
  display:flex;
  justify-content:space-between;
  align-items:center;
  flex-wrap:wrap;
  gap:14px;
  margin-bottom:20px;
}

.att-head h1{
  font-size:26px;
}

.muted{
  color:var(--muted);
  font-size:14px;
  margin-top:2px;
}

.ctrl{
  display:flex;
  gap:10px;
  align-items:center;
  flex-wrap:wrap;
}

.att-page select,
.att-page button{
  font:inherit;
  color:var(--text);
  background:rgba(255,255,255,.08);
  border:1px solid var(--line);
  border-radius:10px;
  padding:8px 12px;
  cursor:pointer;
}

.att-page select option{
  color:#000;
}

.att-page button:hover{
  background:rgba(255,255,255,.16);
}

.att-page button:focus-visible,
.att-page select:focus-visible{
  outline:2px solid var(--gold);
}

.stats{
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(200px,1fr));
  gap:14px;
  margin-bottom:18px;
}

.stat{
  padding:16px 18px;
  border-radius:14px;
  border:1px solid var(--line);
}

.stat small{
  color:var(--muted);
  font-size:14px;
}

.stat b{
  display:block;
  font-size:30px;
  margin-top:2px;
}

.s1{background:rgba(61,220,132,.12)}
.s2{background:rgba(255,122,133,.12)}
.s3{background:rgba(245,185,66,.12)}
.s4{background:rgba(111,168,255,.12)}

.grid{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:18px;
}

@media(max-width:800px){
  .grid{
    grid-template-columns:1fr;
  }
}

.card{
  border:1px solid var(--line);
  border-radius:14px;
  padding:16px;
  background:rgba(255,255,255,.03);
  margin-bottom:18px;
}

.card h2{
  font-size:17px;
  margin-bottom:12px;
}

.mh{
  display:flex;
  justify-content:space-between;
  align-items:center;
  margin-bottom:10px;
}

.mh strong{
  font-size:18px;
}

.cal{
  display:grid;
  grid-template-columns:repeat(7,1fr);
  gap:6px;
  text-align:center;
}

.dn{
  color:var(--gold);
  font-size:13px;
  padding:6px 0;
}

.dn.sun,
.d.sun{
  color:var(--red);
}

.d{
  height:38px;
  width:38px;
  margin:auto;
  border-radius:50%;
  display:grid;
  place-items:center;
  font-size:14px;
  border:2px solid transparent;
}

.d.P{
  background:var(--green-d);
  border-color:#2a8f55;
  color:var(--text);
}

.d.A{
  background:var(--red-d);
  border-color:#b04552;
  color:var(--text);
}

.d.H{
  background:var(--grey-d);
  border-color:#66738a;
  color:var(--text);
}

.legend{
  display:flex;
  gap:18px;
  justify-content:center;
  margin-top:14px;
  font-size:13px;
  color:var(--muted);
  flex-wrap:wrap;
}

.dot{
  display:inline-block;
  width:11px;
  height:11px;
  border-radius:50%;
  margin-right:6px;
}

.sum{
  display:flex;
  align-items:center;
  gap:24px;
  flex-wrap:wrap;
}

.ring{
  width:130px;
  height:130px;
  border-radius:50%;
  display:grid;
  place-items:center;
  text-align:center;
  font-size:12px;
  color:var(--muted);
}

.ring div{
  width:104px;
  height:104px;
  border-radius:50%;
  background:#10223e;
  display:grid;
  place-content:center;
}

.ring b{
  font-size:20px;
  color:var(--text);
}

.rows{
  flex:1;
  min-width:180px;
}

.rows p{
  display:flex;
  justify-content:space-between;
  padding:7px 0;
  font-size:14px;
}

.att-page table{
  width:100%;
  border-collapse:collapse;
  font-size:14px;
}

.att-page th{
  text-align:left;
  color:var(--muted);
  font-weight:500;
  padding:8px;
}

.att-page td{
  padding:8px;
  border-top:1px solid var(--line);
}

.pill{
  padding:3px 12px;
  border-radius:12px;
  font-size:12px;
}

.pill.P{
  background:var(--green-d);
  color:#b9f5d2;
}

.pill.A{
  background:var(--red-d);
  color:#ffd0d5;
}

.pill.H{
  background:var(--grey-d);
  color:#dde3ec;
}

.loading{
  text-align:center;
  padding:30px;
  color:var(--muted);
}

.error-box{
  color:#ffb9c0;
  background:rgba(255,122,133,.1);
  border-color:rgba(255,122,133,.3);
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:12px;
  flex-wrap:wrap;
}
`;