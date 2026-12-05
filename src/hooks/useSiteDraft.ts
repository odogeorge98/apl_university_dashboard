import { useCallback, useEffect, useRef, useState } from "react";
import { getSiteStore, publishSite, saveDraft } from "../api/site";
import type { SiteDoc, SiteStore } from "../site/types";

/** Loads the site, keeps an editable draft in memory, and saves it (explicitly, and automatically when you leave). */
export function useSiteDraft() {
  const [store, setStore] = useState<SiteStore>();
  const [doc, setDocState] = useState<SiteDoc>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const docRef = useRef<SiteDoc>();
  const dirtyRef = useRef(false);

  const load = useCallback(() => {
    setLoading(true); setError(undefined);
    getSiteStore().then((s) => { setStore(s); setDocState(s.draft); docRef.current = s.draft; dirtyRef.current = false; setDirty(false); setLoading(false); })
      .catch((e: unknown) => { setError(e instanceof Error ? e.message : "Could not load the website"); setLoading(false); });
  }, []);
  useEffect(load, [load]);

  const setDoc = useCallback((next: SiteDoc | ((d: SiteDoc) => SiteDoc)) => {
    setDocState((prev) => {
      if (!prev) return prev;
      const value = typeof next === "function" ? next(prev) : next;
      docRef.current = value; dirtyRef.current = true; setDirty(true);
      return value;
    });
  }, []);

  const save = useCallback(async () => {
    if (!docRef.current) return;
    setSaving(true);
    try { await saveDraft(docRef.current); dirtyRef.current = false; setDirty(false); }
    finally { setSaving(false); }
  }, []);

  const publish = useCallback(async (pageIds: string[], includeAppearance: boolean) => {
    await save();
    const next = await publishSite(pageIds, includeAppearance);
    setStore(next);
    return next;
  }, [save]);

  // Safety nets: warn on tab close, and save quietly when navigating away inside the app.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirtyRef.current) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      if (dirtyRef.current && docRef.current) void saveDraft(docRef.current).catch(() => undefined);
    };
  }, []);

  return { store, doc, setDoc, loading, error, dirty, saving, save, publish, reload: load, published: store?.published };
}
