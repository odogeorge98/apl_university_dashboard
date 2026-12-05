import { useState } from "react";
import { cx } from "../components/ui";
import { blockDefs } from "../site/registry";
import type { Block, SiteDoc } from "../site/types";
import { Fields } from "./Fields";

export function Inspector({ block, doc, onData, onStyle }: { block: Block; doc: SiteDoc; onData: (k: string, v: unknown) => void; onStyle: (k: string, v: unknown) => void }) {
  const [tab, setTab] = useState<"content" | "style">("content");
  const def = blockDefs[block.type];
  return (
    <div className="insp">
      <datalist id="site-links">
        {doc.pages.map((p) => <option key={p.id} value={p.slug}>{p.title}</option>)}
        <option value="/login">Portal sign-in</option>
      </datalist>
      <div className="insp-tabs">
        <button className={cx(tab === "content" && "on")} onClick={() => setTab("content")}>CONTENT</button>
        {def.style.length > 0 && <button className={cx(tab === "style" && "on")} onClick={() => setTab("style")}>STYLE</button>}
      </div>
      <h3 className="insp-title">{def.label}</h3>
      {def.global && <p className="insp-note">Shared across every page of the site.</p>}
      {tab === "content" || def.style.length === 0
        ? <Fields fields={def.content} values={block.data} onChange={onData} />
        : <Fields fields={def.style} values={block.style} onChange={onStyle} />}
      {tab === "content" && <p className="insp-note">Colours, fonts and the logo are set in <b>Appearance</b> and apply to the whole site.</p>}
    </div>
  );
}
