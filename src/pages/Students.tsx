import { useMemo, useRef, useState } from "react";
import { getRegistry, getStudents } from "../api/institution";
import type { StudentSummary } from "../api/types";
import { useResource } from "../hooks/useResource";
import { Link, useNavigate } from "../lib/router";
import { Icon } from "../components/Icon";
import { Footer, PageHeader } from "../components/Shell";
import { Banner, Button, Card, ErrorState, PageLoading, Skeleton, cx, downloadCsv, fmt, toast } from "../components/ui";

type Tab = "directory" | "pending" | "graduated" | "imports";
const TABS: { id: Tab; label: string }[] = [
  { id: "directory", label: "Student directory" }, { id: "pending", label: "Pending enrolment" },
  { id: "graduated", label: "Graduated" }, { id: "imports", label: "Roster imports" },
];
const standingClass = (s: StudentSummary["standing"]) => (s === "Academic probation" ? "st-red" : s === "Honours track" ? "st-purple" : s === "Good standing" ? "st-green" : s === "Pending enrolment" ? "st-amber" : "st-blue");

export default function Students() {
  const nav = useNavigate();
  const reg = useResource(getRegistry, []);
  const list = useResource(() => getStudents(), []);
  const [tab, setTab] = useState<Tab>("directory");
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("Computer Science");
  const [level, setLevel] = useState("200");
  const file = useRef<HTMLInputElement>(null);

  const rows = useMemo(() => (list.data ?? []).filter((s) => {
    const inTab = tab === "directory" ? s.status === "active" : tab === "pending" ? s.status === "pending" : tab === "graduated" ? s.status === "graduated" : false;
    const t = q.trim().toLowerCase();
    return inTab && (!t || `${s.name} ${s.matric}`.toLowerCase().includes(t)) && (dept.startsWith("All") || s.department === dept) && (tab !== "directory" || level === "all" || String(s.level) === level);
  }), [list.data, tab, q, dept, level]);

  if (reg.loading || list.loading) return <PageLoading />;
  if (reg.error || list.error || !reg.data || !list.data) return <ErrorState message={reg.error ?? list.error ?? "No data"} onRetry={() => { reg.reload(); list.reload(); }} />;
  const r = reg.data;
  const upload = (f?: File) => { if (!f) return; if (!/\.(csv|xlsx)$/i.test(f.name)) return toast.error("Please choose a .csv or .xlsx roster file"); toast.success(`"${f.name}" selected — it will be validated when the API is connected`); };

  return (
    <>
      <PageHeader title="Registry & student records." sub="Registrar workspace · Ìmọ University only · Institution roster and academic standing"
        actions={<><input ref={file} type="file" accept=".csv,.xlsx" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} /><Button variant="dark" onClick={() => file.current?.click()}>Upload roster →</Button></>} />
      <div className="page-pad">
        <div className="grid-4">
          <div className="s-stat"><b>{fmt(r.stats.active)}</b><strong>Active students</strong><small>Institution total</small></div>
          <div className="s-stat"><b>{r.stats.department.count}</b><strong>{r.stats.department.name}</strong><small>All levels in department</small></div>
          <div className="s-stat"><b>{r.stats.pending}</b><strong>Pending enrolment</strong><small>Last confirmed admission batch</small></div>
          <div className="s-stat"><b>{r.stats.requests}</b><strong>Record requests</strong><small>Routed to authorized officers</small></div>
        </div>

        <div className="tabs mt-s tabs-card">{TABS.map((t) => <button key={t.id} className={cx("tab", tab === t.id && "active")} onClick={() => setTab(t.id)}>{t.label}</button>)}</div>

        <Card className="mt-s">
          {tab === "imports" ? (<>
            <h3 className="card-title">Roster imports</h3><p className="card-sub">Validated files and admission batches</p>
            <ul className="imports">{r.imports.map((i) => <li key={i.id}><Icon name="doc" size={18} /><div><strong>{i.file}</strong><small>{i.detail}</small></div></li>)}</ul>
          </>) : (<>
            <h3 className="card-title">Search the institution roster</h3><p className="card-sub">{rows.length}-record illustrative filtered subset</p>
            <div className="toolbar"><div className="search"><Icon name="search" size={14} /><input placeholder="Search by name, matric number…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search students" /></div>
              <select value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Department">{r.departments.map((d) => <option key={d}>{d}</option>)}</select>
              {tab === "directory" && <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level"><option value="all">All levels</option>{r.levels.map((l) => <option key={l} value={l}>{l} level</option>)}</select>}
              <Button variant="dark" onClick={() => { downloadCsv("student-roster-view.csv", [["Student", "Matric", "Programme", "Level", "CGPA", "Standing"], ...rows.map((s) => [s.name, s.matric, s.programme, s.level, s.cgpa ? s.cgpa.toFixed(2) : "—", s.standing])]); toast.success("View exported"); }}>Export view</Button></div>
            <div className="table-wrap"><table className="tbl clickable"><thead><tr><th>Student / Matric</th><th>Programme</th><th>Level</th><th>CGPA</th><th>Standing</th><th>Action</th></tr></thead>
              <tbody>{rows.length === 0 && <tr><td colSpan={6} className="empty">No records match these filters.</td></tr>}
                {rows.map((s) => (
                  <tr key={s.id} onClick={() => nav(`/portal/students/${s.id}`)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && nav(`/portal/students/${s.id}`)}>
                    <td><strong>{s.name} · {s.matric}</strong></td><td className="muted">{s.programme}</td><td>{s.level}</td><td>{s.cgpa ? s.cgpa.toFixed(2) : "—"}</td>
                    <td><span className={cx("standing", standingClass(s.standing))}>{s.standing}</span></td>
                    <td><Link to={`/portal/students/${s.id}`} onClick={(e) => e.stopPropagation()} className="link-strong">View record →</Link></td>
                  </tr>))}</tbody></table></div>
          </>)}
        </Card>

        <div className="grid-2 mt wide-left">
          <Card><h3 className="card-title">Validated roster imports</h3>
            <ul className="imports">{r.imports.map((i) => <li key={i.id}><div><strong>{i.file}</strong><small>{i.detail}</small></div></li>)}</ul>
            <Button onClick={() => setTab("imports")}>View import history</Button></Card>
          <Card><h3 className="card-title">Record correction policy</h3>
            <Banner tone="purple" icon="info" title={r.policy.title}>{r.policy.body}</Banner></Card>
        </div>
        <Footer />
      </div>
    </>
  );
}
