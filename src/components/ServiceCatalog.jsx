function whatsappHref(site, service) {
  const number = (site.whatsapp_number || "+918111237398").replace(/\D/g, "");
  const message = service.whatsapp_message || `Hello, I would like to enquire about ${service.title}.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function ServiceCard({ site, service, category }) {
  return (
    <article className="service-card">
      {service.image_url ? (
        <img className="service-card-image" src={service.image_url} alt={service.image_alt || service.title} loading="lazy" />
      ) : (
        <div className={`service-card-art icon-${category.icon_key || "service"}`} aria-hidden="true">
          <span>{category.icon_key === "digital" || category.icon_key === "point" ? "D" : "G"}</span>
        </div>
      )}
      <div className="service-card-copy">
        <p className="service-card-kicker">{category.name}</p>
        <h4>{service.title}</h4>
        {service.description && <p>{service.description}</p>}
      </div>
      <a className="service-card-action" href={whatsappHref(site, service)} target="_blank" rel="noreferrer">
        Enquire on WhatsApp <span aria-hidden="true">↗</span>
      </a>
    </article>
  );
}

function SubcategoryGroup({ site, category, subcategory, open, onToggle }) {
  const id = `subcategory-${category.slug}-${subcategory.slug}`;
  return (
    <section className={`subcategory-group${open ? " is-open" : ""}`} id={id}>
      <button className="subcategory-heading" type="button" aria-expanded={open} onClick={onToggle}>
        {subcategory.image_url && <img className="subcategory-image" src={subcategory.image_url} alt={subcategory.image_alt || ""} loading="lazy" />}
        <span className="subcategory-heading-copy">
          <small>{category.name}</small>
          <strong>{subcategory.name}</strong>
        </span>
        <span className="subcategory-toggle" aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="service-grid">
          {subcategory.services?.length ? subcategory.services.map((service) => (
            <ServiceCard key={service.slug || service.title} site={site} service={service} category={category} />
          )) : (
            <p className="empty-services">Service details will be added soon. Contact us to ask about this service.</p>
          )}
        </div>
      )}
    </section>
  );
}

export default function ServiceCatalog({ site, openSubcategory, onOpenSubcategory }) {
  if (!site.categories?.length) return null;

  return (
    <section className="catalog-section content-section" id="catalog">
      <div className="section-heading">
        <p className="eyebrow">EXPLORE SERVICES</p>
        <h2>Find the help you need.</h2>
        <p>Choose a category, open a service, and send your enquiry directly on WhatsApp.</p>
      </div>
      <div className="catalog-categories">
        {site.categories.map((category, index) => (
          <section className="catalog-category" id={`category-${category.slug}`} key={category.slug}>
            <div className="catalog-category-heading">
              {category.image_url ? (
                <img className="category-icon-image" src={category.image_url} alt={category.image_alt || ""} loading="lazy" />
              ) : (
                <span className={`category-icon icon-${category.icon_key || "service"}`} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              )}
              <div>
                <p className="eyebrow">CATEGORY {String(index + 1).padStart(2, "0")}</p>
                <h3>{category.name}</h3>
                {category.description && <p>{category.description}</p>}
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
                    open={openSubcategory === `${category.slug}:${subcategory.slug}`}
                    onToggle={() => onOpenSubcategory(openSubcategory === `${category.slug}:${subcategory.slug}` ? null : `${category.slug}:${subcategory.slug}`)}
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
