import { useEffect, useState } from "react";
import { fetchSites } from "./api.js";
import BrandSitePage from "./components/BrandSitePage.jsx";
import FloatingContact from "./components/FloatingContact.jsx";
import SiteHeader from "./components/SiteHeader.jsx";
import SiteFooter from "./components/SiteFooter.jsx";
import AlexaServiceSidebar from "./components/AlexaServiceSidebar.jsx";
import VentureHome from "./components/VentureHome.jsx";
import BharatHome, { BharatPageHeader } from "./components/BharatHome.jsx";
import BharatServicesPage from "./components/BharatServicesPage.jsx";
import AdminDashboard from "./components/AdminDashboard.jsx";
import { findGroupRoute, findServiceRoute, findSubcategoryPath, subcategoryKey } from "./catalogTree.js";
import { VENTURES_LOGO } from "./brandLogos.js";

function getRouteState() {
  const segments = window.location.pathname.split("/").filter(Boolean);
  const slug = ["alexa", "bharat"].includes(segments[0]) ? segments[0] : null;
  return {
    slug,
    categorySlug: slug ? segments[1] || null : null,
    serviceSegments: slug ? segments.slice(2) : [],
  };
}

function PublicApp() {
  const { slug, categorySlug, serviceSegments } = getRouteState();
  const [site, setSite] = useState(null);
  const [brandSites, setBrandSites] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [openSubcategory, setOpenSubcategory] = useState(() => new Set());
  const [routeHash, setRouteHash] = useState(window.location.hash);

  const toggleSubcategory = (key) => setOpenSubcategory((previous) => {
    const next = new Set(previous);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    return next;
  });

  useEffect(() => {
    const updateHash = () => setRouteHash(window.location.hash);
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const siteSlug = slug || "gh-ventures";
    fetchSites(controller.signal)
      .then((contentList) => {
        const publishedSites = contentList.map((item) =>
          ["alexa", "bharat", "gh-ventures"].includes(item.slug)
            ? { ...item, logo_url: item.logo_url || (item.slug === "gh-ventures" ? VENTURES_LOGO : `/brands/${item.slug}.png`) }
            : item
        );
        const content = publishedSites.find((item) => item.slug === siteSlug);
        if (!content) throw new Error(`No published site exists for ${siteSlug}`);
        setBrandSites(Object.fromEntries(publishedSites.map((item) => [item.slug, item])));
        setSite(content);
        setHasLoadError(false);
        const selectedCategory = content.categories?.find((item) => item.slug === categorySlug);
        const selectedService = findServiceRoute(selectedCategory, serviceSegments)?.service;
        const selectedGroup = selectedService ? null : findGroupRoute(selectedCategory, serviceSegments)?.group;
        document.title = selectedService
          ? `${selectedService.title} | ${selectedCategory.name} | ${content.name}`
          : selectedGroup
            ? `${selectedGroup.name} Services | ${content.name}`
          : slug === "alexa" && categorySlug === "about"
            ? `About | ${content.name}`
          : slug === "bharat" && ["about", "services", "contact"].includes(categorySlug)
            ? `${categorySlug[0].toUpperCase()}${categorySlug.slice(1)} | ${content.name}`
          : selectedCategory
            ? `${selectedCategory.name} | ${content.name}`
          : slug
            ? `${content.name} | G&H VENTURES`
            : "G&H VENTURES | Everyday services, brought together";
      })
      .catch(() => {
        if (!controller.signal.aborted) setHasLoadError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    if (!site) return;
    const hash = routeHash.slice(1);
    const selectedCategory = categorySlug
      ? site.categories?.find((item) => item.slug === categorySlug)
      : site.categories?.find((item) => findSubcategoryPath(item, hash));
    const targetPath = findSubcategoryPath(selectedCategory, hash);

    if (targetPath) {
      setOpenSubcategory(new Set(targetPath.map((_, index) => subcategoryKey(selectedCategory.slug, targetPath.slice(0, index + 1)))));
      window.requestAnimationFrame(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      return;
    }

    const defaultRoot = selectedCategory?.subcategories?.[0];
    setOpenSubcategory(defaultRoot ? new Set([subcategoryKey(selectedCategory.slug, [defaultRoot])]) : new Set());
  }, [categorySlug, routeHash, site]);

  useEffect(() => {
    if (!site || slug !== "alexa" || categorySlug || (!["#home", "#about", "#services", "#why-choose-us", "#contact"].includes(routeHash) && !routeHash.startsWith("#alexa-service-cards-"))) return undefined;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(routeHash.slice(1))?.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [site, slug, categorySlug, routeHash]);

  if (hasLoadError) {
    return (
      <main className="service-outage" role="alert">
        <a className="outage-logo" href="/"><img src={VENTURES_LOGO} alt="G&H Ventures" /></a>
        <p>Our service information is temporarily unavailable.</p>
        <a className="button button-primary" href="/">Return to G&amp;H VENTURES</a>
      </main>
    );
  }

  if (isLoading || !site) {
    return <main className="public-content-loading" role="status"><span />Loading website content…</main>;
  }

  if (!slug) return <VentureHome site={site} brandSites={brandSites} />;

  if (slug === "bharat" && categorySlug === "services" && serviceSegments.length === 0) {
    return <BharatServicesPage site={site} brandSites={brandSites} />;
  }

  if (slug === "bharat" && (!categorySlug || ["about", "contact"].includes(categorySlug)) && serviceSegments.length === 0) {
    return <BharatHome site={site} brandSites={brandSites} initialSection={categorySlug || "home"} />;
  }

  const activeCategory = site.categories?.find((item) => item.slug === categorySlug) || null;
  const aboutPage = slug === "alexa" && categorySlug === "about";
  const serviceRoute = slug === "alexa" ? findServiceRoute(activeCategory, serviceSegments) : null;
  const groupRoute = slug === "alexa" && !serviceRoute ? findGroupRoute(activeCategory, serviceSegments) : null;

  return (
    <div className={`app-shell brand-${slug}`} style={{
      "--brand-primary": slug === "alexa" ? "var(--venture-blue)" : site.primary_color,
      "--brand-accent": slug === "alexa" ? "var(--venture-pink)" : site.accent_color,
    }}>
      {slug === "bharat" ? <BharatPageHeader site={site} brandSites={brandSites} /> : <SiteHeader
        activeBrand={slug}
        activeCategorySlug={categorySlug}
        aboutPage={aboutPage}
        routeHash={routeHash}
        categories={site.categories}
        onSubcategorySelect={(selection) => setOpenSubcategory((previous) => {
          const next = new Set(previous);
          if (Array.isArray(selection)) selection.forEach((key) => next.add(key));
          else if (next.has(selection)) next.delete(selection);
          else next.add(selection);
          return next;
        })}
        site={site}
        brandSites={brandSites}
      />}
      {slug === "alexa" && <AlexaServiceSidebar categories={site.categories || []} activeCategory={categorySlug} routeHash={routeHash} />}
      <div className={slug === "alexa" ? "alexa-content-with-sidebar" : undefined}>
        <BrandSitePage
          site={site}
          category={activeCategory}
          serviceRoute={serviceRoute}
          groupRoute={groupRoute}
          aboutPage={aboutPage}
          openSubcategory={openSubcategory}
          onOpenSubcategory={toggleSubcategory}
        />
        <SiteFooter site={site} brandSites={brandSites} />
      </div>
      <FloatingContact site={site} />
    </div>
  );
}

export default function App() {
  if (window.location.pathname.startsWith("/gh-ventures/dashboard")) {
    return <AdminDashboard />;
  }
  return <PublicApp />;
}
