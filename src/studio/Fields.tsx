import { useRef, useState } from "react";
import { cx, toast } from "../components/ui";
import type { FieldDef } from "../site/registry";
import type { D } from "../site/types";
import { fileToDataUrl } from "./imageTools";

export function ImageField({ value, onChange, label, maxW }: { value?: string; onChange: (v: string) => void; label: string; maxW?: number }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pick = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    try { onChange(await fileToDataUrl(f, maxW)); } catch (e) { toast.error(e instanceof Error ? e.message : "Could not use that image"); } finally { setBusy(false); }
  };
  return (
    <div className="imgf">
      <div className="imgf-thumb" style={value ? { backgroundImage: `url("${value}")` } : undefined} aria-label={label}>{!value && <span>No image</span>}</div>
      <div className="imgf-actions">
        <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
        <button type="button" className="mini" onClick={() => ref.current?.click()} disabled={busy}>{busy ? "Uploading…" : value ? "Replace ↑" : "Upload ↑"}</button>
        {value && <button type="button" className="mini ghost" onClick={() => onChange("")}>Remove</button>}
      </div>
    </div>
  );
}

function Field({ def, value, onChange }: { def: FieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const id = `f_${def.key}_${def.label.replace(/\W/g, "")}`;
  switch (def.kind) {
    case "textarea": return <label className="ifield"><span>{def.label}</span><textarea rows={3} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} /></label>;
    case "text": return <label className="ifield"><span>{def.label}</span><input value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />{def.hint && <em>{def.hint}</em>}</label>;
    case "link": return <label className="ifield"><span>{def.label}</span><input list="site-links" placeholder="/page or https://…" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} /></label>;
    case "select": return <label className="ifield"><span>{def.label}</span><select value={String(value ?? def.options?.[0]?.value)} onChange={(e) => onChange(e.target.value)}>{def.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>;
    case "range": return <label className="ifield"><span>{def.label} <b>{Number(value ?? def.min)}%</b></span><input type="range" min={def.min} max={def.max} step={def.step} value={Number(value ?? def.min)} onChange={(e) => onChange(Number(e.target.value))} /></label>;
    case "toggle": return <label className="ifield toggle" htmlFor={id}><span>{def.label}</span><input id={id} type="checkbox" checked={value !== false && !!value} onChange={(e) => onChange(e.target.checked)} /></label>;
    case "image": return <div className="ifield"><span>{def.label}</span><ImageField label={def.label} value={value as string} onChange={onChange} /></div>;
    case "list": return <ListField def={def} value={(value as D[]) ?? []} onChange={onChange} />;
    default: return null;
  }
}

function ListField({ def, value, onChange }: { def: FieldDef; value: D[]; onChange: (v: D[]) => void }) {
  const [open, setOpen] = useState(0);
  const move = (i: number, to: number) => { if (to < 0 || to >= value.length) return; const n = [...value]; const [x] = n.splice(i, 1); n.splice(to, 0, x); onChange(n); setOpen(to); };
  const title = (it: D, i: number) => String(it[def.itemTitle ?? ""] ?? "").trim() || `Item ${i + 1}`;
  return (
    <div className="ifield">
      <span>{def.label}</span>
      <div className="listf">
        {value.map((it, i) => (
          <div key={i} className={cx("listf-item", open === i && "open")}>
            <div className="listf-head" onClick={() => setOpen(open === i ? -1 : i)}>
              <span className="grip">⋮⋮</span><b>{String(i + 1).padStart(2, "0")} · {title(it, i)}</b>
              <span className="listf-btns" onClick={(e) => e.stopPropagation()}>
                <button type="button" aria-label="Move up" onClick={() => move(i, i - 1)} disabled={i === 0}>↑</button>
                <button type="button" aria-label="Move down" onClick={() => move(i, i + 1)} disabled={i === value.length - 1}>↓</button>
                <button type="button" aria-label="Remove" onClick={() => { onChange(value.filter((_, k) => k !== i)); setOpen(0); }}>✕</button>
              </span>
            </div>
            {open === i && (
              <div className="listf-body">
                {def.itemFields?.map((f) => <Field key={f.key} def={f} value={it[f.key]} onChange={(v) => onChange(value.map((x, k) => (k === i ? { ...x, [f.key]: v } : x)))} />)}
              </div>
            )}
          </div>
        ))}
        {(!def.maxItems || value.length < def.maxItems) && def.newItem && (
          <button type="button" className="mini block" onClick={() => { onChange([...value, def.newItem!()]); setOpen(value.length); }}>{def.addLabel ?? "+ Add"}</button>
        )}
      </div>
    </div>
  );
}

export function Fields({ fields, values, onChange }: { fields: FieldDef[]; values: D; onChange: (key: string, value: unknown) => void }) {
  return <>{fields.map((f) => <Field key={f.key} def={f} value={values[f.key]} onChange={(v) => onChange(f.key, v)} />)}</>;
}
