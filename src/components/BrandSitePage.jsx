import ServiceCatalog from "./ServiceCatalog.jsx";

const brandLogo = {
  alexa: "/brands/alexa.png",
  bharat: "/brands/bharat.png",
};

function WhatsAppLink({ site, className = "button button-primary", children }) {
  const phone = (site.whatsapp_number || "+918111237398").replace(/\D/g, "");
  const message = encodeURIComponent(`Hello, I would like to know more about ${site.name}.`);
  return <a className={className} href={`https://wa.me/${phone}?text=${message}`} target="_blank" rel="noreferrer">{children}</a>;
}

function HeroArtwork({ site }) {
  if (site.hero_image_url) {
    return <img className="brand-hero-image" src={site.hero_image_url} alt={site.hero_image_alt || ""} />;
  }

  return (
    <div className={`brand-hero-artwork artwork-${site.slug}`} aria-hidden="true">
      <div className="artwork-disc disc-one" />
      <div className="artwork-disc disc-two" />
      <div className="artwork-brand-card">
        <img src={site.logo_url || brandLogo[site.slug]} alt="" />
        <span>{site.slug === "alexa" ? "DOORSTEP CARE" : "DIGITAL HELP, MADE SIMPLE"}</span>
      </div>
      {site.slug === "alexa" ? (
        <>
          <div className="artwork-mini-card mini-tools"><span>✳</span><b>Appliance care</b><small>Service at home</small></div>
          <div className="artwork-mini-card mini-home"><span>⌂</span><b>Home care</b><small>Friendly local help</small></div>
          <div className="artwork-mini-card mini-chat"><span>↗</span><b>WhatsApp</b><small>Ask us directly</small></div>
        </>
      ) : (
        <>
          <div className="artwork-mini-card mini-tools"><span>01</span><b>Digital services</b><small>Simple enquiries</small></div>
          <div className="artwork-mini-card mini-home"><span>02</span><b>Local assistance</b><small>Hubballi–Dharwad</small></div>
          <div className="artwork-mini-card mini-chat"><span>03</span><b>Talk to our team</b><small>WhatsApp enquiry</small></div>
        </>
      )}
    </div>
  );
}

function HowItWorks({ site }) {
  const steps = site.slug === "alexa"
    ? ["Choose a service", "Tell us what you need", "Confirm details on WhatsApp"]
    : ["Choose a digital service", "Ask about requirements", "Get help from our team"];

  return (
    <section className="how-it-works page-container content-section">
      <div className="section-heading">
        <p className="eyebrow">A SIMPLE START</p>
        <h2>One message gets things moving.</h2>
      </div>
      <ol className="steps-grid">
        {steps.map((step, index) => (
          <li className="step-card" key={step}>
            <span className="step-number">0{index + 1}</span>
            <h3>{step}</h3>
            <p>{index === 2 ? "Our team will confirm availability and next steps with you." : "Browse the categories and select the service that fits your need."}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function AboutBlock({ site }) {
  const about = site.sections?.find((section) => section.section_key === "about");
  if (!about) return null;

  return (
    <section className="brand-about page-container content-section" id="about">
      <div className="brand-about-label"><p className="eyebrow">A LITTLE ABOUT US</p><span aria-hidden="true">✳</span></div>
      <div>
        <h2>{about.title}</h2>
        {about.image_url && <img className="brand-about-image" src={about.image_url} alt={about.image_alt || ""} loading="lazy" />}
        <p className="preserve-lines">{about.body}</p>
      </div>
    </section>
  );
}

function PartnerBrands({ brands, site }) {
  return (
    <section className="repair-brands content-section" aria-labelledby="repair-brands-heading">
      <div className="page-container">
        <div className="section-heading section-heading-center">
          <p className="eyebrow">APPLIANCE SUPPORT</p>
          <h2 id="repair-brands-heading">Brands we repair.</h2>
          <p>Ask us about your appliance brand and model.</p>
        </div>
        {brands?.length ? (
          <div className="partner-brand-list">
            {brands.map((brand) => (
              <div className="partner-brand" key={brand.id || brand.name}>
                {brand.image_url ? <img src={brand.image_url} alt={brand.image_alt || brand.name} loading="lazy" /> : <span>{brand.name}</span>}
              </div>
            ))}
          </div>
        ) : (
          <div className="repair-brand-empty">
            <p>Tell us your appliance brand and model. Our team will confirm service availability.</p>
            <WhatsAppLink site={site} className="text-link">Ask about your brand <span aria-hidden="true">↗</span></WhatsAppLink>
          </div>
        )}
      </div>
    </section>
  );
}

function FranchiseBlock({ site }) {
  const section = site.sections?.find((item) => item.section_key === "franchise");
  return (
    <section className="franchise-section page-container content-section" id="franchise">
      <div className="franchise-card">
        <div>
          <p className="eyebrow">GROW WITH G&amp;H</p>
          <h2>{section?.title || "Become a Franchise Partner"}</h2>
          <p>{section?.body || "Contact our team to learn about joining the G&H service network."}</p>
        </div>
        <WhatsAppLink site={site} className="button button-light">Talk to our team <span aria-hidden="true">↗</span></WhatsAppLink>
      </div>
    </section>
  );
}

export default function BrandSitePage({ site, openSubcategory, onOpenSubcategory }) {
  const logo = brandLogo[site.slug];
  return (
    <main className="brand-site-page">
      <section className="brand-hero page-container">
        <div className="brand-hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> {site.tagline || site.name}</p>
          <img className="brand-hero-logo" src={site.logo_url || logo} alt={site.logo_alt || site.name} />
          <h1>{site.hero_title}</h1>
          <p className="hero-lede">{site.hero_copy}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#catalog">Browse services <span aria-hidden="true">↓</span></a>
            <WhatsAppLink site={site} className="button button-secondary">Ask on WhatsApp <span aria-hidden="true">↗</span></WhatsAppLink>
          </div>
          <p className="service-area-note"><span aria-hidden="true">⌖</span> Serving Hubballi–Dharwad, Karnataka</p>
        </div>
        <HeroArtwork site={site} />
      </section>
      <div className="service-assurance-strip">
        <div className="page-container assurance-inner">
          <span>Direct WhatsApp enquiry</span><i />
          <span>Local customer support</span><i />
          <span>Clear next steps before booking</span>
        </div>
      </div>
      <ServiceCatalog site={site} openSubcategory={openSubcategory} onOpenSubcategory={onOpenSubcategory} />
      {site.slug === "alexa" && <PartnerBrands site={site} brands={site.partner_brands?.filter((brand) => brand.kind === "repair")} />}
      <HowItWorks site={site} />
      <AboutBlock site={site} />
      <FranchiseBlock site={site} />
    </main>
  );
}
