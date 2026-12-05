import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "../lib/router";
import { useAuth } from "../lib/auth";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { TENANT } from "../lib/tenant";
import { Icon } from "./Icon";
import { cx } from "./ui";

export const studentNav = [
  { id: "overview", label: "My overview", to: "/student", icon: "overview" },
  { id: "registration", label: "Registration", to: "/student/registration", icon: "clipboard" },
  { id: "results", label: "My results", to: "/student/results", icon: "programmes" },
  { id: "transcripts", label: "Transcripts", to: "/student/transcripts", icon: "doc" },
  { id: "fees", label: "School fees", to: "/student/fees", icon: "finance" },
  { id: "nysc", label: "NYSC eligibility", to: "/student/nysc", icon: "graduation" },
  { id: "resources", label: "Resources & news", to: "/student/resources", icon: "book" },
  { id: "scholars", label: "Nigerian scholars", to: "/student/scholars", icon: "lecturers" },
  { id: "profile", label: "My profile", to: "/student/profile", icon: "students" },
];

export function activeStudentNav(path: string) {
  if (path === "/student" || path === "/student/") return "overview";
  return studentNav.find((n) => n.id !== "overview" && (path === n.to || path.startsWith(n.to + "/")))?.id ?? "";
}

function SideBody({ active, onNavigate }: { active: string; onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <>
      <div className="brand brand-row"><span className="brand-a">A</span><div><strong>Academic Pavilion</strong><small>Student portal</small></div></div>
      <div className="inst-card">
        <div className="inst-name eyebrow-i">STUDENT WORKSPACE</div>
        <div className="inst-title">{TENANT.name}</div>
        <div>{TENANT.city} · {TENANT.session} · {TENANT.term}</div>
      </div>
      <nav className="nav" aria-label="Student navigation">
        {studentNav.map((n) => (
          <Link key={n.id} to={n.to} onClick={onNavigate} className={cx("nav-item", active === n.id && "active")} aria-current={active === n.id ? "page" : undefined}><Icon name={n.icon} size={16} /><span>{n.label}</span></Link>
        ))}
      </nav>
      <div className="side-note"><strong>Your records, protected.</strong><span>Need a correction? Contact Registry or MIS / ICT.</span></div>
      <div className="side-user">
        <strong>{user?.name ?? "Student"}</strong><span>{user?.matric ?? "Student"}</span>
        <button className="signout" onClick={async () => { await logout(); onNavigate?.(); nav("/", { replace: true }); }}>Sign out ↗</button>
      </div>
    </>
  );
}

export function StudentShell({ children }: { children: ReactNode }) {
  const path = useLocation();
  const active = activeStudentNav(path);
  const mobile = useMediaQuery("(max-width: 900px)");
  const [drawer, setDrawer] = useState(false);
  const { user } = useAuth();
  useEffect(() => { setDrawer(false); }, [path]);

  if (mobile) {
    const tab = active === "overview" ? "overview" : active === "registration" ? "registration" : active === "results" ? "results" : "more";
    return (
      <div className="shell shell-mobile s-mobile">
        <header className="m-top m-top-s">
          <span className="m-logo">A</span>
          <div className="m-title"><strong>{TENANT.name}</strong><span>{user?.name ?? "Student"} · Student</span></div>
          <button className="m-menu" aria-label="Open menu" onClick={() => setDrawer(true)}><Icon name="menu" size={22} /></button>
        </header>
        <div className="m-term"><b>{TENANT.session}</b><span>First semester</span><em>Results publication &amp; review</em></div>
        <main className="main m-main">{children}</main>
        <nav className="m-tabs" aria-label="Primary">
          <Link to="/student" className={cx(tab === "overview" && "active")}><Icon name="overview" size={20} />Overview</Link>
          <Link to="/student/registration" className={cx(tab === "registration" && "active")}><Icon name="clipboard" size={20} />Register</Link>
          <Link to="/student/results" className={cx(tab === "results" && "active")}><Icon name="reports" size={20} />Results</Link>
          <button className={cx(tab === "more" && "active")} onClick={() => setDrawer(true)}><Icon name="more" size={20} />More</button>
        </nav>
        {drawer && (
          <div className="drawer-back" onMouseDown={(e) => e.target === e.currentTarget && setDrawer(false)}>
            <aside className="drawer sidebar light">
              <button className="icon-btn drawer-x" aria-label="Close menu" onClick={() => setDrawer(false)}><Icon name="close" size={16} /></button>
              <SideBody active={active} onNavigate={() => setDrawer(false)} />
            </aside>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="shell student-shell">
      <aside className="sidebar light"><SideBody active={active} /></aside>
      <main className="main">{children}</main>
    </div>
  );
}

/** Top bar + padded content area used by every student page. */
export function StudentPage({ section, children, back }: { section?: string; children: ReactNode; back?: { to: string; label: string; right?: string } }) {
  const { user } = useAuth();
  const initials = (user?.name ?? "AY").split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  return (
    <>
      <div className="studio-top">
        <span>Academic Pavilion · Student portal{section ? ` · ${section}` : ""}</span>
        <div className="studio-user"><Icon name="bell" size={16} /><div><strong>{user?.name ?? "Student"}</strong><small>{user?.matric ?? "CSC/24/001"}</small></div><span className="avatar-s">{initials}</span></div>
      </div>
      <div className="page-pad wide sp">
        {back && <div className="sub-top"><Link to={back.to} className="link-strong">← {back.label}</Link>{back.right && <span className="eyebrow-r">{back.right}</span>}</div>}
        {children}
        <footer className="foot left">
          <span>Academic Pavilion · {TENANT.name} · Illustrative student data · 27 October 2026</span>
          {section && <span>Privacy · Help centre</span>}
        </footer>
      </div>
    </>
  );
}

export const Stat = ({ value, label, hint, tag, tone = "green" }: { value: ReactNode; label: string; hint?: string; tag?: string; tone?: string }) => (
  <div className="s-stat"><b>{value}</b><strong>{label}</strong>{hint && <small>{hint}</small>}{tag && <span className={cx("badge", `badge-${tone}`)}><i className="dot-s" />{tag}</span>}</div>
);

/** Downloads text content as a file (used for statements, ledgers and receipts before the API supplies real files). */
export function downloadFile(name: string, content: string, type = "text/html;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
}
