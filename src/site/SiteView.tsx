import { createContext, useContext, useEffect, useMemo, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Link } from "../lib/router";
import { sendEnquiry } from "../api/site";
import { toast } from "../components/ui";
import { blockDefs } from "./registry";
import type { Block, D, SiteDoc, SitePage } from "./types";

export type ViewMode = "public" | "editor" | "preview";
interface Ctx { doc: SiteDoc; page: SitePage; mode: ViewMode }
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function themeVars(doc: SiteDoc): CSSProperties {
  const t = doc.theme;
  return {
    "--s-primary": t.primary, "--s-accent": t.accent, "--s-bg": t.background, "--s-text": t.text,
    "--s-head": `"${t.headingFont}", "Outfit", system-ui, sans-serif`, "--s-body": `"${t.bodyFont}", "Outfit", system-ui, sans-serif`, "--s-radius": `${t.radius}px`,
  } as CSSProperties;
}

/* ---------------------------------------------------------------- links */
/** In studio preview mode, internal links navigate between DRAFT pages through this callback. */
export const PreviewNav = createContext<((href: string) => void) | null>(null);

function SiteLink({ href, mode, className, children, onClick }: { href?: string; mode: ViewMode; className?: string; children: ReactNode; onClick?: () => void }) {
  const h = (href ?? "").trim() || "#";
  const previewNav = useContext(PreviewNav);
  if (mode !== "public") return <a href="#" className={className} onClick={(e) => { e.preventDefault(); onClick?.(); if (mode === "preview" && h.startsWith("/")) previewNav?.(h); }}>{children}</a>;
  if (/^(https?:|mailto:|tel:)/i.test(h)) return <a href={h} className={className} target={h.startsWith("http") ? "_blank" : undefined} rel="noreferrer">{children}</a>;
  if (h.startsWith("#")) return <a href={h} className={className}>{children}</a>;
  return <Link to={h} className={className} onClick={onClick}>{children}</Link>;
}
const Arrow = () => <span aria-hidden="true"> ↗</span>;

function Paragraphs({ text }: { text?: string }) {
  return <>{String(text ?? "").split(/\n{2,}/).filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}</>;
}

/* ---------------------------------------------------------------- header */
function Header({ b, c }: { b: Block; c: Ctx }) {
  const [open, setOpen] = useState(false);
  const d = b.data, s = b.style, t = c.doc.theme;
  const nav = c.doc.pages.filter((p) => p.inNav);
  const sticky = c.mode === "public" && s.sticky !== false;
  return (
    <header className={cx("sx-header", sticky && "is-sticky")}>
      {s.showTopbar !== false && (
        <div className="sx-topbar"><div className="sx-wrap">
          <span>{d.topLeft}</span>
          <span className="sx-toplinks">{(d.topLinks ?? []).map((l: D, i: number) => <SiteLink key={i} href={l.href} mode={c.mode}>{l.label}</SiteLink>)}</span>
        </div></div>
      )}
      <div className="sx-nav"><div className="sx-wrap sx-nav-in">
        <SiteLink href="/" mode={c.mode} className="sx-logo">
          {t.logo ? <img src={t.logo} alt="" className="sx-logo-img" /> : <span className="sx-mono">{t.monogram}</span>}
          <span className="sx-logo-name">{t.name}</span>
        </SiteLink>
        <nav className="sx-links" aria-label="Main">
          {nav.map((p) => <SiteLink key={p.id} href={p.slug} mode={c.mode} className={cx(p.id === c.page.id && "on")}>{p.navLabel}</SiteLink>)}
        </nav>
        {c.doc.settings.showPortalButton && <SiteLink href="/login" mode={c.mode} className="sx-btn sx-btn-solid sx-portal">{d.portalLabel || "Portal sign-in"}<Arrow /></SiteLink>}
        <button className="sx-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <i /><i /><i />
        </button>
      </div>
      {open && (
        <div className="sx-drop"><div className="sx-wrap">
          {nav.map((p) => <SiteLink key={p.id} href={p.slug} mode={c.mode} onClick={() => setOpen(false)}>{p.navLabel}</SiteLink>)}
          {c.doc.settings.showPortalButton && <SiteLink href="/login" mode={c.mode} className="sx-btn sx-btn-solid" onClick={() => setOpen(false)}>{d.portalLabel || "Portal sign-in"}<Arrow /></SiteLink>}
        </div></div>
      )}
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ hero */
const overlay = (n: number) => `linear-gradient(90deg, rgba(6,20,16,${(n / 100).toFixed(2)}) 0%, rgba(6,20,16,${(n / 190).toFixed(2)}) 100%)`;

function Hero({ b, c }: { b: Block; c: Ctx }) {
  const slides: D[] = b.data.slides ?? [];
  const [i, setI] = useState(0);
  const idx = slides.length ? i % slides.length : 0;
  const auto = c.mode === "public" && b.style.autoplay !== false && slides.length > 1;
  useEffect(() => { if (!auto) return; const t = setInterval(() => setI((v) => v + 1), 6500); return () => clearInterval(t); }, [auto, slides.length]);
  const s = slides[idx];
  if (!s) return <div className="sx-empty">Add a slide to show the hero.</div>;
  const n = slides.length;
  return (
    <section className={cx("sx-hero", `h-${b.style.height ?? "tall"}`)}>
      {s.image && <img key={idx} className="sx-hero-img" src={s.image} alt="" />}
      <div className="sx-hero-shade" style={{ background: overlay(Number(b.style.overlay ?? 45)) }} />
      <div className="sx-wrap sx-hero-in">
        <div className="sx-eyebrow light">{b.data.eyebrow}</div>
        <h1 className="sx-h1">{s.headline}</h1>
        <p className="sx-lead-w">{s.text}</p>
        <div className="sx-btns">
          {s.primaryLabel && <SiteLink href={s.primaryHref} mode={c.mode} className="sx-btn sx-btn-dark">{s.primaryLabel}<Arrow /></SiteLink>}
          {s.secondaryLabel && <SiteLink href={s.secondaryHref} mode={c.mode} className="sx-btn sx-btn-light">{s.secondaryLabel}</SiteLink>}
        </div>
        <div className="sx-hero-foot">
          <span>{String(idx + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} <em>{String(s.label ?? "").toUpperCase()}</em></span>
          {n > 1 && (
            <span className="sx-hero-ctl">
              <button aria-label="Previous slide" onClick={() => setI(idx - 1 + n)}>←</button>
              {slides.map((_, k) => <i key={k} className={cx(k === idx && "on")} onClick={() => setI(k)} />)}
              <button aria-label="Next slide" onClick={() => setI(idx + 1)}>→</button>
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

function PageHero({ b }: { b: Block }) {
  const d = b.data;
  return (
    <section className="sx-pagehero">
      {d.image && <img className="sx-hero-img" src={d.image} alt="" />}
      <div className="sx-hero-shade" style={{ background: overlay(Number(b.style.overlay ?? 55)) }} />
      <div className="sx-wrap sx-hero-in">
        <div className="sx-eyebrow light">{d.eyebrow}</div>
        <h1 className="sx-h1 sm">{d.title}</h1>
        <p className="sx-lead-w">{d.text}</p>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- sections */
const Sec = ({ b, children, extra }: { b: Block; children: ReactNode; extra?: string }) => {
  const bg = b.style.bg && b.style.bg !== "default" ? b.style.bg : "ivory";
  return <section className={cx("sx-sec", `bg-${bg}`, `pad-${b.style.padding ?? "normal"}`, extra)}><div className="sx-wrap">{children}</div></section>;
};
const Eyebrow = ({ t }: { t?: string }) => (t ? <div className="sx-eyebrow">{t}</div> : null);

function Intro({ b, c }: { b: Block; c: Ctx }) {
  const d = b.data;
  return (
    <Sec b={b}><div className="sx-intro">
      <div><Eyebrow t={d.eyebrow} /><h2 className="sx-h2">{d.heading}</h2>
        {d.buttonLabel && <SiteLink href={d.buttonHref} mode={c.mode} className="sx-btn sx-btn-solid">{d.buttonLabel}<Arrow /></SiteLink>}</div>
      <div><p className="sx-lead">{d.lead}</p><p className="sx-body">{d.body}</p>
        <div className="sx-pillars">{(d.pillars ?? []).map((p: D, i: number) => <span key={i}>{p.label}</span>)}</div>
        {d.note && <p className="sx-note">{d.note}</p>}</div>
    </div></Sec>
  );
}

function Programmes({ b, c }: { b: Block; c: Ctx }) {
  const d = b.data;
  return (
    <Sec b={b}>
      <div className="sx-sechead"><div><Eyebrow t={d.eyebrow} /><h2 className="sx-h2">{d.heading}</h2></div>
        {d.buttonLabel && <SiteLink href={d.buttonHref} mode={c.mode} className="sx-btn sx-btn-outline">{d.buttonLabel}<Arrow /></SiteLink>}</div>
      <div className="sx-cards">{(d.cards ?? []).map((k: D, i: number) => (
        <article key={i} className="sx-card"><div className="sx-num">{k.num}</div><h3>{k.title}</h3><p>{k.text}</p>
          <SiteLink href={k.href} mode={c.mode} className="sx-link">{k.linkLabel}<Arrow /></SiteLink></article>))}</div>
      {d.note && <p className="sx-note">{d.note}</p>}
    </Sec>
  );
}

function Admissions({ b, c }: { b: Block; c: Ctx }) {
  const d = b.data;
  return (
    <Sec b={b}><div className="sx-adm">
      <div><Eyebrow t={d.eyebrow} /><h2 className="sx-h2">{d.heading}</h2><p className="sx-body">{d.text}</p>
        {d.buttonLabel && <SiteLink href={d.buttonHref} mode={c.mode} className="sx-btn sx-btn-light">{d.buttonLabel}<Arrow /></SiteLink>}</div>
      <div className="sx-routes">{(d.items ?? []).map((k: D, i: number) => (
        <SiteLink key={i} href={k.href} mode={c.mode} className="sx-route"><strong>{k.title}<span className="sx-chip">↗</span></strong><small>{k.text}</small></SiteLink>))}</div>
    </div></Sec>
  );
}

function Research({ b, c }: { b: Block; c: Ctx }) {
  const d = b.data;
  return (
    <Sec b={b}><div className={cx("sx-split", b.style.flip && "flip")}>
      {d.image && <img className="sx-photo" src={d.image} alt="" />}
      <div><Eyebrow t={d.eyebrow} /><h2 className="sx-h2">{d.heading}</h2><p className="sx-body">{d.text}</p>
        <div className="sx-btns">
          {d.primaryLabel && <SiteLink href={d.primaryHref} mode={c.mode} className="sx-btn sx-btn-solid">{d.primaryLabel}<Arrow /></SiteLink>}
          {d.secondaryLabel && <SiteLink href={d.secondaryHref} mode={c.mode} className="sx-btn sx-btn-outline">{d.secondaryLabel}</SiteLink>}
        </div>
        {d.note && <p className="sx-note">{d.note}</p>}</div>
    </div></Sec>
  );
}

function Campus({ b, c }: { b: Block; c: Ctx }) {
  const d = b.data;
  return (
    <Sec b={b}>
      <div className="sx-sechead"><h2 className="sx-h2">{d.heading}</h2>
        {d.buttonLabel && <SiteLink href={d.buttonHref} mode={c.mode} className="sx-btn sx-btn-outline">{d.buttonLabel}<Arrow /></SiteLink>}</div>
      <div className="sx-stories">{(d.items ?? []).map((k: D, i: number) => (
        <figure key={i}>{k.image && <img src={k.image} alt="" />}<figcaption><h3>{k.title}</h3><p>{k.text}</p></figcaption></figure>))}</div>
    </Sec>
  );
}

function News({ b, c }: { b: Block; c: Ctx }) {
  const d = b.data;
  return (
    <Sec b={b}>
      <div className="sx-sechead"><div><Eyebrow t={d.eyebrow} /><h2 className="sx-h2">{d.heading}</h2></div>
        {d.buttonLabel && <SiteLink href={d.buttonHref} mode={c.mode} className="sx-btn sx-btn-outline">{d.buttonLabel}<Arrow /></SiteLink>}</div>
      <div className="sx-news">{(d.items ?? []).map((k: D, i: number) => (
        <article key={i}><div className="sx-tag">{k.tag}</div><h3>{k.title}</h3><p>{k.text}</p><small>{k.meta}</small>
          <SiteLink href={k.href} mode={c.mode} className="sx-link">{k.linkLabel}<Arrow /></SiteLink></article>))}</div>
    </Sec>
  );
}

function TextBlock({ b }: { b: Block }) {
  const d = b.data;
  return <Sec b={b}><div className={cx("sx-text", b.style.align === "center" && "center")}><Eyebrow t={d.eyebrow} /><h2 className="sx-h2">{d.heading}</h2><div className="sx-body"><Paragraphs text={d.body} /></div></div></Sec>;
}

function Stats({ b }: { b: Block }) {
  const d = b.data;
  return <Sec b={b}>{d.heading && <h2 className="sx-h2 mb">{d.heading}</h2>}<div className="sx-stats">{(d.items ?? []).map((k: D, i: number) => <div key={i}><b>{k.value}</b><span>{k.label}</span></div>)}</div></Sec>;
}

function Cta({ b, c }: { b: Block; c: Ctx }) {
  const d = b.data;
  return <Sec b={b}><div className="sx-cta"><div><h2 className="sx-h2">{d.heading}</h2><p className="sx-body">{d.text}</p></div>
    {d.buttonLabel && <SiteLink href={d.buttonHref} mode={c.mode} className="sx-btn sx-btn-light">{d.buttonLabel}<Arrow /></SiteLink>}</div></Sec>;
}

function Enquiry({ b, c }: { b: Block; c: Ctx }) {
  const d = b.data;
  const topics: D[] = d.topics ?? [];
  const [f, setF] = useState({ name: "", email: "", topic: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (c.mode !== "public") return toast.success("Form submissions are disabled in preview.");
    setBusy(true);
    try { await sendEnquiry({ ...f, topic: f.topic || topics[0]?.label || "" }); setSent(true); setF({ name: "", email: "", topic: "", message: "" }); }
    catch { toast.error("We couldn't send your message. Please try again."); }
    finally { setBusy(false); }
  };
  const s = c.doc.settings;
  return (
    <Sec b={b}><div className="sx-enq">
      <div><h2 className="sx-h2">{d.heading}</h2><p className="sx-body">{d.text}</p>
        <ul className="sx-contact"><li><b>Email</b><span>{s.contactEmail}</span></li><li><b>Phone</b><span>{s.phone}</span></li><li><b>Address</b><span>{s.address}</span></li></ul></div>
      {sent ? <div className="sx-sent"><h3>Thank you — message received.</h3><p>The right office will reply within two working days.</p><button className="sx-btn sx-btn-outline" onClick={() => setSent(false)}>Send another</button></div> : (
        <form className="sx-form" onSubmit={submit}>
          <label>Full name<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label>Email address<input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
          <label>Topic<select value={f.topic || topics[0]?.label || ""} onChange={(e) => setF({ ...f, topic: e.target.value })}>{topics.map((t, i) => <option key={i}>{t.label}</option>)}</select></label>
          <label>Message<textarea required rows={4} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></label>
          <button className="sx-btn sx-btn-solid" disabled={busy}>{busy ? "Sending…" : d.submitLabel}</button>
        </form>
      )}
    </div></Sec>
  );
}

function Footer({ b, c }: { b: Block; c: Ctx }) {
  const d = b.data, t = c.doc.theme, s = c.doc.settings;
  return (
    <footer className="sx-footer"><div className="sx-wrap">
      <div className="sx-foot-top">
        <div><Eyebrow t={d.eyebrow} /><h2 className="sx-h2">{d.heading}</h2></div>
        <div><p className="sx-body">{d.text}</p>
          {d.buttonLabel && <SiteLink href={d.buttonHref} mode={c.mode} className="sx-btn sx-btn-light">{d.buttonLabel}<Arrow /></SiteLink>}
          <p className="sx-foot-contact">{s.contactEmail} · {s.phone}</p></div>
      </div>
      <div className="sx-foot-mid">
        <div className="sx-foot-name">{t.name}</div>
        <div className="sx-foot-links">{(d.colA ?? []).map((l: D, i: number) => <SiteLink key={i} href={l.href} mode={c.mode}>{l.label}</SiteLink>)}</div>
        <div className="sx-foot-links">{(d.colB ?? []).map((l: D, i: number) => <SiteLink key={i} href={l.href} mode={c.mode}>{l.label}</SiteLink>)}</div>
      </div>
      <div className="sx-legal">{d.legal}</div>
    </div></footer>
  );
}

function renderBlock(b: Block, c: Ctx) {
  switch (b.type) {
    case "hero": return <Hero b={b} c={c} />;
    case "pagehero": return <PageHero b={b} />;
    case "intro": return <Intro b={b} c={c} />;
    case "programmes": return <Programmes b={b} c={c} />;
    case "admissions": return <Admissions b={b} c={c} />;
    case "research": return <Research b={b} c={c} />;
    case "campus": return <Campus b={b} c={c} />;
    case "news": return <News b={b} c={c} />;
    case "text": return <TextBlock b={b} />;
    case "stats": return <Stats b={b} />;
    case "cta": return <Cta b={b} c={c} />;
    case "enquiry": return <Enquiry b={b} c={c} />;
    case "header": return <Header b={b} c={c} />;
    case "footer": return <Footer b={b} c={c} />;
    default: return null;
  }
}

/* ------------------------------------------------------------------ view */
export interface SiteViewProps {
  doc: SiteDoc; page: SitePage; mode: ViewMode; selectedId?: string | null;
  onSelect?: (id: string) => void; onMove?: (id: string, dir: -1 | 1) => void; onToggle?: (id: string) => void;
}

export function SiteView({ doc, page, mode, selectedId, onSelect, onMove, onToggle }: SiteViewProps) {
  const c: Ctx = useMemo(() => ({ doc, page, mode }), [doc, page, mode]);
  const editing = mode === "editor";

  const frame = (b: Block, idx: number, total: number, isGlobal = false) => {
    if (!b.visible && !editing) return null;
    const content = b.visible ? renderBlock(b, c) : <div className="sx-hidden">Hidden section · {blockDefs[b.type].label}</div>;
    if (!editing) return <div key={b.id}>{content}</div>;
    const sel = selectedId === b.id;
    return (
      <div key={b.id} className={cx("sx-blk", sel && "sel", !b.visible && "off")} onClickCapture={(e) => { if ((e.target as HTMLElement).closest(".sx-blk-bar")) return; e.preventDefault(); e.stopPropagation(); onSelect?.(b.id); }}>
        {sel && (
          <div className="sx-blk-bar" onClick={(e) => e.stopPropagation()}>
            <span>{blockDefs[b.type].label} · Selected</span>
            <span className="sx-blk-actions">
              {!isGlobal && <button aria-label="Move up" disabled={idx === 0} onClick={() => onMove?.(b.id, -1)}>↑</button>}
              {!isGlobal && <button aria-label="Move down" disabled={idx === total - 1} onClick={() => onMove?.(b.id, 1)}>↓</button>}
              {!isGlobal && <button aria-label={b.visible ? "Hide section" : "Show section"} onClick={() => onToggle?.(b.id)}>{b.visible ? "◉" : "○"}</button>}
            </span>
          </div>
        )}
        {content}
      </div>
    );
  };

  return (
    <div className="site" style={themeVars(doc)} data-mode={mode}>
      {frame(doc.global.header, 0, 1, true)}
      <main>{page.blocks.map((b, i) => frame(b, i, page.blocks.length))}
        {page.blocks.length === 0 && <div className="sx-empty">This page is empty. Add a section from the left panel.</div>}</main>
      {frame(doc.global.footer, 0, 1, true)}
    </div>
  );
}
