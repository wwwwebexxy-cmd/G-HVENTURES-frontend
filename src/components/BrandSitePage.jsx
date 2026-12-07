import { useState } from "react";
import {
  FiArrowDown,
  FiArrowLeft,
  FiArrowUpRight,
  FiCheck,
  FiClock,
  FiMapPin,
  FiShield,
} from "react-icons/fi";
import ServiceCatalog from "./ServiceCatalog.jsx";
import { getCategoryImage, getCategoryVisual } from "./serviceVisuals.js";

const brandLogo = {
  alexa: "/brands/alexa.png",
  bharat: "/brands/bharat.png",
};

function WhatsAppLink({ site, className = "button button-primary", children, message }) {
  const phone = (site.whatsapp_number || "+918111237398").replace(/\D/g, "");
  const text = encodeURIComponent(message || `Hello, I would like to know more about ${site.name}.`);
  return <a className={className} href={`https://wa.me/${phone}?text=${text}`} target="_blank" rel="noreferrer">{children}</a>;
}

function AlexaBanner({ site }) {
  const additionalBanners = (site.sections || []).filter((section) => section.section_key.startsWith("banner-"));
  const slides = [
    {
      id: "homepage-banner",
      title: site.hero_title || "Home services at your doorstep.",
      body: site.hero_copy,
      image_url: site.hero_image_url,
      image_alt: site.hero_image_alt,
    },
    ...additionalBanners.map((section) => ({
      id: section.section_key,
      title: section.title,
      body: section.body,
      image_url: section.image_url,
      image_alt: section.image_alt,
    })),
  ];
  const [activeIndex, setActiveIndex] = useState(0);
  const selectedIndex = activeIndex % slides.length;
  const slide = slides[selectedIndex];
  const slideCategory = site.categories?.find((category) => slide.id.includes(category.slug));
  const image = slide.image_url || getCategoryImage(slideCategory || site.categories?.[0]);

  return (
    <section className="alexa-banner" aria-roledescription="carousel" aria-label="Alexa service banners">
      <div className="alexa-banner-copy" aria-live="polite">
        <p className="eyebrow"><span className="eyebrow-dot" /> {site.tagline || "Home services at your doorstep"}</p>
        <h1>{slide.title}</h1>
        <p className="hero-lede">{slide.body || site.hero_copy}</p>
        <div className="hero-actions">
          <a className="button button-primary" href="#services">Browse services <FiArrowDown aria-hidden="true" /></a>
          <WhatsAppLink site={site} className="button button-secondary">Ask on WhatsApp <FiArrowUpRight aria-hidden="true" /></WhatsAppLink>
        </div>
        <p className="service-area-note"><FiMapPin aria-hidden="true" /> Serving Hubballi–Dharwad, Karnataka</p>
      </div>
      <div className="alexa-banner-visual">
        {image ? (
          <img className="alexa-banner-image" src={image} alt={slide.image_alt || (slide.image_url ? slide.title : getCategoryVisual(slideCategory || site.categories?.[0]).alt)} />
        ) : (
          <HeroArtwork site={{ ...site, hero_image_url: null }} />
        )}
        <div className="alexa-banner-caption"><span>GH ALEXA</span><i /><span>Doorstep services</span><i /><span>Hubballi–Dharwad</span></div>
        {slides.length > 1 && (
          <div className="alexa-banner-controls" aria-label="Choose a banner">
            <button
              className="alexa-banner-arrow"
              type="button"
              aria-label="Previous banner"
              onClick={() => setActiveIndex((selectedIndex - 1 + slides.length) % slides.length)}
            ><FiArrowLeft aria-hidden="true" /></button>
            <div className="alexa-banner-dots">
              {slides.map((item, index) => (
                <button
                  className={`alexa-banner-dot${activeIndex === index ? " is-active" : ""}`}
                  type="button"
                  aria-label={`Show banner ${index + 1}: ${item.title}`}
                  aria-pressed={selectedIndex === index}
                  key={item.id}
                  onClick={() => setActiveIndex(index)}
                />
              ))}
            </div>
            <button
              className="alexa-banner-arrow"
              type="button"
              aria-label="Next banner"
              onClick={() => setActiveIndex((selectedIndex + 1) % slides.length)}
            ><FiArrowUpRight aria-hidden="true" /></button>
          </div>
        )}
      </div>
    </section>
  );
}

function AlexaServiceOverview({ categories, site }) {
  if (!categories?.length) return null;

  return (
    <section className="alexa-service-overview page-container content-section" id="services" aria-labelledby="alexa-services-heading">
      <div className="section-heading section-heading-center">
        <p className="eyebrow">GH ALEXA HOME SERVICES</p>
        <h2 id="alexa-services-heading">Care for every corner of home.</h2>
        <p>Choose a service area, explore the work we do, and speak with our local team.</p>
      </div>
      <div className="alexa-service-overview-grid">
        {categories.map((category) => {
          const image = getCategoryImage(category);
          const visual = getCategoryVisual(category);
          const Icon = visual.icon;
          return (
            <article className="alexa-service-tile" key={category.slug}>
              <a className="alexa-service-tile-main" href={`/${site.slug}/${category.slug}`}>
                <span className="alexa-service-tile-visual">
                  {image ? <img className="alexa-service-tile-image" src={image} alt={category.image_alt || visual.alt || ""} loading="lazy" /> : <Icon aria-hidden="true" />}
                  <span className="alexa-service-tile-count">{category.subcategories?.length || 0} service groups</span>
                  <span className="alexa-service-tile-arrow"><FiArrowUpRight aria-hidden="true" /></span>
                </span>
                <span className="alexa-service-tile-copy">
                  <strong>{category.name}</strong>
                  <small>{category.description || "Explore services and request a visit on WhatsApp."}</small>
                </span>
              </a>
              <div className="alexa-service-subcategory-links" aria-label={`${category.name} services`}>
                {category.subcategories?.slice(0, 4).map((subcategory) => (
                  <a key={subcategory.slug} href={`/${site.slug}/${category.slug}#subcategory-${category.slug}-${subcategory.slug}`}>
                    {subcategory.name}<FiArrowUpRight aria-hidden="true" />
                  </a>
                ))}
                {category.subcategories?.length > 4 && (
                  <a className="more-service-groups" href={`/${site.slug}/${category.slug}`}>
                    +{category.subcategories.length - 4} more<FiArrowUpRight aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function HeroArtwork({ site }) {
  if (site.hero_image_url) {
    return <img className="brand-hero-image" src={site.hero_image_url} alt={site.hero_image_alt || ""} />;
  }

  return (
    <div className={`brand-hero-artwork artwork-${site.slug}`} aria-hidden="true">
      <div className="artwork-disc disc-one" />
      <div className="artwork-disc disc-two" />
      <div className="artwork-brand-card">
        <img src={site.logo_url || brandLogo[site.slug]} alt="" />
        <span>{site.slug === "alexa" ? "DOORSTEP CARE" : "DIGITAL HELP, MADE SIMPLE"}</span>
      </div>
      {site.slug === "alexa" ? (
        <>
          <div className="artwork-mini-card mini-tools"><span>✳</span><b>Appliance care</b><small>Service at home</small></div>
          <div className="artwork-mini-card mini-home"><span>⌂</span><b>Home care</b><small>Friendly local help</small></div>
          <div className="artwork-mini-card mini-chat"><span>↗</span><b>WhatsApp</b><small>Ask us directly</small></div>
        </>
      ) : (
        <>
          <div className="artwork-mini-card mini-tools"><span>01</span><b>Digital services</b><small>Simple enquiries</small></div>
          <div className="artwork-mini-card mini-home"><span>02</span><b>Local assistance</b><small>Hubballi–Dharwad</small></div>
          <div className="artwork-mini-card mini-chat"><span>03</span><b>Talk to our team</b><small>WhatsApp enquiry</small></div>
        </>
      )}
    </div>
  );
}

function HowItWorks({ site }) {
  const steps = site.slug === "alexa"
    ? ["Choose a service", "Tell us what you need", "Confirm details on WhatsApp"]
    : ["Choose a digital service", "Ask about requirements", "Get help from our team"];

  return (
    <section className="how-it-works page-container content-section">
      <div className="section-heading">
        <p className="eyebrow">A SIMPLE START</p>
        <h2>One message gets things moving.</h2>
      </div>
      <ol className="steps-grid">
        {steps.map((step, index) => (
          <li className="step-card" key={step}>
            <span className="step-number">0{index + 1}</span>
            <h3>{step}</h3>
            <p>{index === 2 ? "Our team will confirm availability and next steps with you." : "Browse the categories and select the service that fits your need."}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function AboutBlock({ site }) {
  const about = site.sections?.find((section) => section.section_key === "about");
  if (!about) return null;

  return (
    <section className="brand-about page-container content-section" id="about">
      <div className="brand-about-label"><p className="eyebrow">A LITTLE ABOUT US</p><span aria-hidden="true">✳</span></div>
      <div>
        <h2>{about.title}</h2>
        {about.image_url && <img className="brand-about-image" src={about.image_url} alt={about.image_alt || ""} loading="lazy" />}
        <p className="preserve-lines">{about.body}</p>
      </div>
    </section>
  );
}

function PartnerBrands({ brands, site }) {
  return (
    <section className="repair-brands content-section" aria-labelledby="repair-brands-heading">
      <div className="page-container">
        <div className="section-heading section-heading-center">
          <p className="eyebrow">APPLIANCE SUPPORT</p>
          <h2 id="repair-brands-heading">Brands we repair.</h2>
          <p>Ask us about your appliance brand and model.</p>
        </div>
        {brands?.length ? (
          <div className="partner-brand-list">
            {brands.map((brand) => (
              <div className="partner-brand" key={brand.id || brand.name}>
                {brand.image_url ? <img src={brand.image_url} alt={brand.image_alt || brand.name} loading="lazy" /> : <span>{brand.name}</span>}
              </div>
            ))}
          </div>
        ) : (
          <div className="repair-brand-empty">
            <p>Tell us your appliance brand and model. Our team will confirm service availability.</p>
            <WhatsAppLink site={site} className="text-link">Ask about your brand <span aria-hidden="true">↗</span></WhatsAppLink>
          </div>
        )}
      </div>
    </section>
  );
}

function AlexaCategoryPage({ site, category, openSubcategory, onOpenSubcategory }) {
  const image = getCategoryImage(category);
  const visual = getCategoryVisual(category);
  const Icon = visual.icon;
  const relatedCategories = site.categories?.filter((item) => item.slug !== category.slug) || [];

  return (
    <div className="alexa-category-page">
      <section className="alexa-category-hero page-container">
        <div className="alexa-category-hero-copy">
          <a className="alexa-back-link" href={`/${site.slug}`}><FiArrowLeft aria-hidden="true" /> All Alexa services</a>
          <p className="eyebrow"><span className="eyebrow-dot" /> GH ALEXA · {category.name}</p>
          <h1>{category.name}<br /><span>at your doorstep.</span></h1>
          <p className="alexa-category-intro">{category.description || `Find ${category.name.toLowerCase()} services for your home in Hubballi–Dharwad. Browse the service groups and tell us what you need on WhatsApp.`}</p>
          <div className="alexa-category-facts">
            <span><FiCheck aria-hidden="true" /> Direct WhatsApp enquiry</span>
            <span><FiMapPin aria-hidden="true" /> Hubballi–Dharwad</span>
            <span><FiClock aria-hidden="true" /> Availability confirmed by our team</span>
          </div>
          <div className="hero-actions">
            <a className="button button-primary" href="#catalog">Browse service groups <FiArrowDown aria-hidden="true" /></a>
            <WhatsAppLink site={site} className="button button-secondary" message={`Hello, I would like to enquire about ${category.name} services in Hubballi–Dharwad.`}>
              Ask on WhatsApp <FiArrowUpRight aria-hidden="true" />
            </WhatsAppLink>
          </div>
        </div>
        <div className="alexa-category-hero-photo">
          {image ? <img src={image} alt={category.image_alt || visual.alt || category.name} /> : <Icon aria-hidden="true" />}
          <div className="alexa-category-photo-note"><span className="alexa-photo-icon"><Icon aria-hidden="true" /></span><span><small>GH ALEXA SERVICE</small><strong>{category.name}</strong></span></div>
        </div>
      </section>

      {category.subcategories?.length > 0 && (
        <section className="alexa-category-shortcuts page-container" aria-label={`Popular ${category.name} service groups`}>
          <div className="alexa-category-shortcuts-title"><p className="eyebrow">EXPLORE SERVICE GROUPS</p><span>{category.subcategories.length} groups</span></div>
          <div className="alexa-category-shortcuts-list">
            {category.subcategories.slice(0, 6).map((subcategory) => {
              const SubcategoryIcon = getCategoryVisual(category).icon;
              const target = `${category.slug}:${subcategory.slug}`;
              return (
                <a
                  href={`#subcategory-${category.slug}-${subcategory.slug}`}
                  className="alexa-category-shortcut"
                  key={subcategory.slug}
                  onClick={() => onOpenSubcategory(target)}
                >
                  <span><SubcategoryIcon aria-hidden="true" /></span>
                  <strong>{subcategory.name}</strong>
                  <FiArrowUpRight aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </section>
      )}

      <ServiceCatalog site={{ ...site, categories: [category] }} openSubcategory={openSubcategory} onOpenSubcategory={onOpenSubcategory} />

      <section className="alexa-category-assurance content-section">
        <div className="page-container">
          <div className="section-heading section-heading-center">
            <p className="eyebrow">A CLEAR, LOCAL PROCESS</p>
            <h2>Know what happens next.</h2>
            <p>Tell us about the service. Our team will confirm the details with you before anything is arranged.</p>
          </div>
          <div className="alexa-category-assurance-grid">
            <article><span><FiShield aria-hidden="true" /></span><h3>Clear service details</h3><p>Choose a service group and share the issue with our team.</p></article>
            <article><span><FiMapPin aria-hidden="true" /></span><h3>Local assistance</h3><p>Service enquiries are handled for Hubballi–Dharwad.</p></article>
            <article><span><FiCheck aria-hidden="true" /></span><h3>Confirm before visit</h3><p>Availability and next steps are confirmed over WhatsApp.</p></article>
          </div>
        </div>
      </section>

      {category.icon_key === "appliance" && (
        <PartnerBrands site={site} brands={site.partner_brands?.filter((brand) => brand.kind === "repair")} />
      )}

      {relatedCategories.length > 0 && (
        <section className="alexa-related-services page-container content-section">
          <div className="section-heading section-heading-split">
            <div><p className="eyebrow">MORE FROM GH ALEXA</p><h2>Explore another service area.</h2></div>
            <p>Choose another category to see its service groups and available services.</p>
          </div>
          <div className="alexa-related-service-list">
            {relatedCategories.map((item) => {
              const itemImage = getCategoryImage(item);
              const ItemIcon = getCategoryVisual(item).icon;
              return (
                <a href={`/${site.slug}/${item.slug}`} key={item.slug}>
                  {itemImage ? <img src={itemImage} alt="" loading="lazy" /> : <span><ItemIcon aria-hidden="true" /></span>}
                  <strong>{item.name}</strong><FiArrowUpRight aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function FranchiseBlock({ site }) {
  const section = site.sections?.find((item) => item.section_key === "franchise");
  return (
    <section className="franchise-section page-container content-section" id="franchise">
      <div className="franchise-card">
        <div>
          <p className="eyebrow">GROW WITH G&amp;H</p>
          <h2>{section?.title || "Become a Franchise Partner"}</h2>
          <p>{section?.body || "Contact our team to learn about joining the G&H service network."}</p>
        </div>
        <WhatsAppLink site={site} className="button button-light">Talk to our team <span aria-hidden="true">↗</span></WhatsAppLink>
      </div>
    </section>
  );
}

export default function BrandSitePage({ site, category = null, openSubcategory, onOpenSubcategory }) {
  const logo = brandLogo[site.slug];
  if (category) {
    return (
      <main className="brand-site-page">
        <AlexaCategoryPage site={site} category={category} openSubcategory={openSubcategory} onOpenSubcategory={onOpenSubcategory} />
      </main>
    );
  }

  return (
    <main className="brand-site-page">
      {site.slug === "alexa" ? (
        <section className="alexa-home-hero page-container">
          <AlexaBanner site={site} />
        </section>
      ) : (
        <section className="brand-hero page-container">
          <div className="brand-hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> {site.tagline || site.name}</p>
            <img className="brand-hero-logo" src={site.logo_url || logo} alt={site.logo_alt || site.name} />
            <h1>{site.hero_title}</h1>
            <p className="hero-lede">{site.hero_copy}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#catalog">Browse services <span aria-hidden="true">↓</span></a>
              <WhatsAppLink site={site} className="button button-secondary">Ask on WhatsApp <span aria-hidden="true">↗</span></WhatsAppLink>
            </div>
            <p className="service-area-note"><span aria-hidden="true">⌖</span> Serving Hubballi–Dharwad, Karnataka</p>
          </div>
          <HeroArtwork site={site} />
        </section>
      )}
      <div className="service-assurance-strip">
        <div className="page-container assurance-inner">
          <span>Direct WhatsApp enquiry</span><i />
          <span>Local customer support</span><i />
          <span>Clear next steps before booking</span>
        </div>
      </div>
      {site.slug === "alexa" && <AlexaServiceOverview categories={site.categories} site={site} />}
      {site.slug !== "alexa" && <ServiceCatalog site={site} openSubcategory={openSubcategory} onOpenSubcategory={onOpenSubcategory} />}
      {site.slug === "alexa" && <PartnerBrands site={site} brands={site.partner_brands?.filter((brand) => brand.kind === "repair")} />}
      <HowItWorks site={site} />
      <AboutBlock site={site} />
      <FranchiseBlock site={site} />
    </main>
  );
}
