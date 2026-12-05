import type { Block, BlockType, D } from "./types";
import { scenes } from "./images";

export const uid = (p = "b") => `${p}_${Math.random().toString(36).slice(2, 9)}`;

export type FieldKind = "text" | "textarea" | "link" | "image" | "select" | "range" | "toggle" | "list";
export interface FieldDef {
  key: string; label: string; kind: FieldKind;
  options?: { value: string; label: string }[];
  itemFields?: FieldDef[]; itemTitle?: string; addLabel?: string; newItem?: () => D; maxItems?: number;
  min?: number; max?: number; step?: number; hint?: string;
}
export interface BlockDef {
  type: BlockType; label: string; description: string; global?: boolean; addable: boolean;
  defaults: () => D; content: FieldDef[]; style: FieldDef[];
}

const bgOpts = [{ value: "default", label: "Section default" }, { value: "ivory", label: "Background colour" }, { value: "white", label: "White" }, { value: "primary", label: "Brand colour" }];
const padOpts = [{ value: "compact", label: "Compact" }, { value: "normal", label: "Comfortable" }, { value: "spacious", label: "Spacious" }];
const commonStyle: FieldDef[] = [
  { key: "bg", label: "Background", kind: "select", options: bgOpts },
  { key: "padding", label: "Spacing", kind: "select", options: padOpts },
];
const linkItem: FieldDef[] = [{ key: "label", label: "Label", kind: "text" }, { key: "href", label: "Link", kind: "link" }];

export const blockDefs: Record<BlockType, BlockDef> = {
  header: {
    type: "header", label: "Header & navigation", description: "Top bar, logo, menu and sign-in button", global: true, addable: false,
    defaults: () => ({
      topLeft: "OWERRI, IMO STATE · NIGERIA",
      topLinks: [{ label: "Students & staff", href: "/login" }, { label: "Library", href: "/discoveries" }, { label: "Alumni", href: "/contact" }],
      portalLabel: "Portal sign-in",
    }),
    content: [
      { key: "topLeft", label: "Top bar text", kind: "text" },
      { key: "topLinks", label: "Top bar links", kind: "list", itemFields: linkItem, itemTitle: "label", addLabel: "+ Add link", newItem: () => ({ label: "New link", href: "/" }), maxItems: 5 },
      { key: "portalLabel", label: "Sign-in button label", kind: "text", hint: "Takes people to the portal login. Turn it off in Site settings." },
    ],
    style: [{ key: "showTopbar", label: "Show top bar", kind: "toggle" }, { key: "sticky", label: "Keep menu visible while scrolling", kind: "toggle" }],
  },
  hero: {
    type: "hero", label: "Hero slider", description: "Large image slider with headline and buttons", addable: true,
    defaults: () => ({
      eyebrow: "IMO STATE UNIVERSITY · OWERRI", autoplay: true,
      slides: [
        { label: "Learning without limits", headline: "A world of knowledge. A future of possibility.", text: "A place to question, discover and grow — with learning rooted in community and a wider world in view.", primaryLabel: "Explore our programmes", primaryHref: "/programmes", secondaryLabel: "Discover university life", secondaryHref: "/about", image: scenes.campus },
        { label: "Inquiry & discovery", headline: "Ask bigger questions. Find real answers.", text: "Research, laboratories and libraries that turn curiosity into contribution.", primaryLabel: "Explore research", primaryHref: "/discoveries", secondaryLabel: "Visit admissions", secondaryHref: "/admissions", image: scenes.lab },
        { label: "Life on campus", headline: "A community you will be proud to belong to.", text: "Clubs, residences, sport and culture — a campus life that grows with you.", primaryLabel: "Explore campus life", primaryHref: "/about", secondaryLabel: "Contact us", secondaryHref: "/contact", image: scenes.community },
      ],
    }),
    content: [
      { key: "eyebrow", label: "Small heading above title", kind: "text" },
      { key: "slides", label: "Slides", kind: "list", itemTitle: "label", addLabel: "+ Add slide", maxItems: 6,
        newItem: () => ({ label: "New slide", headline: "A new headline", text: "Add a short supporting sentence.", primaryLabel: "Learn more", primaryHref: "/about", secondaryLabel: "", secondaryHref: "", image: scenes.campus }),
        itemFields: [
          { key: "label", label: "Section label", kind: "text" }, { key: "headline", label: "Headline", kind: "textarea" }, { key: "text", label: "Supporting text", kind: "textarea" },
          { key: "primaryLabel", label: "Button label", kind: "text" }, { key: "primaryHref", label: "Button link", kind: "link" },
          { key: "secondaryLabel", label: "Second button label", kind: "text" }, { key: "secondaryHref", label: "Second button link", kind: "link" },
          { key: "image", label: "Background image", kind: "image" },
        ] },
    ],
    style: [
      { key: "overlay", label: "Image darkness", kind: "range", min: 10, max: 85, step: 5 },
      { key: "height", label: "Height", kind: "select", options: [{ value: "tall", label: "Tall" }, { value: "medium", label: "Medium" }, { value: "short", label: "Short" }] },
      { key: "autoplay", label: "Auto-advance slides", kind: "toggle" },
    ],
  },
  pagehero: {
    type: "pagehero", label: "Page banner", description: "Title banner for inner pages", addable: true,
    defaults: () => ({ eyebrow: "ABOUT", title: "About the university", text: "Who we are, what we value and how we learn together.", image: scenes.campus }),
    content: [{ key: "eyebrow", label: "Small heading", kind: "text" }, { key: "title", label: "Title", kind: "textarea" }, { key: "text", label: "Supporting text", kind: "textarea" }, { key: "image", label: "Background image", kind: "image" }],
    style: [{ key: "overlay", label: "Image darkness", kind: "range", min: 10, max: 85, step: 5 }],
  },
  intro: {
    type: "intro", label: "University introduction", description: "Welcome message with three pillars", addable: true,
    defaults: () => ({
      eyebrow: "WELCOME TO IMO STATE UNIVERSITY", heading: "Rooted in Owerri. Open to the world.", buttonLabel: "Get to know the university", buttonHref: "/about",
      lead: "University life is an invitation to think deeply, learn together and contribute meaningfully.",
      body: "Explore an academic community through its programmes, learning spaces, research interests and the everyday experiences that bring a campus to life.",
      pillars: [{ label: "Learning" }, { label: "Inquiry" }, { label: "Community" }], note: "",
    }),
    content: [
      { key: "eyebrow", label: "Small heading", kind: "text" }, { key: "heading", label: "Heading", kind: "textarea" },
      { key: "buttonLabel", label: "Button label", kind: "text" }, { key: "buttonHref", label: "Button link", kind: "link" },
      { key: "lead", label: "Lead paragraph", kind: "textarea" }, { key: "body", label: "Body text", kind: "textarea" },
      { key: "pillars", label: "Pillars", kind: "list", itemTitle: "label", addLabel: "+ Add pillar", maxItems: 4, newItem: () => ({ label: "New pillar" }), itemFields: [{ key: "label", label: "Label", kind: "text" }] },
      { key: "note", label: "Small print", kind: "textarea" },
    ],
    style: commonStyle,
  },
  programmes: {
    type: "programmes", label: "Academic programmes", description: "Cards for fields of study", addable: true,
    defaults: () => ({
      eyebrow: "FIND YOUR FIELD", heading: "Choose a direction. Expand your horizons.", buttonLabel: "Programme explorer", buttonHref: "/programmes",
      cards: [
        { num: "01", title: "Sciences & technology", text: "Explore computing, the natural sciences and the tools that help us understand our world.", linkLabel: "Explore study areas", href: "/programmes" },
        { num: "02", title: "Humanities & social sciences", text: "Study culture, society and the ideas that shape the way we live together.", linkLabel: "Explore study areas", href: "/programmes" },
        { num: "03", title: "Professional studies", text: "Connect academic knowledge with practice, purpose and community impact.", linkLabel: "Explore study areas", href: "/programmes" },
      ],
      note: "Check the admissions page for current programmes and entry requirements.",
    }),
    content: [
      { key: "eyebrow", label: "Small heading", kind: "text" }, { key: "heading", label: "Heading", kind: "textarea" },
      { key: "buttonLabel", label: "Button label", kind: "text" }, { key: "buttonHref", label: "Button link", kind: "link" },
      { key: "cards", label: "Cards", kind: "list", itemTitle: "title", addLabel: "+ Add card", maxItems: 6,
        newItem: () => ({ num: "04", title: "New field of study", text: "Describe this area of study.", linkLabel: "Explore study areas", href: "/programmes" }),
        itemFields: [{ key: "num", label: "Number", kind: "text" }, { key: "title", label: "Title", kind: "text" }, { key: "text", label: "Text", kind: "textarea" }, { key: "linkLabel", label: "Link label", kind: "text" }, { key: "href", label: "Link", kind: "link" }] },
      { key: "note", label: "Small print", kind: "textarea" },
    ],
    style: commonStyle,
  },
  admissions: {
    type: "admissions", label: "Admissions", description: "Call-to-action with three routes", addable: true,
    defaults: () => ({
      eyebrow: "YOUR NEXT CHAPTER", heading: "Bring your ambition. Begin your journey.",
      text: "Understand the application route, explore entry requirements and prepare the information you need before taking the next step.",
      buttonLabel: "Explore admissions", buttonHref: "/admissions",
      items: [
        { title: "Undergraduate study", text: "Entry pathways and programme requirements", href: "/admissions" },
        { title: "Postgraduate study", text: "Further study and research interests", href: "/admissions" },
        { title: "Application guidance", text: "Documents, eligibility and official notices", href: "/admissions" },
      ],
    }),
    content: [
      { key: "eyebrow", label: "Small heading", kind: "text" }, { key: "heading", label: "Heading", kind: "textarea" }, { key: "text", label: "Text", kind: "textarea" },
      { key: "buttonLabel", label: "Button label", kind: "text" }, { key: "buttonHref", label: "Button link", kind: "link" },
      { key: "items", label: "Routes", kind: "list", itemTitle: "title", addLabel: "+ Add route", maxItems: 5, newItem: () => ({ title: "New route", text: "Describe it", href: "/admissions" }),
        itemFields: [{ key: "title", label: "Title", kind: "text" }, { key: "text", label: "Text", kind: "text" }, { key: "href", label: "Link", kind: "link" }] },
    ],
    style: commonStyle.map((f) => (f.key === "bg" ? { ...f } : f)),
  },
  research: {
    type: "research", label: "Research & resources", description: "Image beside a message and two buttons", addable: true,
    defaults: () => ({
      image: scenes.lab, eyebrow: "IDEAS WITH ROOM TO GROW", heading: "Curiosity is where discovery begins.",
      text: "Explore research interests, discover learning materials and find support for asking better questions.",
      primaryLabel: "Research & resources", primaryHref: "/discoveries", secondaryLabel: "Visit Discoveries", secondaryHref: "/discoveries",
      note: "Library & collections / Journals / Research support", flip: false,
    }),
    content: [
      { key: "image", label: "Image", kind: "image" }, { key: "eyebrow", label: "Small heading", kind: "text" }, { key: "heading", label: "Heading", kind: "textarea" }, { key: "text", label: "Text", kind: "textarea" },
      { key: "primaryLabel", label: "Button label", kind: "text" }, { key: "primaryHref", label: "Button link", kind: "link" },
      { key: "secondaryLabel", label: "Second button label", kind: "text" }, { key: "secondaryHref", label: "Second button link", kind: "link" }, { key: "note", label: "Small print", kind: "text" },
    ],
    style: [...commonStyle, { key: "flip", label: "Image on the right", kind: "toggle" }],
  },
  campus: {
    type: "campus", label: "Campus life", description: "Two large photo stories", addable: true,
    defaults: () => ({
      heading: "More than a place to study.", buttonLabel: "Explore campus life", buttonHref: "/about",
      items: [
        { image: scenes.community, title: "A community to belong to", text: "Student communities, shared interests and everyday connections." },
        { image: scenes.library, title: "Spaces for quiet discovery", text: "Libraries, learning spaces and room to focus." },
      ],
    }),
    content: [
      { key: "heading", label: "Heading", kind: "textarea" }, { key: "buttonLabel", label: "Button label", kind: "text" }, { key: "buttonHref", label: "Button link", kind: "link" },
      { key: "items", label: "Photo stories", kind: "list", itemTitle: "title", addLabel: "+ Add story", maxItems: 4, newItem: () => ({ image: scenes.campus, title: "New story", text: "Tell the story." }),
        itemFields: [{ key: "image", label: "Image", kind: "image" }, { key: "title", label: "Title", kind: "text" }, { key: "text", label: "Text", kind: "textarea" }] },
    ],
    style: commonStyle,
  },
  news: {
    type: "news", label: "News & events", description: "Three story cards", addable: true,
    defaults: () => ({
      eyebrow: "AROUND THE UNIVERSITY", heading: "Conversations. Ideas. Campus life.", buttonLabel: "All news & events", buttonHref: "/discoveries",
      items: [
        { tag: "CAMPUS NOTES", title: "Making space for student-led ideas", text: "An editorial look at collaboration and learning beyond the lecture room.", meta: "October 2026", linkLabel: "Read the story", href: "/discoveries" },
        { tag: "RESOURCE GUIDE", title: "A thoughtful start to academic research", text: "Explore the tools and habits that support your next research question.", meta: "October 2026", linkLabel: "Read the story", href: "/discoveries" },
        { tag: "EVENT SPOTLIGHT", title: "Meet, learn and exchange perspectives", text: "A campus conversation format for students and staff.", meta: "November 2026", linkLabel: "Read the story", href: "/discoveries" },
      ],
    }),
    content: [
      { key: "eyebrow", label: "Small heading", kind: "text" }, { key: "heading", label: "Heading", kind: "textarea" }, { key: "buttonLabel", label: "Button label", kind: "text" }, { key: "buttonHref", label: "Button link", kind: "link" },
      { key: "items", label: "Stories", kind: "list", itemTitle: "title", addLabel: "+ Add story", maxItems: 6,
        newItem: () => ({ tag: "NEWS", title: "New story", text: "Summary of the story.", meta: "Date", linkLabel: "Read the story", href: "/discoveries" }),
        itemFields: [{ key: "tag", label: "Tag", kind: "text" }, { key: "title", label: "Title", kind: "text" }, { key: "text", label: "Summary", kind: "textarea" }, { key: "meta", label: "Date / note", kind: "text" }, { key: "linkLabel", label: "Link label", kind: "text" }, { key: "href", label: "Link", kind: "link" }] },
    ],
    style: commonStyle,
  },
  text: {
    type: "text", label: "Text section", description: "Heading and paragraphs", addable: true,
    defaults: () => ({ eyebrow: "", heading: "A new section", body: "Write something meaningful here.\n\nSeparate paragraphs with a blank line.", align: "left" }),
    content: [{ key: "eyebrow", label: "Small heading", kind: "text" }, { key: "heading", label: "Heading", kind: "textarea" }, { key: "body", label: "Text", kind: "textarea" }],
    style: [...commonStyle, { key: "align", label: "Alignment", kind: "select", options: [{ value: "left", label: "Left" }, { value: "center", label: "Centre" }] }],
  },
  stats: {
    type: "stats", label: "Key figures", description: "Four headline numbers", addable: true,
    defaults: () => ({ heading: "The university at a glance", items: [{ value: "12,000+", label: "Students" }, { value: "6", label: "Faculties" }, { value: "60+", label: "Programmes" }, { value: "40 yrs", label: "Of teaching" }] }),
    content: [{ key: "heading", label: "Heading", kind: "text" }, { key: "items", label: "Figures", kind: "list", itemTitle: "label", addLabel: "+ Add figure", maxItems: 6, newItem: () => ({ value: "0", label: "Label" }), itemFields: [{ key: "value", label: "Value", kind: "text" }, { key: "label", label: "Label", kind: "text" }] }],
    style: commonStyle,
  },
  cta: {
    type: "cta", label: "Call to action", description: "Highlighted message with a button", addable: true,
    defaults: () => ({ heading: "Ready to take the next step?", text: "Start your application or talk to our admissions team.", buttonLabel: "Start an enquiry", buttonHref: "/contact" }),
    content: [{ key: "heading", label: "Heading", kind: "textarea" }, { key: "text", label: "Text", kind: "textarea" }, { key: "buttonLabel", label: "Button label", kind: "text" }, { key: "buttonHref", label: "Button link", kind: "link" }],
    style: commonStyle,
  },
  enquiry: {
    type: "enquiry", label: "Enquiry form", description: "Contact form that sends to your office", addable: true,
    defaults: () => ({ heading: "Send us a message", text: "Tell us how we can help and the right office will reply within two working days.", submitLabel: "Send enquiry", topics: [{ label: "Admissions" }, { label: "Programmes" }, { label: "Campus visit" }, { label: "Other" }] }),
    content: [{ key: "heading", label: "Heading", kind: "text" }, { key: "text", label: "Text", kind: "textarea" }, { key: "submitLabel", label: "Button label", kind: "text" },
      { key: "topics", label: "Topics", kind: "list", itemTitle: "label", addLabel: "+ Add topic", maxItems: 8, newItem: () => ({ label: "New topic" }), itemFields: [{ key: "label", label: "Label", kind: "text" }] }],
    style: commonStyle,
  },
  footer: {
    type: "footer", label: "Contact & footer", description: "Closing message, links and legal line", global: true, addable: false,
    defaults: () => ({
      eyebrow: "FIND YOUR WAY", heading: "Your university journey starts with a conversation.",
      text: "For admissions, visits and enquiries, speak to our team. We reply within two working days.", buttonLabel: "Contact & enquiry information", buttonHref: "/contact",
      colA: [{ label: "About", href: "/about" }, { label: "Academics", href: "/programmes" }, { label: "Admissions", href: "/admissions" }, { label: "Research", href: "/discoveries" }],
      colB: [{ label: "Library", href: "/discoveries" }, { label: "Campus life", href: "/about" }, { label: "Portal sign-in", href: "/login" }, { label: "Contact", href: "/contact" }],
      legal: "Imo State University, Owerri · Privacy · Accessibility",
    }),
    content: [
      { key: "eyebrow", label: "Small heading", kind: "text" }, { key: "heading", label: "Heading", kind: "textarea" }, { key: "text", label: "Text", kind: "textarea" },
      { key: "buttonLabel", label: "Button label", kind: "text" }, { key: "buttonHref", label: "Button link", kind: "link" },
      { key: "colA", label: "Footer links · left", kind: "list", itemFields: linkItem, itemTitle: "label", addLabel: "+ Add link", newItem: () => ({ label: "New link", href: "/" }), maxItems: 8 },
      { key: "colB", label: "Footer links · right", kind: "list", itemFields: linkItem, itemTitle: "label", addLabel: "+ Add link", newItem: () => ({ label: "New link", href: "/" }), maxItems: 8 },
      { key: "legal", label: "Legal line", kind: "text" },
    ],
    style: [],
  },
};

export const defaultStyle = (type: BlockType): D => {
  switch (type) {
    case "header": return { showTopbar: true, sticky: true };
    case "hero": return { overlay: 45, height: "tall", autoplay: true };
    case "pagehero": return { overlay: 55 };
    case "admissions": return { bg: "primary", padding: "normal" };
    case "cta": return { bg: "primary", padding: "normal" };
    case "programmes": return { bg: "white", padding: "normal" };
    case "news": return { bg: "white", padding: "normal" };
    case "text": return { bg: "white", padding: "normal", align: "left" };
    case "research": case "campus": case "intro": return { bg: "ivory", padding: "normal", flip: false };
    default: return { bg: "default", padding: "normal" };
  }
};

export function makeBlock(type: BlockType, id?: string): Block {
  const def = blockDefs[type];
  return { id: id ?? uid(), type, visible: true, data: def.defaults(), style: defaultStyle(type) };
}
