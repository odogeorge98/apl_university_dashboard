import { useState } from "react";
import { resetSite } from "../api/site";
import { USE_MOCKS } from "../api/client";
import { useSiteDraft } from "../hooks/useSiteDraft";
import { Link, useNavigate } from "../lib/router";
import { Footer } from "../components/Shell";
import { Badge, Banner, Button, Card, ErrorState, PageLoading, cx, toast } from "../components/ui";
import { Icon } from "../components/Icon";
import { fontChoices, pageStatus, themePresets } from "../site/defaults";
import { fmtWhen } from "../site/ops";
import { SiteView } from "../site/SiteView";
import type { SiteDoc, SitePage, SiteSettings, SiteTheme } from "../site/types";
import { ImageField } from "./Fields";
import { AddPageModal, PublishModal } from "./Modals";
import { StudioTopbar } from "./StudioTopbar";

type Tab = "pages" | "appearance" | "settings";

export default function StudioHome() {
  const nav = useNavigate();
  const sd = useSiteDraft();
  const [tab, setTab] = useState<Tab>("pages");
  const [add, setAdd] = useState(false);
  const [pub, setPub] = useState(false);
  const { doc, setDoc } = sd;

  if (sd.loading) return <PageLoading />;
  if (sd.error || !doc || !sd.published || !sd.store) return <ErrorState message={sd.error ?? "No data"} onRetry={sd.reload} />;
  const published = sd.published;
  const last = sd.store.history[0];
  const preset = themePresets.find((p) => p.presetId === doc.theme.presetId);

  const save = async () => { try { await sd.save(); toast.success("Draft saved"); } catch (e) { toast.error(e instanceof Error ? e.message : "Could not save"); } };
  const deletePage = (p: SitePage) => {
    if (p.id === doc.settings.homePageId) return toast.error("The home page can't be deleted. Choose another home page in Site settings first.");
    if (window.confirm(`Delete "${p.title}"? If it is live, it is removed from the website when you next publish.`)) { setDoc((d) => ({ ...d, pages: d.pages.filter((x) => x.id !== p.id) })); toast.success("Page deleted from draft"); }
  };
  const counts = { total: doc.pages.length, pub: doc.pages.filter((p) => pageStatus(p, published) !== "draft").length };

  return (
    <>
      <StudioTopbar />
      <div className="page-pad wide">
        <h1 className="big-h">Website studio</h1>
        <p className="big-sub">{doc.theme.name} · Owerri · Pages, appearance and publishing</p>

        <div className="ed-bar">
          <div className="ed-bar-l">
            {([["pages", "Pages"], ["appearance", "Appearance"], ["settings", "Site settings"]] as [Tab, string][]).map(([id, l]) => (
              <button key={id} className={cx("btn", tab === id ? "btn-primary" : "btn-outline")} onClick={() => setTab(id)}>{l}</button>))}
          </div>
          <div className="ed-bar-r">
            {sd.dirty && <Button onClick={save} busy={sd.saving}>Save draft</Button>}
            <Link to="/" className="btn btn-outline" target="_blank">Preview website ↗</Link>
            <Button variant="primary" onClick={() => setAdd(true)}>+ Add page</Button>
          </div>
        </div>

        {tab === "pages" && (<>
          <Banner tone="purple" icon="info" title={`${doc.theme.name} · Website studio`}>Edit what visitors see on your public website. Changes stay in draft until you review and publish them — academic records are never affected.</Banner>
          <div className="grid-2 mt-s theme-row">
            <Card>
              <h3 className="card-title">{preset?.label ?? "Custom"} theme</h3>
              <div className="theme-card">
                <div className="theme-swatch" style={{ background: doc.theme.primary }}><i style={{ background: doc.theme.accent }} /><span style={{ fontFamily: `"${doc.theme.headingFont}"` }}>{doc.theme.name}</span></div>
                <div><p className="muted small">{doc.theme.headingFont} headings · {doc.theme.bodyFont} text · {doc.theme.radius}px buttons</p>
                  <p className="small" style={{ marginTop: 8 }}>Home is assigned as the front page. Navigation is managed within this institution only.</p>
                  <Badge tone="purple">{counts.total} pages · {counts.pub} published · {counts.total - counts.pub} drafts</Badge></div>
              </div>
            </Card>
            <Card>
              <h3 className="card-title">Recent publish</h3>
              {last ? (<><p className="rp-t">{last.pages.join(", ") || "Appearance"}</p><p className="muted small">{fmtWhen(last.at)}</p><Badge tone="green">Published to website</Badge></>) : <p className="muted small">Nothing published yet.</p>}
            </Card>
          </div>

          <Card className="mt" pad={false}>
            <div className="pad-h"><h3 className="card-title">Pages</h3></div>
            <div className="table-wrap flat"><table className="tbl">
              <thead><tr><th>Page / path</th><th>Status</th><th>Modified</th><th>Actions</th></tr></thead>
              <tbody>{doc.pages.map((p) => {
                const st = pageStatus(p, published);
                return (
                  <tr key={p.id}>
                    <td><strong>{p.title}</strong> <span className="muted">· {p.slug}</span></td>
                    <td className="muted">{st === "published" ? "Published" : st === "changed" ? "Published · Draft changes" : "Draft"}</td>
                    <td className="muted">{fmtWhen(p.modified)}</td>
                    <td className="row-actions"><Link to={`/portal/studio/edit/${p.id}`} className="link-strong">Edit</Link><span>/</span><Link to={`/portal/studio/preview/${p.id}`} className="link-strong">Preview</Link><span>/</span><button className="link-danger" onClick={() => deletePage(p)}>Delete</button></td>
                  </tr>);
              })}</tbody></table></div>
            <div className="pages-foot"><span className="muted small">Drafts are visible only in the studio preview.</span><Button variant="primary" onClick={() => setPub(true)}>Review & publish</Button></div>
          </Card>

          <div className="grid-2 mt">
            <Card><h3 className="card-title">Make it your institution's home</h3><p className="small muted" style={{ margin: "8px 0 14px" }}>Edit the logo, colours, typography, navigation and homepage sections from Appearance.</p><Button onClick={() => setTab("appearance")}>Customize appearance →</Button></Card>
            <Card><h3 className="card-title">Add a new destination</h3><p className="small muted" style={{ margin: "8px 0 14px" }}>Choose a page template, set visibility and add it to navigation when it is ready.</p><Button onClick={() => setAdd(true)}>Create a page →</Button></Card>
          </div>
        </>)}

        {tab === "appearance" && <Appearance doc={doc} setDoc={setDoc} onSave={save} saving={sd.saving} dirty={sd.dirty} onPublish={() => setPub(true)} />}
        {tab === "settings" && <Settings doc={doc} setDoc={setDoc} onSave={save} dirty={sd.dirty} saving={sd.saving} />}
        <Footer asOf="Website workspace" />
      </div>

      <AddPageModal open={add} onClose={() => setAdd(false)} doc={doc} onCreate={(p) => { setDoc((d) => ({ ...d, pages: [...d.pages, p] })); nav(`/portal/studio/edit/${p.id}`); }} />
      <PublishModal open={pub} onClose={() => setPub(false)} doc={doc} published={published} onPublish={async (ids, a) => { await sd.publish(ids, a); }} />
    </>
  );
}

/* ---------------------------------------------------------------- Appearance */
function ColorRow({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="color-row"><span>{label}</span>
      <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"} onChange={(e) => onChange(e.target.value)} />
      <input className="hex" value={value} maxLength={7} onChange={(e) => onChange(e.target.value)} aria-label={`${label} hex`} /></label>
  );
}

function Appearance({ doc, setDoc, onSave, saving, dirty, onPublish }: { doc: SiteDoc; setDoc: (f: (d: SiteDoc) => SiteDoc) => void; onSave: () => void; saving: boolean; dirty: boolean; onPublish: () => void }) {
  const t = doc.theme;
  const set = (patch: Partial<SiteTheme>) => setDoc((d) => ({ ...d, theme: { ...d.theme, presetId: "custom", ...patch } }));
  const home = doc.pages.find((p) => p.id === doc.settings.homePageId) ?? doc.pages[0];
  return (
    <div className="appear mt-s">
      <Card className="appear-form">
        <h3 className="card-title">Brand & style</h3><p className="card-sub">Applies to every page of your public website.</p>
        <div className="eyebrow-s mt-s">COLOUR THEME</div>
        <div className="presets">{themePresets.map((p) => (
          <button key={p.presetId} className={cx("preset", t.presetId === p.presetId && "on")} onClick={() => setDoc((d) => ({ ...d, theme: { ...d.theme, presetId: p.presetId, primary: p.primary, accent: p.accent, background: p.background, text: p.text } }))}>
            <span className="sw"><i style={{ background: p.primary }} /><i style={{ background: p.accent }} /><i style={{ background: p.background }} /></span><strong>{p.label}</strong><small>{p.sub}</small></button>))}</div>
        <div className="eyebrow-s mt-s">COLOURS</div>
        <ColorRow label="Brand colour" value={t.primary} onChange={(v) => set({ primary: v })} />
        <ColorRow label="Accent" value={t.accent} onChange={(v) => set({ accent: v })} />
        <ColorRow label="Soft background" value={t.background} onChange={(v) => set({ background: v })} />
        <ColorRow label="Text" value={t.text} onChange={(v) => set({ text: v })} />
        <div className="eyebrow-s mt-s">IDENTITY</div>
        <label className="ifield"><span>University name</span><input value={t.name} onChange={(e) => set({ name: e.target.value })} /></label>
        <label className="ifield"><span>Monogram (shown when no logo)</span><input value={t.monogram} maxLength={4} onChange={(e) => set({ monogram: e.target.value.toUpperCase() })} /></label>
        <label className="ifield"><span>Tagline</span><input value={t.tagline} onChange={(e) => set({ tagline: e.target.value })} /></label>
        <div className="ifield"><span>Logo</span><ImageField label="Logo" value={t.logo} maxW={600} onChange={(v) => set({ logo: v || undefined })} /></div>
        <div className="eyebrow-s mt-s">TYPOGRAPHY & SHAPE</div>
        <label className="ifield"><span>Headings</span><select value={t.headingFont} onChange={(e) => set({ headingFont: e.target.value })}>{fontChoices.map((f) => <option key={f}>{f}</option>)}</select></label>
        <label className="ifield"><span>Body text</span><select value={t.bodyFont} onChange={(e) => set({ bodyFont: e.target.value })}>{fontChoices.map((f) => <option key={f}>{f}</option>)}</select></label>
        <label className="ifield"><span>Button corners <b>{t.radius}px</b></span><input type="range" min={0} max={24} value={t.radius} onChange={(e) => set({ radius: Number(e.target.value) })} /></label>
        <div className="btn-row"><Button onClick={onSave} busy={saving} disabled={!dirty}>Save draft</Button><Button variant="primary" onClick={onPublish}>Review & publish</Button></div>
      </Card>
      <Card className="appear-prev" pad={false}>
        <div className="pad-h"><h3 className="card-title">Live preview</h3><p className="card-sub">{home?.title} page · updates as you type</p></div>
        <div className="mini-prev">{home && <ScaledSite doc={doc} page={home} />}</div>
      </Card>
    </div>
  );
}

function ScaledSite({ doc, page }: { doc: SiteDoc; page: SitePage }) {
  return <div className="scaled"><div className="scaled-in"><SiteView doc={doc} page={page} mode="preview" /></div></div>;
}

/* ------------------------------------------------------------------ Settings */
function Settings({ doc, setDoc, onSave, dirty, saving }: { doc: SiteDoc; setDoc: (f: (d: SiteDoc) => SiteDoc) => void; onSave: () => void; dirty: boolean; saving: boolean }) {
  const s = doc.settings;
  const nav = useNavigate();
  const patch = (p: Partial<SiteSettings>) => setDoc((d) => ({ ...d, settings: { ...d.settings, ...p } }));
  const patchPage = (id: string, p: Partial<SitePage>) => setDoc((d) => ({ ...d, pages: d.pages.map((x) => (x.id === id ? { ...x, ...p } : x)) }));
  const move = (i: number, to: number) => setDoc((d) => { if (to < 0 || to >= d.pages.length) return d; const pages = [...d.pages]; const [x] = pages.splice(i, 1); pages.splice(to, 0, x); return { ...d, pages }; });
  return (
    <div className="grid-2 mt-s wide-left">
      <Card>
        <h3 className="card-title">Site settings</h3>
        <label className="ifield"><span>Home page</span><select value={s.homePageId} onChange={(e) => patch({ homePageId: e.target.value })}>{doc.pages.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
        <label className="ifield"><span>Website address</span><input value={s.domain} onChange={(e) => patch({ domain: e.target.value })} /></label>
        <label className="ifield"><span>Contact email</span><input type="email" value={s.contactEmail} onChange={(e) => patch({ contactEmail: e.target.value })} /></label>
        <label className="ifield"><span>Phone</span><input value={s.phone} onChange={(e) => patch({ phone: e.target.value })} /></label>
        <label className="ifield"><span>Address</span><input value={s.address} onChange={(e) => patch({ address: e.target.value })} /></label>
        <label className="ifield"><span>Search title</span><input value={s.seoTitle} onChange={(e) => patch({ seoTitle: e.target.value })} /></label>
        <label className="ifield"><span>Search description</span><textarea rows={3} value={s.seoDescription} onChange={(e) => patch({ seoDescription: e.target.value })} /></label>
        <label className="ifield toggle"><span>Show “Portal sign-in” button on the website</span><input type="checkbox" checked={s.showPortalButton} onChange={(e) => patch({ showPortalButton: e.target.checked })} /></label>
        <div className="btn-row"><Button variant="primary" onClick={onSave} busy={saving} disabled={!dirty}>Save draft</Button></div>
        {USE_MOCKS && <p className="fine">Demo data: <button className="link-danger" onClick={async () => { if (window.confirm("Reset the website to the original demo content? Your drafts and published changes will be lost.")) { await resetSite(); nav("/portal"); window.location.assign("/portal/studio"); } }}>Reset website to demo content</button></p>}
      </Card>
      <Card>
        <h3 className="card-title">Main navigation</h3><p className="card-sub">Choose which pages appear in the menu, rename them and set the order.</p>
        <ul className="navlist">
          {doc.pages.map((p, i) => (
            <li key={p.id}>
              <input type="checkbox" checked={p.inNav} onChange={(e) => patchPage(p.id, { inNav: e.target.checked })} aria-label={`Show ${p.title} in menu`} />
              <input value={p.navLabel} onChange={(e) => patchPage(p.id, { navLabel: e.target.value })} aria-label={`Menu label for ${p.title}`} />
              <span className="muted small">{p.slug}</span>
              <button aria-label="Move up" onClick={() => move(i, i - 1)} disabled={i === 0}>↑</button>
              <button aria-label="Move down" onClick={() => move(i, i + 1)} disabled={i === doc.pages.length - 1}>↓</button>
            </li>))}
        </ul>
        <p className="fine"><Icon name="info" size={12} /> The home page is reached through the logo.</p>
      </Card>
    </div>
  );
}
