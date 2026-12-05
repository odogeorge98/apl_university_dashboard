/**
 * Website-studio data service.
 *
 * MOCK MODE  (VITE_USE_MOCKS !== "false"): the whole site (draft + published) lives in localStorage so
 *            edits, publishing and the public website all work end-to-end without a backend.
 * LIVE MODE: each function calls the routes in ./endpoints. Expected contract:
 *   GET  /site            -> SiteStore   { draft, published, history }
 *   PUT  /site/draft      <- SiteDoc     (saves the draft)
 *   POST /site/publish    <- { pageIds: string[], includeAppearance: boolean } -> SiteStore
 *   GET  /public/site     -> SiteDoc     (published site for the tenant, no auth)
 *   POST /public/enquiries<- { name, email, topic, message }
 */
import { USE_MOCKS, delay, request } from "./client";
import { endpoints } from "./endpoints";
import { applyPublish, buildDefaultStore } from "../site/defaults";
import type { SiteDoc, SiteStore } from "../site/types";

const KEY = "apl.site.v2";

function load(): SiteStore {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as SiteStore;
  } catch { /* fall through to defaults */ }
  return buildDefaultStore();
}
function persist(store: SiteStore) {
  try { localStorage.setItem(KEY, JSON.stringify(store)); }
  catch { throw new Error("Browser storage is full. Remove or shrink some uploaded images and try again."); }
}

export const getSiteStore = (): Promise<SiteStore> =>
  USE_MOCKS ? delay(load(), 150) : request<SiteStore>(endpoints.site);

export const getPublishedSite = (): Promise<SiteDoc> =>
  USE_MOCKS ? delay(load().published, 120) : request<SiteDoc>(endpoints.sitePublished);

export const saveDraft = async (doc: SiteDoc): Promise<void> => {
  if (!USE_MOCKS) return request<void>(endpoints.siteDraft, { method: "PUT", body: doc });
  const s = load();
  persist({ ...s, draft: doc });
};

export const publishSite = async (pageIds: string[], includeAppearance: boolean): Promise<SiteStore> => {
  if (!USE_MOCKS) return request<SiteStore>(endpoints.sitePublish, { method: "POST", body: { pageIds, includeAppearance } });
  const next = applyPublish(load(), pageIds, includeAppearance, new Date().toISOString());
  persist(next);
  return delay(next, 500);
};

export const resetSite = async (): Promise<SiteStore> => {
  const s = buildDefaultStore();
  if (USE_MOCKS) persist(s);
  return s;
};

export const sendEnquiry = (payload: { name: string; email: string; topic: string; message: string }): Promise<{ ok: true }> =>
  USE_MOCKS ? delay({ ok: true as const }, 700) : request(endpoints.siteEnquiry, { method: "POST", body: payload });
