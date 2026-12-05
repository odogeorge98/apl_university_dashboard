import { useState } from "react";
import { GRADE_SCALE, getResults, requestCorrection, type Gpa, type SemesterResults, type StudentRecord } from "../api/student";
import { useResource } from "../hooks/useResource";
import { downloadFile, StudentPage } from "../components/StudentShell";
import { Icon } from "../components/Icon";
import { Badge, Button, Card, ErrorState, Field, Modal, PageLoading, toast } from "../components/ui";

export function statementHtml(s: StudentRecord, sem: SemesterResults, cum: Gpa) {
  return `<!doctype html><meta charset="utf-8"><title>Statement of results</title><style>body{font:14px Outfit,Arial,sans-serif;max-width:720px;margin:40px auto;color:#0f1a3a}table{width:100%;border-collapse:collapse}td,th{padding:8px;border-bottom:1px solid #e6e9f4;text-align:left}small{color:#7a84a3}</style>
<h1>${s.institution}</h1><p><b>Unofficial statement of results</b><br><small>${s.name} · ${s.matric} · ${s.programme} · ${s.level} level</small></p><h3>${sem.label}</h3>
<table><tr><th>Course</th><th>Credits</th><th>Score</th><th>Grade</th><th>Points</th></tr>${sem.courses.map((c) => `<tr><td>${c.code} · ${c.title}</td><td>${c.credits}</td><td>${c.score}</td><td>${c.grade}</td><td>${c.points}</td></tr>`).join("")}
<tr><td><b>Semester total</b></td><td>${sem.credits}</td><td>—</td><td>${sem.gpa.toFixed(2)} GPA</td><td>${sem.weighted}</td></tr></table>
<p><b>Cumulative GPA: ${cum.value.toFixed(2)} / 5.00</b> (${cum.points} points ÷ ${cum.credits} credits)</p><p><small>This statement is not an official certified transcript. Official certification is applied only by Registry.</small></p>`;
}

export default function StudentResults() {
  const [sem, setSem] = useState<string | undefined>();
  const { data, loading, error, reload } = useResource(() => getResults(sem), [sem]);
  const [corr, setCorr] = useState(false);
  if (loading && !data) return <PageLoading />;
  if (error || !data) return <ErrorState message={error ?? "No data"} onRetry={reload} />;
  const { semester: s, cumulative: c, student } = data;
  const isCurrent = data.options[0].id === s.id;

  return (
    <StudentPage>
      <h1 className="big-h">Your progress, in perspective.</h1>
      <p className="big-sub">{student.name} · {student.matric} · {student.programme} · {student.level} level</p>
      <div className="row-b mt-s wrap">
        <select className="sel" value={s.id} onChange={(e) => setSem(e.target.value)} aria-label="Semester">{data.options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>
        <div className="row-gap"><Badge tone="green">{s.published}</Badge>
          <Button variant="primary" onClick={() => { downloadFile(`statement-${s.id}.html`, statementHtml(student, s, c)); toast.success("Statement downloaded"); }}>Download statement ↓</Button></div>
      </div>

      <div className="hero-purple mt-s">
        <div><small>{s.label.toUpperCase()}</small><h2>Six courses. A strong step forward.</h2><p>{s.credits} credits · {s.weighted} weighted points · All six courses passed</p></div>
        <div className="hp-gpa"><b>{s.gpa.toFixed(2)}</b><span>Semester GPA / 5.00</span></div>
      </div>

      <div className="grid-3 mt-s">
        <div className="s-card"><small>Cumulative GPA</small><b>{c.value.toFixed(2)} / 5</b><span>{c.points} weighted points ÷ {c.credits} credits</span></div>
        <div className="s-card"><small>Programme credits earned</small><b>{data.creditsEarned.earned} / {data.creditsEarned.required}</b><span>{((data.creditsEarned.earned / data.creditsEarned.required) * 100).toFixed(1)}% of programme requirement</span></div>
        <div className="s-card"><small>Previous semesters</small><b>{data.previous.credits} cr · {data.previous.points} pts</b><span>Cumulative includes this semester</span></div>
      </div>

      <Card className="mt" pad={false}>
        <div className="pad-h"><h3 className="card-title">Complete semester results</h3><p className="card-sub">Read-only · {student.institution} · {student.programme} · {student.level} level</p></div>
        <div className="table-wrap flat"><table className="tbl"><thead><tr><th>Course</th><th>Credits</th><th>Score</th><th>Grade</th><th>Points</th></tr></thead>
          <tbody>{s.courses.map((x) => <tr key={x.code}><td><strong>{x.code.replace(" ", "")} · {x.title}</strong></td><td>{x.credits}</td><td>{x.score}</td><td>{x.grade}</td><td>{x.points}</td></tr>)}
            <tr className="total"><td><strong>SEMESTER TOTAL</strong></td><td>{s.credits}</td><td>—</td><td>{s.gpa.toFixed(2)} GPA</td><td>{s.weighted}</td></tr></tbody></table></div>
        <div className="banner banner-purple in-card"><span className="banner-ico"><Icon name="info" size={14} /></span><div><strong>How your GPA is calculated</strong><div>Weighted points = credit units × grade point. Semester: {s.weighted} ÷ {s.credits} = {s.gpa.toFixed(2)}. {isCurrent ? <>Cumulative: ({data.previous.points} + {s.weighted}) ÷ ({data.previous.credits} + {s.credits}) = {(c.points / c.credits).toFixed(3)}, displayed as {c.value.toFixed(2)}.</> : null}</div></div></div>
      </Card>

      <div className="grid-2 mt wide-left">
        <Card><h3 className="card-title">Grade legend · 5-point scale</h3>
          <div className="legend-grid">{GRADE_SCALE.map((g) => <div key={g.g}><span>{g.g}</span><small>{g.range} · {g.pts}</small></div>)}</div></Card>
        <Card><h3 className="card-title">Something needs correcting?</h3>
          <p className="small muted" style={{ margin: "8px 0 14px" }}>Scores are read-only. Raise a result enquiry with Registry through your institution's correction route.</p>
          <Button onClick={() => setCorr(true)}>Request result correction →</Button>
          <p className="fine">Include the course code and semester. Do not share your full statement in public support.</p></Card>
      </div>
      <CorrectionModal open={corr} onClose={() => setCorr(false)} title="Request result correction" fields={["CSC 201", "CSC 203", "MTH 201", "STA 201", "GST 201", "CSC 205"]} label="Course" />
    </StudentPage>
  );
}

export function CorrectionModal({ open, onClose, title, fields, label }: { open: boolean; onClose: () => void; title: string; fields: string[]; label: string }) {
  const [field, setField] = useState(fields[0]);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async () => {
    setBusy(true);
    try { const r = await requestCorrection({ field, details }); toast.success(`Request sent to Registry · ${r.reference}`); setDetails(""); onClose(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not send your request"); } finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title={title} sub="Routed to the right office with an audit record."
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" busy={busy} disabled={details.trim().length < 10} onClick={send}>Send request</Button></>}>
      <Field label={label}><select value={field} onChange={(e) => setField(e.target.value)}>{fields.map((f) => <option key={f}>{f}</option>)}</select></Field>
      <Field label="What needs correcting? (min. 10 characters)"><textarea rows={4} value={details} onChange={(e) => setDetails(e.target.value)} /></Field>
      <p className="fine">Never include passwords, PINs or banking details.</p>
    </Modal>
  );
}
