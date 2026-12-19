import { FiArrowLeft, FiArrowUpRight, FiCheck, FiClock, FiMapPin, FiMessageCircle, FiShield } from "react-icons/fi";
import { serviceDetailPath, subcategoryAnchor } from "../catalogTree.js";
import { getCategoryVisual, getSubcategoryIcon } from "./serviceVisuals.js";
import { serviceWhatsAppUrl } from "../whatsapp.js";

export function textLines(value) {
  return (value || "").split(/\r?\n/).map((line) => line.trim().replace(/^[-*•\d.)\s]+/, "")).filter(Boolean);
}

export function ServiceProcess({ section }) {
  const steps = section?.body ? textLines(section.body) : [
    "Choose the service that matches your requirement.",
    "Share the service name and details with our team on WhatsApp.",
    "Confirm availability, timing and next steps with our team.",
  ];

  return (
    <section className="service-detail-info-card" aria-labelledby="service-process-heading">
      <p className="eyebrow">SERVICE PROCESS</p>
      <h2 id="service-process-heading">{section?.title || "How the service works"}</h2>
      <ol className="service-detail-process-list">
        {steps.map((step, index) => <li key={`${step}-${index}`}><span>0{index + 1}</span><p>{step}</p></li>)}
      </ol>
    </section>
  );
}

export function WhyChooseUs({ section }) {
  const reasons = section?.body ? textLines(section.body) : [
    "Clear service details before you enquire.",
    "Direct communication with the G&H Alexa team.",
    "Availability and next steps confirmed before a visit.",
  ];
  const icons = [FiShield, FiMapPin, FiCheck];

  return (
    <section className="service-detail-info-card" aria-labelledby="service-why-heading">
      <p className="eyebrow">GH ALEXA</p>
      <h2 id="service-why-heading">{section?.title || "Why choose us"}</h2>
      <ul className="service-detail-reasons">
        {reasons.map((reason, index) => {
          const Icon = icons[index % icons.length];
          return <li key={`${reason}-${index}`}><span><Icon aria-hidden="true" /></span><p>{reason}</p></li>;
        })}
      </ul>
    </section>
  );
}

export default function ServiceDetailPage({ site, serviceRoute }) {
  const { category, path, service } = serviceRoute;
  const categoryVisual = getCategoryVisual(category);
  const ServiceIcon = getSubcategoryIcon(service.title) || categoryVisual.icon;
  const whatsappHref = serviceWhatsAppUrl(site, service, path);
  const whySection = site.sections?.find((item) => item.section_key === "why-choose-us");
  const processSection = site.sections?.find((item) => item.section_key === "service-process");
  const details = textLines(service.detail_points);
  const categoryHref = `/${site.slug}/${category.slug}`;
  const subcategoryHref = `${categoryHref}#${subcategoryAnchor(category.slug, path)}`;
  const relatedServices = (path.at(-1)?.services || []).filter((item) => item.slug !== service.slug);
  const featureBanner = category.banners?.find((banner) => banner.image_url) || null;

  return (
    <main className="service-detail-page page-container" data-category={category.slug}>
      <nav className="service-detail-breadcrumbs" aria-label="Breadcrumb">
        <a href={categoryHref}><FiArrowLeft aria-hidden="true" /> {category.name}</a>
        {path.map((node, index) => (
          <a href={`${categoryHref}#${subcategoryAnchor(category.slug, path.slice(0, index + 1))}`} key={node.slug}>{node.name}</a>
        ))}
        <span aria-current="page">{service.title}</span>
      </nav>

      <div className="service-detail-layout">
        <aside className="service-detail-sidebar" aria-label={`${category.name} service groups`}>
          <div className="service-detail-sticky-panel service-detail-group-panel">
            <p className="eyebrow">{category.name}</p><h2>Explore services</h2>
            <nav className="service-detail-group-links" aria-label="Service groups">
              {(category.subcategories || []).map((node) => (
                <a className={path[0]?.slug === node.slug ? "is-active" : ""} href={`${categoryHref}#${subcategoryAnchor(category.slug, [node])}`} key={node.slug}>
                  {node.name}<FiArrowUpRight aria-hidden="true" />
                </a>
              ))}
            </nav>
            {path.at(-1)?.services?.length > 1 && <div className="service-detail-sibling-links"><strong>{path.at(-1).name}</strong>{path.at(-1).services.map((item) => <a className={item.slug === service.slug ? "is-active" : ""} href={serviceDetailPath(site.slug, category.slug, path, item.slug)} key={item.slug}>{item.title}</a>)}</div>}
          </div>
        </aside>

        <div className="service-detail-center">
          {featureBanner && <a className="service-detail-feature-banner" href={featureBanner.button_url || categoryHref}><img src={featureBanner.image_url} alt={featureBanner.image_alt || featureBanner.title} /><span>{featureBanner.title}</span></a>}
          <section className="service-detail-hero">
            <div className="service-detail-copy">
              <p className="eyebrow"><span className="eyebrow-dot" /> GH ALEXA · {category.name}</p>
              <p className="service-detail-kicker">{path.map((node) => node.name).join(" / ")}</p>
              <h1>{service.title}</h1>
              {service.description && <p className="service-detail-description">{service.description}</p>}
              {details.length > 0 && <ul className="service-detail-points">{details.map((detail, index) => <li key={`${detail}-${index}`}><FiCheck aria-hidden="true" />{detail}</li>)}</ul>}
              <div className="service-detail-meta"><span><FiMapPin aria-hidden="true" /> Hubballi–Dharwad</span><span><FiClock aria-hidden="true" /> Timing confirmed on enquiry</span></div>
              {service.price && <p className="service-detail-price">From ₹{Number(service.price).toLocaleString("en-IN")}</p>}
            </div>
            <figure className="service-detail-image-wrap">
              {service.image_url ? <img src={service.image_url} alt={service.image_alt || service.title} /> : <ServiceIcon aria-hidden="true" />}
            </figure>
            {whatsappHref && <a className="whatsapp-cta service-detail-whatsapp" href={whatsappHref} target="_blank" rel="noreferrer"><FiMessageCircle aria-hidden="true" /> Enquire about {service.title} on WhatsApp <FiArrowUpRight aria-hidden="true" /></a>}
            <a className="service-detail-back" href={subcategoryHref}>Back to {path.at(-1)?.name || category.name}</a>
          </section>
          {relatedServices.length > 0 && <section className="service-detail-related" aria-labelledby="related-service-heading"><h2 id="related-service-heading">More from {path.at(-1).name}</h2><div>{relatedServices.map((item) => <a href={serviceDetailPath(site.slug, category.slug, path, item.slug)} key={item.slug}>{item.image_url ? <img src={item.image_url} alt={item.image_alt || item.title} loading="lazy" /> : <ServiceIcon aria-hidden="true" />}<span>{item.title}</span><FiArrowUpRight aria-hidden="true" /></a>)}</div></section>}
        </div>

        <aside className="service-detail-right" aria-label="Enquiry and service information">
          <div className="service-detail-sticky-panel service-detail-right-stack">
            <div className="service-detail-enquiry-card"><p className="eyebrow">DIRECT ENQUIRY</p><h2>{service.title}</h2><p>Share this service with the GH Alexa team. We will confirm availability and the next steps.</p>{service.price && <strong>From ₹{Number(service.price).toLocaleString("en-IN")}</strong>}{whatsappHref && <a className="whatsapp-cta" href={whatsappHref} target="_blank" rel="noreferrer"><FiMessageCircle aria-hidden="true" /> Enquire on WhatsApp</a>}</div>
            <WhyChooseUs section={whySection} />
            <ServiceProcess section={processSection} />
          </div>
        </aside>
      </div>
    </main>
  );
}
