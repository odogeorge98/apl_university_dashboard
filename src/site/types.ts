export type BlockType =
  | "header" | "hero" | "pagehero" | "intro" | "programmes" | "admissions" | "research"
  | "campus" | "news" | "text" | "stats" | "cta" | "enquiry" | "footer";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type D = Record<string, any>;

export interface Block { id: string; type: BlockType; visible: boolean; data: D; style: D }

export interface SiteTheme {
  presetId: string;
  name: string;
  monogram: string;
  tagline: string;
  primary: string;
  accent: string;
  background: string;
  text: string;
  headingFont: string;
  bodyFont: string;
  radius: number;
  logo?: string;
}

export interface SiteSettings {
  homePageId: string;
  contactEmail: string;
  phone: string;
  address: string;
  domain: string;
  seoTitle: string;
  seoDescription: string;
  showPortalButton: boolean;
}

export interface SitePage {
  id: string;
  title: string;
  slug: string; // "/" for home, otherwise "/about"
  template: "blank" | "editorial" | "resource";
  inNav: boolean;
  navLabel: string;
  modified: string; // ISO
  blocks: Block[];
}

export interface SiteDoc {
  theme: SiteTheme;
  settings: SiteSettings;
  global: { header: Block; footer: Block };
  pages: SitePage[];
}

export interface PublishRecord { id: string; at: string; pages: string[]; appearance: boolean }
export interface SiteStore { draft: SiteDoc; published: SiteDoc; history: PublishRecord[] }
export type PageStatus = "published" | "changed" | "draft";
