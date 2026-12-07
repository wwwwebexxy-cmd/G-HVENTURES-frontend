import { useEffect, useState } from "react";
import { fetchSites } from "./api.js";
import { previewSites } from "./previewData.js";
import BrandSitePage from "./components/BrandSitePage.jsx";
import FloatingContact from "./components/FloatingContact.jsx";
import SiteHeader from "./components/SiteHeader.jsx";
import SiteFooter from "./components/SiteFooter.jsx";
import VentureHome from "./components/VentureHome.jsx";

function getRouteState() {
  const segments = window.location.pathname.split("/").filter(Boolean);
  const slug = ["alexa", "bharat"].includes(segments[0]) ? segments[0] : null;
  return { slug, categorySlug: slug ? segments[1] || null : null };
}

export default function App() {
  const { slug, categorySlug } = getRouteState();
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
        const selectedCategory = content.categories?.find((item) => item.slug === categorySlug);
        document.title = selectedCategory
          ? `${selectedCategory.name} | ${content.name}`
          : slug
            ? `${content.name} | G&H VENTURES`
            : "G&H VENTURES | Everyday services, brought together";
      })
      .catch(() => {
        if (!import.meta.env.DEV && !controller.signal.aborted) setHasLoadError(true);
      });

    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    if (!categorySlug) {
      setOpenSubcategory(null);
      return;
    }

    const category = site.categories?.find((item) => item.slug === categorySlug);
    if (!category) return;

    const hash = window.location.hash.slice(1);
    const targetSubcategory = category.subcategories?.find(
      (item) => `subcategory-${category.slug}-${item.slug}` === hash,
    );
    const firstSubcategory = targetSubcategory || category.subcategories?.[0];
    setOpenSubcategory(firstSubcategory ? `${category.slug}:${firstSubcategory.slug}` : null);

    if (targetSubcategory) {
      window.requestAnimationFrame(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [categorySlug, site]);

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
        activeCategorySlug={categorySlug}
        categories={site.categories}
        onSubcategorySelect={setOpenSubcategory}
        site={site}
        brandSites={brandSites}
      />
      <BrandSitePage
        site={site}
        category={site.categories?.find((item) => item.slug === categorySlug) || null}
        openSubcategory={openSubcategory}
        onOpenSubcategory={(next) => setOpenSubcategory(next)}
      />
      <SiteFooter site={site} />
      <FloatingContact site={site} />
    </div>
  );
}
