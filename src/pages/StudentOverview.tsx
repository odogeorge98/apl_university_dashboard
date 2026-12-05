import { downloadFile, Stat, StudentPage } from "../components/StudentShell";
import { getStudentHome, naira, type StudentHome } from "../api/student";
import { useResource } from "../hooks/useResource";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { Link, useNavigate } from "../lib/router";
import { Badge, Button, Card, ErrorState, PageLoading, cx, toast } from "../components/ui";
import { Icon } from "../components/Icon";
import { statementHtml } from "./StudentResults";

export default function StudentOverview() {
  const { data, loading, error, reload } = useResource(getStudentHome, []);
  const mobile = useMediaQuery("(max-width: 900px)");
  if (loading) return <PageLoading />;
  if (error || !data) return <ErrorState message={error ?? "No data"} onRetry={reload} />;
  return mobile ? <Mobile d={data} /> : <Desktop d={data} />;
}

function Desktop({ d }: { d: StudentHome }) {
  const nav = useNavigate();
  const first = d.student.name.split(" ")[0];
  const cur = d.current;
  return (
    <StudentPage>
      <div className="sp-head"><div><h1 className="big-h">Your next chapter starts here, {first}.</h1><p className="big-sub">{d.student.matric} · {d.student.programme} · {d.student.level} level · {d.student.institution}</p></div>
        <Button variant="dark" onClick={() => nav("/student/results")}>View my results →</Button></div>

      <div className="hero-dark">
        <div><span className="eyebrow-amber">{d.term.session} · FIRST SEMESTER</span><h2>Your first-semester results are ready.</h2><p>{cur.courses.length} courses published · {cur.credits} credit units earned · Keep building your progress.</p></div>
        <Button variant="primary" onClick={() => nav("/student/results")}>View my results →</Button>
      </div>

      <div className="grid-4 mt-s">
        <Stat value={d.cumulative.value.toFixed(2)} label="Cumulative GPA" hint={`${d.cumulative.points} grade points ÷ ${d.cumulative.credits} credits`} tag="out of 5.00" />
        <Stat value={cur.gpa.toFixed(2)} label="Semester GPA" hint={`${cur.weighted} grade points ÷ ${cur.credits} credits`} tag="First semester" tone="purple" />
        <Stat value={d.creditsEarned.earned} label="Credits earned" hint={`${((d.creditsEarned.earned / d.creditsEarned.required) * 100).toFixed(1)}% of programme requirement`} tag={`${d.creditsEarned.required} total required`} tone="blue" />
        <Stat value={`${d.coursesPassed.passed} / ${d.coursesPassed.total}`} label="Courses passed" hint="First semester · 100% pass rate" tag="Perfect semester" />
      </div>

      <div className="sp-grid mt">
        <div className="stack">
          <Card pad={false}>
            <div className="pad-h row-b"><div><h3 className="card-title">Your complete semester results</h3><p className="card-sub">{cur.label} · {cur.published}</p></div>
              <Button variant="soft" onClick={() => { downloadFile(`statement-${cur.id}.html`, statementHtml(d.student, cur, d.cumulative)); toast.success("Statement downloaded"); }}>Download statement →</Button></div>
            <div className="table-wrap flat"><table className="tbl"><thead><tr><th>Course</th><th>Credits</th><th>Score</th><th>Grade</th><th>Points</th></tr></thead>
              <tbody>{cur.courses.map((c) => <tr key={c.code}><td><strong>{c.code} · {c.title}</strong></td><td>{c.credits}</td><td>{c.score}</td><td>{c.grade}</td><td>{c.points}</td></tr>)}</tbody></table></div>
            <div className="calc-note"><b>{cur.credits} credits · {cur.weighted} weighted points · Semester GPA: {cur.weighted} ÷ {cur.credits} = {cur.gpa.toFixed(2)}</b>
              <p>Previous semesters: {d.previous.credits} credits, {d.previous.points} points. Cumulative: ({d.previous.points} + {cur.weighted}) ÷ ({d.previous.credits} + {cur.credits}) = {(d.cumulative.points / d.cumulative.credits).toFixed(3)}, displayed as {d.cumulative.value.toFixed(2)}.</p>
              <p>5-point scale · A: 70–100 = 5 · B: 60–69 = 4 · C: 50–59 = 3 · D: 45–49 = 2 · E: 40–44 = 1 · F: 0–39 = 0. Weighted points = credit units × grade point. Corrections go to Registry; scores are read-only.</p></div>
          </Card>
          <Card pad={false}>
            <div className="pad-h row-b"><h3 className="card-title">From your university</h3><Button variant="soft" onClick={() => nav("/student/resources?tab=news")}>All news →</Button></div>
            <ul className="news-list">{d.news.slice(0, 3).map((n) => <li key={n.id}><i className={cx("dot", n.tone === "purple" ? "purple" : n.tone === "amber" ? "amber" : "green")} /><div><strong>{n.title}</strong><small>{n.meta}</small></div></li>)}</ul>
          </Card>
        </div>
        <div className="stack">
          <Card pad={false}>
            <h3 className="card-title pad-h">Your next steps</h3>
            <ul className="steps-list">{d.nextSteps.map((s) => <li key={s.id}><Link to={s.to}><i className={cx("dot", s.tone === "purple" ? "purple" : "grey")} /><div><strong>{s.title}</strong><small>{s.meta}</small></div></Link></li>)}</ul>
          </Card>
          <Card pad={false}>
            <h3 className="card-title pad-h">Fee summary · Proposed UI</h3>
            <div className="fee-sum"><div className="fee-big">{naira(d.fees.outstanding)}</div><small>Illustrative balance · {naira(d.fees.charged)} charged − {naira(d.fees.recorded)} recorded</small>
              <span className="tag-amber">Payment service not connected</span>
              <Button className="block" onClick={() => nav("/student/fees")}>View fee ledger</Button></div>
          </Card>
          <div className="protect-card"><h3>Your profile is protected</h3><p>Your name, photo and contact details are maintained by MIS / ICT. For a correction, contact the records office with your student ID.</p><Link to="/student/profile">View read-only profile →</Link></div>
        </div>
      </div>
    </StudentPage>
  );
}

function Mobile({ d }: { d: StudentHome }) {
  const nav = useNavigate();
  const cur = d.current;
  return (
    <div className="page-pad m-page sm">
      <div className="m-eyebrow">{d.term.session} · FIRST SEMESTER</div>
      <h1 className="m-h1">Hello, {d.student.name.split(" ")[0]}.</h1>
      <p className="m-sub">Computer Science · {d.student.level} level · Own records</p>
      <div className="m-ready"><span><Icon name="check" size={16} /></span><div><strong>Your first-semester results are ready</strong><small>{cur.courses.length} courses published · {cur.credits} credits earned</small></div></div>
      <div className="m-stats s">
        <div><small className="cap">CUMULATIVE GPA</small><b>{d.cumulative.value.toFixed(2)}</b><small>{d.cumulative.points} pts ÷ {d.cumulative.credits} cr</small></div>
        <div><small className="cap">SEMESTER GPA</small><b>{cur.gpa.toFixed(2)}</b><small>{cur.weighted} pts ÷ {cur.credits} cr</small></div>
        <div><small className="cap">CREDITS EARNED</small><b>{d.creditsEarned.earned} / {d.creditsEarned.required}</b><small>33.3% complete</small></div>
        <div><small className="cap">COURSES PASSED</small><b>{d.coursesPassed.passed} / {d.coursesPassed.total}</b><small>First semester</small></div>
      </div>
      <button className="m-cta" onClick={() => nav("/student/results")}>View semester results →</button>
      <Card pad={false} className="m-card"><h3 className="m-card-t">Your next steps</h3>
        <ul className="m-list">{d.nextSteps.map((s) => <li key={s.id}><Link to={s.to}><i className={cx("dot", s.tone === "purple" ? "purple" : "grey")} /><div><strong>{s.title.replace("Review second-semester course plan", "Second-semester registration")}</strong><small>{s.meta.split(" · ").slice(0, 2).join(" · ")}</small></div><Badge tone={s.tone}>{s.status}</Badge></Link></li>)}</ul></Card>
      <Card pad={false} className="m-card"><h3 className="m-card-t">Fee summary · Proposed UI</h3>
        <div className="fee-sum"><div className="fee-big">{naira(d.fees.outstanding)}</div><small>{naira(d.fees.charged)} charged − {naira(d.fees.recorded)} recorded</small><span className="tag-amber">Payment service not connected</span></div></Card>
      <Card pad={false} className="m-card"><h3 className="m-card-t">University news</h3>
        <ul className="m-list plain">{d.news.slice(0, 2).map((n) => <li key={n.id}><i className="dot grey" /><div><strong>{n.title.split(":")[0]}</strong><small>{n.meta.split(" · ").slice(0, 3).join(" · ")}</small></div></li>)}</ul></Card>
      <div className="banner banner-purple"><span className="banner-ico"><Icon name="info" size={16} /></span><div><strong>Need a profile correction?</strong><div>Contact MIS / ICT with your student ID. Identity and contact fields are read-only.</div></div></div>
    </div>
  );
}
