import type { Block, BlockType, D, SiteDoc, SitePage } from "./types";
import { makeBlock } from "./registry";

export const findBlock = (doc: SiteDoc, page: SitePage | undefined, id: string | null): Block | undefined => {
  if (!id) return undefined;
  if (doc.global.header.id === id) return doc.global.header;
  if (doc.global.footer.id === id) return doc.global.footer;
  return page?.blocks.find((b) => b.id === id);
};

export function patchBlock(doc: SiteDoc, pageId: string, blockId: string, patch: { data?: D; style?: D; visible?: boolean }): SiteDoc {
  const apply = (b: Block): Block => (b.id === blockId ? { ...b, visible: patch.visible ?? b.visible, data: patch.data ? { ...b.data, ...patch.data } : b.data, style: patch.style ? { ...b.style, ...patch.style } : b.style } : b);
  if (doc.global.header.id === blockId || doc.global.footer.id === blockId) return { ...doc, global: { header: apply(doc.global.header), footer: apply(doc.global.footer) } };
  return touch(doc, pageId, (p) => ({ ...p, blocks: p.blocks.map(apply) }));
}

export function touch(doc: SiteDoc, pageId: string, fn: (p: SitePage) => SitePage): SiteDoc {
  return { ...doc, pages: doc.pages.map((p) => (p.id === pageId ? { ...fn(p), modified: new Date().toISOString() } : p)) };
}

export const moveBlock = (doc: SiteDoc, pageId: string, from: number, to: number): SiteDoc =>
  touch(doc, pageId, (p) => {
    if (to < 0 || to >= p.blocks.length || from === to) return p;
    const blocks = [...p.blocks];
    const [b] = blocks.splice(from, 1);
    blocks.splice(to, 0, b);
    return { ...p, blocks };
  });

export const removeBlock = (doc: SiteDoc, pageId: string, id: string): SiteDoc => touch(doc, pageId, (p) => ({ ...p, blocks: p.blocks.filter((b) => b.id !== id) }));

export function addBlock(doc: SiteDoc, pageId: string, type: BlockType, afterId?: string | null): { doc: SiteDoc; id: string } {
  const block = makeBlock(type);
  return {
    id: block.id,
    doc: touch(doc, pageId, (p) => {
      const i = afterId ? p.blocks.findIndex((b) => b.id === afterId) : -1;
      const blocks = [...p.blocks];
      blocks.splice(i >= 0 ? i + 1 : blocks.length, 0, block);
      return { ...p, blocks };
    }),
  };
}

export const fmtWhen = (iso: string) => {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  const day = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }).replace(".", "");
  return `${day} · ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
};
