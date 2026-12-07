import { useEffect, useState } from "react";
import { FiArrowUpRight, FiChevronDown, FiMenu, FiX } from "react-icons/fi";
import { getCategoryImage, getCategoryVisual } from "./serviceVisuals.js";

const brands = [
  { slug: "alexa", label: "GH Alexa", logo: "/brands/alexa.png", alt: "GH Alexa Home Appliances" },
  { slug: "bharat", label: "Bharat Digital Point", logo: "/brands/bharat.png", alt: "GH Bharat Digital Point" },
];

export function BrandSelector({ activeBrand, brandSites = {} }) {
  return (
    <nav className="brand-selector" aria-label="G&H VENTURES brands">
      {brands.map((brand) => (
        <a
          className={`brand-selector-link${activeBrand === brand.slug ? " is-active" : ""}`}
          href={`/${brand.slug}`}
          key={brand.slug}
          aria-current={activeBrand === brand.slug ? "page" : undefined}
          aria-label={`Open ${brand.label}`}
        >
          <img
            src={brandSites[brand.slug]?.logo_url || brand.logo}
            alt={brandSites[brand.slug]?.logo_alt || brand.alt}
          />
        </a>
      ))}
    </nav>
  );
}

export default function SiteHeader({ activeBrand = null, activeCategorySlug = null, categories = [], onSubcategorySelect, site, brandSites }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const homeHref = activeBrand ? `/${activeBrand}` : "/";
  const ventureLogo = brandSites?.["gh-ventures"]?.logo_url || "/brands/gh-ventures.png";

  useEffect(() => {
    setMobileMenuOpen(false);
    setExpandedCategory(null);
  }, [activeBrand, activeCategorySlug]);

  useEffect(() => {
    const closeCategoryMenu = (event) => {
      if (!event.target.closest(".category-menu")) setExpandedCategory(null);
    };
    document.addEventListener("click", closeCategoryMenu);
    return () => document.removeEventListener("click", closeCategoryMenu);
  }, []);

  return (
    <header className={`site-header${activeBrand ? " has-category-nav" : ""}`}>
      <div className="header-main page-container">
        <a className="venture-mark" href="/" aria-label="G&H VENTURES home">
          <img src={ventureLogo} alt="" />
          <span>
            <strong>G&amp;H VENTURES</strong>
            <small>Everyday services, brought together</small>
          </span>
        </a>
        <BrandSelector activeBrand={activeBrand} brandSites={brandSites} />
        {activeBrand && categories.length > 0 && (
          <button
            className="category-nav-toggle"
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="service-category-nav"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
            <span>{mobileMenuOpen ? "Close" : "Services"}</span>
          </button>
        )}
      </div>
      {activeBrand && categories.length > 0 && (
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
                      <small>{category.subcategories?.length || 0} service groups</small>
                      <strong>{category.name}</strong>
                      <a className="category-menu-all" href={categoryHref} onClick={() => setMobileMenuOpen(false)}>
                        Explore all services <FiArrowUpRight aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                  <div className="category-menu-list" aria-label={`${category.name} service groups`}>
                    {category.subcategories?.map((subcategory) => (
                      <a
                        href={activeBrand === "alexa"
                          ? `/${activeBrand}/${category.slug}#subcategory-${category.slug}-${subcategory.slug}`
                          : `/${activeBrand}#subcategory-${category.slug}-${subcategory.slug}`}
                        key={subcategory.slug}
                        onClick={() => {
                          onSubcategorySelect?.(`${category.slug}:${subcategory.slug}`);
                          setMobileMenuOpen(false);
                        }}
                      >
                        <span>{subcategory.name}</span>
                        <FiArrowUpRight aria-hidden="true" />
                      </a>
                    ))}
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
      )}
    </header>
  );
}
