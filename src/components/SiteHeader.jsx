import { useEffect, useState } from "react";
import { FiArrowUpRight, FiChevronDown, FiGrid, FiHome, FiInfo, FiMenu, FiMessageCircle, FiShield, FiX } from "react-icons/fi";
import { subcategoryAnchor, subcategoryKey } from "../catalogTree.js";
import { getCategoryImage, getCategoryVisual } from "./serviceVisuals.js";
import AlexaNavSearch from "./AlexaNavSearch.jsx";

export function BrandSelector({ activeBrand, brandSites = {} }) {
  const brands = [brandSites.alexa, brandSites.bharat].filter(Boolean);
  return (
    <nav className="brand-selector" aria-label="G&H VENTURES brands">
      {brands.map((brand) => (
        <a
          className={`brand-selector-link${activeBrand === brand.slug ? " is-active" : ""}`}
          href={`/${brand.slug}`}
          key={brand.slug}
          aria-current={activeBrand === brand.slug ? "page" : undefined}
          aria-label={`Open ${brand.name}`}
        >
          {brand.logo_url ? <img src={brand.logo_url} alt={brand.logo_alt || brand.name} /> : <span>{brand.name}</span>}
        </a>
      ))}
    </nav>
  );
}

function countGroups(nodes = []) {
  return nodes.reduce((count, node) => count + 1 + countGroups(node.children || []), 0);
}

function ServiceGroupLinks({ activeBrand, category, nodes = [], path = [], onSelect }) {
  return nodes.map((node) => {
    const nextPath = [...path, node];
    const keys = nextPath.map((_, index) => subcategoryKey(category.slug, nextPath.slice(0, index + 1)));
    const base = activeBrand === "alexa" ? `/alexa/${category.slug}` : `/${activeBrand}`;
    return (
      <div className="category-menu-tree" key={keys.at(-1)}>
        <a href={`${base}#${subcategoryAnchor(category.slug, nextPath)}`} onClick={() => onSelect?.(keys)}>
          <span>{node.name}</span>
          <FiArrowUpRight aria-hidden="true" />
        </a>
        {node.children?.length > 0 && (
          <div className="category-menu-children">
            <ServiceGroupLinks activeBrand={activeBrand} category={category} nodes={node.children} path={nextPath} onSelect={onSelect} />
          </div>
        )}
      </div>
    );
  });
}

export default function SiteHeader({ activeBrand = null, activeCategorySlug = null, aboutPage = false, routeHash = "", categories = [], onSubcategorySelect, site, brandSites }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const homeHref = activeBrand ? `/${activeBrand}` : "/";
  const ventureSite = brandSites?.["gh-ventures"];
  const ventureLogo = ventureSite?.logo_url || (site?.slug === "gh-ventures" ? site.logo_url : null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setExpandedCategory(null);
  }, [activeBrand, activeCategorySlug]);

  useEffect(() => {
    const closeCategoryMenu = (event) => {
      if (!event.target.closest(".category-menu, .alexa-services-menu")) setExpandedCategory(null);
    };
    document.addEventListener("click", closeCategoryMenu);
    return () => document.removeEventListener("click", closeCategoryMenu);
  }, []);

  return (
    <header className={`site-header${activeBrand ? " has-category-nav" : ""}`}>
      <div className="header-main page-container">
        <a className="venture-mark" href="/" aria-label="G&H VENTURES home">
          {ventureLogo && <img src={ventureLogo} alt="" />}
          <span>
            <strong>G&amp;H <span className="venture-gradient-text">VENTURES</span></strong>
            <small>Everyday services, brought together</small>
          </span>
        </a>
        <BrandSelector activeBrand={activeBrand} brandSites={brandSites} />
        {activeBrand && (activeBrand === "alexa" || categories.length > 0) && (
          <button
            className="category-nav-toggle"
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="service-category-nav"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
            <span>{mobileMenuOpen ? "Close" : "Menu"}</span>
          </button>
        )}
      </div>
      {activeBrand && (activeBrand === "alexa" || categories.length > 0) && (
        activeBrand === "alexa" ? (
          <div className={`category-nav-wrap alexa-primary-nav-wrap${mobileMenuOpen ? " is-open" : ""}`}>
            <div className="alexa-nav-content page-container">
            <nav id="service-category-nav" className="category-nav alexa-primary-nav" aria-label="Alexa pages">
              <a className={`alexa-primary-link${!activeCategorySlug && (!routeHash || routeHash === "#home") ? " is-active" : ""}`} href="/alexa#home" onClick={() => setMobileMenuOpen(false)}><FiHome aria-hidden="true" />Home</a>
              <a className={`alexa-primary-link${aboutPage || (!activeCategorySlug && routeHash === "#about") ? " is-active" : ""}`} href="/alexa#about" onClick={() => setMobileMenuOpen(false)}><FiInfo aria-hidden="true" />About</a>
              <div className={`alexa-services-menu${expandedCategory === "services" ? " is-open" : ""}`}>
                <a className={`alexa-primary-link alexa-services-trigger${(activeCategorySlug && !aboutPage) || (!activeCategorySlug && routeHash === "#services") ? " is-active" : ""}`} href="/alexa#services" onClick={() => { setMobileMenuOpen(false); setExpandedCategory(null); }}><FiGrid aria-hidden="true" />Services</a>
                <button className="alexa-services-toggle" type="button" aria-label="Browse service categories" aria-expanded={expandedCategory === "services"} aria-controls="alexa-services-panel" onClick={() => setExpandedCategory((current) => current === "services" ? null : "services")}><FiChevronDown className="alexa-services-chevron" aria-hidden="true" /></button>
                <div className="alexa-services-panel" id="alexa-services-panel" hidden={expandedCategory !== "services"}>
                  {categories.map((category) => {
                    const Icon = getCategoryVisual(category).icon;
                    return <a href={`/alexa/${category.slug}`} key={category.slug} onClick={() => { setMobileMenuOpen(false); setExpandedCategory(null); }}><span><Icon aria-hidden="true" /></span><strong>{category.name}</strong><FiArrowUpRight aria-hidden="true" /></a>;
                  })}
                </div>
              </div>
              <a className={`alexa-primary-link${!activeCategorySlug && routeHash === "#why-choose-us" ? " is-active" : ""}`} href="/alexa#why-choose-us" onClick={() => setMobileMenuOpen(false)}><FiShield aria-hidden="true" />Why Choose Us</a>
              <a className={`alexa-primary-link${!activeCategorySlug && routeHash === "#contact" ? " is-active" : ""}`} href="/alexa#contact" onClick={() => setMobileMenuOpen(false)}><FiMessageCircle aria-hidden="true" />Contact</a>
            </nav>
            <AlexaNavSearch categories={categories} />
            </div>
          </div>
        ) : (
        <div className={`category-nav-wrap${mobileMenuOpen ? " is-open" : ""}`}>
          <nav id="service-category-nav" className="category-nav page-container" aria-label="Service categories">
            {categories.map((category) => {
              const categoryHref = activeBrand === "alexa"
                ? `/${activeBrand}/${category.slug}`
                : `/${activeBrand}#category-${category.slug}`;
              const isExpanded = expandedCategory === category.slug;
              const Icon = getCategoryVisual(category).icon;
              return (
              <div className={`category-menu${activeCategorySlug === category.slug ? " is-active" : ""}${isExpanded ? " is-open" : ""}`} key={category.slug}>
                <div className="category-menu-trigger-row">
                  <a className="category-menu-link" href={categoryHref} onClick={() => setMobileMenuOpen(false)}>
                    <Icon aria-hidden="true" />
                    <span>{category.name}</span>
                  </a>
                  <button
                    className="category-menu-toggle"
                    type="button"
                    aria-label={`${isExpanded ? "Hide" : "Show"} ${category.name} service groups`}
                    aria-expanded={isExpanded}
                    aria-controls={`category-menu-${category.slug}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      setExpandedCategory(isExpanded ? null : category.slug);
                    }}
                  >
                    <FiChevronDown className="category-menu-chevron" aria-hidden="true" />
                  </button>
                </div>
                <div className="category-menu-panel" id={`category-menu-${category.slug}`} hidden={!isExpanded}>
                  <div className="category-menu-intro">
                    {getCategoryImage(category) ? (
                      <img src={getCategoryImage(category)} alt="" loading="lazy" />
                    ) : (
                      <span className="category-menu-icon">
                        <Icon aria-hidden="true" />
                      </span>
                    )}
                    <div>
                      <small>{countGroups(category.subcategories)} service groups</small>
                      <strong>{category.name}</strong>
                      <a className="category-menu-all" href={categoryHref} onClick={() => setMobileMenuOpen(false)}>
                        Explore all services <FiArrowUpRight aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                  <div className="category-menu-list" aria-label={`${category.name} service groups`}>
                    <ServiceGroupLinks
                      activeBrand={activeBrand}
                      category={category}
                      nodes={category.subcategories}
                      onSelect={(keys) => {
                        onSubcategorySelect?.(keys);
                        setMobileMenuOpen(false);
                      }}
                    />
                    {!category.subcategories?.length && <span className="menu-empty">Services are being added.</span>}
                  </div>
                </div>
              </div>
              );
            })}
            <a className="franchise-nav" href={`${homeHref}#franchise`} onClick={() => setMobileMenuOpen(false)}>
              Become a Franchise Partner <FiArrowUpRight aria-hidden="true" />
            </a>
          </nav>
        </div>
        )
      )}
    </header>
  );
}
