import { useEffect, useState } from "react";
import {
  FiArrowDown,
  FiArrowRight,
  FiArrowUpRight,
  FiCheckCircle,
  FiMail,
  FiMapPin,
  FiMenu,
  FiMessageCircle,
  FiPhone,
  FiX,
} from "react-icons/fi";
import { whatsappUrl } from "../whatsapp.js";
import { getCategoryImage, getCategoryVisual } from "./serviceVisuals.js";
import FloatingContact from "./FloatingContact.jsx";
import SiteFooter from "./SiteFooter.jsx";
import "../bharat-home.css";

const HERO_IMAGE = "/images/generated/bharat/digital-center-hero.png";

function BharatSiteHeader({ site, activeSection = "home" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    ["Home", "home"],
    ["About", "about"],
    ["Services", "services"],
    ["Contact Us", "contact"],
  ];

  return (
    <header className="bharat-site-header">
      <div className="bharat-header-inner page-container">
        <a className="bharat-logo" href="/bharat#home" aria-label="GH Bharat Digital Point home">
          <img src={site.logo_url || "/brands/bharat.png"} alt={site.logo_alt || site.name} />
        </a>
        <button
          className="bharat-menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="bharat-site-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
        </button>
        <nav id="bharat-site-nav" className={`bharat-site-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
          {links.map(([label, id]) => (
            <a
              key={id}
              href={id === "services" ? "/bharat/services" : `/bharat#${id}`}
              className={activeSection === id ? "is-active" : ""}
              aria-current={activeSection === id ? "location" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

function HeroVisual({ categories }) {
  const slides = [
    { image: HERO_IMAGE, alt: "A local digital service professional guiding a customer", label: "Local digital support" },
    ...categories.filter((category) => getCategoryImage(category)).slice(0, 3).map((category) => ({
      image: getCategoryImage(category),
      alt: category.image_alt || category.name,
      label: category.name,
    })),
  ];
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const activeSlide = slides[activeIndex % slides.length];

  useEffect(() => {
    if (slides.length < 2 || isPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActiveIndex((index) => (index + 1) % slides.length);
    }, 5600);
    return () => window.clearInterval(timer);
  }, [slides.length, isPaused]);

  return (
    <div
      className="bharat-hero-visual"
      role="region"
      aria-roledescription="carousel"
      aria-label="Digital Point service highlights"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsPaused(false);
      }}
    >
      <div className="bharat-hero-glow" aria-hidden="true" />
      <figure className="bharat-hero-photo" key={`${activeSlide.image}-${activeIndex}`}>
        <img src={activeSlide.image} alt={activeSlide.alt} fetchPriority={activeIndex === 0 ? "high" : "auto"} />
        <figcaption><span className="bharat-live-dot" /> {activeSlide.label}</figcaption>
      </figure>
      <div className="bharat-hero-stamp" aria-hidden="true"><span>YOUR</span><strong>LOCAL<br />DIGITAL<br />POINT</strong></div>
      {slides.length > 1 && (
        <div className="bharat-hero-dots" role="group" aria-label="Choose a service highlight">
          {slides.map((slide, index) => (
            <button
              key={`${slide.label}-${index}`}
              className={activeIndex === index ? "is-active" : ""}
              type="button"
              aria-label={`Show ${slide.label}`}
              aria-pressed={activeIndex === index}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function BharatServiceCard({ category, index }) {
  const image = getCategoryImage(category);
  const Icon = getCategoryVisual(category).icon;
  return (
    <a className="bharat-service-card" href={`/bharat/services#service-area-${category.slug}`}>
      <span className="bharat-service-image">
        {image ? <img src={image} alt={category.image_alt || category.name} loading="lazy" /> : <Icon aria-hidden="true" />}
        <span className="bharat-service-number">{String(index + 1).padStart(2, "0")}</span>
      </span>
      <span className="bharat-service-copy">
        <strong>{category.name}</strong>
        {category.description && <span>{category.description}</span>}
        <span className="bharat-service-link">Explore services <FiArrowUpRight aria-hidden="true" /></span>
      </span>
    </a>
  );
}

function ContactCard({ href, icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <a className="bharat-contact-card" href={href}>
      <span className="bharat-contact-icon"><Icon aria-hidden="true" /></span>
      <span><small>{label}</small><strong>{value}</strong></span>
      <FiArrowUpRight className="bharat-contact-arrow" aria-hidden="true" />
    </a>
  );
}

export function BharatPageHeader({ site, activeSection }) {
  return <BharatSiteHeader site={site} activeSection={activeSection} />;
}

export default function BharatHome({ site, initialSection = "home" }) {
  const categories = site.categories || [];
  const about = site.sections?.find((section) => section.section_key === "about");
  const contactMessage = whatsappUrl(site, "Hello, I would like to know more about GH Bharat Digital Point.");
  const feedbackMessage = whatsappUrl(site, "Hello, I would like to share feedback about GH Bharat Digital Point.");
  const phone = (site.phone || "").replace(/\s+/g, "");

  useEffect(() => {
    if (initialSection === "home") return;
    window.requestAnimationFrame(() => document.getElementById(initialSection)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, [initialSection]);

  return (
    <div className="app-shell brand-bharat bharat-redesign">
      <BharatSiteHeader site={site} activeSection={initialSection} />
      <main>
        <section className="bharat-hero" id="home" aria-labelledby="bharat-hero-title">
          <HeroVisual categories={categories} />
          <div className="bharat-hero-inner page-container">
            <div className="bharat-hero-copy">
              <p className="bharat-eyebrow"><span /> GH BHARAT DIGITAL POINT</p>
              <h1 id="bharat-hero-title">{site.hero_title || "Digital services, made accessible."}</h1>
              <p className="bharat-hero-lede">{site.hero_copy || "Get convenient assistance with everyday digital service needs."}</p>
              <div className="bharat-hero-actions">
                <a className="bharat-button bharat-button-primary" href="/bharat/services">Explore services <FiArrowRight aria-hidden="true" /></a>
                {contactMessage && <a className="bharat-button bharat-button-light" href={contactMessage} target="_blank" rel="noreferrer"><FiMessageCircle aria-hidden="true" /> Talk to our team</a>}
              </div>
              {site.office_address && <p className="bharat-hero-location"><FiMapPin aria-hidden="true" /> {site.office_address}</p>}
              <a className="bharat-scroll-link" href="#about">Discover more <FiArrowDown aria-hidden="true" /></a>
            </div>
          </div>
        </section>

        <section className="bharat-facts" aria-label="Digital Point highlights">
          <div className="bharat-facts-inner page-container">
            <div><span className="bharat-facts-mark"><FiCheckCircle aria-hidden="true" /></span><strong>{categories.length || "Everyday"}</strong><small>{categories.length ? "service areas" : "digital services"}</small></div>
            <span className="bharat-facts-divider" aria-hidden="true" />
            <div><span className="bharat-facts-mark"><FiMapPin aria-hidden="true" /></span><strong>Local</strong><small>help in Hubballi–Dharwad</small></div>
            <span className="bharat-facts-divider" aria-hidden="true" />
            <div><span className="bharat-facts-mark"><FiMessageCircle aria-hidden="true" /></span><strong>One point</strong><small>to get started</small></div>
          </div>
        </section>

        {about && (
          <section className="bharat-about page-container" id="about" aria-labelledby="bharat-about-title">
            <div className="bharat-about-art">
              <img src={categories[0] ? getCategoryImage(categories[0]) || HERO_IMAGE : HERO_IMAGE} alt="A local digital service professional helping a customer" loading="lazy" />
              <span className="bharat-about-art-label"><span>GH</span><strong>Here to help<br />you get started.</strong></span>
            </div>
            <div className="bharat-about-copy">
              <p className="bharat-eyebrow"><span /> ABOUT US</p>
              <h2 id="bharat-about-title">{about.title || "A local point for everyday digital help."}</h2>
              <p>{about.body}</p>
              <a className="bharat-text-link" href="#contact">Meet your local support team <FiArrowRight aria-hidden="true" /></a>
              <div className="bharat-about-values">
                <span><FiCheckCircle aria-hidden="true" /> Personal guidance</span>
                <span><FiCheckCircle aria-hidden="true" /> Everyday digital needs</span>
                <span><FiCheckCircle aria-hidden="true" /> One familiar place to ask</span>
              </div>
            </div>
          </section>
        )}

        <section className="bharat-services" id="services" aria-labelledby="bharat-services-title">
          <div className="page-container">
            <div className="bharat-section-heading">
              <div><p className="bharat-eyebrow"><span /> OUR SERVICES</p><h2 id="bharat-services-title">Many everyday services.<br /><em>One helpful place.</em></h2></div>
              <div className="bharat-services-heading-action"><p>Browse the services available through GH Bharat Digital Point and ask our team about the next step.</p><a className="bharat-text-link" href="/bharat/services">View all services <FiArrowRight aria-hidden="true" /></a></div>
            </div>
            {categories.length ? (
              <div className="bharat-service-grid">{categories.map((category, index) => <BharatServiceCard category={category} index={index} key={category.slug} />)}</div>
            ) : <p className="bharat-empty-services">Services are being added. Contact our team for assistance.</p>}
          </div>
        </section>

        <section className="bharat-clients page-container" id="clients" aria-labelledby="bharat-clients-title">
          <div className="bharat-clients-photo"><img src="/images/generated/bharat/digital-point.webp" alt="A local service professional helping a customer" loading="lazy" /><span>GH BHARAT DIGITAL POINT</span></div>
          <div className="bharat-clients-content">
            <p className="bharat-eyebrow"><span /> HAPPY CLIENTS</p>
            <h2 id="bharat-clients-title">A little guidance can make a big difference.</h2>
            <p>Every visit starts with a question. Our team is here to make everyday digital service needs easier to understand and access.</p>
            <div className="bharat-feedback-note"><span className="bharat-quote-mark" aria-hidden="true">“</span><div><strong>Your experience matters.</strong><small>Used our services? Tell us how we can make your next visit even better.</small></div></div>
            {feedbackMessage && <a className="bharat-text-link" href={feedbackMessage} target="_blank" rel="noreferrer">Share your experience <FiArrowRight aria-hidden="true" /></a>}
          </div>
        </section>

        <section className="bharat-contact" id="contact" aria-labelledby="bharat-contact-title">
          <div className="page-container">
            <div className="bharat-contact-heading"><p className="bharat-eyebrow"><span /> CONTACT US</p><h2 id="bharat-contact-title">Need a hand getting started?</h2><p>Tell us what you need. Our team will help you find the right service and confirm the details.</p></div>
            <div className="bharat-contact-grid">
              {contactMessage && <ContactCard href={contactMessage} icon={FiMessageCircle} label="WHATSAPP" value="Chat with our team" />}
              {site.phone && <ContactCard href={`tel:${phone}`} icon={FiPhone} label="CALL US" value={site.phone} />}
              {site.email && <ContactCard href={`mailto:${site.email}`} icon={FiMail} label="EMAIL" value={site.email} />}
              {site.office_address && <ContactCard href={`https://maps.google.com/?q=${encodeURIComponent(site.office_address)}`} icon={FiMapPin} label="VISIT" value={site.office_address} />}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter site={site} />
      <FloatingContact site={site} showCall={false} />
    </div>
  );
}
