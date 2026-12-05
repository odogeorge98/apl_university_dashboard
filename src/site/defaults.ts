import { scenes } from "./images";
import { makeBlock, uid } from "./registry";
import type { Block, PageStatus, SiteDoc, SitePage, SiteStore, SiteTheme } from "./types";

export const themePresets: (Pick<SiteTheme, "presetId" | "primary" | "accent" | "background" | "text"> & { label: string; sub: string })[] = [
  { presetId: "forest", label: "Forest & ivory", sub: "Collegiate editorial", primary: "#153f35", accent: "#c9a96a", background: "#f4efe2", text: "#1f2f2a" },
  { presetId: "royal", label: "Royal blue", sub: "Confident and modern", primary: "#16306b", accent: "#e0a526", background: "#eef2fb", text: "#16213d" },
  { presetId: "burgundy", label: "Burgundy & cream", sub: "Heritage and warmth", primary: "#6b1d2e", accent: "#d4a85a", background: "#f8f0e6", text: "#2b1a1f" },
  { presetId: "ocean", label: "Ocean teal", sub: "Fresh and open", primary: "#0b4f5c", accent: "#f0a04b", background: "#eaf4f3", text: "#10303a" },
  { presetId: "graphite", label: "Graphite & gold", sub: "Quiet and formal", primary: "#25282e", accent: "#c8a24a", background: "#f3f1ec", text: "#25282e" },
];

export const fontChoices = ["Outfit", "Lora", "Playfair Display", "Merriweather"];

export const defaultTheme: SiteTheme = {
  presetId: "forest", name: "Imo State University", monogram: "ISU", tagline: "Learning without limits",
  primary: "#153f35", accent: "#c9a96a", background: "#f4efe2", text: "#1f2f2a",
  headingFont: "Outfit", bodyFont: "Outfit", radius: 8,
};

const iso = (d: string) => `2026-${d}:00`;
const page = (id: string, title: string, slug: string, template: SitePage["template"], navLabel: string, inNav: boolean, modified: string, blocks: Block[]): SitePage => ({ id, title, slug, template, inNav, navLabel, modified: iso(modified), blocks });

function pageBanner(id: string, eyebrow: string, title: string, text: string, image: string): Block {
  const b = makeBlock("pagehero", id);
  b.data = { eyebrow, title, text, image };
  return b;
}

export function buildDefaultDoc(): SiteDoc {
  const home = page("p_home", "Home", "/", "editorial", "Home", false, "10-27T10:10", [
    makeBlock("hero", "b_hero"), makeBlock("intro", "b_intro"), makeBlock("programmes", "b_prog"), makeBlock("admissions", "b_adm"),
    makeBlock("research", "b_res"), makeBlock("campus", "b_campus"), makeBlock("news", "b_news"),
  ]);
  const about = page("p_about", "About", "/about", "editorial", "About", true, "10-26T16:20", [
    pageBanner("b_a1", "ABOUT", "Rooted in Owerri. Open to the world.", "Who we are, what we value and how we learn together.", scenes.campus),
    { ...makeBlock("text", "b_a2"), data: { eyebrow: "OUR STORY", heading: "A university built around curiosity and community.", body: "Imo State University brings together students, scholars and neighbours to ask good questions and act on the answers.\n\nFrom first-year seminars to final research projects, we pair rigorous teaching with real-world practice, so that learning leaves the lecture room and contributes to the wider community.", align: "left" } },
    makeBlock("stats", "b_a3"), makeBlock("campus", "b_a4"),
  ]);
  const programmes = page("p_prog", "Academics", "/programmes", "editorial", "Academics", true, "10-26T16:20", [
    pageBanner("b_p1", "ACADEMICS", "Choose a direction. Expand your horizons.", "Explore the faculties, departments and programmes that shape the way we teach.", scenes.library),
    makeBlock("programmes", "b_p2"), makeBlock("admissions", "b_p3"),
  ]);
  const admissions = page("p_adm", "Admissions", "/admissions", "editorial", "Admissions", true, "10-27T09:50", [
    pageBanner("b_ad1", "ADMISSIONS", "Bring your ambition. Begin your journey.", "Everything you need to understand the application route and prepare with confidence.", scenes.community),
    { ...makeBlock("text", "b_ad2"), data: { eyebrow: "HOW TO APPLY", heading: "Four steps to your application.", body: "1. Choose your programme and check the entry requirements.\n\n2. Prepare your documents, including results and identification.\n\n3. Submit your application through the admissions office.\n\n4. Watch for official notices about screening, admission and registration.", align: "left" } },
    makeBlock("cta", "b_ad3"),
  ]);
  const discoveries = page("p_disc", "Discoveries", "/discoveries", "resource", "Research", true, "10-27T09:35", [
    pageBanner("b_d1", "RESEARCH", "Curiosity is where discovery begins.", "Research interests, learning materials and support for asking better questions.", scenes.lab),
    makeBlock("research", "b_d2"), makeBlock("news", "b_d3"),
  ]);
  const contact = page("p_contact", "Contact", "/contact", "editorial", "Contact", true, "10-26T16:20", [
    pageBanner("b_c1", "CONTACT", "Your university journey starts with a conversation.", "Speak to the right office and we will reply within two working days.", scenes.abstract),
    makeBlock("enquiry", "b_c2"),
  ]);

  return {
    theme: { ...defaultTheme },
    settings: {
      homePageId: "p_home", contactEmail: "admissions@isu.example.edu.ng", phone: "+234 800 000 0000", address: "Imo State University, Owerri, Imo State, Nigeria",
      domain: "isu.example.edu.ng", seoTitle: "Imo State University · Owerri", seoDescription: "Learning without limits — programmes, admissions, research and campus life at Imo State University.", showPortalButton: true,
    },
    global: { header: makeBlock("header", "g_header"), footer: makeBlock("footer", "g_footer") },
    pages: [home, about, programmes, admissions, discoveries, contact],
  };
}

export function buildDefaultStore(): SiteStore {
  const doc = buildDefaultDoc();
  return {
    draft: structuredClone(doc), published: structuredClone(doc),
    history: [{ id: uid("h"), at: "2026-10-26T16:20:00", pages: ["Home", "About", "Contact"], appearance: true }],
  };
}

export function templateBlocks(template: SitePage["template"], title: string): Block[] {
  if (template === "blank") return [];
  const banner = pageBanner(uid(), title.toUpperCase(), title, "Add a short introduction for this page.", scenes.abstract);
  if (template === "editorial") return [banner, { ...makeBlock("text"), data: { eyebrow: "", heading: `About ${title.toLowerCase()}`, body: "Start writing here. Add images and sections from the left panel.", align: "left" } }, makeBlock("research")];
  return [banner, makeBlock("news"), makeBlock("cta")];
}

export const slugify = (s: string) => "/" + s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export function pageStatus(p: SitePage, published: SiteDoc): PageStatus {
  const live = published.pages.find((x) => x.id === p.id);
  if (!live) return "draft";
  const strip = (x: SitePage) => JSON.stringify({ ...x, modified: "" });
  return strip(live) === strip(p) ? "published" : "changed";
}

export const appearanceChanged = (draft: SiteDoc, published: SiteDoc) =>
  JSON.stringify({ t: draft.theme, s: draft.settings, g: draft.global }) !== JSON.stringify({ t: published.theme, s: published.settings, g: published.global });

export function applyPublish(store: SiteStore, pageIds: string[], includeAppearance: boolean, at: string): SiteStore {
  const draft = store.draft;
  const pub = structuredClone(store.published);
  const titles: string[] = [];
  for (const id of pageIds) {
    const d = draft.pages.find((p) => p.id === id);
    const idx = pub.pages.findIndex((p) => p.id === id);
    if (d) { const copy = structuredClone(d); if (idx >= 0) pub.pages[idx] = copy; else pub.pages.push(copy); titles.push(d.title); }
    else if (idx >= 0) { titles.push(`${pub.pages[idx].title} (removed)`); pub.pages.splice(idx, 1); }
  }
  // keep published order aligned with the draft order
  const order = draft.pages.map((p) => p.id);
  pub.pages.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  if (includeAppearance) { pub.theme = structuredClone(draft.theme); pub.settings = structuredClone(draft.settings); pub.global = structuredClone(draft.global); }
  return { draft, published: pub, history: [{ id: uid("h"), at, pages: titles, appearance: includeAppearance }, ...store.history].slice(0, 20) };
}

/** Pre-publish checks shown in the review dialog. */
export function validatePublish(draft: SiteDoc, pageIds: string[]) {
  const errors: string[] = [];
  const pages = draft.pages.filter((p) => pageIds.includes(p.id));
  const slugs = draft.pages.map((p) => p.slug);
  for (const p of pages) {
    if (!p.title.trim()) errors.push(`A page is missing a title.`);
    if (slugs.filter((s) => s === p.slug).length > 1) errors.push(`"${p.title}" shares its address ${p.slug} with another page.`);
    if (!p.navLabel.trim() && p.inNav) errors.push(`"${p.title}" is in the menu but has no menu label.`);
    for (const b of p.blocks) {
      if (b.type === "hero") for (const s of b.data.slides ?? []) if (!String(s.primaryHref ?? "").trim() && String(s.primaryLabel ?? "").trim()) errors.push(`A hero button on "${p.title}" has no destination.`);
    }
  }
  return errors;
}
