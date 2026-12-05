import { useMemo, useRef, useState } from "react";
import { getGraduationNysc, submitNyscList, uploadNyscList } from "../api/institution";
import type { GraduationNyscData } from "../api/types";
import { useResource } from "../hooks/useResource";
import { Icon } from "../components/Icon";
import { Footer, PageHeader } from "../components/Shell";
import { Badge, Banner, Button, Card, ErrorState, Modal, PageLoading, Tabs, cx, downloadCsv, toast } from "../components/ui";

type TabId = "graduation" | "nysc" | "history";
const TABS: { id: TabId; label: string }[] = [
  { id: "graduation", label: "Graduation review" },
  { id: "nysc", label: "NYSC list management" },
  { id: "history", label: "Verification history" },
];

export default function GraduationNysc() {
  const { data, loading, error, reload } = useResource(getGraduationNysc, []);
  const [tab, setTab] = useState<TabId>("nysc");
  if (loading) return <PageLoading />;
  if (error || !data) return <ErrorState message={error ?? "No data"} onRetry={reload} />;
  const d = data;

  const downloadTemplate = () => {
    downloadCsv("nysc-list-template.csv", [["Matric number", "Full name", "Programme", "Graduation session", "Date of birth (YYYY-MM-DD)", "State of origin"]]);
    toast.success("NYSC template downloaded");
  };

  return (
    <>
      <PageHeader title="A considered path to graduation." sub="Institution graduation and NYSC list management · Ìmọ University" actions={<Button variant="primary" onClick={downloadTemplate}>Download NYSC template</Button>} />
      <div className="page-pad">
        <Tabs tabs={TABS} value={tab} onChange={setTab} />
        <div className="kpis mt-s">
          <div><b>{d.stats.cohort}</b><strong>{d.cohort} graduation cohort</strong><small>Confirmed graduation records</small><Badge tone="green">Confirmed</Badge></div>
          <div><b>{d.stats.submitted}</b><strong>In submitted NYSC list</strong><small>Uploaded by Registry</small><Badge tone="blue">Submitted</Badge></div>
          <div><b>{d.stats.eligible}</b><strong>Eligible for review</strong><small>Listed and final CGPA ≥2.00</small><Badge tone="purple">Eligible</Badge></div>
          <div><b>{d.stats.attention}</b><strong>Needs attention</strong><small>{d.stats.unlisted} unlisted · {d.stats.belowThreshold} below 2.00</small><Badge tone="red">Action needed</Badge></div>
        </div>
        <div className="mt-s"><Banner title={d.banner.title}>{d.banner.body}</Banner></div>

        {tab === "nysc" && <NyscTab d={d} />}
        {tab === "graduation" && <GraduationTab d={d} />}
        {tab === "history" && <HistoryTab d={d} />}
        <Footer />
      </div>
    </>
  );
}

function NyscTab({ d }: { d: GraduationNyscData }) {
  const [q, setQ] = useState("");
  const [session, setSession] = useState(d.cohort);
  const [state, setState] = useState<"all" | "eligible" | "below" | "missing">("all");
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const rows = useMemo(() => d.records.filter((r) => {
    const t = q.trim().toLowerCase();
    return (!t || `${r.name} ${r.matric}`.toLowerCase().includes(t)) && (state === "all" || r.state === state);
  }), [d.records, q, state]);

  const blockers = d.records.filter((r) => r.state !== "eligible").length;

  const onFile = async (f?: File) => {
    if (!f) return;
    if (!/\.(csv|xlsx)$/i.test(f.name)) return toast.error("Please choose a .csv or .xlsx file");
    try { await uploadNyscList(f); toast.success(`"${f.name}" uploaded for validation`); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Upload failed"); }
  };
  const submit = async () => {
    setBusy(true);
    try { await submitNyscList(session); setSubmitted(true); setConfirm(false); toast.success("NYSC list submitted for platform verification"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Submission failed"); }
    finally { setBusy(false); }
  };

  return (
    <>
      <Card className="mt">
        <div className="card-head">
          <div><h3 className="card-title">NYSC eligibility review</h3><p className="card-sub">{d.cohort} graduating cohort · Six-record excerpt</p></div>
          <Badge tone={submitted ? "green" : "purple"}>{submitted ? "Submitted" : "Provisional"}</Badge>
        </div>
        <div className="toolbar">
          <div className="search"><Icon name="search" size={15} /><input placeholder="Search graduate or matric…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search graduate or matric" /></div>
          <select value={session} onChange={(e) => setSession(e.target.value)} aria-label="Session"><option>2024/25</option><option>2023/24</option></select>
          <select value={state} onChange={(e) => setState(e.target.value as typeof state)} aria-label="Eligibility state">
            <option value="all">All eligibility states</option><option value="eligible">Eligible · Review</option><option value="below">CGPA below 2.00</option><option value="missing">NYSC list missing</option>
          </select>
        </div>
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Graduate / Matric</th><th>Final CGPA</th><th>Graduation</th><th>NYSC list</th><th>Eligibility</th></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={5} className="empty">No graduates match these filters.</td></tr>}
              {rows.map((r) => (
                <tr key={r.id} className={cx(r.state === "below" && "row-red", r.state === "missing" && "row-amber")}>
                  <td><strong>{r.name}</strong><small>{r.matric}</small></td>
                  <td className={cx(r.state === "below" && "red-t")}><b>{r.cgpa.toFixed(2)}</b></td>
                  <td>{r.graduation}</td>
                  <td className={cx(!r.listed && "amber-t")}>{r.listed ? "Listed" : <b>Not listed</b>}</td>
                  <td>{r.state === "eligible" ? <Badge tone="purple">Eligible · Review</Badge> : r.state === "below" ? <Badge tone="red">CGPA below 2.00</Badge> : <Badge tone="amber">NYSC list missing</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="btn-row">
          <input ref={file} type="file" accept=".csv,.xlsx" hidden onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }} />
          <Button onClick={() => file.current?.click()}>Upload corrected NYSC list</Button>
          <Button variant="primary" disabled={submitted} onClick={() => setConfirm(true)}>{submitted ? "List submitted" : "Submit list for verification"}</Button>
        </div>
      </Card>

      <div className="grid-2 mt wide-left">
        <Card>
          <h3 className="card-title">Validation before submission</h3>
          <p className="card-sub">Three checks applied before a list proceeds</p>
          <ul className="checks">
            {d.validations.map((v) => <li key={v.title}><i className="dot purple" /><div><strong>{v.title}</strong><small>{v.body}</small></div></li>)}
          </ul>
        </Card>
        <Card>
          <h3 className="card-title">Eligibility is not mobilization</h3>
          <p className="card-sub">Statutory responsibility remains with the institution</p>
          <p className="small">The documented academic eligibility rule is NYSC list membership and final CGPA ≥2.00. Additional statutory checks remain the institution's responsibility.</p>
          <div className="banner banner-purple">
            <span className="banner-ico"><Icon name="info" size={16} /></span>
            <div><strong>No NYSC external service connected</strong><div>This workspace manages institutional lists and verification status. It does not imply deployment to an external NYSC portal.</div></div>
          </div>
          <div className="ready">
            <strong>Ready to submit this NYSC list?</strong>
            <p>Ensure all validation checks are cleared before submitting for platform verification.</p>
            <Button variant="amber" disabled={submitted} onClick={() => setConfirm(true)}>Submit list for verification →</Button>
          </div>
        </Card>
      </div>

      <Modal open={confirm} onClose={() => setConfirm(false)} title="Submit NYSC list for verification?" sub={`${session} graduating cohort`}
        footer={<><Button onClick={() => setConfirm(false)}>Cancel</Button><Button variant="primary" busy={busy} onClick={submit}>Confirm and submit</Button></>}>
        {blockers > 0 ? (
          <Banner title={`${blockers} record${blockers > 1 ? "s" : ""} still need attention`}>Records with CGPA below 2.00 or missing from the NYSC list will be flagged by platform verification. You can still submit, or upload a corrected list first.</Banner>
        ) : <p className="small">All records passed the validation checks.</p>}
        <p className="small muted">Submission is recorded in the audit trail and cannot be edited afterwards without a platform-approved correction.</p>
      </Modal>
    </>
  );
}

function GraduationTab({ d }: { d: GraduationNyscData }) {
  return (
    <Card className="mt" pad={false}>
      <div className="pad-h"><h3 className="card-title">Graduation review</h3><p className="card-sub">{d.cohort} graduating cohort · Registry clearance status</p></div>
      <div className="table-wrap">
        <table className="tbl">
          <thead><tr><th>Graduate / Matric</th><th>Programme</th><th>Final CGPA</th><th>Clearance</th></tr></thead>
          <tbody>{d.graduationReview.map((r) => (
            <tr key={r.id}><td><strong>{r.name}</strong><small>{r.matric}</small></td><td className="muted">{r.programme}</td><td><b>{r.cgpa.toFixed(2)}</b></td><td><Badge tone={r.tone}>{r.clearance}</Badge></td></tr>
          ))}</tbody>
        </table>
      </div>
    </Card>
  );
}

function HistoryTab({ d }: { d: GraduationNyscData }) {
  return (
    <Card className="mt" pad={false}>
      <div className="pad-h"><h3 className="card-title">Verification history</h3><p className="card-sub">Every submitted NYSC list and its platform verification outcome</p></div>
      <div className="table-wrap">
        <table className="tbl">
          <thead><tr><th>List</th><th>Submitted by</th><th>Date</th><th>Status</th><th>Note</th></tr></thead>
          <tbody>{d.verificationHistory.map((r) => (
            <tr key={r.id}><td><strong>{r.list}</strong></td><td className="muted">{r.submittedBy}</td><td className="muted">{r.at}</td><td><Badge tone={r.tone}>{r.status}</Badge></td><td className="muted">{r.note}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </Card>
  );
}
