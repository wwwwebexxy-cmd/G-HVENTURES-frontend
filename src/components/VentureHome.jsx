import { useEffect, useState } from "react";
import { FiArrowRight, FiArrowUpRight, FiHome, FiMail, FiMapPin, FiMessageCircle, FiMonitor, FiPhone } from "react-icons/fi";
import FloatingContact from "./FloatingContact.jsx";
import SiteFooter from "./SiteFooter.jsx";
import SiteHeader from "./SiteHeader.jsx";
import { getCategoryVisual } from "./serviceVisuals.js";
import OfficeMap from "./OfficeMap.jsx";
import { whatsappUrl } from "../whatsapp.js";

const brandCards = [
  { slug: "alexa", theme: "alexa-card" },
  { slug: "bharat", theme: "bharat-card" },
];

function accentVentures(value) {
  return (value || "").split(/(ventures)/i).map((part, index) =>
    /^ventures$/i.test(part) ? <span className="venture-gradient-text" key={index}>{part}</span> : part
  );
}

function VentureHeroShowcase({ site, brandSites }) {
  const slides = [site, brandSites.alexa, brandSites.bharat].filter(Boolean);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const selectedIndex = activeIndex % slides.length;
  const featuredSite = slides[selectedIndex];
  const isVentureSlide = featuredSite.slug === "gh-ventures";
  const highlights = isVentureSlide
    ? [
        { name: "Home services", href: "/alexa", icon: FiHome },
        { name: "Digital services", href: "/bharat", icon: FiMonitor },
        { name: "Local support", href: "#contact", icon: FiMapPin },
      ]
    : (featuredSite.categories || []).slice(0, 3).map((category) => ({
        name: category.name,
        href: featuredSite.slug === "alexa" ? `/alexa/${category.slug}` : `/bharat#category-${category.slug}`,
        image_url: category.image_url,
        icon: getCategoryVisual(category).icon,
      }));
  if (!highlights.length) {
    highlights.push({
      name: featuredSite.tagline || featuredSite.name,
      href: `/${featuredSite.slug}#catalog`,
      icon: featuredSite.slug === "alexa" ? FiHome : FiMonitor,
    });
  }
  const slideHref = isVentureSlide ? "#brands" : `/${featuredSite.slug}`;

  useEffect(() => {
    if (slides.length < 2 || isPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActiveIndex((index) => (index + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [slides.length, isPaused]);

  return (
    <div
      className="venture-hero-art"
      role="region"
      aria-roledescription="carousel"
      aria-label="G&H Ventures brands and services"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsPaused(false);
      }}
    >
      <div className="venture-art-ring ring-one" aria-hidden="true" />
      <div className="venture-art-ring ring-two" aria-hidden="true" />
      <div className="venture-showcase-slide" key={featuredSite.slug}>
        <p className="venture-showcase-kicker">{String(selectedIndex + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")} · {featuredSite.tagline || featuredSite.name}</p>
        <a className="venture-showcase-logo-link" href={slideHref} aria-label={`Explore ${featuredSite.name}`}>
          {featuredSite.logo_url
            ? <img className="venture-showcase-logo" src={featuredSite.logo_url} alt={featuredSite.logo_alt || featuredSite.name} loading="eager" />
            : <strong className="venture-showcase-wordmark">{featuredSite.name}</strong>}
        </a>
        <p className="venture-showcase-title">{featuredSite.hero_title || featuredSite.name}</p>
        <div className="venture-showcase-cards" role="group" aria-label={`${featuredSite.name} services`}>
          {highlights.map((highlight) => {
            const Icon = highlight.icon;
            return (
              <a className="venture-showcase-card" href={highlight.href} key={highlight.name}>
                {highlight.image_url
                  ? <img src={highlight.image_url} alt="" loading="lazy" />
                  : <Icon aria-hidden="true" />}
                <span>{highlight.name}</span>
                <FiArrowUpRight className="venture-showcase-card-arrow" aria-hidden="true" />
              </a>
            );
          })}
        </div>
      </div>
      {slides.length > 1 && (
        <div className="venture-showcase-controls" role="group" aria-label="Choose a brand">
          {slides.map((slide, index) => (
            <button
              className={selectedIndex === index ? "is-active" : ""}
              type="button"
              aria-label={`Show ${slide.name}`}
              aria-pressed={selectedIndex === index}
              key={slide.slug}
              onClick={() => setActiveIndex(index)}
            >
              <span>{slide.slug === "gh-ventures" ? "Ventures" : slide.slug === "alexa" ? "Alexa" : "Bharat"}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SiteSection({ section, className = "" }) {
  return (
    <article className={`venture-info-card ${className}`} id={section.section_key}>
      <p className="eyebrow">G&amp;H VENTURES</p>
      <h3>{section.title}</h3>
      <p className="preserve-lines">{section.body}</p>
    </article>
  );
}

function BrandCard({ brand, brandSite }) {
  if (!brandSite) return null;
  return (
    <a className={`brand-feature-card ${brand.theme}`} href={`/${brand.slug}`}>
      <div className="brand-feature-topline">
        <span className="brand-feature-label">{brandSite.tagline || brandSite.name}</span>
        <span className="brand-feature-arrow" aria-hidden="true"><FiArrowUpRight /></span>
      </div>
      {brandSite.logo_url ? <img src={brandSite.logo_url} alt={brandSite.logo_alt || brandSite.name} loading="lazy" /> : <strong className="brand-feature-name">{brandSite.name}</strong>}
      <div className="brand-feature-copy">
        <h2>{brandSite.hero_title || brandSite.name}</h2>
        <p>{brandSite.hero_copy || brandSite.tagline}</p>
        <span className="text-link">Explore {brandSite.name} <span aria-hidden="true"><FiArrowRight /></span></span>
      </div>
    </a>
  );
}

export default function VentureHome({ site, brandSites }) {
  const heroTitle = site.hero_title?.trim();
  const sections = site.sections || [];
  const about = sections.find((section) => section.section_key === "about");
  const vision = sections.find((section) => section.section_key === "vision");
  const mission = sections.find((section) => section.section_key === "mission");
  const policies = sections.filter((section) => [
    "privacy-policy",
    "terms-conditions",
    "cancellation-refund",
    "warranty-policy",
  ].includes(section.section_key));
  const enquiryUrl = whatsappUrl(site, "Hello, I would like to enquire about G&H VENTURES.");

  return (
    <div className="app-shell venture-home">
      <SiteHeader site={site} brandSites={brandSites} />
      <main>
        <section className="venture-hero page-container">
          <div className="venture-hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> {site.tagline || site.name}</p>
            <h1>
              {heroTitle && !/g\s*&\s*h\s+ventures/i.test(heroTitle) && <span className="venture-hero-brand-name">{accentVentures(site.name)}</span>}
              <span className="venture-hero-headline">{accentVentures(heroTitle || site.name)}</span>
            </h1>
            <p className="hero-lede">{site.hero_copy}</p>
            <div className="hero-actions">
              {brandCards.map(({ slug }) => {
                const brandSite = brandSites[slug];
                return brandSite ? <a className={`button ${slug === "alexa" ? "button-primary" : "button-secondary"}`} href={`/${slug}`} key={slug}>Explore {brandSite.name} <FiArrowRight aria-hidden="true" /></a> : null;
              })}
            </div>
            {site.office_address && <div className="venture-promise"><FiMapPin aria-hidden="true" /> {site.office_address}</div>}
          </div>
          <VentureHeroShowcase site={site} brandSites={brandSites} />
        </section>

        <section className="brand-choice-section page-container" id="brands" aria-labelledby="choose-brand-title">
          <div className="section-heading section-heading-split">
            <div>
              <p className="eyebrow">OUR BRANDS</p>
              <h2 id="choose-brand-title">Choose where to start.</h2>
            </div>
            <p>Two focused service experiences, brought together by G&amp;H VENTURES.</p>
          </div>
          <div className="brand-feature-grid">
            {brandCards.map((brand) => <BrandCard brand={brand} brandSite={brandSites[brand.slug]} key={brand.slug} />)}
          </div>
        </section>

        {about && (
          <section className="venture-about-section page-container">
            <div className="venture-about-kicker">
              <p className="eyebrow">ABOUT THE VENTURE</p>
              <span className="about-accent" aria-hidden="true">G<span>&amp;</span>H</span>
            </div>
            <div className="venture-about-content">
              <h2>{about.title}</h2>
              {about.image_url && <img className="venture-about-image" src={about.image_url} alt={about.image_alt || ""} loading="lazy" />}
              <p className="preserve-lines">{about.body}</p>
              <div className="vision-mission-grid">
                {vision && <SiteSection section={vision} />}
                {mission && <SiteSection section={mission} />}
              </div>
            </div>
          </section>
        )}

        {policies.length > 0 && (
          <section className="policies-section page-container" aria-labelledby="policies-heading">
            <div className="section-heading">
              <p className="eyebrow">INFORMATION</p>
              <h2 id="policies-heading">Clear service policies.</h2>
            </div>
            <div className="policy-grid">
              {policies.map((policy) => <SiteSection section={policy} className="policy-card" key={policy.section_key} />)}
            </div>
          </section>
        )}
        <section className="venture-contact-section" id="contact" aria-labelledby="venture-contact-title">
          <div className="page-container">
            <p className="eyebrow">CONTACT US</p>
            <h2 id="venture-contact-title">Get in touch with G&amp;H VENTURES.</h2>
            <div className="venture-contact-layout">
              <OfficeMap brandName="G&H VENTURES" />
              <div className="venture-contact-details">
                {site.office_address && <p><FiMapPin aria-hidden="true" />{site.office_address}</p>}
                {site.phone && <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`}><FiPhone aria-hidden="true" />{site.phone}</a>}
                {site.email && <a href={`mailto:${site.email}`}><FiMail aria-hidden="true" />{site.email}</a>}
                {enquiryUrl && <a className="button button-primary" href={enquiryUrl} target="_blank" rel="noreferrer"><FiMessageCircle aria-hidden="true" /> Enquire on WhatsApp</a>}
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter site={site} brandSites={brandSites} />
      <FloatingContact site={site} />
    </div>
  );
}
