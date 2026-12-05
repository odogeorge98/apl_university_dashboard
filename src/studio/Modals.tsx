import { useMemo, useState } from "react";
import { Badge, Banner, Button, Modal, cx, toast } from "../components/ui";
import { appearanceChanged, pageStatus, slugify, templateBlocks, validatePublish } from "../site/defaults";
import { uid } from "../site/registry";
import type { SitePage, SiteDoc } from "../site/types";
import { Icon } from "../components/Icon";

/* ---------------------------------------------------------------- Add page */
const templates: { id: SitePage["template"]; title: string; sub: string }[] = [
  { id: "blank", title: "Blank page", sub: "Start with an empty canvas" },
  { id: "editorial", title: "Editorial page", sub: "Banner, text & media" },
  { id: "resource", title: "Resource listing", sub: "Banner, stories & call to action" },
];

export function AddPageModal({ open, onClose, doc, onCreate }: { open: boolean; onClose: () => void; doc: SiteDoc; onCreate: (p: SitePage) => void }) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [touched, setTouched] = useState(false);
  const [template, setTemplate] = useState<SitePage["template"]>("editorial");
  const [visibility, setVisibility] = useState("public");
  const [inNav, setInNav] = useState(true);

  const finalSlug = touched ? slug : slugify(title);
  const slugOk = /^\/[a-z0-9]+(-[a-z0-9]+)*$/.test(finalSlug);
  const taken = doc.pages.some((p) => p.slug === finalSlug) || ["/login", "/portal"].includes(finalSlug);
  const valid = title.trim().length > 1 && slugOk && !taken;
  const reset = () => { setTitle(""); setSlug(""); setTouched(false); setTemplate("editorial"); setVisibility("public"); setInNav(true); };

  const create = () => {
    const page: SitePage = { id: uid("p"), title: title.trim(), slug: finalSlug, template, inNav: visibility === "public" && inNav, navLabel: title.trim(), modified: new Date().toISOString(), blocks: templateBlocks(template, title.trim()) };
    onCreate(page); reset(); onClose();
    toast.success(`"${page.title}" created as a draft`);
  };

  return (
    <Modal open={open} onClose={onClose} title="Add a page" sub={`${doc.theme.name} · New pages start as drafts.`}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!valid} onClick={create}>Create draft page</Button></>}>
      <label className="field"><span>Page title *</span><input value={title} placeholder="e.g. Research & innovation" onChange={(e) => setTitle(e.target.value)} autoFocus /></label>
      <label className="field"><span>Page slug *</span><input value={finalSlug} onChange={(e) => { setTouched(true); setSlug("/" + e.target.value.replace(/^\/+/, "").toLowerCase().replace(/[^a-z0-9-]/g, "-")); }} />
        <small style={{ color: taken || (finalSlug && !slugOk) ? "var(--red)" : undefined }}>{taken ? "That address is already used by another page." : "Use lowercase letters and hyphens. This will be the page address."}</small></label>
      <div className="field"><span className="eyebrow-s">CHOOSE A TEMPLATE</span>
        <div className="tpl-grid">{templates.map((t) => (
          <button type="button" key={t.id} className={cx("tpl", template === t.id && "on")} onClick={() => setTemplate(t.id)}><strong>{t.title}</strong><small>{template === t.id ? `Selected · ${t.sub}` : t.sub}</small></button>))}</div></div>
      <label className="field"><span>Visibility</span><select value={visibility} onChange={(e) => setVisibility(e.target.value)}><option value="public">Public when published</option><option value="unlisted">Unlisted (reachable by link only)</option></select></label>
      <label className="check"><input type="checkbox" checked={visibility === "public" && inNav} disabled={visibility !== "public"} onChange={(e) => setInNav(e.target.checked)} /> Include in main navigation when published</label>
      <Banner tone="purple" icon="info" title="Draft, not live">{title.trim() || "This page"} will be created as a draft. It will not appear on the public site or in navigation until you review and publish it.</Banner>
    </Modal>
  );
}

/* ----------------------------------------------------------------- Publish */
export function PublishModal({ open, onClose, doc, published, onPublish }: { open: boolean; onClose: () => void; doc: SiteDoc; published: SiteDoc; onPublish: (ids: string[], appearance: boolean) => Promise<void> }) {
  const rows = useMemo(() => {
    const draftRows = doc.pages.map((p) => {
      const st = pageStatus(p, published);
      return { id: p.id, title: p.title, st, text: st === "draft" ? "Unpublished → New page" : st === "changed" ? "Published → Content updates" : "Published · No changes", can: st !== "published" };
    });
    const removed = published.pages.filter((p) => !doc.pages.some((d) => d.id === p.id)).map((p) => ({ id: p.id, title: p.title, st: "removed" as const, text: "Published → Removed from site", can: true }));
    return [...draftRows, ...removed];
  }, [doc, published]);
  const appr = appearanceChanged(doc, published);

  const [sel, setSel] = useState<string[] | null>(null);
  const [incl, setIncl] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string>("");

  const chosen = sel ?? rows.filter((r) => r.can).map((r) => r.id);
  const includeAppearance = incl ?? appr;
  const errors = validatePublish(doc, chosen.filter((id) => doc.pages.some((p) => p.id === id)));
  const nothing = chosen.length === 0 && !includeAppearance;
  const close = () => { setSel(null); setIncl(null); setDone(""); onClose(); };

  const go = async () => {
    setBusy(true);
    try {
      await onPublish(chosen, includeAppearance);
      const names = [...rows.filter((r) => chosen.includes(r.id)).map((r) => r.title), ...(includeAppearance ? ["Appearance"] : [])];
      setDone(names.join(", "));
    } catch (e) { toast.error(e instanceof Error ? e.message : "Publishing failed"); } finally { setBusy(false); }
  };

  return (
    <Modal open={open} onClose={close} title="Review & publish" sub="Publish selected changes to your live website."
      footer={done ? <Button variant="primary" onClick={close}>Done</Button> : <><Button onClick={close}>Cancel</Button><Button variant="primary" busy={busy} disabled={nothing || errors.length > 0} onClick={go}>Publish to website</Button></>}>
      {done ? (
        <div className="okbox"><Icon name="shield" size={18} /><div><strong>Website updated</strong><p>{done} published. Draft versions are kept so you can keep editing.</p></div></div>
      ) : (<>
        <div className="chip-row"><Badge tone="grey">Live site · {rows.some((r) => r.st !== "draft") ? "published" : "none yet"}</Badge><Badge tone="purple">{rows.filter((r) => r.can).length + (appr ? 1 : 0)} change(s) ready</Badge></div>
        <div className="table-wrap"><table className="tbl pub">
          <thead><tr><th>Selected page</th><th>Live → draft change</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={cx(!r.can && "dim")}><td><label className="check"><input type="checkbox" disabled={!r.can} checked={chosen.includes(r.id)} onChange={(e) => setSel(e.target.checked ? [...chosen, r.id] : chosen.filter((x) => x !== r.id))} /><strong>{r.title}</strong></label></td><td className="muted">{r.text}</td></tr>
            ))}
            <tr className={cx(!appr && "dim")}><td><label className="check"><input type="checkbox" disabled={!appr} checked={includeAppearance && appr} onChange={(e) => setIncl(e.target.checked)} /><strong>Appearance & global sections</strong></label></td><td className="muted">{appr ? "Published → Brand, header or footer updates" : "Published · No changes"}</td></tr>
          </tbody></table></div>
        {errors.length > 0 ? (
          <Banner title="Fix these before publishing">{errors.map((e, i) => <div key={i}>• {e}</div>)}</Banner>
        ) : (
          <div className="okbox"><Icon name="shield" size={18} /><div><strong>Validation summary</strong><ul><li>✓ Selected pages have titles and unique addresses</li><li>✓ Hero buttons have destinations</li><li>✓ Navigation labels reviewed</li></ul></div></div>
        )}
        <p className="small muted">Selected pages replace their live version. Unselected pages stay as they are. Pages that are not in the menu remain reachable by their address once published.</p>
      </>)}
    </Modal>
  );
}
