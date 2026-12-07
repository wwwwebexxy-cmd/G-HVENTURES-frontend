import { previewSites } from "../previewData.js";
import { FiArrowRight, FiArrowUpRight, FiHome, FiMapPin, FiMonitor } from "react-icons/fi";
import FloatingContact from "./FloatingContact.jsx";
import SiteFooter from "./SiteFooter.jsx";
import SiteHeader from "./SiteHeader.jsx";

const brandCards = [
  {
    slug: "alexa",
    logo: "/brands/alexa.png",
    alt: "GH Alexa Home Appliances",
    label: "HOME & APPLIANCE SERVICES",
    title: "Care for the things that make a home.",
    copy: "Appliance care, beauty care, home care and handyman services, all one message away.",
    action: "Explore Alexa services",
    theme: "alexa-card",
  },
  {
    slug: "bharat",
    logo: "/brands/bharat.png",
    alt: "GH Bharat Digital Point",
    label: "DIGITAL SERVICES",
    title: "A helpful point for everyday digital needs.",
    copy: "Local assistance for digital services, forms and everyday online enquiries.",
    action: "Explore Bharat services",
    theme: "bharat-card",
  },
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
  return (
    <a className={`brand-feature-card ${brand.theme}`} href={`/${brand.slug}`}>
      <div className="brand-feature-topline">
        <span className="brand-feature-label">{brand.label}</span>
        <span className="brand-feature-arrow" aria-hidden="true"><FiArrowUpRight /></span>
      </div>
      <img src={brandSite?.logo_url || brand.logo} alt={brandSite?.logo_alt || brand.alt} loading="lazy" />
      <div className="brand-feature-copy">
        <h2>{brand.title}</h2>
        <p>{brand.copy}</p>
        <span className="text-link">{brand.action} <span aria-hidden="true"><FiArrowRight /></span></span>
      </div>
    </a>
  );
}

export default function VentureHome({ site = previewSites["gh-ventures"], brandSites = previewSites }) {
  const sections = site.sections?.length ? site.sections : previewSites["gh-ventures"].sections;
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
            <p className="eyebrow"><span className="eyebrow-dot" /> HUBBALLI–DHARWAD · G&amp;H VENTURES</p>
            <h1>Helpful services.<br /><em>Closer to home.</em></h1>
            <p className="hero-lede">A single home for home services and digital assistance. Choose the brand that fits your need.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="/alexa">Explore Alexa <FiArrowRight aria-hidden="true" /></a>
              <a className="button button-secondary" href="/bharat">Explore Bharat <FiArrowRight aria-hidden="true" /></a>
            </div>
            <div className="venture-promise">Convenient, reliable and affordable solutions under one roof.</div>
          </div>
          <div className="venture-hero-art" aria-label="G&H VENTURES brings home and digital services together">
            <div className="venture-art-ring ring-one" />
            <div className="venture-art-ring ring-two" />
            <img className="venture-hero-logo" src={site.logo_url || "/brands/gh-ventures.png"} alt={site.logo_alt || "G&H VENTURES"} />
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
