import { useEffect, useMemo, useState } from "react";
import { getRegistrationPlan, saveRegistrationSelection, type PlanCourse, type RegistrationPlan } from "../api/student";
import { useResource } from "../hooks/useResource";
import { StudentPage } from "../components/StudentShell";
import { Icon } from "../components/Icon";
import { Badge, Button, Card, ErrorState, Modal, PageLoading, cx, toast } from "../components/ui";

export default function StudentRegistration() {
  const { data, loading, error, reload } = useResource(getRegistrationPlan, []);
  const [sel, setSel] = useState<string[] | null>(null);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [review, setReview] = useState(false);
  useEffect(() => { if (data && !sel) setSel(data.selected); }, [data, sel]);
  const selected = sel ?? data?.selected ?? [];
  const chosen = useMemo(() => (data ? data.courses.filter((c) => selected.includes(c.code)) : []), [data, selected]);
  if (loading || !data) return error ? <ErrorState message={error} onRetry={reload} /> : <PageLoading />;

  const credits = chosen.reduce((a, c) => a + c.credits, 0);
  const { min, max } = data.limits;
  const within = credits >= min && credits <= max;
  const toggle = (code: string) => { const n = selected.includes(code) ? selected.filter((c) => c !== code) : [...selected, code]; setSel(n); saveRegistrationSelection(n); };
  const list = data.courses.filter((c) => (cat === "all" || (cat === "core" ? c.category !== "Elective" : c.category === cat)) && `${c.code} ${c.title}`.toLowerCase().includes(q.trim().toLowerCase()));
  const pct = Math.min(100, (credits / max) * 100);

  return (
    <StudentPage>
      <h1 className="big-h">Plan your next semester.</h1>
      <p className="big-sub">Amina Yusuf · CSC/24/001 · Own-record scope · {data.session} {data.term}</p>
      <div className="banner banner-purple mt-s"><span className="banner-ico"><Icon name="info" size={16} /></span><div><strong>Registration planning preview · Setup required</strong><div>This is a proposed course-registration workflow. The institution must configure its registration window and rules before submission is enabled.</div></div></div>

      <div className="sp-grid mt-s">
        <div className="stack">
          <Card pad={false}>
            <div className="pad-h row-b"><div><h3 className="card-title">Your programme courses</h3><p className="card-sub">{data.programme} · {data.level} level · {data.term}</p></div><Badge tone="green">{selected.length} selected</Badge></div>
            <div className="toolbar pad-x"><div className="search"><Icon name="search" size={14} /><input placeholder="Search course code or title…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search courses" /></div>
              <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Course type"><option value="all">All courses</option><option value="core">Core &amp; general</option><option value="Core">Core only</option><option value="General">General only</option></select></div>
            <div className="table-wrap flat"><table className="tbl"><thead><tr><th>Selected course</th><th>Credits</th><th>Prerequisite</th><th>Eligibility</th></tr></thead>
              <tbody>{list.length === 0 && <tr><td colSpan={4} className="empty">No courses match.</td></tr>}
                {list.map((c) => <CourseRow key={c.code} c={c} on={selected.includes(c.code)} toggle={() => toggle(c.code)} />)}</tbody></table></div>
            <p className="fine pad-h">{selected.length === data.courses.length ? "All six courses are selected. " : `${selected.length} of ${data.courses.length} courses selected. `}Selection is a draft until registration is confirmed by the institution.</p>
          </Card>
          <Card pad={false}>
            <div className="pad-h"><h3 className="card-title">Additional course · Not selected</h3><p className="card-sub">Courses outside your current programme level</p></div>
            <div className="table-wrap flat"><table className="tbl"><thead><tr><th>Course</th><th>Credit</th><th>Eligibility</th></tr></thead>
              <tbody>{data.additional.map((c) => <tr key={c.code}><td><label className="check"><input type="checkbox" disabled checked={false} readOnly /><strong>{c.code} · {c.title}</strong></label></td><td>{c.credits}</td><td><Badge tone="red">{c.reason}</Badge></td></tr>)}</tbody></table></div>
            <p className="fine pad-h">You must meet the course's level and prerequisite rules. Adding a course beyond your approved level requires Registry authorization.</p>
          </Card>
        </div>

        <div className="stack">
          <Card>
            <h3 className="card-title">Your credit summary</h3>
            <div className="credit-big">{credits}</div><p className="muted small">{chosen.length} selected courses × 3 credits</p>
            <div className="track bar-lg"><i className="fill-purple" style={{ width: `${pct}%` }} /></div>
            <p className="fine">Allowed range: {min}–{max} credits · {Math.max(0, max - credits)} credits below maximum</p>
            <Badge tone={within ? "green" : "red"}>{within ? "✓ Within credit limits" : credits < min ? `Below the ${min}-credit minimum` : `Above the ${max}-credit maximum`}</Badge>
            <ul className="check-list">
              <li><i className="dot green" /><div><strong>Academic standing</strong><small>{data.standing} · CGPA {data.cgpa} · Eligible</small></div></li>
              <li><i className="dot green" /><div><strong>Prerequisite checks</strong><small>All selected prerequisites passed</small></div></li>
              <li><i className="dot amber" /><div><strong>Registration window</strong><small>{data.window.note}</small></div></li>
            </ul>
            <Button variant="dark" className="block big" onClick={() => setReview(true)} disabled={chosen.length === 0}>Review registration</Button>
            <Button className="block" disabled title="Registration window and rules must be configured by the institution">Submit registration</Button>
            <p className="fine">Fee policy and timetable are not connected. No payment-based eligibility is assumed.</p>
          </Card>
          <div className="banner banner-purple"><span className="banner-ico"><Icon name="info" size={14} /></span><div><strong>No student can bypass eligibility</strong><div>Credit and prerequisite checks must be enforced by the server, not just this interface.</div></div></div>
        </div>
      </div>
      <ReviewModal open={review} onClose={() => setReview(false)} data={data} chosen={chosen} credits={credits} within={within} />
    </StudentPage>
  );
}

function CourseRow({ c, on, toggle }: { c: PlanCourse; on: boolean; toggle: () => void }) {
  return (
    <tr><td><label className="check"><input type="checkbox" checked={on} onChange={toggle} /><strong>{c.code} · {c.title}</strong></label></td><td>{c.credits}</td><td className="muted">{c.prerequisite}</td><td><Badge tone="green">✓ Eligible</Badge></td></tr>
  );
}

function ReviewModal({ open, onClose, data, chosen, credits, within }: { open: boolean; onClose: () => void; data: RegistrationPlan; chosen: PlanCourse[]; credits: number; within: boolean }) {
  return (
    <Modal open={open} onClose={onClose} title="Review your course plan" sub={`${data.session} · ${data.term} · ${data.programme} · ${data.level} level`}
      footer={<><Button onClick={onClose}>Back to course plan</Button><Button variant="primary" disabled onClick={() => toast.error("Registration window not configured")}>Submit registration · Disabled</Button></>}>
      <div className="row-b"><Badge tone="purple">{chosen.length} courses · {credits} credits</Badge><Badge tone="amber">Draft · Not registered</Badge></div>
      <div className="table-wrap"><table className="tbl"><thead><tr><th>Selected course</th><th>Credits</th><th>Prerequisite</th></tr></thead>
        <tbody>{chosen.map((c) => <tr key={c.code}><td><strong>{c.code.replace(" ", "")} · {c.title}</strong></td><td>{c.credits}</td><td className="muted">{c.prerequisite.replace(" ", "")}</td></tr>)}
          <tr className="total"><td><strong>TOTAL</strong></td><td>{credits}</td><td className="muted">{within ? "All checks passed" : "Check credit limits"}</td></tr></tbody></table></div>
      {within ? <div className="okbox"><Icon name="shield" size={18} /><div><strong>Academic checks passed</strong><p>All selected prerequisites passed. {credits} credits is within the allowed {data.limits.min}–{data.limits.max} credit range. Academic standing: CGPA {data.cgpa}.</p></div></div>
        : <div className="banner banner-amber" style={{ marginTop: 0 }}><span className="banner-ico"><Icon name="alert" size={14} /></span><div><strong>Credit limits not met</strong><div>Choose between {data.limits.min} and {data.limits.max} credits before this plan can be submitted.</div></div></div>}
      <div className="banner banner-amber" style={{ marginTop: 0 }}><span className="banner-ico"><Icon name="alert" size={14} /></span><div><strong>Final submission is unavailable</strong><div>Institution setup is incomplete. Registration window and rules must be configured by Ìmọ University before final submission can be enabled. This plan remains a draft.</div></div></div>
      <p className="fine">Fee policy and timetable are not connected. No payment-based eligibility or successful registration is assumed.</p>
    </Modal>
  );
}
