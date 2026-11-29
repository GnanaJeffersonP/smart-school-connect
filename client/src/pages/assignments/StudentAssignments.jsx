import { useState } from "react";
import { useAssignments, getStatus, formatDate, submitAssignment, SUBJECTS } from "./assignmentStore";

const ICONS = {
  Mathematics: "🧮", Physics: "⚛️", Chemistry: "🧪", Biology: "🧬", English: "📖", "Computer Sci.": "💻",
};
const STATUS_LABEL = { pending: "Pending", submitted: "Submitted", overdue: "Overdue" };
const FILTERS = [
  { id: "all", label: "All Assignments" },
  { id: "pending", label: "Pending" },
  { id: "submitted", label: "Submitted" },
  { id: "overdue", label: "Overdue" },
];

/* Props: studentId and className come from your login/profile data. */
export default function StudentAssignments({ studentId = "student1", className = "Grade XII" }) {
  const { assignments, submissions } = useAssignments();
  const [filter, setFilter] = useState("all");
  const [subject, setSubject] = useState("All Subjects");
  const [open, setOpen] = useState(null); // assignment shown in the modal

  // Only this student's class, with status attached
  const items = assignments
    .filter((a) => a.className === className)
    .map((a) => {
      const sub = submissions[`${studentId}:${a.id}`];
      return { ...a, sub, status: getStatus(a, sub) };
    });

  const total = items.length;
  const count = (s) => items.filter((i) => i.status === s).length;
  const submitted = count("submitted"), pending = count("pending"), overdue = count("overdue");
  const percent = total ? Math.round((submitted / total) * 100) : 0;

  const visible = items.filter(
    (i) => (filter === "all" || i.status === filter) && (subject === "All Subjects" || i.subject === subject)
  );
  const upcoming = items
    .filter((i) => i.status === "pending")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 3);

  // Donut segments (degrees)
  const g = total ? (submitted / total) * 360 : 0;
  const y = total ? (pending / total) * 360 : 0;
  const donut = total
    ? `conic-gradient(#2fb457 0 ${g}deg, #f5c542 ${g}deg ${g + y}deg, #ef6b73 ${g + y}deg 360deg)`
    : "rgba(255,255,255,0.12)";

  return (
    <div className="as-page">
      <style>{css}</style>

      <header className="as-head">
        <h1>Assignments</h1>
        <p>View, submit and track your class assignments.</p>
      </header>

      <section className="as-stats">
        <Stat icon="📄" tone="blue" value={total} label="Total Assignments" />
        <Stat icon="✅" tone="green" value={submitted} label="Submitted" />
        <Stat icon="⏳" tone="amber" value={pending} label="Pending" />
        <Stat icon="⚠️" tone="red" value={overdue} label="Overdue" />
      </section>

      <div className="as-grid">
        <main>
          <div className="as-filters">
            {FILTERS.map((f) => (
              <button key={f.id} className={filter === f.id ? "on" : ""} onClick={() => setFilter(f.id)}>
                {f.label}
              </button>
            ))}
            <select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Filter by subject">
              <option>All Subjects</option>
              {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>

          <div className="as-list">
            {total === 0 ? (
              <Empty
                icon="📭"
                title="No assignments yet"
                text="Your teachers haven't assigned any homework. New assignments will appear here as soon as they are posted."
              />
            ) : visible.length === 0 ? (
              <Empty icon="🔎" title="Nothing matches" text="Try a different filter or subject." />
            ) : (
              visible.map((a) => (
                <div className="as-row" key={a.id}>
                  <div className="subj">
                    <span className="ic">{ICONS[a.subject] || "📘"}</span>
                    <b>{a.subject}</b>
                  </div>
                  <div className="title">{a.title}</div>
                  <div className="due">📅 Due: {formatDate(a.dueDate)}</div>
                  <span className={`badge ${a.status}`}>{STATUS_LABEL[a.status]}</span>
                  <button className={a.status === "submitted" ? "ghost" : "dark"} onClick={() => setOpen(a)}>
                    {a.status === "submitted" ? "View" : "Submit"}
                  </button>
                </div>
              ))
            )}
          </div>
        </main>

        <aside>
          <div className="panel">
            <h2>Upcoming Assignments</h2>
            {upcoming.length === 0 ? (
              <p className="muted pad">Nothing due soon.</p>
            ) : (
              upcoming.map((a) => (
                <button className="up" key={a.id} onClick={() => setOpen(a)}>
                  <span className="ic">{ICONS[a.subject] || "📘"}</span>
                  <span>
                    <b>{a.subject} – {a.title}</b>
                    <small>(Due: {formatDate(a.dueDate)})</small>
                  </span>
                </button>
              ))
            )}
          </div>

          <div className="panel">
            <h2>Assignment Progress</h2>
            <div className="prog">
              <div className="donut" style={{ background: donut }}>
                <div><b>{percent}%</b><small>Completed</small></div>
              </div>
              <ul>
                <li><i style={{ background: "#2fb457" }} />Submitted <b>{submitted}</b></li>
                <li><i style={{ background: "#f5c542" }} />Pending <b>{pending}</b></li>
                <li><i style={{ background: "#ef6b73" }} />Overdue <b>{overdue}</b></li>
              </ul>
            </div>
          </div>
        </aside>
      </div>

      {open && (
        <Modal
          assignment={items.find((i) => i.id === open.id) || open}
          onClose={() => setOpen(null)}
          onSubmit={(data) => submitAssignment(studentId, open.id, data)}
        />
      )}
    </div>
  );
}

function Stat({ icon, tone, value, label }) {
  return (
    <div className="stat">
      <span className={`bubble ${tone}`}>{icon}</span>
      <div><b>{value}</b><small>{label}</small></div>
    </div>
  );
}

function Empty({ icon, title, text }) {
  return (
    <div className="empty">
      <div className="empty-ic">{icon}</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

function Modal({ assignment: a, onClose, onSubmit }) {
  const [fileName, setFileName] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const done = a.status === "submitted";

  const handleSubmit = () => {
    if (!fileName && !note.trim()) return setError("Attach a file or write a note before submitting.");
    onSubmit({ fileName, note: note.trim() });
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h2>{a.title}</h2>
        <p className="muted">{a.subject} · Due {formatDate(a.dueDate)} · <span className={`badge ${a.status}`}>{STATUS_LABEL[a.status]}</span></p>
        {a.description && <p className="desc">{a.description}</p>}
        {a.teacher && <p className="muted">Assigned by {a.teacher}</p>}

        {done ? (
          <div className="subbox">
            <b>Submitted on {formatDate(a.sub.submittedOn)}</b>
            {a.sub.fileName && <p>File: {a.sub.fileName}</p>}
            {a.sub.note && <p>Note: {a.sub.note}</p>}
          </div>
        ) : (
          <>
            {a.status === "overdue" && <p className="warn">This assignment is overdue. You can still submit it.</p>}
            <label>Attach file
              <input type="file" onChange={(e) => setFileName(e.target.files[0]?.name || "")} />
            </label>
            <label>Note for your teacher (optional)
              <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
            </label>
            {error && <p className="warn">{error}</p>}
          </>
        )}

        <div className="modal-actions">
          <button className="ghost" onClick={onClose}>Close</button>
          {!done && <button className="dark" onClick={handleSubmit}>Submit assignment</button>}
        </div>
      </div>
    </div>
  );
}

const css = `
.as-page{position:relative;overflow:hidden;font-family:"Segoe UI",system-ui,sans-serif;color:#e8eefc;background:linear-gradient(180deg,#0a1a3a,#040a17);min-height:100vh;padding:24px}
.as-page::before{content:"";position:absolute;top:-120px;right:-100px;width:420px;height:420px;border-radius:50%;background:rgba(99,102,241,.18);filter:blur(80px);pointer-events:none}
.as-page::after{content:"";position:absolute;top:-80px;left:-80px;width:320px;height:320px;border-radius:50%;background:rgba(251,191,36,.10);filter:blur(80px);pointer-events:none}
.as-head,.as-stats,.as-grid{position:relative;z-index:1}
.as-page *{box-sizing:border-box;margin:0}
.as-page button{font:inherit;cursor:pointer}
.as-head h1{font-size:30px;color:#fff}
.as-head p,.muted{color:#94a3c4;font-size:14px;margin-top:4px}
.as-head::after{content:"";display:block;width:56px;height:4px;border-radius:4px;background:#fbbf24;margin-top:12px}

.as-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;margin:20px 0}
.stat,.as-list,.panel{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(10px);box-shadow:0 8px 24px rgba(0,0,0,.25)}
.stat{display:flex;align-items:center;gap:12px;border-radius:16px;padding:14px 16px;transition:transform .3s,border-color .3s,box-shadow .3s}
.stat:hover{transform:translateY(-3px);border-color:rgba(251,191,36,.4);box-shadow:0 0 28px -8px rgba(251,191,36,.5)}
.stat b{display:block;font-size:22px;color:#fff}
.stat small{color:#94a3c4}
.bubble{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-size:20px;border:1px solid rgba(255,255,255,.12)}
.bubble.blue{background:rgba(56,189,248,.18)}.bubble.green{background:rgba(52,211,153,.18)}.bubble.amber{background:rgba(251,191,36,.18)}.bubble.red{background:rgba(248,113,113,.18)}

.as-grid{display:grid;grid-template-columns:1fr 320px;gap:20px;align-items:start}
@media(max-width:900px){.as-grid{grid-template-columns:1fr}}

.as-filters{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px}
.as-filters button,.as-filters select{padding:10px 16px;border-radius:12px;background:rgba(255,255,255,.06);color:#e8eefc;border:1px solid rgba(255,255,255,.1);font:inherit;font-size:14px;transition:background .3s}
.as-filters button:hover{background:rgba(255,255,255,.12)}
.as-filters button.on{background:linear-gradient(180deg,#fcd34d,#f59e0b);color:#0a1a3a;border-color:transparent;font-weight:700;box-shadow:0 0 20px rgba(251,191,36,.35)}
.as-filters select{margin-left:auto;background:#0d1b38;color-scheme:dark}
.as-filters select option{background:#0d1b38;color:#e8eefc}

.as-list{border-radius:16px;padding:6px 16px}
.as-row{display:grid;grid-template-columns:150px 1fr 150px 110px 100px;gap:12px;align-items:center;padding:14px 8px;border-bottom:1px solid rgba(255,255,255,.08);font-size:14px;border-radius:10px;transition:background .3s}
.as-row:hover{background:rgba(255,255,255,.05)}
.as-row:last-child{border-bottom:none}
@media(max-width:700px){.as-row{grid-template-columns:1fr 1fr}}
.subj{display:flex;align-items:center;gap:10px}
.ic{width:36px;height:36px;border-radius:10px;background:rgba(251,191,36,.12);border:1px solid rgba(251,191,36,.25);display:inline-grid;place-items:center;flex:none}
.title{font-weight:600;color:#fff}
.due{color:#cbd5ec}

.badge{padding:5px 12px;border-radius:14px;font-size:12px;font-weight:600;text-align:center;display:inline-block}
.badge.pending{background:rgba(251,191,36,.15);color:#fcd34d}
.badge.submitted{background:rgba(52,211,153,.15);color:#6ee7b7}
.badge.overdue{background:rgba(248,113,113,.15);color:#fca5a5}

.dark,.ghost{padding:8px 14px;border-radius:10px;font-size:14px;transition:box-shadow .3s,background .3s}
.dark{background:linear-gradient(180deg,#fcd34d,#f59e0b);color:#0a1a3a;border:none;font-weight:700}
.dark:hover{box-shadow:0 0 18px rgba(251,191,36,.5)}
.ghost{background:rgba(255,255,255,.06);color:#fcd34d;border:1px solid rgba(252,211,77,.4)}
.ghost:hover{background:rgba(255,255,255,.12)}

.empty{text-align:center;padding:48px 20px}
.empty-ic{font-size:44px}
.empty h3{margin:10px 0 6px;color:#fff}
.empty p{color:#94a3c4;max-width:380px;margin:auto;font-size:14px;line-height:1.5}

.panel{border-radius:16px;margin-bottom:18px;overflow:hidden}
.panel h2{background:linear-gradient(90deg,rgba(251,191,36,.22),rgba(255,255,255,.03));color:#fff;font-size:16px;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.08)}
.pad{padding:16px}
.up{display:flex;gap:12px;align-items:center;width:100%;text-align:left;background:none;border:none;border-bottom:1px solid rgba(255,255,255,.08);padding:12px 16px;color:inherit;transition:background .3s}
.up:hover{background:rgba(255,255,255,.05)}
.up b{display:block;font-size:14px;color:#fff}
.up small{color:#94a3c4}

.prog{display:flex;align-items:center;gap:18px;padding:18px;flex-wrap:wrap}
.donut{width:130px;height:130px;border-radius:50%;display:grid;place-items:center}
.donut div{width:92px;height:92px;border-radius:50%;background:#0b1733;display:grid;place-content:center;text-align:center}
.donut b{font-size:22px;color:#fff}
.donut small{font-size:12px;color:#94a3c4}
.prog ul{list-style:none;padding:0;flex:1;font-size:14px}
.prog li{display:flex;align-items:center;gap:8px;padding:5px 0}
.prog li b{margin-left:auto;color:#fff}
.prog i{width:10px;height:10px;border-radius:50%;display:inline-block}

.overlay{position:fixed;inset:0;background:rgba(2,6,18,.7);backdrop-filter:blur(4px);display:grid;place-items:center;padding:16px;z-index:50}
.modal{background:#0b1733;border:1px solid rgba(255,255,255,.12);color:#e8eefc;border-radius:18px;padding:22px;width:100%;max-width:460px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.modal h2{margin-bottom:4px;color:#fff}
.desc{margin:12px 0;line-height:1.5;font-size:14px;color:#cbd5ec}
.modal label{display:block;font-size:14px;margin-top:12px;color:#cbd5ec}
.modal input,.modal textarea{display:block;width:100%;margin-top:6px;padding:8px;border:1px solid rgba(255,255,255,.15);border-radius:8px;font:inherit;background:#0d1b38;color:#e8eefc;color-scheme:dark}
.modal input:focus,.modal textarea:focus{outline:2px solid rgba(251,191,36,.6);border-color:transparent}
.warn{color:#fca5a5;font-size:13px;margin-top:10px}
.subbox{background:rgba(52,211,153,.1);border:1px solid rgba(52,211,153,.25);border-radius:10px;padding:12px;margin-top:12px;font-size:14px}
.subbox p{margin-top:6px;color:#cbd5ec}
.modal-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:18px}
`;
