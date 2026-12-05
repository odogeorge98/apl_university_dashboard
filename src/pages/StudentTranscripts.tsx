import { useState } from "react";
import { getTranscript, removeTranscriptDraft, saveTranscriptDraft, type TranscriptData, type TranscriptRequest } from "../api/student";
import { useResource } from "../hooks/useResource";
import { StudentPage } from "../components/StudentShell";
import { Icon } from "../components/Icon";
import { Badge, Button, Card, ErrorState, Field, Modal, PageLoading, cx, toast } from "../components/ui";

const PURPOSES = ["Postgraduate application", "Employment verification", "Scholarship application", "Professional registration", "Personal records"];
const DELIVERY = ["Electronic copy to recipient · Preference only", "Sealed hard copy to recipient · Preference only", "Copy to me · Unofficial preview only"];

export default function StudentTranscripts() {
  const { data, loading, error, reload } = useResource(getTranscript, []);
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<TranscriptRequest | null>(null);
  if (loading) return <PageLoading />;
  if (error || !data) return <ErrorState message={error ?? "No data"} onRetry={reload} />;
  const a = data.active;

  return (
    <StudentPage>
      <div className="sp-head"><div><h1 className="big-h">Your record, ready for the next step.</h1><p className="big-sub">Amina Yusuf · CSC/24/001 · Personal transcript request</p></div><Button variant="dark" onClick={() => setOpen(true)}>New request →</Button></div>
      <div className="banner banner-purple mt-s"><span className="banner-ico"><Icon name="info" size={14} /></span><div><strong>Student workspace</strong><div>Institution-owned records, governed access — This account is restricted to Ìmọ University. Student identity and contact corrections are handled by MIS / ICT with an audit record.</div></div></div>

      <div className="sp-grid mt-s">
        <Card className="tr-doc">
          <div className="tr-head"><span className="tr-ico"><Icon name="departments" size={22} /></span><div><h2>{data.institution}</h2><p>{data.office}</p></div></div>
          <span className="tag-soft up">ACADEMIC TRANSCRIPT · UNOFFICIAL PREVIEW</span>
          <div className="table-wrap flat"><table className="tbl"><thead><tr><th>Student</th><th>Programme</th></tr></thead>
            <tbody><tr><td><strong>Amina Yusuf · CSC/24/001</strong></td><td>{data.programme}</td></tr><tr><td>{data.entry}</td><td>Faculty of Science · 200 level</td></tr></tbody></table></div>
          <h3 className="tr-h">Previous academic sessions</h3>
          <div className="table-wrap flat"><table className="tbl"><thead><tr><th>Session / semester</th><th>Credits</th><th>Points</th><th>GPA</th></tr></thead>
            <tbody>{data.previous.map((p) => <tr key={p.session}><td><strong>{p.session}</strong></td><td>{p.credits}</td><td>{p.points}</td><td>{p.gpa.toFixed(2)}</td></tr>)}</tbody></table></div>
          <h3 className="tr-h">{data.current.label}</h3>
          <div className="table-wrap flat"><table className="tbl"><thead><tr><th>Course</th><th>Credits</th><th>Grade</th><th>Points</th></tr></thead>
            <tbody>{data.current.courses.map((c) => <tr key={c.code}><td><strong>{c.code} · {c.title}</strong></td><td>{c.credits}</td><td>{c.grade}</td><td>{c.points}</td></tr>)}</tbody></table></div>
          <div className="cum-bar"><div><small>CUMULATIVE TOTAL</small><b>{data.cumulative.credits} credits · {data.cumulative.points} points</b></div><div className="r"><small>CGPA</small><b className="big">{data.cumulative.value.toFixed(2)} / 5.00</b></div></div>
          <p className="fine">Grade points: A=5 · B=4 · C=3 · D=2 · E=1 · F=0. CGPA is total weighted points divided by attempted credits. This preview is not an official certified transcript.</p>
          <p className="fine">Official certification is applied only by Registry after verification. No signature, seal or dispatch is implied by this design.</p>
        </Card>

        <div className="stack">
          <Card>
            <h3 className="card-title">Request {a.reference}</h3><p className="card-sub">Submitted {a.submitted} · Registry review</p>
            <Badge tone="purple">● {a.status}</Badge>
            <ol className="timeline">{a.steps.map((s) => <li key={s.title} className={s.state}><i /><div><strong>{s.title}</strong><small>{s.meta}</small></div></li>)}</ol>
            <div className="ro-field"><span>RECIPIENT INSTITUTION</span><b>{a.recipient}</b></div>
            <div className="ro-field"><span>RECIPIENT EMAIL</span><b>{a.email}</b></div>
            <div className="ro-field"><span>PURPOSE</span><b>{a.purpose}</b></div>
            <div className="banner banner-amber" style={{ marginTop: 12 }}><span className="banner-ico"><Icon name="alert" size={14} /></span><div>No transcript payment configured. Request fees and dispatch integrations require institution setup. No charge has been made.</div></div>
            <Button variant="dark" className="block" onClick={() => setDetail(a)}>View request details</Button>
          </Card>
          <Card><h3 className="card-title">Need another transcript?</h3><p className="small muted" style={{ margin: "8px 0 14px" }}>Check the recipient details carefully before creating a new request. An official transcript is issued only by your university.</p><Button className="block" onClick={() => setOpen(true)}>Start a new request</Button>
            {data.drafts.length > 0 && <ul className="draft-list">{data.drafts.map((d) => <li key={d.reference}><div><strong>{d.recipient}</strong><small>{d.reference} · Draft</small></div><button onClick={() => { removeTranscriptDraft(d.reference); reload(); toast.success("Draft removed"); }}>Remove</button></li>)}</ul>}</Card>
          <div className="hist-card"><h3>Your transcript history</h3>
            <div><span>Total requests</span><b>{data.history.total}</b></div>
            <div><span>Processing</span><b className="chip-a">{data.history.processing} active</b></div>
            <div><span>Dispatched</span><b>{data.history.dispatched}</b></div>
            {data.drafts.length > 0 && <div><span>Drafts</span><b>{data.drafts.length}</b></div>}</div>
        </div>
      </div>
      <NewRequest open={open} onClose={() => setOpen(false)} data={data} onSaved={reload} />
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Request ${detail?.reference}`} sub={`${detail?.status} · ${detail?.submitted}`} footer={<Button variant="primary" onClick={() => setDetail(null)}>Close</Button>}>
        {detail && <dl className="dl view">{([["Recipient", detail.recipient], ["Recipient email", detail.email], ["Purpose", detail.purpose], ["Delivery preference", detail.delivery], ["Dispatched", detail.dispatched ? "Yes" : "Not dispatched"]] as [string, string][]).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      </Modal>
    </StudentPage>
  );
}

function NewRequest({ open, onClose, data, onSaved }: { open: boolean; onClose: () => void; data: TranscriptData; onSaved: () => void }) {
  const [f, setF] = useState({ recipient: "Northbridge School of Computing", email: "admissions@northbridge.example.edu", purpose: PURPOSES[0], delivery: DELIVERY[0] });
  const [busy, setBusy] = useState(false);
  const ok = f.recipient.trim().length > 2 && /^\S+@\S+\.\S+$/.test(f.email);
  const save = async () => {
    setBusy(true);
    try { await saveTranscriptDraft(f); toast.success("Request saved as a draft for later review"); onSaved(); onClose(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not save the draft"); } finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title="New transcript request" sub="Prepare a request for Registry review. No charge or dispatch will occur."
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" busy={busy} disabled={!ok} onClick={save}>Save request draft</Button></>}>
      <div className="banner banner-purple" style={{ marginTop: 0 }}><span className="banner-ico"><Icon name="info" size={14} /></span><div><strong>You already have a processing request</strong><div>{data.active.reference} was submitted on 26 October for {data.active.recipient}. Review it before creating a duplicate.</div></div></div>
      <div className="two"><Field label="Recipient institution *"><input value={f.recipient} onChange={(e) => setF({ ...f, recipient: e.target.value })} /></Field>
        <Field label="Recipient email *"><input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field></div>
      <Field label="Purpose *"><select value={f.purpose} onChange={(e) => setF({ ...f, purpose: e.target.value })}>{PURPOSES.map((p) => <option key={p}>{p}</option>)}</select></Field>
      <Field label="Delivery preference *"><select value={f.delivery} onChange={(e) => setF({ ...f, delivery: e.target.value })}>{DELIVERY.map((p) => <option key={p}>{p}</option>)}</select></Field>
      <p className="fine">Recipient values above are new example draft details. Registry confirms delivery availability and verifies the recipient before any dispatch.</p>
      <div className={cx("sum-box")}><h4>Review summary</h4><p>Amina Yusuf · CSC/24/001 · Ìmọ University</p><p>Recipient: {f.recipient}</p><p>Purpose: {f.purpose} · {f.delivery.includes("Electronic") ? "Electronic preference" : f.delivery.includes("hard") ? "Hard-copy preference" : "Copy to student"}</p><p>Record scope: {data.cumulative.credits} credits · CGPA {data.cumulative.value.toFixed(2)} / 5.00</p></div>
      <div className="banner banner-amber" style={{ marginTop: 0 }}><span className="banner-ico"><Icon name="alert" size={14} /></span><div><strong>Fees &amp; dispatch are not configured</strong><div>Request fees and delivery integrations require institution setup. No charge has been made and no dispatch is implied. Save this as a draft for later review.</div></div></div>
      <p className="fine">Official certification is applied only by Registry after verification.</p>
    </Modal>
  );
}
