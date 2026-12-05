import { useState } from "react";
import { useSiteDraft } from "../hooks/useSiteDraft";
import { Link, useNavigate } from "../lib/router";
import { ErrorState, PageLoading } from "../components/ui";
import { PreviewNav, SiteView } from "../site/SiteView";

/** Full-screen preview of the DRAFT site. Links move between draft pages. */
export default function StudioPreview({ pageId }: { pageId: string }) {
  const sd = useSiteDraft();
  const nav = useNavigate();
  const [id, setId] = useState(pageId);
  if (sd.loading) return <PageLoading />;
  if (sd.error || !sd.doc) return <ErrorState message={sd.error ?? "Not found"} onRetry={sd.reload} />;
  const doc = sd.doc;
  const page = doc.pages.find((p) => p.id === id) ?? doc.pages[0];
  const go = (href: string) => { const t = doc.pages.find((p) => p.slug === href.split(/[?#]/)[0]); if (t) { setId(t.id); window.scrollTo({ top: 0 }); } else if (href === "/login") nav("/login"); };
  return (
    <>
      <div className="prev-bar"><span><b>Draft preview</b> · {page.title}</span><Link to={`/portal/studio/edit/${page.id}`} className="btn btn-primary">← Back to editor</Link></div>
      <PreviewNav.Provider value={go}><SiteView doc={doc} page={page} mode="preview" /></PreviewNav.Provider>
    </>
  );
}
