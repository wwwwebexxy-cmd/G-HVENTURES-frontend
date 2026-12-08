import { FiArrowUpRight, FiChevronDown } from "react-icons/fi";
import { subcategoryAnchor, subcategoryKey } from "../catalogTree.js";
import { getCategoryImage, getCategoryVisual, getSubcategoryIcon } from "./serviceVisuals.js";

function whatsappHref(site, service, path) {
  const number = (site.whatsapp_number || "+918111237398").replace(/\D/g, "");
  const location = path.map((item) => item.name).join(" / ");
  const message = service.whatsapp_message || `Hello, I would like to enquire about ${location}: ${service.title}.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function ServiceCard({ site, service, category, path }) {
  const Icon = getSubcategoryIcon(service.title);
  const image = service.image_url || [...path].reverse().find((node) => node.image_url)?.image_url || getCategoryImage(category);
  const imageAlt = service.image_alt || (service.image_url
    ? service.title
    : [...path].reverse().find((node) => node.image_alt)?.image_alt || getCategoryVisual(category).alt || service.title);
  return (
    <article className="service-card">
      {image ? (
        <img className="service-card-image" src={image} alt={imageAlt} loading="lazy" />
      ) : (
        <div className={`service-card-art icon-${category.icon_key || "service"}`} aria-hidden="true">
          <Icon />
        </div>
      )}
      <div className="service-card-copy">
        <p className="service-card-kicker">{path.map((item) => item.name).join(" / ")}</p>
        <h4>{service.title}</h4>
        {service.description && <p>{service.description}</p>}
        {service.detail_points && (
          <ul className="service-card-detail-points">
            {service.detail_points.split(/\r?\n/).map((point) => point.trim()).filter(Boolean).map((point, index) => <li key={`${service.slug || service.title}-detail-${index}`}>{point}</li>)}
          </ul>
        )}
        {service.price && <p className="service-card-price">From ₹{Number(service.price).toLocaleString("en-IN")}</p>}
      </div>
      <a className="service-card-action" href={whatsappHref(site, service, path)} target="_blank" rel="noreferrer">
        Enquire on WhatsApp <FiArrowUpRight aria-hidden="true" />
      </a>
    </article>
  );
}

function SubcategoryGroup({ site, category, subcategory, path, openSubcategory, onOpenSubcategory }) {
  const id = subcategoryAnchor(category.slug, path);
  const key = subcategoryKey(category.slug, path);
  const open = openSubcategory.has(key);
  const Icon = getSubcategoryIcon(subcategory.name);
  const children = subcategory.children || [];

  return (
    <section className={`subcategory-group${path.length > 1 ? " is-nested" : ""}${open ? " is-open" : ""}`} id={id}>
      <button
        className="subcategory-heading"
        type="button"
        aria-expanded={open}
        aria-controls={`services-${id}`}
        onClick={() => onOpenSubcategory(key)}
      >
        {subcategory.image_url || getCategoryImage(category) ? (
          <img className="subcategory-image" src={subcategory.image_url || getCategoryImage(category)} alt={subcategory.image_alt || ""} loading="lazy" />
        ) : (
          <span className="subcategory-icon" aria-hidden="true"><Icon /></span>
        )}
        <span className="subcategory-heading-copy">
          <small>{path.length > 1 ? path.slice(0, -1).map((item) => item.name).join(" / ") : category.name}</small>
          <strong>{subcategory.name}</strong>
        </span>
        <FiChevronDown className="subcategory-toggle" aria-hidden="true" />
      </button>
      <div className="subcategory-content" id={`services-${id}`} hidden={!open}>
        {subcategory.services?.length > 0 && (
          <div className="service-grid">
            {subcategory.services.map((service) => (
              <ServiceCard key={service.slug || service.title} site={site} service={service} category={category} path={path} />
            ))}
          </div>
        )}
        {children.length > 0 && (
          <div className="subcategory-children">
            {children.map((child) => (
              <SubcategoryGroup
                key={child.slug}
                site={site}
                category={category}
                subcategory={child}
                path={[...path, child]}
                openSubcategory={openSubcategory}
                onOpenSubcategory={onOpenSubcategory}
              />
            ))}
          </div>
        )}
        {!subcategory.services?.length && !children.length && (
          <p className="empty-services">Service details will be added soon. Contact us to ask about this service.</p>
        )}
      </div>
    </section>
  );
}

export default function ServiceCatalog({ site, openSubcategory, onOpenSubcategory }) {
  if (!site.categories?.length) return null;
  const isAlexa = site.slug === "alexa";

  return (
    <section className="catalog-section content-section" id="catalog">
      <div className="section-heading">
        <p className="eyebrow">{isAlexa ? "SERVICE DETAILS" : "EXPLORE SERVICES"}</p>
        <h2>{isAlexa ? "Browse services by category." : "Find the help you need."}</h2>
        <p>{isAlexa
          ? "Open a service group to see its services, then send your enquiry directly on WhatsApp."
          : "Choose a category, open a service, and send your enquiry directly on WhatsApp."}</p>
      </div>
      <div className="catalog-categories">
        {site.categories.map((category, index) => (
          <section className="catalog-category" id={`category-${category.slug}`} key={category.slug}>
            <div className="catalog-category-heading">
              {getCategoryImage(category) ? (
                <img className="category-icon-image" src={getCategoryImage(category)} alt={category.image_alt || ""} loading="lazy" />
              ) : (
                <span className={`category-icon icon-${category.icon_key || "service"}`} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              )}
              <div>
                <p className="eyebrow">CATEGORY {String(index + 1).padStart(2, "0")}</p>
                <h3>{category.name}</h3>
                {category.description && <p>{category.description}</p>}
                <a className="catalog-category-link" href={site.slug === "alexa" ? `/${site.slug}/${category.slug}` : `#category-${category.slug}`}>
                  View all {category.name} services <FiArrowUpRight aria-hidden="true" />
                </a>
              </div>
            </div>
            {category.subcategories?.length ? (
              <div className="subcategory-list">
                {category.subcategories.map((subcategory) => (
                  <SubcategoryGroup
                    key={subcategory.slug}
                    site={site}
                    category={category}
                    subcategory={subcategory}
                    path={[subcategory]}
                    openSubcategory={openSubcategory}
                    onOpenSubcategory={onOpenSubcategory}
                  />
                ))}
              </div>
            ) : (
              <p className="empty-services">Subcategories will be added from the G&amp;H VENTURES dashboard.</p>
            )}
          </section>
        ))}
      </div>
    </section>
  );
}
