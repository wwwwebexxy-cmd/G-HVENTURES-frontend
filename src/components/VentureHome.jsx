import { FiArrowRight, FiArrowUpRight, FiHome, FiMapPin, FiMonitor } from "react-icons/fi";
import FloatingContact from "./FloatingContact.jsx";
import SiteFooter from "./SiteFooter.jsx";
import SiteHeader from "./SiteHeader.jsx";

const brandCards = [
  { slug: "alexa", theme: "alexa-card" },
  { slug: "bharat", theme: "bharat-card" },
];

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

  return (
    <div className="app-shell venture-home">
      <SiteHeader site={site} brandSites={brandSites} />
      <main>
        <section className="venture-hero page-container">
          <div className="venture-hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> {site.tagline || site.name}</p>
            <h1>{site.hero_title || site.name}</h1>
            <p className="hero-lede">{site.hero_copy}</p>
            <div className="hero-actions">
              {brandCards.map(({ slug }) => {
                const brandSite = brandSites[slug];
                return brandSite ? <a className={`button ${slug === "alexa" ? "button-primary" : "button-secondary"}`} href={`/${slug}`} key={slug}>Explore {brandSite.name} <FiArrowRight aria-hidden="true" /></a> : null;
              })}
            </div>
            {site.office_address && <div className="venture-promise"><FiMapPin aria-hidden="true" /> {site.office_address}</div>}
          </div>
          <div className="venture-hero-art" aria-label="G&H VENTURES brings home and digital services together">
            <div className="venture-art-ring ring-one" />
            <div className="venture-art-ring ring-two" />
            {site.logo_url ? <img className="venture-hero-logo" src={site.logo_url} alt={site.logo_alt || site.name} /> : <span className="venture-hero-wordmark">{site.name}</span>}
            <div className="floating-label label-home"><span><FiHome aria-hidden="true" /></span> Home services</div>
            <div className="floating-label label-digital"><span><FiMonitor aria-hidden="true" /></span> Digital services</div>
            <div className="floating-label label-local"><span><FiMapPin aria-hidden="true" /></span> Local support</div>
          </div>
        </section>

        <section className="brand-choice-section page-container" aria-labelledby="choose-brand-title">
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
      </main>
      <SiteFooter site={site} />
      <FloatingContact site={site} />
    </div>
  );
}
