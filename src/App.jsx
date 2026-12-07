import { useEffect, useState } from "react";
import { fetchSites } from "./api.js";
import { previewSites } from "./previewData.js";
import BrandSitePage from "./components/BrandSitePage.jsx";
import FloatingContact from "./components/FloatingContact.jsx";
import SiteHeader from "./components/SiteHeader.jsx";
import SiteFooter from "./components/SiteFooter.jsx";
import VentureHome from "./components/VentureHome.jsx";

function getRouteSlug() {
  const route = window.location.pathname.replace(/\/+$/, "");
  if (route === "/alexa" || route === "/bharat") return route.slice(1);
  return null;
}

export default function App() {
  const slug = getRouteSlug();
  const [site, setSite] = useState(slug ? previewSites[slug] : previewSites["gh-ventures"]);
  const [brandSites, setBrandSites] = useState(previewSites);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [openSubcategory, setOpenSubcategory] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const siteSlug = slug || "gh-ventures";
    fetchSites(controller.signal)
      .then((contentList) => {
        const content = contentList.find((item) => item.slug === siteSlug);
        if (!content) throw new Error(`No published site exists for ${siteSlug}`);
        setBrandSites(Object.fromEntries(contentList.map((item) => [item.slug, item])));
        setSite(content);
        setHasLoadError(false);
        document.title = slug
          ? `${content.name} | G&H VENTURES`
          : "G&H VENTURES | Everyday services, brought together";
      })
      .catch(() => {
        if (!import.meta.env.DEV && !controller.signal.aborted) setHasLoadError(true);
      });

    return () => controller.abort();
  }, [slug]);

  useEffect(() => setOpenSubcategory(null), [slug]);

  if (hasLoadError) {
    return (
      <main className="service-outage" role="alert">
        <a className="outage-logo" href="/">G&amp;H VENTURES</a>
        <p>Our service information is temporarily unavailable.</p>
        <a className="button button-primary" href="/">Return to G&amp;H VENTURES</a>
      </main>
    );
  }

  if (!slug) return <VentureHome site={site} brandSites={brandSites} />;

  return (
    <div className={`app-shell brand-${slug}`} style={{ "--brand-primary": site.primary_color, "--brand-accent": site.accent_color }}>
      <SiteHeader
        activeBrand={slug}
        categories={site.categories}
        onSubcategorySelect={setOpenSubcategory}
        site={site}
        brandSites={brandSites}
      />
      <BrandSitePage
        site={site}
        openSubcategory={openSubcategory}
        onOpenSubcategory={(next) => setOpenSubcategory(next)}
      />
      <SiteFooter site={site} />
      <FloatingContact site={site} />
    </div>
  );
}
