import { getOverview } from "../api/institution";
import type { OverviewData } from "../api/types";
import { useResource } from "../hooks/useResource";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { Link, useNavigate } from "../lib/router";
import { Icon } from "../components/Icon";
import { Footer, GovernanceBanner, PageHeader } from "../components/Shell";
import { Badge, Button, Card, CardHeader, ErrorState, PageLoading, cx, downloadCsv, fmt, toast } from "../components/ui";

export default function Overview() {
  const { data, loading, error, reload } = useResource(getOverview, []);
  const mobile = useMediaQuery("(max-width: 900px)");
  if (loading) return <PageLoading />;
  if (error || !data) return <ErrorState message={error ?? "No data"} onRetry={reload} />;
  return mobile ? <MobileOverview d={data} /> : <DesktopOverview d={data} />;
}

/* ------------------------------------------------------------------ Desktop */
function DesktopOverview({ d }: { d: OverviewData }) {
  const nav = useNavigate();
  const { stats } = d;
  const pct = Math.round((stats.publishedBatches.published / stats.publishedBatches.total) * 100);
  const maxBar = 3.6;
  const exportReport = () => {
    downloadCsv("department-report-2025-26.csv", [
      ["Department", "Students", "Mean CGPA", "Pass rate (%)"],
      ...d.departmentReport.map((r) => [r.department, r.students, r.meanCgpa.toFixed(2), r.passRate]),
    ]);
    toast.success("Academic report exported");
  };

  return (
    <>
      <PageHeader
        title="Your institution, in focus."
        sub={`Here's what needs your attention at ${d.institution.name} today.`}
        actions={<><span className="date-chip">{d.asOf}</span><Button variant="primary" onClick={() => nav("/portal/reports")}>View reports</Button></>}
      />
      <div className="page-pad">
        <div className="term-strip">
          <span className="term-pill">{d.termStatus.session}</span>
          <strong>{d.termStatus.term}</strong>
          <span className="dot-note"><i className="dot green" />{d.termStatus.phase}</span>
          <span className="spacer" />
          <span className="dot-note"><i className="dot amber" />{d.termStatus.windowNote}</span>
          <Link to="/portal/settings" className="link-strong">View calendar →</Link>
        </div>

        <div className="grid-4 mt">
          <div className="stat-card sc-purple">
            <div className="sc-top"><span className="sc-ico"><Icon name="students" size={16} /></span><span>Active Students</span></div>
            <div className="sc-val">{fmt(stats.activeStudents.value)}</div>
            <div className="sc-pills"><span>{stats.activeStudents.faculties} faculties</span><span>{stats.activeStudents.departments} depts</span></div>
          </div>
          <div className="stat-card sc-amber">
            <div className="sc-top"><span className="sc-ico"><Icon name="check" size={16} /></span><span>Published Batches</span></div>
            <div className="sc-val">{stats.publishedBatches.published} <small>/ {stats.publishedBatches.total}</small></div>
            <div className="sc-bar"><i style={{ width: `${pct}%` }} /></div>
            <div className="sc-foot">{pct}% complete</div>
          </div>
          <div className="stat-card sc-red">
            <div className="sc-top"><span className="sc-ico"><Icon name="inbox" size={16} /></span><span>Open Requests</span></div>
            <div className="sc-val">{stats.openRequests.value}</div>
            <div className="sc-pills"><span>{stats.openRequests.records} records</span><span>{stats.openRequests.transcripts} transcripts</span></div>
          </div>
          <div className="stat-card sc-blue">
            <div className="sc-top"><span className="sc-ico"><Icon name="shield" size={16} /></span><span>NYSC Review</span></div>
            <div className="sc-val">{stats.nyscReview.value}</div>
            <div className="sc-foot">{stats.nyscReview.cohort}</div>
          </div>
        </div>

        <div className="grid-4 mt-s">
          {d.quickActions.map((a, i) => (
            <Link key={a.id} to={a.to} className="quick">
              <span className={cx("quick-ico", `qi-${i}`)}><Icon name={["upload", "check", "doc", "clipboard"][i]} size={16} /></span>
              <span className="quick-t"><strong>{a.title}</strong><small>{a.hint}</small></span>
              <span className={cx("quick-arrow", `qi-${i}`)}>↗</span>
            </Link>
          ))}
        </div>

        <div className="ov-split mt">
          <Card className="chart-card">
            <div className="card-head">
              <div><h3 className="card-title">Academic progress, in perspective</h3><p className="card-sub">Average CGPA · Published results · Institution aggregate</p></div>
              <Button variant="soft" onClick={() => nav("/portal/reports")}>Explore analytics →</Button>
            </div>
            <div className="bars" role="img" aria-label="Average CGPA by session">
              {d.cgpaTrend.map((b, i) => {
                const last = i === d.cgpaTrend.length - 1;
                return (
                  <div className="bar-col" key={b.session}>
                    <span className="bar-val">{b.value.toFixed(2)}</span>
                    <div className={cx("bar", last && "bar-now")} style={{ height: `${(b.value / maxBar) * 100}%` }} />
                    <span className="bar-x">{b.session}</span>
                  </div>
                );
              })}
            </div>
            <div className="legend">
              <span><i className="sq purple" />Cohort mean <b>{d.institutionCgpa.value.toFixed(2)} / {d.institutionCgpa.max.toFixed(2)}</b></span>
              <span><i className="dot green" />Institution pass rate <b className="green-t">{d.passRate}%</b></span>
              <span><i className="dot amber" />Coverage <b>{stats.publishedBatches.published} / {stats.publishedBatches.total} batches</b></span>
            </div>
          </Card>

          <div className="stack">
            <Card>
              <CardHeader title="Academic calendar" icon="calendar" />
              <ul className="cal">
                {d.calendar.map((c) => (
                  <li key={c.id}>
                    <i className={cx("dot", c.tone)} />
                    <div><strong>{c.title}</strong><small>{c.meta}</small><Badge tone={c.tone}>{c.status}</Badge></div>
                  </li>
                ))}
              </ul>
              <Button variant="soft" className="block" onClick={() => nav("/portal/settings")}>Open academic calendar</Button>
            </Card>
            <div className="cgpa-card">
              <div className="cg-top"><span>Institution CGPA</span><em>{d.institutionCgpa.session}</em></div>
              <div className="cg-val">{d.institutionCgpa.value.toFixed(2)}</div>
              <div className="cg-bar"><i style={{ width: `${(d.institutionCgpa.value / d.institutionCgpa.max) * 100}%` }} /></div>
              <div className="cg-foot">{((d.institutionCgpa.value / d.institutionCgpa.max) * 100).toFixed(1)}% of {d.institutionCgpa.max.toFixed(2)} maximum scale</div>
            </div>
          </div>
        </div>

        <Card className="mt">
          <CardHeader title="Your institution's review queue" sub="Items requiring an authorised review, not automatic approval" icon="alert" tone="red" action={<Button variant="soft" onClick={() => nav("/portal/results")}>View all requests →</Button>} />
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Item</th><th>Owner</th><th>Received</th><th>Status</th><th>Next step</th></tr></thead>
              <tbody>
                {d.reviewQueue.map((r) => (
                  <tr key={r.id}>
                    <td><i className={cx("dot", r.dot)} /><strong>{r.item}</strong></td>
                    <td className="muted">{r.owner}</td>
                    <td className="muted">{r.received}</td>
                    <td><Badge tone={r.tone}>{r.status}</Badge></td>
                    <td><Link to={r.to} className="link-strong">{r.action}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="grid-2 mt">
          <Card>
            <CardHeader title="Faculty performance" sub="Pass rate from published result batches · First semester 2025/26" icon="chart" tone="amber" />
            <ul className="hbars">
              {d.facultyPerformance.map((f) => (
                <li key={f.name}>
                  <span>{f.name}</span>
                  <div className="track"><i className={`fill-${f.tone}`} style={{ width: `${f.passRate}%` }} /></div>
                  <b>{f.passRate}%</b>
                </li>
              ))}
            </ul>
            <div className="card-foot">Institution average: <b>{d.passRate}%</b> · {d.stats.activeStudents.faculties} faculties · {d.stats.publishedBatches.published} of {d.stats.publishedBatches.total} batches published</div>
          </Card>
          <Card>
            <CardHeader title="Latest institution activity" icon="activity" tone="green" action={<Button variant="soft" onClick={() => nav("/portal/audit")}>Open audit trail →</Button>} />
            <ul className="activity">
              {d.activity.map((a) => (
                <li key={a.id}>
                  <span className={cx("ico-chip", `tone-${a.tone}`)}><Icon name={a.icon} size={16} /></span>
                  <div><strong>{a.title}</strong><small>{a.meta}</small><em>{a.at}</em></div>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card className="mt">
          <CardHeader title="Academic analytics · Department report" sub="Selected department excerpt · Published first-semester results only" icon="chart" tone="purple" action={<Button variant="primary" onClick={exportReport}>Export academic report →</Button>} />
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Department</th><th>Students</th><th>Mean CGPA</th><th>Pass rate</th></tr></thead>
              <tbody>
                {d.departmentReport.map((r) => (
                  <tr key={r.department}>
                    <td><i className={cx("dot", r.tone)} /><strong>{r.department}</strong></td>
                    <td>{r.students}</td>
                    <td><b>{r.meanCgpa.toFixed(2)}</b>{r.top && <span className="top-tag">Top</span>}</td>
                    <td><div className="pr"><div className="track sm"><i className={`fill-${r.tone}`} style={{ width: `${r.passRate}%` }} /></div><b>{r.passRate}%</b></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="fine">CGPA = weighted grade points ÷ attempted credits. Pass rate = passed course records ÷ published course records. Department and faculty rates are separate aggregates, not unweighted averages of this excerpt.</p>
          <p className="fine">Coverage: {d.stats.publishedBatches.published} of {d.stats.publishedBatches.total} batches (85.7%). Four unpublished or returned batches are excluded; review coverage before drawing conclusions.</p>
        </Card>

        <GovernanceBanner />
        <Footer />
      </div>
    </>
  );
}

/* ------------------------------------------------------------------- Mobile */
function MobileOverview({ d }: { d: OverviewData }) {
  const nav = useNavigate();
  const s = d.stats;
  const first = d.admin.name.split(" ")[0];
  const pct = Math.round((s.publishedBatches.published / s.publishedBatches.total) * 100);
  const maxBar = 3.6;
  const attention = [
    { t: "CSC 201 result batch", m: "Computer Science · HOD review", b: "Review", tone: "amber" as const, dot: "amber", to: "/portal/results" },
    { t: "Graduation list · 2024/25", m: "Registry · 24 records", b: "Pending", tone: "purple" as const, dot: "purple", to: "/portal/graduation" },
    { t: "Transcript APL-TR-0084", m: "Amina Yusuf · Processing", b: "Open", tone: "grey" as const, dot: "grey", to: "/portal/results" },
    { t: "Admission Batch B", m: "3 invalid rows · Correction required", b: "Errors", tone: "red" as const, dot: "red", to: "/portal/admissions" },
  ];
  return (
    <div className="page-pad m-page m-ov">
      <div className="m-eyebrow">{d.institution.session} · {d.institution.term}</div>
      <h1 className="m-h1">Your institution, at a glance.</h1>
      <p className="m-sub">Good morning, {first}. Here's what needs your attention.</p>

      <div className="term-strip m-term-strip">
        <span className="term-pill">{d.termStatus.session}</span>
        <strong>{d.termStatus.term}</strong>
        <span className="dot-note"><i className="dot green" />{d.termStatus.phase}</span>
      </div>

      <div className="m-gstats">
        <div className="stat-card sc-purple">
          <div className="sc-top"><span className="sc-ico"><Icon name="students" size={16} /></span></div>
          <div className="sc-val">{fmt(s.activeStudents.value)}</div>
          <div className="sc-label">Active students</div>
          <div className="sc-foot">{s.activeStudents.faculties} faculties · {s.activeStudents.departments} depts</div>
        </div>
        <div className="stat-card sc-amber">
          <div className="sc-top"><span className="sc-ico"><Icon name="check" size={16} /></span></div>
          <div className="sc-val">{s.publishedBatches.published}<small> / {s.publishedBatches.total}</small></div>
          <div className="sc-label">Published batches</div>
          <div className="sc-bar"><i style={{ width: `${pct}%` }} /></div>
          <div className="sc-foot">{pct}% complete</div>
        </div>
        <div className="stat-card sc-red">
          <div className="sc-top"><span className="sc-ico"><Icon name="inbox" size={16} /></span></div>
          <div className="sc-val">{s.openRequests.value}</div>
          <div className="sc-label">Open requests</div>
          <div className="sc-foot">{s.openRequests.records} records · {s.openRequests.transcripts} transcripts</div>
        </div>
        <div className="stat-card sc-blue">
          <div className="sc-top"><span className="sc-ico"><Icon name="shield" size={16} /></span></div>
          <div className="sc-val">{s.nyscReview.value}</div>
          <div className="sc-label">NYSC reviews</div>
          <div className="sc-foot">{s.nyscReview.cohort.replace(" graduating cohort", " cohort")}</div>
        </div>
      </div>

      <Button variant="primary" className="block big" onClick={() => nav("/portal/results")}>Review academic queue →</Button>

      <div className="m-quick">
        {d.quickActions.map((a, i) => (
          <Link key={a.id} to={a.to} className="quick">
            <span className={cx("quick-ico", `qi-${i}`)}><Icon name={["upload", "check", "doc", "clipboard"][i]} size={16} /></span>
            <span className="quick-t"><strong>{a.title}</strong><small>{a.hint}</small></span>
            <span className={cx("quick-arrow", `qi-${i}`)}>↗</span>
          </Link>
        ))}
      </div>

      <Card pad={false} className="m-card">
        <h3 className="m-card-t">Needs your attention</h3>
        <ul className="m-list">
          {attention.map((a) => (
            <li key={a.t}>
              <Link to={a.to}><i className={cx("dot", a.dot)} /><div><strong>{a.t}</strong><small>{a.m}</small></div><Badge tone={a.tone}>{a.b}</Badge></Link>
            </li>
          ))}
        </ul>
      </Card>

      <div className="cgpa-card m-cgpa">
        <div className="cg-top"><span>Institution CGPA</span><em>{d.institutionCgpa.session}</em></div>
        <div className="cg-val">{d.institutionCgpa.value.toFixed(2)}</div>
        <div className="cg-bar"><i style={{ width: `${(d.institutionCgpa.value / d.institutionCgpa.max) * 100}%` }} /></div>
        <div className="cg-foot">{((d.institutionCgpa.value / d.institutionCgpa.max) * 100).toFixed(1)}% of {d.institutionCgpa.max.toFixed(2)} maximum scale</div>
      </div>

      <Card className="m-card">
        <div className="card-head"><div><h3 className="card-title">Academic progress</h3><p className="card-sub">Average CGPA · Published results</p></div></div>
        <div className="bars m-bars" role="img" aria-label="Average CGPA by session">
          {d.cgpaTrend.map((b, i) => {
            const last = i === d.cgpaTrend.length - 1;
            return (
              <div className="bar-col" key={b.session}>
                <span className="bar-val">{b.value.toFixed(2)}</span>
                <div className={cx("bar", last && "bar-now")} style={{ height: `${(b.value / maxBar) * 100}%` }} />
                <span className="bar-x">{b.session}</span>
              </div>
            );
          })}
        </div>
        <div className="legend">
          <span><i className="sq purple" />Cohort mean <b>{d.institutionCgpa.value.toFixed(2)} / {d.institutionCgpa.max.toFixed(2)}</b></span>
          <span><i className="dot green" />Pass rate <b className="green-t">{d.passRate}%</b></span>
        </div>
      </Card>

      <Card pad={false} className="m-card">
        <h3 className="m-card-t">Academic calendar</h3>
        <ul className="m-list plain">
          {d.calendar.map((c) => <li key={c.id}><i className={cx("dot", c.tone)} /><div><strong>{c.title}</strong><small>{c.meta}</small></div><Badge tone={c.tone}>{c.status}</Badge></li>)}
        </ul>
      </Card>

      <Card className="m-card">
        <CardHeader title="Faculty performance" sub="Pass rate · First semester 2025/26" icon="chart" tone="amber" />
        <ul className="hbars">
          {d.facultyPerformance.map((f) => (
            <li key={f.name}>
              <span>{f.name}</span>
              <div className="track"><i className={`fill-${f.tone}`} style={{ width: `${f.passRate}%` }} /></div>
              <b>{f.passRate}%</b>
            </li>
          ))}
        </ul>
      </Card>

      <Card pad={false} className="m-card">
        <h3 className="m-card-t">Recent activity</h3>
        <ul className="m-list plain">
          {[
            { t: "Semester results published", m: "Registry · 24 course batches · 26 Oct, 16:20", dot: "green" },
            { t: "Student contact corrected", m: "MIS / ICT · Student notified · 27 Oct, 13:42", dot: "purple" },
          ].map((a) => <li key={a.t}><i className={cx("dot", a.dot)} /><div><strong>{a.t}</strong><small>{a.m}</small></div></li>)}
        </ul>
      </Card>

      <div className="banner banner-purple">
        <span className="banner-ico"><Icon name="info" size={16} /></span>
        <div><strong>Institution scope only</strong><div>No tenant switcher. This account is authorized only for {d.institution.name}.</div></div>
      </div>
      <Footer />
    </div>
  );
}
