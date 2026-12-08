import { FiArrowLeft, FiArrowUpRight, FiCheck, FiClock, FiMapPin, FiShield } from "react-icons/fi";
import { subcategoryAnchor } from "../catalogTree.js";
import { getCategoryVisual, getSubcategoryIcon } from "./serviceVisuals.js";
import { serviceWhatsAppUrl } from "../whatsapp.js";

function textLines(value) {
  return (value || "").split(/\r?\n/).map((line) => line.trim().replace(/^[-*•\d.)\s]+/, "")).filter(Boolean);
}

function ServiceProcess({ section }) {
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

function WhyChooseUs({ section }) {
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

  return (
    <main className="service-detail-page page-container">
      <nav className="service-detail-breadcrumbs" aria-label="Breadcrumb">
        <a href={categoryHref}><FiArrowLeft aria-hidden="true" /> {category.name}</a>
        {path.map((node, index) => (
          <a href={`${categoryHref}#${subcategoryAnchor(category.slug, path.slice(0, index + 1))}`} key={node.slug}>{node.name}</a>
        ))}
        <span aria-current="page">{service.title}</span>
      </nav>

      <section className="service-detail-hero">
        <div className="service-detail-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> GH ALEXA · {category.name}</p>
          <p className="service-detail-kicker">{path.map((node) => node.name).join(" / ")}</p>
          <h1>{service.title}</h1>
          {service.description && <p className="service-detail-description">{service.description}</p>}
          {details.length > 0 && (
            <ul className="service-detail-points">
              {details.map((detail, index) => <li key={`${detail}-${index}`}><FiCheck aria-hidden="true" />{detail}</li>)}
            </ul>
          )}
          <div className="service-detail-meta">
            <span><FiMapPin aria-hidden="true" /> Hubballi–Dharwad</span>
            <span><FiClock aria-hidden="true" /> Timing confirmed on enquiry</span>
          </div>
          {service.price && <p className="service-detail-price">From ₹{Number(service.price).toLocaleString("en-IN")}</p>}
          {whatsappHref && <a className="whatsapp-cta service-detail-whatsapp" href={whatsappHref} target="_blank" rel="noreferrer">Enquire about {service.title} on WhatsApp <FiArrowUpRight aria-hidden="true" /></a>}
          <a className="service-detail-back" href={subcategoryHref}>Back to {path.at(-1)?.name || category.name}</a>
        </div>
        <figure className="service-detail-image-wrap">
          {service.image_url ? <img src={service.image_url} alt={service.image_alt || service.title} /> : <ServiceIcon aria-hidden="true" />}
          {service.image_url && <figcaption>{service.image_alt || service.title}</figcaption>}
        </figure>
      </section>

      <div className="service-detail-support-grid">
        <WhyChooseUs section={whySection} />
        <ServiceProcess section={processSection} />
      </div>
    </main>
  );
}
