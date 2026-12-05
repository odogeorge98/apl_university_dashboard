import { useEffect } from "react";
import { getPublishedSite } from "../api/site";
import { useResource } from "../hooks/useResource";
import { Link } from "../lib/router";
import { SiteView, themeVars } from "../site/SiteView";
import type { SiteDoc } from "../site/types";

/** The university's public website: renders the PUBLISHED version of the page that matches the URL. */
export default function PublicSite({ path }: { path: string }) {
  const { data: doc, loading, error, reload } = useResource(getPublishedSite, []);
  const clean = path.replace(/\/+$/, "") || "/";

  const page = doc ? (clean === "/" ? doc.pages.find((p) => p.id === doc.settings.homePageId) ?? doc.pages[0] : doc.pages.find((p) => p.slug === clean)) : undefined;

  useEffect(() => {
    if (!doc) return;
    document.title = page ? (clean === "/" ? doc.settings.seoTitle : `${page.title} · ${doc.theme.name}`) : `Page not found · ${doc.theme.name}`;
    const meta = document.querySelector('meta[name="description"]') ?? Object.assign(document.createElement("meta"), { name: "description" });
    meta.setAttribute("content", doc.settings.seoDescription);
    if (!meta.parentElement) document.head.appendChild(meta);
  }, [doc, page, clean]);

  if (loading) return <div className="site-loading" aria-busy="true"><span className="spinner dark" /></div>;
  if (error || !doc) return (
    <div className="site-loading"><div><h2>We couldn't load the website</h2><p>{error}</p><button className="btn btn-primary" onClick={reload}>Try again</button></div></div>
  );
  if (!page) return <NotFoundSite doc={doc} />;
  return <SiteView doc={doc} page={page} mode="public" />;
}

function NotFoundSite({ doc }: { doc: SiteDoc }) {
  const home = doc.pages.find((p) => p.id === doc.settings.homePageId) ?? doc.pages[0];
  return (
    <div className="site" style={themeVars(doc)}>
      <div className="sx-sec bg-ivory pad-spacious" style={{ minHeight: "100vh" }}>
        <div className="sx-wrap sx-text">
          <div className="sx-eyebrow">404</div>
          <h1 className="sx-h2">We can't find that page.</h1>
          <p className="sx-body">It may have moved, or it hasn't been published yet.</p>
          <div className="sx-btns"><Link to={home ? home.slug : "/"} className="sx-btn sx-btn-solid">Back to {doc.theme.name}</Link></div>
        </div>
      </div>
    </div>
  );
}
