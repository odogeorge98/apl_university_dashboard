import { useEffect, useMemo, useRef, useState } from "react";
import {
  getNysc, getPreferences, getResource, getResources, getScholars, savePreferences, toggleBookmark, toggleSavedResource,
  type Preferences, type Resource, type Scholar,
} from "../api/student";
import { useResource } from "../hooks/useResource";
import { useLocation, Link, useNavigate } from "../lib/router";
import { downloadFile, StudentPage } from "../components/StudentShell";
import { CorrectionModal } from "./StudentResults";
import { Icon } from "../components/Icon";
import { Badge, Button, Card, ErrorState, Modal, PageLoading, cx, toast } from "../components/ui";

/* ------------------------------------------------------------------- NYSC */
export function StudentNysc() {
  const { data: d, loading, error, reload } = useResource(getNysc, []);
  const nav = useNavigate();
  if (loading) return <PageLoading />;
  if (error || !d) return <ErrorState message={error ?? "No data"} onRetry={reload} />;
  const pct = (d.credits.earned / d.credits.required) * 100;
  return (
    <StudentPage>
      <h1 className="big-h">A future milestone. Not your next step yet.</h1>
      <p className="big-sub">Amina Yusuf · CSC/24/001 · B.Sc. Computer Science · 200 level</p>
      <div className="nysc-hero mt-s"><div><small>NYSC READINESS · INSTITUTION RECORD</small><h2>{d.status}</h2><p>{d.summary}</p><span className="tag-grey">No application available</span></div><span className="nh-ico"><Icon name="graduation" size={48} /></span></div>
      <div className="sp-grid mt-s">
        <Card><h3 className="card-title">Your requirements checklist</h3><p className="small muted" style={{ margin: "6px 0 10px" }}>Readiness is determined from institution-confirmed records. This checklist does not confer NYSC approval.</p>
          <ul className="req-list">{d.checklist.map((c) => <li key={c.id}><span className={cx("req-i", c.state === "done" && "done")}>{c.state === "done" ? "✓" : ""}</span><div><strong>{c.title}</strong><small>{c.meta}</small></div><Badge tone={c.tone}>{c.tag}</Badge></li>)}</ul></Card>
        <div className="stack">
          <Card><h3 className="card-title">Focus on your current journey</h3><div className="credit-big">{d.credits.earned} / {d.credits.required}</div><p className="muted small">Programme credits earned</p>
            <div className="track bar-lg"><i className="fill-purple" style={{ width: `${pct}%` }} /></div>
            <p className="small muted" style={{ margin: "10px 0 14px" }}>Continue your coursework and review each semester's results. Graduation and NYSC checks happen later.</p><Button onClick={() => nav("/student/results")}>View my results →</Button></Card>
          <div className="banner banner-purple"><span className="banner-ico"><Icon name="info" size={14} /></span><div><strong>Questions about your status?</strong><div>Contact Registry for institution-specific requirements. There is no apply action at this stage.</div></div></div>
          <Card><h3 className="card-title">What happens later?</h3><p className="small" style={{ margin: "8px 0" }}>{d.later}</p><p className="fine">Registry will communicate when you are ready for the next stage.</p></Card>
        </div>
      </div>
    </StudentPage>
  );
}

/* --------------------------------------------------------------- Resources */
type Tab = "resources" | "news";
export function StudentResources() {
  const { data, loading, error, reload } = useResource(getResources, []);
  const loc = useLocation();
  const nav = useNavigate();
  const [tab, setTab] = useState<Tab>(() => (window.location.search.includes("tab=news") ? "news" : "resources"));
  const [q, setQ] = useState(""); const [fmt, setFmt] = useState("all"); const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { void loc; }, [loc]);
  const list = useMemo(() => (data?.resources ?? []).filter((r) => (fmt === "all" || r.kind === fmt) && `${r.title} ${r.course} ${r.byline}`.toLowerCase().includes(q.trim().toLowerCase())), [data, q, fmt]);
  if (loading) return <PageLoading />;
  if (error || !data) return <ErrorState message={error ?? "No data"} onRetry={reload} />;
  const news = data.news.find((n) => n.id === open);
  return (
    <StudentPage>
      <div className="sp-head"><div><h1 className="big-h">Stay curious. Stay connected.</h1><p className="big-sub">Resources and news for the Ìmọ University community</p></div><Button variant="dark" onClick={() => nav("/student/scholars")}>Explore scholars →</Button></div>
      <div className="tabs">{([["resources", "Learning resources"], ["news", "University news"]] as [Tab, string][]).map(([id, l]) => <button key={id} className={cx("tab", tab === id && "active")} onClick={() => setTab(id)}>{l}</button>)}<Link to="/student/scholars" className="tab">Nigerian scholars</Link></div>

      {tab === "resources" ? (<>
        <div className="toolbar mt-s"><div className="search"><Icon name="search" size={14} /><input placeholder="Find a resource, topic or course…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search resources" /></div>
          <select value={fmt} onChange={(e) => setFmt(e.target.value)} aria-label="Format"><option value="all">All formats</option><option>Video</option><option>Past questions</option><option>Nano degree</option></select><select aria-label="Department"><option>Computer Science</option></select></div>
        <div className="grid-3">{list.length === 0 && <p className="muted">No resources match.</p>}{list.map((r) => <ResourceCard key={r.id} r={r} />)}</div>
      </>) : null}

      <div className="sp-grid mt-s wide2">
        <Card pad={false}>
          <div className="pad-h"><h3 className="card-title">From your university</h3><p className="card-sub">Institution announcements · 27 October 2026</p></div>
          <ul className="news-list big">{data.news.map((n) => <li key={n.id} onClick={() => setOpen(n.id)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setOpen(n.id)}><i className={cx("dot", n.tone === "purple" ? "purple" : n.tone === "amber" ? "amber" : "green")} /><div><strong>{n.title}</strong><small>{n.meta}</small></div></li>)}</ul>
          {tab === "resources" && <div className="pad-h"><Button onClick={() => setTab("news")}>View university news</Button></div>}
        </Card>
        <Card pad={false}>
          <h3 className="card-title pad-h">Nigerian scholars · Fictional spotlight</h3>
          <div className="spot"><span className="tag-soft">Research &amp; academic journeys</span><h3>Kemi Adebayo</h3><small>Computer Science · Ìmọ University</small><p>Exploring accessible digital learning tools for Nigerian undergraduates. An illustrative profile, not a claimed award or endorsement.</p><Link to="/student/scholars" className="link-strong">Explore scholar directory ↗</Link></div>
        </Card>
      </div>
      <Modal open={!!news} onClose={() => setOpen(null)} title={news?.title ?? ""} sub={news?.meta} footer={<Button variant="primary" onClick={() => setOpen(null)}>Close</Button>}><p className="small">{news?.body}</p></Modal>
    </StudentPage>
  );
}

function ResourceCard({ r }: { r: Resource }) {
  return (
    <article className="res-card">
      <div className="res-top"><Icon name={r.icon} size={42} /></div>
      <div className="res-body"><span className="tag-soft up">{r.kindLabel}</span><h3>{r.title}</h3><small>{r.byline}</small><Link to={`/student/resources/${r.id}`} className="btn btn-outline">View resource →</Link></div>
    </article>
  );
}

/* --------------------------------------------------------- Resource detail */
const toSec = (t: string) => (/^\d+:\d+$/.test(t) ? Number(t.split(":")[0]) * 60 + Number(t.split(":")[1]) : 0);
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function StudentResourceDetail({ id }: { id: string }) {
  const { data, loading, error, reload } = useResource(() => getResource(id), [id]);
  const [saved, setSaved] = useState<boolean | null>(null);
  const [pos, setPos] = useState(0); const [play, setPlay] = useState(false);
  const [sheet, setSheet] = useState<string | null>(null);
  const timer = useRef<number>();
  const total = 24 * 60;
  useEffect(() => { setPos(0); setPlay(false); setSaved(null); }, [id]);
  useEffect(() => {
    window.clearInterval(timer.current);
    if (play) timer.current = window.setInterval(() => setPos((p) => { if (p + 8 >= total) { setPlay(false); return total; } return p + 8; }), 1000);
    return () => window.clearInterval(timer.current);
  }, [play]);
  if (loading) return <PageLoading />;
  if (error || !data) return <ErrorState message={error ?? "Not found"} onRetry={reload} />;
  const { resource: r, related } = data;
  const isSaved = saved ?? r.saved;
  const video = r.kind === "Video";
  return (
    <StudentPage>
      <h1 className="big-h" style={{ fontSize: 30 }}>{r.title}</h1>
      <p className="big-sub">{r.course} · {r.byline.split("· ")[1] ?? r.byline} · {r.format}</p>
      <div className="row-b mt-s wrap"><div className="crumb"><Link to="/student/resources">Resources &amp; news</Link><span>/</span><Link to="/student/resources">Learning resources</Link><span>/</span><strong>{r.course}</strong></div>
        <Button onClick={() => { const on = toggleSavedResource(r.id); setSaved(on); toast.success(on ? "Resource saved" : "Removed from saved"); }}>{isSaved ? "★ Saved" : "Save resource ☆"}</Button></div>
      <div className="sp-grid mt-s">
        <div className="stack">
          <div className="player">
            <div className="row-b"><small>APL LEARNING / {r.course}</small><span className="va-tag">{r.kindLabel.replace("·", "·")}</span></div>
            {video && <div className="flow"><span>Data</span>→<span>Structure</span>→<span>Reason</span></div>}
            <div className="p-row"><button className="p-btn" onClick={() => setPlay((v) => !v)} aria-label={play ? "Pause" : "Play"}>{play ? "❚❚" : "▶"}</button><div><h2>{r.title}</h2><small>{r.byline.split("· ")[1] ?? ""} · {play ? "Playing (preview)" : "Preview ready"}</small></div></div>
            {video && <div className="p-bar"><span>{mmss(pos)} / 24:00</span><div className="p-track" onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(); setPos(Math.round(((e.clientX - b.left) / b.width) * total)); }}><i style={{ width: `${(pos / total) * 100}%` }} /></div></div>}
          </div>
          <Card><h3 className="card-title">About this resource</h3><p className="small" style={{ margin: "10px 0" }}>{r.description}</p><p className="small muted">{r.extra}</p><div className="badge-row" style={{ marginTop: 12 }}><span className="tag-soft">{r.course}</span><span className="tag-grey">Computer Science</span><span className="tag-grey">200 level</span></div></Card>
          <Card><h3 className="card-title">Materials for this lesson</h3>
            <ul className="mat-list">{(r.materials ?? []).map((m) => <li key={m.name}><Icon name="doc" size={18} /><div><strong>{m.name}</strong><small>{m.meta}</small></div>
              <Button onClick={() => (m.action === "Download" ? (downloadFile(`${m.name.replace(/\W+/g, "-").toLowerCase()}.txt`, `${m.name}\n\n${m.meta}\n\nIllustrative learning material for the design concept.`, "text/plain"), toast.success("Material downloaded")) : setSheet(m.name))}>{m.action} {m.action === "Download" ? "↓" : "→"}</Button></li>)}</ul></Card>
        </div>
        <div className="stack">
          {r.chapters && <Card><h3 className="card-title">{video ? "In this video" : "In this pathway"}</h3><ul className="chap">{r.chapters.map((c) => <li key={c.title}><button onClick={() => { if (video) { setPos(toSec(c.at)); setPlay(true); } }}><b>{c.at}</b><span>{c.title}</span></button></li>)}</ul></Card>}
          {related[0] && <Card><h3 className="card-title">Related learning</h3><span className="tag-soft up" style={{ margin: "10px 0 6px", display: "table" }}>{related[0].kindLabel.split(" · ")[0]}</span><h3 className="ob-big" style={{ fontSize: 22 }}>{related[0].title}</h3><small>{related[0].byline}</small><div style={{ marginTop: 12 }}><Link to={`/student/resources/${related[0].id}`} className="btn btn-outline">View resource →</Link></div></Card>}
          {related[1] && <Card><h3 className="card-title">Keep exploring</h3><h3 className="ob-big" style={{ fontSize: 22, marginTop: 8 }}>{related[1].title}</h3><small>{related[1].byline}</small><div style={{ marginTop: 12 }}><Link to={`/student/resources/${related[1].id}`} className="btn btn-outline">Explore pathway →</Link></div></Card>}
          <p className="fine">Illustrative learning resource. Video and download controls represent the intended student experience.</p>
        </div>
      </div>
      <Modal open={!!sheet} onClose={() => setSheet(null)} title={sheet ?? ""} sub="Worksheet" footer={<Button variant="primary" onClick={() => setSheet(null)}>Close</Button>}>
        <p className="small">Choose a structure for each everyday computing example, then explain your choice in one sentence.</p>
        <ol className="how">{["A browser's back button", "A print queue", "A contact list sorted by name"].map((x, i) => <li key={x}><span>{i + 1}</span><div><strong>{x}</strong><small>Which structure fits, and why?</small></div></li>)}</ol>
      </Modal>
    </StudentPage>
  );
}

/* ---------------------------------------------------------------- Scholars */
const PER_PAGE = 6;
export function StudentScholars() {
  const { data, loading, error, reload } = useResource(getScholars, []);
  const [q, setQ] = useState(""); const [subject, setSubject] = useState("all"); const [inst, setInst] = useState("all"); const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1); const [marks, setMarks] = useState<Record<string, boolean>>({}); const [open, setOpen] = useState<Scholar | null>(null);
  const filtered = useMemo(() => {
    const l = (data ?? []).filter((s) => (subject === "all" || s.subject === subject) && (inst === "all" || s.institution === inst) && `${s.name} ${s.subject} ${s.blurb}`.toLowerCase().includes(q.trim().toLowerCase()));
    return sort === "name" ? [...l].sort((a, b) => a.name.localeCompare(b.name)) : l;
  }, [data, q, subject, inst, sort]);
  useEffect(() => setPage(1), [q, subject, inst, sort]);
  if (loading) return <PageLoading />;
  if (error || !data) return <ErrorState message={error ?? "No data"} onRetry={reload} />;
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const shown = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const subjects = [...new Set(data.map((s) => s.subject))], insts = [...new Set(data.map((s) => s.institution))];
  return (
    <StudentPage>
      <h1 className="big-h">Meet a world of academic curiosity.</h1><p className="big-sub">Nigerian scholars · Research interests and academic journeys</p>
      <div className="hero-purple mt-s sch"><div><small>EXPLORE. CONNECT. BE INSPIRED.</small><h2>Ideas begin with people.</h2><p>Discover academic interests across subjects and institutions. These are fictional example profiles, not claimed awards, verified affiliations or endorsements.</p></div>
        <div className="spot-box"><small>SPOTLIGHT · COMPUTER SCIENCE</small><h3>Kemi Adebayo</h3><span>Accessible digital learning tools</span></div></div>
      <div className="toolbar mt-s"><label className="grow"><small className="cap">Search scholars</small><div className="search"><Icon name="search" size={14} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, subject or research interest…" /></div></label>
        <select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Subject"><option value="all">All subjects</option>{subjects.map((s) => <option key={s}>{s}</option>)}</select>
        <select value={inst} onChange={(e) => setInst(e.target.value)} aria-label="Institution"><option value="all">All institutions</option>{insts.map((s) => <option key={s}>{s}</option>)}</select></div>
      <div className="row-b"><small className="muted">{filtered.length} example profile{filtered.length === 1 ? "" : "s"} · {subject === "all" ? "All subjects" : subject}</small><label className="small muted">Sort: <select value={sort} onChange={(e) => setSort(e.target.value)}><option value="featured">Featured</option><option value="name">Name (A–Z)</option></select></label></div>
      <div className="grid-3 mt-s">{shown.length === 0 && <p className="muted">No scholars match.</p>}
        {shown.map((s) => { const on = marks[s.id] ?? s.bookmarked; return (
          <article key={s.id} className="sch-card"><img src={s.photo} alt={`${s.name}, example scholar profile`} loading="lazy" />
            <div className="sch-b"><span className="tag-grey">{s.subject}</span><h3>{s.name}</h3><small>{s.institution} · Example profile</small><p>{s.blurb}</p>
              <div className="row-b"><button className="link-strong btn-like" onClick={() => setOpen(s)}>Explore academic journey ↗</button>
                <button className={cx("bm", on && "on")} aria-pressed={on} aria-label={on ? "Remove bookmark" : "Bookmark"} onClick={() => { const v = toggleBookmark(s.id); setMarks({ ...marks, [s.id]: v }); toast.success(v ? `${s.name} bookmarked` : "Bookmark removed"); }}>{on ? "★" : "☆"}</button></div></div></article>); })}</div>
      <div className="pager"><button disabled={page === 1} onClick={() => setPage(page - 1)}>← Previous</button><b>{page}</b><button disabled={page === pages} onClick={() => setPage(page + 1)}>Next →</button></div>
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.name ?? ""} sub={`${open?.subject} · ${open?.institution} · Example profile`} footer={<Button variant="primary" onClick={() => setOpen(null)}>Close</Button>}>
        {open && <><img className="sch-modal" src={open.photo} alt="" />{open.journey.map((p) => <p key={p} className="small">{p}</p>)}</>}
      </Modal>
    </StudentPage>
  );
}

/* ----------------------------------------------------------------- Profile */
export function StudentProfile() {
  const { data, loading, error, reload } = useResource(getPreferences, []);
  const [p, setP] = useState<Preferences | null>(null);
  const [busy, setBusy] = useState(false); const [corr, setCorr] = useState(false);
  useEffect(() => { if (data && !p) setP(data); }, [data, p]);
  if (loading || !p) return error ? <ErrorState message={error} onRetry={reload} /> : <PageLoading />;
  const set = (k: keyof Preferences) => setP({ ...p, [k]: !p[k] });
  const save = async () => { setBusy(true); try { await savePreferences(p); toast.success("Preferences saved"); } catch (e) { toast.error(e instanceof Error ? e.message : "Could not save"); } finally { setBusy(false); } };
  const Tog = ({ k, t, s }: { k: keyof Preferences; t: string; s: string }) => <div className="tog-row"><div><strong>{t}</strong><small>{s}</small></div><button role="switch" aria-checked={p[k]} className={cx("sw-t", p[k] && "on")} onClick={() => set(k)}><i /></button></div>;
  const ro = (l: string, v: string) => <div className="ro-field"><span>{l} · Read-only</span><b>{v}</b></div>;
  return (
    <StudentPage>
      <h1 className="big-h">Your profile. Safely maintained.</h1><p className="big-sub">Amina Yusuf · CSC/24/001 · B.Sc. Computer Science · 200 level</p>
      <Card className="mt-s"><div className="id-card" style={{ padding: 0 }}><div className="avatar-lg round"><img src="/images/amina-yusuf.jpg" alt="" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} /><span>AY</span></div>
        <div style={{ flex: 1 }}><h2>Amina Yusuf</h2><p>CSC/24/001 · B.Sc. Computer Science · 200 level</p><small>Ìmọ University · Ibadan, Oyo · 2025/26</small></div><span className="tag-soft">Protected profile · Read-only</span></div></Card>
      <div className="banner banner-purple"><span className="banner-ico"><Icon name="info" size={14} /></span><div><strong>Identity and contact details are institution-owned</strong><div>Your name, photo and contact details are maintained by MIS / ICT. Submit a correction request instead of editing these fields. Changes require an authorized review and audit record.</div></div></div>
      <div className="sp-grid mt-s">
        <div className="stack">
          <Card><h3 className="card-title">Academic identity</h3><div className="two">{ro("Full name", "Amina Yusuf")}{ro("Student ID", "CSC/24/001")}{ro("Programme", "B.Sc. Computer Science")}{ro("Level", "200 level")}</div>{ro("Institution", "Ìmọ University · Ibadan, Oyo")}</Card>
          <Card><h3 className="card-title">Protected contact details</h3>{ro("Email address", "Held by MIS / ICT · Not shown in this sample")}{ro("Phone number", "Held by MIS / ICT · Not shown in this sample")}
            <p className="fine">Contact values were not supplied for this design. No contact details have been invented.</p><Button onClick={() => setCorr(true)}>Request identity or contact correction →</Button></Card>
        </div>
        <div className="stack">
          <Card><h3 className="card-title">Privacy preferences</h3><Tog k="directoryHidden" t="Directory visibility" s="Keep your personal student profile out of public discovery." /><Tog k="activityPrivate" t="Learning activity sharing" s="Keep saved-resource activity private." /><p className="fine">Authorized institutional record access is governed separately and cannot be disabled here.</p></Card>
          <Card><h3 className="card-title">Notifications</h3><Tog k="academic" t="Academic updates" s="Result publication and registration reminders." /><Tog k="requests" t="Request updates" s="Transcript and correction status notices." /><Tog k="digest" t="Discovery digest" s="Optional learning resources and journal updates." />
            <Button variant="primary" busy={busy} onClick={save}>Save preferences</Button></Card>
          <p className="fine">Preference changes do not modify your protected academic identity.</p>
        </div>
      </div>
      <CorrectionModal open={corr} onClose={() => setCorr(false)} title="Request identity or contact correction" fields={["Full name", "Photo", "Date of birth", "Email address", "Phone number", "Programme or level"]} label="Field to correct" />
    </StudentPage>
  );
}
