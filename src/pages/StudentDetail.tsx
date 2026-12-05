import { useState } from "react";
import { getStudent, referRecordCorrection } from "../api/institution";
import type { StudentDetail as SD } from "../api/types";
import { useResource } from "../hooks/useResource";
import { Link } from "../lib/router";
import { Icon } from "../components/Icon";
import { Footer, PageHeader } from "../components/Shell";
import { Badge, Button, Card, ErrorState, Field, Modal, PageLoading, Tabs, cx, toast } from "../components/ui";

type TabId = "profile" | "academic" | "registration" | "documents" | "history";
const TABS: { id: TabId; label: string }[] = [
  { id: "profile", label: "Profile" },
  { id: "academic", label: "Academic record" },
  { id: "registration", label: "Registration" },
  { id: "documents", label: "Documents" },
  { id: "history", label: "Change history" },
];

export default function StudentDetail({ id }: { id: string }) {
  const { data, loading, error, reload } = useResource(() => getStudent(id), [id]);
  const [tab, setTab] = useState<TabId>("profile");
  const [open, setOpen] = useState(false);
  if (loading) return <PageLoading />;
  if (error || !data) return <ErrorState message={error ?? "Student not found"} onRetry={reload} />;
  const s = data;
  const initials = s.name.split(" ").map((p) => p[0]).join("").slice(0, 2);

  return (
    <>
      <PageHeader
        breadcrumb={<><Link to="/portal/students">Students</Link><span>/</span><strong>{s.name}</strong></>}
        actions={<Button onClick={() => setOpen(true)}>Refer record correction</Button>}
      />
      <div className="page-pad">
        <h1 className="big-h">{s.name}</h1>
        <p className="big-sub">Student record · {s.matric} · Ìmọ University · Institution scope only</p>

        <Card className="mt-s id-card">
          <div className="avatar-lg" aria-hidden="true">{s.photo ? <img src={s.photo} alt="" /> : initials}</div>
          <div>
            <h2>{s.name}</h2>
            <p>{s.programme} · {s.faculty} · {s.level} level</p>
            <div className="badge-row">{s.badges.map((b) => <Badge key={b.label} tone={b.tone}>{b.label}</Badge>)}</div>
          </div>
        </Card>

        <div className="kpis mt-s">
          <div><b>{s.cgpa.value.toFixed(2)} / 5</b><strong>CGPA</strong><small>{s.cgpa.points} grade points ÷ {s.cgpa.credits} credits</small></div>
          <div><b>{s.gpa.value.toFixed(2)} / 5</b><strong>Semester GPA</strong><small>{s.gpa.points} grade points ÷ {s.gpa.credits} credits</small></div>
          <div><b>{s.creditsEarned.earned} / {s.creditsEarned.total}</b><strong>Credits earned</strong><small>{s.creditsEarned.total - s.creditsEarned.earned} remaining</small></div>
          <div><b>{s.nysc.label}</b><strong>NYSC</strong><small>{s.nysc.hint}</small></div>
        </div>

        <Tabs tabs={TABS} value={tab} onChange={setTab} />

        <div className="detail-grid">
          <div className="stack">
            {tab === "profile" && (<>
              <Card pad={false}>
                <div className="pad-h"><h3 className="card-title">Verified student profile</h3><p className="card-sub">Read-only for this administrator role</p></div>
                <table className="tbl kv"><thead><tr><th>Field</th><th>Record</th></tr></thead>
                  <tbody>{s.profile.map((p) => <tr key={p.field}><td><strong>{p.field}</strong></td><td className="muted">{p.value}</td></tr>)}</tbody></table>
                <p className="fine pad-h">Student name, photo, date of birth and contact details can only be corrected by authorized MIS / ICT staff.</p>
              </Card>
              <ResultsCard s={s} />
            </>)}
            {tab === "academic" && <ResultsCard s={s} />}
            {tab === "registration" && (
              <Card pad={false}>
                <div className="pad-h"><h3 className="card-title">Course registration</h3><p className="card-sub">2025/26 · First semester</p></div>
                <table className="tbl"><thead><tr><th>Course</th><th>Credits</th><th>Status</th></tr></thead>
                  <tbody>{s.registration.map((r) => <tr key={r.course}><td><strong>{r.course}</strong></td><td>{r.credits}</td><td><Badge tone="green">{r.status}</Badge></td></tr>)}</tbody></table>
              </Card>
            )}
            {tab === "documents" && (
              <Card pad={false}>
                <div className="pad-h"><h3 className="card-title">Documents</h3><p className="card-sub">Institution-held records for this student</p></div>
                <table className="tbl"><thead><tr><th>Document</th><th>Type</th><th>Date</th></tr></thead>
                  <tbody>{s.documents.map((r) => <tr key={r.name}><td><strong>{r.name}</strong></td><td>{r.type}</td><td className="muted">{r.date}</td></tr>)}</tbody></table>
              </Card>
            )}
            {tab === "history" && (
              <Card pad={false}>
                <div className="pad-h"><h3 className="card-title">Change history</h3><p className="card-sub">Every correction is recorded with an actor and timestamp</p></div>
                <table className="tbl"><thead><tr><th>Field</th><th>From</th><th>To</th><th>By</th></tr></thead>
                  <tbody>
                    {s.changeHistory.length === 0 && <tr><td colSpan={4} className="empty">No changes recorded.</td></tr>}
                    {s.changeHistory.map((r, i) => <tr key={i}><td><strong>{r.field}</strong></td><td className="muted">{r.from}</td><td>{r.to}</td><td className="muted">{r.by}<br /><small>{r.at}</small></td></tr>)}
                  </tbody></table>
              </Card>
            )}
          </div>

          <div className="stack">
            <Card>
              <h3 className="card-title">Authorized guardian</h3>
              <p className="guardian-n">{s.guardian.name}</p>
              <p className="muted small">{s.guardian.relation}</p>
              <Badge tone="green">{s.guardian.access}</Badge>
              <p className="fine">{s.guardian.note}</p>
            </Card>
            <Card>
              <h3 className="card-title">Record activity</h3>
              <ul className="rec-act">
                {s.activity.map((a) => <li key={a.id}><i className={cx("dot", a.tone)} /><div><strong>{a.title}</strong><small>{a.meta}</small></div></li>)}
              </ul>
              <Link to="/portal/audit" className="link-strong">View complete audit record →</Link>
            </Card>
            <div className="banner banner-purple">
              <span className="banner-ico"><Icon name="info" size={16} /></span>
              <div><strong>Finance shown only to permitted roles</strong><div>This record view does not grant access to fees, payments or reconciliation details.</div></div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
      <CorrectionModal open={open} onClose={() => setOpen(false)} s={s} />
    </>
  );
}

function ResultsCard({ s }: { s: SD }) {
  return (
    <Card pad={false}>
      <div className="pad-h"><h3 className="card-title">Published academic record</h3><p className="card-sub">2025/26 · First semester</p></div>
      <table className="tbl"><thead><tr><th>Course</th><th>Credits</th><th>Score</th><th>Grade</th></tr></thead>
        <tbody>{s.results.map((r) => <tr key={r.course}><td><strong>{r.course}</strong></td><td>{r.credits}</td><td>{r.score}</td><td><b>{r.grade}</b></td></tr>)}</tbody></table>
    </Card>
  );
}

function CorrectionModal({ open, onClose, s }: { open: boolean; onClose: () => void; s: SD }) {
  const [field, setField] = useState("Phone number");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try {
      const r = await referRecordCorrection(s.id, { field, reason });
      toast.success(`Correction referred to MIS / ICT${r.reference ? ` · ${r.reference}` : ""}`);
      setReason(""); onClose();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not refer correction"); }
    finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title="Refer record correction" sub={`${s.name} · ${s.matric}`}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" busy={busy} disabled={reason.trim().length < 10} onClick={submit}>Refer to MIS / ICT</Button></>}>
      <p className="small muted">Identity and contact details can only be changed by MIS / ICT. This sends a request with an audit record; the student and linked guardian are notified once it is applied.</p>
      <Field label="Field to correct">
        <select value={field} onChange={(e) => setField(e.target.value)}>
          {["Full name", "Photo", "Date of birth", "Institution email", "Phone number", "Programme"].map((f) => <option key={f}>{f}</option>)}
        </select>
      </Field>
      <Field label="Reason (min. 10 characters)"><textarea rows={4} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Describe what is wrong and the evidence you hold…" /></Field>
    </Modal>
  );
}
