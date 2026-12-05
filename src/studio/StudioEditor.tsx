import { useEffect, useMemo, useRef, useState } from "react";
import { useSiteDraft } from "../hooks/useSiteDraft";
import { Link, useNavigate } from "../lib/router";
import { Footer } from "../components/Shell";
import { Badge, Button, ErrorState, PageLoading, cx, toast } from "../components/ui";
import { blockDefs } from "../site/registry";
import { pageStatus } from "../site/defaults";
import { addBlock, findBlock, moveBlock, patchBlock, removeBlock } from "../site/ops";
import type { BlockType, SitePage } from "../site/types";
import { DevicePreview, type Device } from "./DevicePreview";
import { Inspector } from "./Inspector";
import { AddPageModal, PublishModal } from "./Modals";
import { StudioTopbar } from "./StudioTopbar";

type Panel = "blocks" | "preview" | "inspector";

export default function StudioEditor({ pageId }: { pageId: string }) {
  const nav = useNavigate();
  const sd = useSiteDraft();
  const { doc, setDoc } = sd;
  const [device, setDevice] = useState<Device>("desktop");
  const [sel, setSel] = useState<string | null>(null);
  const [panel, setPanel] = useState<Panel>("preview");
  const [menu, setMenu] = useState(false);
  const [addPage, setAddPage] = useState(false);
  const [publish, setPublish] = useState(false);
  const dragFrom = useRef<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  const page = doc?.pages.find((p) => p.id === pageId) ?? doc?.pages[0];
  useEffect(() => { setSel(null); }, [page?.id]);
  useEffect(() => { if (page && !sel) setSel(page.blocks[0]?.id ?? null); }, [page, sel]);

  const block = useMemo(() => (doc ? findBlock(doc, page, sel) : undefined), [doc, page, sel]);

  if (sd.loading) return <PageLoading />;
  if (sd.error || !doc || !sd.published || !page) return <ErrorState message={sd.error ?? "Page not found"} onRetry={sd.reload} />;

  const status = pageStatus(page, sd.published);
  const statusLabel = status === "published" ? "Published" : status === "changed" ? "Draft changes" : "Draft";
  const goPage = (id: string) => nav(`/portal/studio/edit/${id}`, { replace: true });
  const move = (id: string, dir: -1 | 1) => { const i = page.blocks.findIndex((b) => b.id === id); setDoc((d) => moveBlock(d, page.id, i, i + dir)); };

  const onSave = async () => { try { await sd.save(); toast.success("Draft saved"); } catch (e) { toast.error(e instanceof Error ? e.message : "Could not save"); } };
  const addable = (Object.keys(blockDefs) as BlockType[]).filter((t) => blockDefs[t].addable);

  return (
    <>
      <StudioTopbar />
      <div className="page-pad wide ed">
        <h1 className="big-h">Editing {page.title}</h1>
        <p className="big-sub">{doc.theme.name} · Website studio · {sd.dirty ? "Unsaved changes" : "All changes saved as draft"}</p>

        <div className="ed-bar">
          <div className="ed-bar-l">
            <Link to="/portal/studio" className="btn btn-outline">← Pages</Link>
            <Badge tone={status === "published" ? "green" : status === "changed" ? "purple" : "amber"}>{page.title} · {statusLabel}</Badge>
            <div className="seg">{(["desktop", "tablet", "mobile"] as Device[]).map((d) => <button key={d} className={cx(device === d && "on")} onClick={() => setDevice(d)}>{d[0].toUpperCase() + d.slice(1)}</button>)}</div>
          </div>
          <div className="ed-bar-r">
            <Link to={`/portal/studio/preview/${page.id}`} className="btn btn-outline">Preview ↗</Link>
            <Button onClick={onSave} busy={sd.saving} disabled={!sd.dirty && !sd.saving}>Save draft</Button>
            <Button variant="primary" onClick={() => setPublish(true)}>Publish…</Button>
          </div>
        </div>

        <div className="ed-tabs">{(["blocks", "preview", "inspector"] as Panel[]).map((p) => <button key={p} className={cx(panel === p && "on")} onClick={() => setPanel(p)}>{p === "blocks" ? "Sections" : p === "preview" ? "Preview" : "Edit"}</button>)}</div>

        <div className={cx("ed-grid", `show-${panel}`)}>
          {/* ---- blocks ---- */}
          <aside className="ed-side card">
            <div className="eyebrow-s">PAGE BLOCKS</div>
            <label className="pg-switch"><select value={page.id} onChange={(e) => goPage(e.target.value)} aria-label="Page">{doc.pages.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
            <ul className="blocklist">
              <li><button className={cx("bl", sel === doc.global.header.id && "on")} onClick={() => { setSel(doc.global.header.id); setPanel("inspector"); }}><span className="grip">⋮⋮</span>Header & navigation<em>Global</em></button></li>
              {page.blocks.map((b, i) => (
                <li key={b.id} draggable onDragStart={() => { dragFrom.current = i; }} onDragOver={(e) => { e.preventDefault(); setDragOver(i); }} onDragLeave={() => setDragOver(null)}
                  onDrop={() => { if (dragFrom.current !== null) setDoc((d) => moveBlock(d, page.id, dragFrom.current!, i)); dragFrom.current = null; setDragOver(null); }} onDragEnd={() => setDragOver(null)}>
                  <button className={cx("bl", sel === b.id && "on", !b.visible && "off", dragOver === i && "over")} onClick={() => { setSel(b.id); setPanel("inspector"); }}>
                    <span className="grip">⋮⋮</span><span className="bl-t">{blockDefs[b.type].label}</span>{!b.visible && <em>Hidden</em>}
                  </button>
                </li>
              ))}
              <li><button className={cx("bl", sel === doc.global.footer.id && "on")} onClick={() => { setSel(doc.global.footer.id); setPanel("inspector"); }}><span className="grip">⋮⋮</span>Contact & footer<em>Global</em></button></li>
            </ul>
            <div className="add-wrap">
              <Button className="block" onClick={() => setMenu((v) => !v)}>+ Add section</Button>
              {menu && (
                <div className="add-menu" role="menu">
                  {addable.map((t) => (
                    <button key={t} role="menuitem" onClick={() => { const r = addBlock(doc, page.id, t, sel && page.blocks.some((b) => b.id === sel) ? sel : null); setDoc(r.doc); setSel(r.id); setMenu(false); setPanel("preview"); toast.success(`${blockDefs[t].label} added`); }}>
                      <strong>{blockDefs[t].label}</strong><small>{blockDefs[t].description}</small></button>))}
                </div>
              )}
            </div>
            <p className="fine">Drag blocks to reorder. Hidden sections stay in your draft.</p>
            <div className="eyebrow-s mt-s">PAGES</div>
            <div className="pages-mini">{doc.pages.map((p) => <button key={p.id} className={cx(p.id === page.id && "on")} onClick={() => goPage(p.id)}>{p.title}</button>)}</div>
            <Button className="block" onClick={() => setAddPage(true)}>+ Add page</Button>
          </aside>

          {/* ---- preview ---- */}
          <section className="ed-stage">
            <DevicePreview device={device} doc={doc} page={page} mode="editor" selectedId={sel}
              onSelect={(id) => { setSel(id); setPanel("inspector"); }} onMove={move}
              onToggle={(id) => { const b = page.blocks.find((x) => x.id === id); if (b) setDoc((d) => patchBlock(d, page.id, id, { visible: !b.visible })); }} />
            <div className="add-here"><Button onClick={() => setMenu(true)}>+ Add section here</Button></div>
            <p className="fine c">Preview only · Select any section to edit it. Changes publish only after you review them.</p>
          </section>

          {/* ---- inspector ---- */}
          <aside className="ed-insp card">
            {block ? (
              <>
                <Inspector key={block.id} block={block} doc={doc}
                  onData={(k, v) => setDoc((d) => patchBlock(d, page.id, block.id, { data: { [k]: v } }))}
                  onStyle={(k, v) => setDoc((d) => patchBlock(d, page.id, block.id, { style: { [k]: v } }))} />
                <div className="insp-foot">
                  {!blockDefs[block.type].global && (<>
                    <button onClick={() => setDoc((d) => patchBlock(d, page.id, block.id, { visible: !block.visible }))}>{block.visible ? "◉ Visible section" : "○ Hidden section"}</button>
                    <button onClick={() => move(block.id, -1)}>↑ Move up</button><button onClick={() => move(block.id, 1)}>↓ Move down</button>
                    <button className="danger" onClick={() => { if (window.confirm(`Delete this ${blockDefs[block.type].label.toLowerCase()} section?`)) { setDoc((d) => removeBlock(d, page.id, block.id)); setSel(null); toast.success("Section deleted"); } }}>✕ Delete</button>
                  </>)}
                </div>
              </>
            ) : <p className="muted small">Select a section in the preview or the list to edit it.</p>}
          </aside>
        </div>
        <Footer asOf="Website workspace" />
      </div>

      <AddPageModal open={addPage} onClose={() => setAddPage(false)} doc={doc} onCreate={(p: SitePage) => { setDoc((d) => ({ ...d, pages: [...d.pages, p] })); goPage(p.id); }} />
      <PublishModal open={publish} onClose={() => setPublish(false)} doc={doc} published={sd.published} onPublish={async (ids, a) => { await sd.publish(ids, a); }} />
    </>
  );
}
