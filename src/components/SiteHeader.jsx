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

export default function SiteHeader({ activeBrand = null, categories = [], onSubcategorySelect, site, brandSites }) {
  return (
    <header className={`site-header${activeBrand ? " has-category-nav" : ""}`}>
      <div className="header-main page-container">
        <a className="venture-mark" href="/" aria-label="G&H VENTURES home">
          <img src={site?.logo_url || "/brands/gh-ventures.png"} alt="" />
          <span>
            <strong>G&amp;H VENTURES</strong>
            <small>Everyday services, brought together</small>
          </span>
        </a>
        <BrandSelector activeBrand={activeBrand} brandSites={brandSites} />
      </div>
      {activeBrand && categories.length > 0 && (
        <div className="category-nav-wrap">
          <nav className="category-nav page-container" aria-label="Service categories">
            {categories.map((category) => (
              <details className="category-menu" key={category.slug}>
                <summary>{category.name}<span aria-hidden="true">⌄</span></summary>
                <div className="category-menu-panel">
                  <p>{category.name}</p>
                  {category.subcategories?.map((subcategory) => (
                    <a
                      href={`#subcategory-${category.slug}-${subcategory.slug}`}
                      key={subcategory.slug}
                      onClick={(event) => {
                        onSubcategorySelect?.(`${category.slug}:${subcategory.slug}`);
                        const menu = event.currentTarget.closest("details");
                        if (menu) menu.open = false;
                      }}
                    >
                      {subcategory.name}
                      <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                  {!category.subcategories?.length && <span className="menu-empty">Services are being added.</span>}
                </div>
              </details>
            ))}
            <a className="franchise-nav" href="#franchise">Become a Franchise Partner <span aria-hidden="true">↗</span></a>
          </nav>
        </div>
      )}
    </header>
  );
}
