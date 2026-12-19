import { useEffect, useState } from "react";
import { FiArrowLeft, FiArrowUpRight, FiCheck, FiMessageCircle } from "react-icons/fi";
import { groupDetailPath, serviceDetailPath } from "../catalogTree.js";
import { serviceWhatsAppUrl, whatsappUrl } from "../whatsapp.js";
import { getSubcategoryIcon } from "./serviceVisuals.js";
import { ServiceProcess, WhyChooseUs, textLines } from "./ServiceDetailPage.jsx";

const TYPE_ORDER = ["repair", "installation", "service", "plan"];
const TYPE_LABELS = {
  repair: "Repair",
  installation: "Installation",
  service: "Service & Care",
  plan: "Plans",
};

function serviceType(title) {
  if (/\b(plan|amc|annual|contract)\b/i.test(title)) return "plan";
  if (/\b(install|installation|un-install|uninstall|mount|setup)\b/i.test(title)) return "installation";
  if (/\b(repair|replace|replacement|fix)\b/i.test(title)) return "repair";
  return "service";
}

function collectServices(node, path) {
  return [
    ...(node.services || []).map((service) => ({ service, path })),
    ...(node.children || []).flatMap((child) => collectServices(child, [...path, child])),
  ];
}

function serviceTabs(group, path) {
  if (group.children?.length) {
    const direct = (group.services || []).map((service) => ({ service, path }));
    return [
      ...(direct.length ? [{ key: "more", label: "Other Services", entries: direct }] : []),
      ...group.children.map((child) => ({
        key: child.slug,
        label: child.name,
        entries: collectServices(child, [...path, child]),
      })),
    ];
  }

  const entries = collectServices(group, path);
  const types = new Map(TYPE_ORDER.map((key) => [key, []]));
  entries.forEach((entry) => types.get(serviceType(entry.service.title)).push(entry));
  return TYPE_ORDER.filter((key) => types.get(key).length).map((key) => ({
    key,
    label: TYPE_LABELS[key],
    entries: types.get(key),
  }));
}

function GroupServiceCard({ site, category, group, entry }) {
  const { service, path } = entry;
  const Icon = getSubcategoryIcon(group.name);
  const image = service.image_url || path.at(-1)?.image_url || group.image_url;
  const enquiryUrl = serviceWhatsAppUrl(site, service, path);
  const details = textLines(service.detail_points);
  return (
    <article className="alexa-group-service-card" id={`service-${service.slug}`}>
      <div className="alexa-group-service-copy">
        <p className="eyebrow">{path.at(-1)?.name || group.name}</p>
        <h3>{service.title}</h3>
        {service.description && <p className="alexa-group-service-description">{service.description}</p>}
        {details.length > 0 && <ul className="alexa-group-service-points">{details.slice(0, 4).map((detail, index) => <li key={`${service.slug}-${index}`}><FiCheck aria-hidden="true" />{detail}</li>)}</ul>}
        {service.price && <strong className="alexa-group-service-price">From ₹{Number(service.price).toLocaleString("en-IN")}</strong>}
        <div className="alexa-group-service-actions">
          {enquiryUrl && <a className="whatsapp-cta" href={enquiryUrl} target="_blank" rel="noreferrer"><FiMessageCircle aria-hidden="true" /> Enquire on WhatsApp</a>}
          <a className="service-card-detail" href={serviceDetailPath(site.slug, category.slug, path, service.slug)}>View details <FiArrowUpRight aria-hidden="true" /></a>
        </div>
      </div>
      <div className="alexa-group-service-visual">
        {image ? <img src={image} alt={service.image_alt || group.image_alt || service.title} loading="lazy" /> : <Icon aria-hidden="true" />}
      </div>
    </article>
  );
}

export default function ServiceGroupPage({ site, groupRoute }) {
  const { category, path, group } = groupRoute;
  const tabs = serviceTabs(group, path);
  const [activeKey, setActiveKey] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const selectedService = params.get("service");
    return (selectedService && tabs.find((tab) => tab.entries.some((entry) => entry.service.slug === selectedService))?.key) || params.get("type") || tabs[0]?.key;
  });
  const activeTab = tabs.find((tab) => tab.key === activeKey) || tabs[0];
  const Icon = getSubcategoryIcon(group.name);
  const categoryHref = `/${site.slug}/${category.slug}`;
  const groupHref = groupDetailPath(site.slug, category.slug, path);
  const groupEnquiry = whatsappUrl(site, `Hello, I would like to enquire about ${group.name} services in Hubballi–Dharwad.`);
  const whySection = site.sections?.find((item) => item.section_key === "why-choose-us");
  const processSection = site.sections?.find((item) => item.section_key === "service-process");

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash.startsWith("service-") && hash !== "group-service-list") return undefined;
    const service = new URLSearchParams(window.location.search).get("service");
    const target = hash === "group-service-list" ? hash : service && `service-${service}`;
    if (!target) return undefined;
    const frame = window.requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ block: "start" }));
    return () => window.cancelAnimationFrame(frame);
  }, [activeTab?.key]);

  function selectTab(key) {
    setActiveKey(key);
    window.history.replaceState(null, "", `${groupHref}?type=${encodeURIComponent(key)}`);
  }

  return (
    <main className="alexa-group-page page-container" data-category={category.slug}>
      <nav className="service-detail-breadcrumbs" aria-label="Breadcrumb">
        <a href={categoryHref}><FiArrowLeft aria-hidden="true" /> {category.name}</a>
        {path.slice(0, -1).map((node, index) => <a href={groupDetailPath(site.slug, category.slug, path.slice(0, index + 1))} key={node.slug}>{node.name}</a>)}
        <span aria-current="page">{group.name}</span>
      </nav>

      <header className="alexa-group-hero">
        <div>
          <p className="eyebrow"><span className="eyebrow-dot" /> GH ALEXA · {category.name}</p>
          <h1>{group.name} services at your doorstep.</h1>
          <p>{group.description || `Explore ${group.name.toLowerCase()} repair, installation and care options. Choose a service and enquire directly with our team on WhatsApp.`}</p>
          <a className="alexa-back-link" href={categoryHref}><FiArrowLeft aria-hidden="true" /> All {category.name} services</a>
        </div>
        <div className="alexa-group-hero-image">{group.image_url ? <img src={group.image_url} alt={group.image_alt || group.name} /> : <Icon aria-hidden="true" />}</div>
      </header>

      <div className="alexa-group-layout">
        <aside className="alexa-group-left" aria-label={`${group.name} service types`}>
          <div className="alexa-group-sticky alexa-group-tabs-panel">
            <p className="eyebrow">CHOOSE A SERVICE</p>
            <h2>{group.name}</h2>
            <div className="alexa-group-tabs" role="tablist" aria-orientation="vertical" aria-label={`${group.name} service types`}>
              {tabs.map((tab) => <button key={tab.key} id={`group-tab-${tab.key}`} type="button" role="tab" aria-selected={activeTab?.key === tab.key} aria-controls="group-service-list" className={activeTab?.key === tab.key ? "is-active" : ""} onClick={() => selectTab(tab.key)}><span>{tab.label}</span><small>{tab.entries.length}</small></button>)}
            </div>
          </div>
        </aside>

        <section className="alexa-group-center" id="group-service-list" role="tabpanel" aria-labelledby={activeTab ? `group-tab-${activeTab.key}` : undefined}>
          <div className="alexa-group-list-heading"><p className="eyebrow">{group.name.toUpperCase()}</p><h2>{activeTab?.label || "Services"}</h2><p>Select the service that matches your requirement. Our team will confirm the scope and charges before a visit.</p></div>
          {activeTab?.entries.length ? activeTab.entries.map((entry) => <GroupServiceCard key={`${entry.path.map((node) => node.slug).join("-")}-${entry.service.slug}`} site={site} category={category} group={group} entry={entry} />) : <p className="empty-services">Services will be added from the dashboard.</p>}
        </section>

        <aside className="alexa-group-right" aria-label="Enquiry and service information">
          <div className="alexa-group-sticky alexa-group-right-stack">
            <div className="service-detail-enquiry-card"><p className="eyebrow">DIRECT ENQUIRY</p><h2>{group.name}</h2><p>Tell our team what you need. We will confirm availability and the next steps.</p>{groupEnquiry && <a className="whatsapp-cta" href={groupEnquiry} target="_blank" rel="noreferrer"><FiMessageCircle aria-hidden="true" /> Ask on WhatsApp</a>}</div>
            <WhyChooseUs section={whySection} />
            <ServiceProcess section={processSection} />
          </div>
        </aside>
      </div>
    </main>
  );
}
