import { useEffect } from "react";
import { FiArrowDown, FiArrowRight, FiArrowUpRight, FiCheck, FiMessageCircle } from "react-icons/fi";
import { serviceWhatsAppUrl } from "../whatsapp.js";
import { getCategoryImage, getCategoryVisual } from "./serviceVisuals.js";
import { BharatPageHeader, BharatServiceCard } from "./BharatHome.jsx";
import FloatingContact from "./FloatingContact.jsx";
import SiteFooter from "./SiteFooter.jsx";

function ServiceGroupPanel({ site, group, parents = [], depth = 0 }) {
  const path = [...parents, group];
  const groupKey = path.map((node) => node.slug).join("--");
  const services = group.services || [];
  const children = group.children || [];

  return (
    <article className={`bharat-service-group-panel${depth ? " is-nested" : ""}`} key={groupKey}>
      <header className="bharat-service-group-heading">
        <span>{String(depth + 1).padStart(2, "0")}</span>
        <div><h3>{group.name}</h3>{group.description && <p>{group.description}</p>}</div>
      </header>
      {services.length > 0 && (
        <ul className="bharat-service-options">
          {services.map((service) => {
            const enquiry = serviceWhatsAppUrl(site, service, path);
            return (
              <li key={service.slug || service.title}>
                {enquiry
                  ? <a href={enquiry} target="_blank" rel="noreferrer"><span><FiCheck aria-hidden="true" />{service.title}</span><FiMessageCircle aria-hidden="true" /></a>
                  : <span className="bharat-service-option-static"><FiCheck aria-hidden="true" />{service.title}</span>}
              </li>
            );
          })}
        </ul>
      )}
      {children.length > 0 && (
        <div className="bharat-nested-service-groups">
          {children.map((child) => <ServiceGroupPanel key={child.slug} site={site} group={child} parents={path} depth={depth + 1} />)}
        </div>
      )}
      {!services.length && !children.length && <p className="bharat-group-enquire-note">Ask our team about available options.</p>}
    </article>
  );
}

function ServiceArea({ site, category, index }) {
  const image = getCategoryImage(category);
  const Icon = getCategoryVisual(category).icon;
  const groups = category.subcategories || [];

  return (
    <section className="bharat-service-area" id={`service-area-${category.slug}`} aria-labelledby={`service-area-title-${category.slug}`}>
      <header className="bharat-service-area-heading">
        <span className="bharat-service-area-image">{image ? <img src={image} alt={category.image_alt || category.name} loading="lazy" /> : <Icon aria-hidden="true" />}</span>
        <div className="bharat-service-area-title">
          <p className="bharat-eyebrow"><span /> SERVICE AREA {String(index + 1).padStart(2, "0")}</p>
          <h2 id={`service-area-title-${category.slug}`}>{category.name}</h2>
          {category.description && <p>{category.description}</p>}
        </div>
        <a className="bharat-service-area-top" href="#service-directory">All service areas <FiArrowUpRight aria-hidden="true" /></a>
      </header>
      {groups.length > 0
        ? <div className="bharat-service-groups-grid">{groups.map((group) => <ServiceGroupPanel key={group.slug} site={site} group={group} />)}</div>
        : <p className="bharat-empty-services">Service options are being added. Contact our team for help.</p>}
    </section>
  );
}

export default function BharatServicesPage({ site, brandSites }) {
  const categories = site.categories || [];

  useEffect(() => {
    const scrollToHash = () => {
      const id = window.location.hash.slice(1);
      if (!id) return;
      window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    };
    scrollToHash();
    window.addEventListener("hashchange", scrollToHash);
    return () => window.removeEventListener("hashchange", scrollToHash);
  }, []);

  return (
    <div className="app-shell brand-bharat bharat-redesign bharat-services-page">
      <BharatPageHeader site={site} brandSites={brandSites} activeSection="services" />
      <main>
        <section className="bharat-services-page-hero">
          <div className="page-container bharat-services-page-hero-inner">
            <nav className="bharat-page-breadcrumbs" aria-label="Breadcrumb"><a href="/bharat#home">Home</a><span aria-hidden="true">/</span><span aria-current="page">Services</span></nav>
            <p className="bharat-eyebrow"><span /> GH BHARAT DIGITAL POINT</p>
            <h1>Explore our services.</h1>
            <p>Browse the service areas and options available through your local Digital Point. Select a service to ask our team about the details.</p>
            <a className="bharat-services-page-scroll" href="#service-directory">Browse service areas <FiArrowDown aria-hidden="true" /></a>
            <div className="bharat-services-page-count"><strong>{categories.length}</strong><span>service areas<br />to explore</span></div>
          </div>
        </section>

        <section className="page-container bharat-services-directory" id="service-directory" aria-labelledby="service-directory-title">
          <div className="bharat-section-heading">
            <div><p className="bharat-eyebrow"><span /> SERVICE DIRECTORY</p><h2 id="service-directory-title">Find the help you need.</h2></div>
            <a className="bharat-text-link" href="/bharat#contact">Ask our team <FiArrowRight aria-hidden="true" /></a>
          </div>
          {categories.length > 0 ? (
            <>
              <div className="bharat-service-grid bharat-services-jump-grid">
                {categories.map((category, index) => <BharatServiceCard category={category} index={index} key={category.slug} />)}
              </div>
              <div className="bharat-services-detail-list">
                {categories.map((category, index) => <ServiceArea site={site} category={category} index={index} key={category.slug} />)}
              </div>
            </>
          ) : <p className="bharat-empty-services">Services are being added. Contact our team for assistance.</p>}
        </section>

        <section className="bharat-services-contact-cta">
          <div className="page-container"><div><p className="bharat-eyebrow"><span /> NEED HELP CHOOSING?</p><h2>We’ll help you find the right service.</h2><p>Share what you need, and our team can guide you to the right service area.</p></div><a className="bharat-button bharat-button-primary" href="/bharat#contact">Contact us <FiArrowRight aria-hidden="true" /></a></div>
        </section>
      </main>
      <SiteFooter site={site} brandSites={brandSites} />
      <FloatingContact site={site} showCall={false} />
    </div>
  );
}
