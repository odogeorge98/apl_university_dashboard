import { useMemo, useState } from "react";
import { getModule } from "../api/institution";
import type { Pill } from "../api/types";
import { useResource } from "../hooks/useResource";
import { allNav } from "../lib/nav";
import { Icon } from "../components/Icon";
import { Footer, GovernanceBanner, PageHeader } from "../components/Shell";
import { Badge, Banner, Button, Card, ErrorState, PageLoading, downloadCsv, toast } from "../components/ui";

const titles: Record<string, [string, string]> = {
  admissions: ["Admissions, handled with care.", "Admission lists, intake batches and validation"],
  faculties: ["Your faculties.", "Faculty structure and performance"],
  departments: ["Your departments.", "Department leadership and result review status"],
  programmes: ["Programmes on offer.", "Programme catalogue, duration and accreditation"],
  courses: ["Courses and result batches.", "Course catalogue and batch publication status"],
  registration: ["Course registration.", "Registration progress by faculty"],
  lecturers: ["Lecturers and assignments.", "Course assignments and result submission status"],
  examinations: ["Examinations.", "Papers, moderation and open queries"],
  results: ["Results & transcripts.", "Result batches awaiting review and transcript requests"],
  finance: ["Finance & fees.", "Fee billing and reconciliation summary"],
  communication: ["Communication.", "Institution notices and delivery status"],
  resources: ["Learning resources.", "Published and in-review resources"],
  complaints: ["Complaints.", "Open and resolved complaints"],
  reports: ["Reports.", "Academic reports available for export"],
  audit: ["Audit trail.", "Every record change, with an actor and timestamp"],
  settings: ["Settings.", "Institution configuration"],
};

export default function ModulePage({ moduleKey }: { moduleKey: string }) {
  const { data, loading, error, reload } = useResource(() => getModule(moduleKey), [moduleKey]);
  const [q, setQ] = useState("");
  const [title, sub] = titles[moduleKey] ?? [allNav.find((n) => n.id === moduleKey)?.label ?? "Module", ""];

  const rows = useMemo(() => (data?.rows ?? []).filter((r) => !q.trim() || Object.values(r).map((v) => (typeof v === "object" ? v.label : String(v))).join(" ").toLowerCase().includes(q.trim().toLowerCase())), [data, q]);

  const exportRows = () => {
    if (!data) return;
    const label = (v: unknown) => (typeof v === "object" && v ? (v as Pill).label : String(v));
    downloadCsv(`${moduleKey}.csv`, [data.columns.map((c) => c.label), ...rows.map((r) => data.columns.map((c) => label(r[c.key])))]);
    toast.success("Export downloaded");
  };

  return (
    <>
      <PageHeader title={title} sub={`${sub ? sub + " · " : ""}Ìmọ University`} actions={<Button onClick={exportRows}>Export</Button>} />
      <div className="page-pad">
        {loading ? <PageLoading /> : error || !data ? <ErrorState message={error ?? "No data"} onRetry={reload} /> : (
          <>
            <div className="kpis">
              {data.stats.map((s) => <div key={s.label}><b className={s.value.length > 9 ? "sm" : ""}>{s.value}</b><strong>{s.label}</strong>{s.hint && <small>{s.hint}</small>}</div>)}
            </div>
            {data.note && <div className="mt-s"><Banner tone="purple" icon="info">{data.note}</Banner></div>}
            <Card className="mt">
              <div className="toolbar"><div className="search"><Icon name="search" size={15} /><input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" /></div></div>
              <div className="table-wrap">
                <table className="tbl">
                  <thead><tr>{data.columns.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
                  <tbody>
                    {rows.length === 0 && <tr><td colSpan={data.columns.length} className="empty">Nothing matches "{q}".</td></tr>}
                    {rows.map((r, i) => (
                      <tr key={i}>
                        {data.columns.map((c) => {
                          const v = r[c.key];
                          if (typeof v === "object") return <td key={c.key}><Badge tone={v.tone}>{v.label}</Badge></td>;
                          return <td key={c.key} className={c.kind === "strong" ? "" : c.kind === "num" ? "" : "muted"}>{c.kind === "strong" ? <strong>{v}</strong> : v}</td>;
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <GovernanceBanner />
          </>
        )}
        <Footer />
      </div>
    </>
  );
}
