import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "../lib/router";
import { activeNavId, navGroups } from "../lib/nav";
import { useAuth } from "../lib/auth";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { Icon } from "./Icon";
import { cx } from "./ui";

import { TENANT } from "../lib/tenant";
export const INSTITUTION = { name: TENANT.name, domain: TENANT.domain, location: "Ibadan, Oyo", session: TENANT.session, term: TENANT.term };

function Brand() {
  return (
    <div className="brand">
      <span>APL /</span>
      <strong>Academic Pavilion</strong>
    </div>
  );
}

function NavList({ activeId, onNavigate }: { activeId: string; onNavigate?: () => void }) {
  return (
    <nav className="nav" aria-label="Institution navigation">
      {navGroups.map((g) => (
        <div key={g.label} className="nav-group">
          <div className="nav-label">{g.label}</div>
          {g.items.map((n) => (
            <Link key={n.id} to={n.to} onClick={onNavigate} className={cx("nav-item", activeId === n.id && "active")} aria-current={activeId === n.id ? "page" : undefined}>
              <Icon name={n.icon} size={16} />
              <span>{n.label}</span>
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}

function SidebarBody({ activeId, onNavigate }: { activeId: string; onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <>
      <Brand />
      <div className="inst-card">
        <div className="inst-name"><i />{INSTITUTION.name}</div>
        <div>{INSTITUTION.domain} · {INSTITUTION.location}</div>
        <div>{INSTITUTION.session} · {INSTITUTION.term}</div>
      </div>
      <NavList activeId={activeId} onNavigate={onNavigate} />
      {activeId === "studio" && <div className="side-note"><strong>Your institution. Your site.</strong><span>Edit content without changing academic records.</span></div>}
      {activeId === "subscription" && <div className="side-note"><strong>Governed access, always.</strong><span>Subscription requests do not bypass institution or administrator approval.</span></div>}
      <div className="side-user">
        <strong>{user?.name ?? "Institution Admin"}</strong>
        <span>{user?.role ?? "Institution Admin"}</span>
        <button className="signout" onClick={async () => { await logout(); onNavigate?.(); nav("/", { replace: true }); }}>Sign out ↗</button>
      </div>
    </>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const path = useLocation();
  const activeId = activeNavId(path);
  const light = activeId === "overview";
  const { user } = useAuth();
  const mobile = useMediaQuery("(max-width: 900px)");
  const [drawer, setDrawer] = useState(false);

  useEffect(() => { setDrawer(false); }, [path]);

  if (mobile) {
    const tab = activeId === "overview" ? "overview" : activeId === "results" ? "review" : activeId === "students" ? "records" : "more";
    return (
      <div className={cx("shell shell-mobile", light && "is-light")}>
        <header className="m-top">
          <span className="m-logo">A</span>
          <div className="m-title"><strong>{INSTITUTION.name}</strong><span>{user?.role ?? "Institution Admin"}</span></div>
          <button className="m-menu" aria-label="Open menu" onClick={() => setDrawer(true)}><Icon name="menu" size={22} /></button>
        </header>
        <main className="main m-main">{children}</main>
        <nav className="m-tabs" aria-label="Primary">
          <Link to="/portal" className={cx(tab === "overview" && "active")}><Icon name="overview" size={20} />Overview</Link>
          <Link to="/portal/results" className={cx(tab === "review" && "active")}><Icon name="review" size={20} />Review</Link>
          <Link to="/portal/students" className={cx(tab === "records" && "active")}><Icon name="records" size={20} />Records</Link>
          <button className={cx(tab === "more" && "active")} onClick={() => setDrawer(true)}><Icon name="more" size={20} />More</button>
        </nav>
        {drawer && (
          <div className="drawer-back" onMouseDown={(e) => e.target === e.currentTarget && setDrawer(false)}>
            <aside className="drawer sidebar light">
              <button className="icon-btn drawer-x" aria-label="Close menu" onClick={() => setDrawer(false)}><Icon name="close" size={16} /></button>
              <SidebarBody activeId={activeId} onNavigate={() => setDrawer(false)} />
            </aside>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cx("shell", light && "is-light")}>
      <aside className="sidebar light">
        <SidebarBody activeId={activeId} />
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}

export function PageHeader({ title, sub, actions, breadcrumb }: { title?: string; sub?: string; actions?: ReactNode; breadcrumb?: ReactNode }) {
  return (
    <header className={cx("page-head", !!breadcrumb && "has-crumb")}>
      {breadcrumb ? <div className="crumb-row"><div className="crumb">{breadcrumb}</div>{actions}</div> : (
        <>
          <div>
            <h1>{title}</h1>
            {sub && <p>{sub}</p>}
          </div>
          <div className="head-actions">{actions}</div>
        </>
      )}
    </header>
  );
}

export function Footer({ asOf = "27 October 2026" }: { asOf?: string }) {
  return <footer className="foot">Academic Pavilion · {INSTITUTION.name} only · Illustrative data · {asOf}</footer>;
}

export function GovernanceBanner() {
  return (
    <div className="banner banner-amber gov">
      <span className="banner-ico"><Icon name="shield" size={16} /></span>
      <div><strong>Institution-owned records, governed access</strong> — This account is restricted to {INSTITUTION.name}. Student identity and contact corrections are handled by MIS / ICT with an audit record.</div>
    </div>
  );
}
