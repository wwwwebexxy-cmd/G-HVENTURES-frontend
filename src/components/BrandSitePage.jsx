import { useEffect, useState } from "react";
import {
  FiArrowDown,
  FiArrowLeft,
  FiArrowUpRight,
  FiCheck,
  FiClock,
  FiHome,
  FiMapPin,
  FiMessageCircle,
  FiMonitor,
  FiShield,
  FiTool,
} from "react-icons/fi";
import { SiBosch, SiLg, SiSamsung, SiSharp, SiSony, SiToshiba } from "react-icons/si";
import ServiceCatalog from "./ServiceCatalog.jsx";
import ServiceDetailPage from "./ServiceDetailPage.jsx";
import ServiceGroupPage from "./ServiceGroupPage.jsx";
import { getCategoryImage, getCategoryVisual, getSubcategoryIcon } from "./serviceVisuals.js";
import { groupDetailPath, serviceDetailPath } from "../catalogTree.js";
import { serviceWhatsAppUrl, whatsappUrl } from "../whatsapp.js";

function WhatsAppLink({ site, className = "button button-primary", children, message }) {
  const href = whatsappUrl(site, message || `Hello, I would like to know more about ${site.name}.`);
  if (!href) return null;
  return <a className={className} href={href} target="_blank" rel="noreferrer">{children}</a>;
}

function safeBannerHref(value, fallback) {
  const url = (value || "").trim();
  return /^(https?:\/\/|\/(?!\/)|#)/i.test(url) ? url : fallback;
}

function AlexaBanner({ site }) {
  const additionalBanners = (site.sections || []).filter((section) => section.section_key.startsWith("banner-"));
  const managedBanners = site.banners?.length ? site.banners : [];
  const slides = managedBanners.length
    ? managedBanners.map((banner) => ({ ...banner, id: `banner-${banner.id}` }))
    : [
        {
          id: "homepage-banner",
          title: site.hero_title || "Home services at your doorstep.",
          body: site.hero_copy,
          image_url: site.hero_image_url,
          image_alt: site.hero_image_alt,
        },
        ...additionalBanners.map((section) => ({
          id: section.section_key,
          title: section.title,
          body: section.body,
          image_url: section.image_url,
          image_alt: section.image_alt,
        })),
      ];
  const [activeIndex, setActiveIndex] = useState(0);
  const selectedIndex = activeIndex % slides.length;
  const slide = slides[selectedIndex];
  const image = slide.image_url;
  const categories = site.categories || [];
  const categoryCards = categories.slice(0, 4);
  const headline = (slide.title || site.hero_title || site.name).trim();
  const comma = headline.indexOf(",");
  const words = headline.split(/\s+/);
  const headlineLead = comma > 0 && comma < 28 ? headline.slice(0, comma) : words.slice(0, 2).join(" ");
  const headlineRest = comma > 0 && comma < 28 ? headline.slice(comma + 1).trim() : words.slice(2).join(" ");
  const visualTiles = [
    ...(image ? [{ key: `banner-${slide.id}`, image_url: image, image_alt: slide.image_alt || headline, href: safeBannerHref(slide.button_url, "#services") }] : []),
    ...categories.map((category) => ({
      key: `category-${category.slug}`,
      image_url: getCategoryImage(category),
      image_alt: category.image_alt || category.name,
      href: `/alexa/${category.slug}`,
      category,
    })),
  ].slice(0, 4);

  useEffect(() => {
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => setActiveIndex((index) => (index + 1) % slides.length), 6000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  return (
    <section className="alexa-banner" role="region" aria-roledescription="carousel" aria-label="Alexa service banners">
      <div className="alexa-banner-copy">
        <p className="eyebrow"><span className="eyebrow-dot" /> {site.tagline || site.name}</p>
        <h1><span className="alexa-banner-headline-lead">{headlineLead}</span>{headlineRest && <span>{headlineRest}</span>}</h1>
        <span className="alexa-banner-underline" aria-hidden="true" />
        {(slide.body || site.hero_copy) && <p className="hero-lede">{slide.body || site.hero_copy}</p>}
        <h2 className="alexa-banner-prompt">What can we help with?</h2>
        <div className="alexa-banner-category-panel">
          {categoryCards.length ? categoryCards.map((category) => {
            const Icon = getCategoryVisual(category).icon;
            return (
              <a className="alexa-banner-category-card" href={`/alexa/${category.slug}`} key={category.slug}>
                {getCategoryImage(category)
                  ? <img src={getCategoryImage(category)} alt="" />
                  : <Icon aria-hidden="true" />}
                <span>{category.name}</span>
              </a>
            );
          }) : <a className="alexa-banner-category-empty" href="#services">Explore Alexa services <FiArrowUpRight aria-hidden="true" /></a>}
        </div>
        <div className="hero-actions">
          <a className="button button-primary" href={safeBannerHref(slide.button_url, "#services")}>{slide.button_label || "Browse services"} <FiArrowDown aria-hidden="true" /></a>
          <WhatsAppLink site={site} className="button button-secondary">Ask on WhatsApp <FiArrowUpRight aria-hidden="true" /></WhatsAppLink>
        </div>
      </div>
      <div className="alexa-banner-visual">
        {visualTiles.length ? (
          <div className="alexa-banner-mosaic" key={slide.id}>
            {visualTiles.map((tile) => {
              const Icon = tile.category ? getCategoryVisual(tile.category).icon : FiHome;
              return (
                <a className="alexa-banner-mosaic-tile" href={tile.href} aria-label={tile.category ? `Explore ${tile.category.name}` : `Explore ${headline}`} key={tile.key}>
                  {tile.image_url
                    ? <img src={tile.image_url} alt={tile.image_alt} />
                    : <span className="alexa-banner-mosaic-fallback"><Icon aria-hidden="true" /><span>{tile.category?.name || site.name}</span></span>}
                </a>
              );
            })}
          </div>
        ) : (
          <HeroArtwork site={{ ...site, hero_image_url: null }} />
        )}
        {slides.length > 1 && (
          <div className="alexa-banner-controls" aria-label="Choose a banner">
            <button
              className="alexa-banner-arrow"
              type="button"
              aria-label="Previous banner"
              onClick={() => setActiveIndex((selectedIndex - 1 + slides.length) % slides.length)}
            ><FiArrowLeft aria-hidden="true" /></button>
            <div className="alexa-banner-dots">
              {slides.map((item, index) => (
                <button
                  className={`alexa-banner-dot${activeIndex === index ? " is-active" : ""}`}
                  type="button"
                  aria-label={`Show banner ${index + 1}: ${item.title}`}
                  aria-pressed={selectedIndex === index}
                  key={item.id}
                  onClick={() => setActiveIndex(index)}
                />
              ))}
            </div>
            <button
              className="alexa-banner-arrow"
              type="button"
              aria-label="Next banner"
              onClick={() => setActiveIndex((selectedIndex + 1) % slides.length)}
            ><FiArrowUpRight aria-hidden="true" /></button>
          </div>
        )}
      </div>
    </section>
  );
}

function HomeServiceCard({ site, category, path, service }) {
  const detailUrl = serviceDetailPath(site.slug, category.slug, path, service.slug);
  const enquiryUrl = serviceWhatsAppUrl(site, service, path);
  const ImageIcon = getCategoryVisual(category).icon;

  return (
    <article className="alexa-home-service-card">
      <a className="alexa-home-service-image" href={detailUrl} aria-label={`View ${service.title} details`}>
        {service.image_url
          ? <img src={service.image_url} alt={service.image_alt || service.title} loading="lazy" />
          : <ImageIcon aria-hidden="true" />}
      </a>
      <div className="alexa-home-service-copy">
        <p className="service-card-kicker">{path.map((node) => node.name).join(" / ")}</p>
        <h3><a href={detailUrl}>{service.title}</a></h3>
        {service.description && <p>{service.description}</p>}
        {service.price && <p className="service-card-price">From ₹{Number(service.price).toLocaleString("en-IN")}</p>}
        <div className="alexa-home-service-actions">
          <a className="service-card-detail" href={detailUrl}>View details <FiArrowUpRight aria-hidden="true" /></a>
          {enquiryUrl && <a className="whatsapp-cta" href={enquiryUrl} target="_blank" rel="noreferrer">Enquire on WhatsApp <FiArrowUpRight aria-hidden="true" /></a>}
        </div>
      </div>
    </article>
  );
}

function CategoryBannerCarousel({ banners, categoryName = "Service", categorySlug, variant = "category" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const slides = banners || [];
  const selectedIndex = slides.length ? activeIndex % slides.length : 0;
  const slide = slides[selectedIndex];

  useEffect(() => {
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => setActiveIndex((index) => (index + 1) % slides.length), 6000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  if (!slides.length) return null;
  return (
    <section className={`alexa-category-banners${variant === "home" ? " alexa-category-banners-home" : " page-container"}`} aria-roledescription="carousel" aria-label={`${categoryName} banners`}>
      <div className="alexa-category-banner-photo">
        {slide.image_url && <img src={slide.image_url} alt={slide.image_alt || slide.title} />}
      </div>
      <div className="alexa-category-banner-copy" aria-live="polite">
        <p className="eyebrow">GH ALEXA · {categoryName}</p>
        <h2>{slide.title}</h2>
        {slide.body && <p>{slide.body}</p>}
        <a className="button button-primary" href={safeBannerHref(slide.button_url, variant === "home" && categorySlug ? `/alexa/${categorySlug}` : "#catalog")}>{slide.button_label || "Explore services"} <FiArrowUpRight aria-hidden="true" /></a>
      </div>
      {slides.length > 1 && (
        <div className="alexa-category-banner-controls" aria-label="Choose a service banner">
          {slides.map((item, index) => (
            <button key={item.id} type="button" aria-label={`Show banner ${index + 1}: ${item.title}`} aria-pressed={index === selectedIndex} onClick={() => setActiveIndex(index)} />
          ))}
        </div>
      )}
    </section>
  );
}

function AlexaPromotions({ site, categories }) {
  const promotions = site.promo_banners?.length
    ? site.promo_banners.map((banner) => ({ ...banner, href: safeBannerHref(banner.button_url, banner.category_slug ? `/alexa/${banner.category_slug}` : "#services") }))
    : categories.slice(0, 3).map((category) => ({
        id: `category-${category.slug}`,
        title: category.banners?.[0]?.title || category.hero_title || category.name,
        body: category.banners?.[0]?.body || category.description,
        image_url: category.banners?.[0]?.image_url || getCategoryImage(category),
        image_alt: category.image_alt || category.name,
        href: `/alexa/${category.slug}`,
        button_label: `Explore ${category.name}`,
      }));

  if (!promotions.length) return null;
  return (
    <section className="alexa-promotions page-container content-section" aria-label="Featured Alexa services">
      <div className="alexa-promotions-heading"><p className="eyebrow">EXPLORE GH ALEXA</p><span>Services that fit your day</span></div>
      <div className="alexa-promotions-track">
        {promotions.map((promotion) => (
          <a className="alexa-promotion-card" href={promotion.href} key={promotion.id}>
            {promotion.image_url && <img src={promotion.image_url} alt={promotion.image_alt || ""} loading="lazy" />}
            <span className="alexa-promotion-shade" aria-hidden="true" />
            <span className="alexa-promotion-copy"><strong>{promotion.title}</strong>{promotion.body && <small>{promotion.body}</small>}<em>{promotion.button_label || "Explore services"} <FiArrowUpRight aria-hidden="true" /></em></span>
          </a>
        ))}
      </div>
    </section>
  );
}

function categoryServices(category) {
  function visit(nodes, path = []) {
    return (nodes || []).flatMap((node) => {
      const nextPath = [...path, node];
      return [
        ...(node.services || []).map((service) => ({ service, path: nextPath })),
        ...visit(node.children, nextPath),
      ];
    });
  }
  return visit(category.subcategories);
}

function AlexaServiceOverview({ categories, site }) {
  if (!categories?.length) return null;

  return (
    <section className="alexa-service-overview" id="services" aria-label="Alexa service areas">
      <div className="alexa-home-category-sections">
        {categories.map((category) => {
          const image = getCategoryImage(category);
          const visual = getCategoryVisual(category);
          const Icon = visual.icon;
          const availableServices = categoryServices(category);
          const featuredServices = availableServices.filter(({ service }) => service.is_featured);
          const displayedServices = [...featuredServices, ...availableServices.filter(({ service }) => !service.is_featured)].slice(0, 4);
          const categoryBanners = category.banners?.length ? category.banners.map((banner) => ({ ...banner, image_url: banner.image_url || image })) : [{
            id: `category-cover-${category.id}`,
            title: category.hero_title || category.name,
            body: category.hero_copy || category.description,
            image_url: image,
            image_alt: category.image_alt || category.name,
            button_url: `/${site.slug}/${category.slug}`,
          }];
          return (
            <section className="alexa-home-category" id={`alexa-category-${category.slug}`} key={category.slug}>
              <div className="page-container"><CategoryBannerCarousel banners={categoryBanners} categoryName={category.name} categorySlug={category.slug} variant="home" /></div>
              <div className="page-container alexa-home-category-content">
                <header className="alexa-home-category-heading">
                  <div><p className="eyebrow">GH ALEXA · SERVICES</p><h2>{category.name}</h2>{category.description && <p>{category.description}</p>}</div>
                  <a className="service-card-detail" href={`/${site.slug}/${category.slug}`}>View all services <FiArrowUpRight aria-hidden="true" /></a>
                </header>
                {category.subcategories?.length ? (
                  <div className="alexa-group-card-grid">
                    {category.subcategories.map((node) => {
                      const groupImage = node.image_url || node.services?.find((item) => item.image_url)?.image_url;
                      const GroupIcon = getSubcategoryIcon(node.name) || Icon;
                      return <a className="alexa-group-card" href={groupDetailPath(site.slug, category.slug, [node])} key={node.slug}>
                        <span className="alexa-group-card-image">{groupImage ? <img src={groupImage} alt={node.image_alt || node.name} loading="lazy" /> : <GroupIcon aria-hidden="true" />}</span>
                        <strong>{node.name}</strong><FiArrowUpRight className="alexa-group-card-arrow" aria-hidden="true" />
                      </a>;
                    })}
                  </div>
                ) : <p className="empty-services">Services are being added.</p>}
                {displayedServices.length > 0 && (
                  <div className="alexa-home-featured-services">
                    <div className="alexa-home-featured-heading"><h3>Popular {category.name.toLowerCase()} services</h3><a href={`/${site.slug}/${category.slug}`}>Explore all <FiArrowUpRight aria-hidden="true" /></a></div>
                    <div className="alexa-home-service-grid">{displayedServices.map(({ service, path }) => <HomeServiceCard key={service.id || service.slug} site={site} category={category} path={path} service={service} />)}</div>
                  </div>
                )}
              </div>
              {category.icon_key === "beauty" && <PartnerBrands site={site} brands={site.partner_brands?.filter((brand) => brand.kind === "service")} heading="Our premium brands." eyebrow="PREMIUM BRANDS" description="Brands and partners working with GH Alexa." />}
            </section>
          );
        })}
      </div>
    </section>
  );
}

function ClientReviews({ reviews, site }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const review = reviews?.length ? reviews[activeIndex % reviews.length] : null;
  return (
    <section className="alexa-reviews content-section" aria-labelledby="alexa-reviews-heading">
      <div className="page-container alexa-reviews-inner">
        <div className="alexa-reviews-intro"><p className="eyebrow">CLIENT REVIEWS</p><h2 id="alexa-reviews-heading">Words from our customers.</h2><p>Real experiences shared by people who used GH Alexa services.</p></div>
        {review ? <article className="alexa-review-card" aria-live="polite">
          <span className="alexa-review-stars" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(Math.min(5, Math.max(1, review.rating)))}</span>
          <blockquote>“{review.quote}”</blockquote>
          <div className="alexa-review-person">{review.image_url && <img src={review.image_url} alt={review.image_alt || ""} loading="lazy" />}<div><strong>{review.customer_name}</strong><small>{[review.service_name, review.location].filter(Boolean).join(" · ")}</small></div></div>
          {reviews.length > 1 && <div className="alexa-review-controls"><button type="button" onClick={() => setActiveIndex((index) => (index - 1 + reviews.length) % reviews.length)} aria-label="Previous review"><FiArrowLeft aria-hidden="true" /></button><span>{activeIndex % reviews.length + 1} / {reviews.length}</span><button type="button" onClick={() => setActiveIndex((index) => (index + 1) % reviews.length)} aria-label="Next review"><FiArrowUpRight aria-hidden="true" /></button></div>}
        </article> : <div className="alexa-review-card alexa-review-empty"><h3>Share your experience with GH Alexa.</h3><p>If you have used a service, tell our team what went well and what we can improve.</p><WhatsAppLink site={site} className="service-card-detail" message="Hello, I would like to share feedback about a GH Alexa service.">Send feedback <FiArrowUpRight aria-hidden="true" /></WhatsAppLink></div>}
      </div>
    </section>
  );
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
        {site.logo_url ? <img src={site.logo_url} alt="" /> : <strong>{site.name}</strong>}
        <span>{site.slug === "alexa" ? "DOORSTEP CARE" : "DIGITAL HELP, MADE SIMPLE"}</span>
      </div>
      {site.slug === "alexa" ? (
        <>
          <div className="artwork-mini-card mini-tools"><span><FiTool aria-hidden="true" /></span><b>Appliance care</b><small>Service at home</small></div>
          <div className="artwork-mini-card mini-home"><span><FiHome aria-hidden="true" /></span><b>Home care</b><small>Friendly local help</small></div>
          <div className="artwork-mini-card mini-chat"><span><FiMessageCircle aria-hidden="true" /></span><b>WhatsApp</b><small>Ask us directly</small></div>
        </>
      ) : (
        <>
          <div className="artwork-mini-card mini-tools"><span><FiMonitor aria-hidden="true" /></span><b>Digital services</b><small>Simple enquiries</small></div>
          <div className="artwork-mini-card mini-home"><span><FiMapPin aria-hidden="true" /></span><b>Local assistance</b><small>Hubballi–Dharwad</small></div>
          <div className="artwork-mini-card mini-chat"><span><FiMessageCircle aria-hidden="true" /></span><b>Talk to our team</b><small>WhatsApp enquiry</small></div>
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
      <div className="brand-about-label"><p className="eyebrow">A LITTLE ABOUT US</p></div>
      <div>
        <h2>{about.title}</h2>
        {about.image_url && <img className="brand-about-image" src={about.image_url} alt={about.image_alt || ""} loading="lazy" />}
        <p className="preserve-lines">{about.body}</p>
      </div>
    </section>
  );
}

function PartnerBrands({ brands, site, heading = "Brands we repair.", eyebrow = "APPLIANCE SUPPORT", description = "Ask us about your appliance brand and model." }) {
  const headingId = `${eyebrow.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-heading`;
  const brandIcons = { samsung: SiSamsung, lg: SiLg, bosch: SiBosch, sony: SiSony, toshiba: SiToshiba, sharp: SiSharp };
  return (
    <section className="repair-brands content-section" aria-labelledby={headingId}>
      <div className="page-container">
        <div className="section-heading section-heading-center">
          <p className="eyebrow">{eyebrow}</p>
          <h2 id={headingId}>{heading}</h2>
          <p>{description}</p>
        </div>
        {brands?.length ? (
          <div className="partner-brand-list">
            {brands.map((brand) => {
              const BrandIcon = brandIcons[brand.name.toLowerCase()];
              return <div className="partner-brand" key={brand.id || brand.name}>
                {brand.image_url ? <span className="partner-brand-symbol"><img src={brand.image_url} alt={brand.image_alt || brand.name} loading="lazy" /><small>{brand.name}</small></span> : BrandIcon ? <span className="partner-brand-symbol"><BrandIcon aria-hidden="true" /><small>{brand.name}</small></span> : <span>{brand.name}</span>}
              </div>;
            })}
          </div>
        ) : (
          <div className="repair-brand-empty">
            <p>Ask our team about supported brands and service availability.</p>
            <WhatsAppLink site={site} className="text-link">Ask our team <span aria-hidden="true"><FiArrowUpRight /></span></WhatsAppLink>
          </div>
        )}
      </div>
    </section>
  );
}

function countGroupServices(group) {
  return (group.services?.length || 0) + (group.children || []).reduce((total, child) => total + countGroupServices(child), 0);
}

function AlexaCategoryPage({ site, category }) {
  const image = getCategoryImage(category);
  const visual = getCategoryVisual(category);
  const Icon = visual.icon;
  const relatedCategories = site.categories?.filter((item) => item.slug !== category.slug) || [];

  return (
    <div className="alexa-category-page">
      <section className="alexa-category-hero page-container">
        <div className="alexa-category-hero-copy">
          <a className="alexa-back-link" href={`/${site.slug}`}><FiArrowLeft aria-hidden="true" /> All Alexa services</a>
          <p className="eyebrow"><span className="eyebrow-dot" /> GH ALEXA · {category.name}</p>
          <h1>{category.hero_title || <>{category.name}<br /><span>at your doorstep.</span></>}</h1>
          <p className="alexa-category-intro">{category.hero_copy || category.description || `Find ${category.name.toLowerCase()} services for your home in Hubballi–Dharwad. Browse the service groups and tell us what you need on WhatsApp.`}</p>
          <div className="alexa-category-facts">
            <span><FiCheck aria-hidden="true" /> Direct WhatsApp enquiry</span>
            <span><FiMapPin aria-hidden="true" /> Hubballi–Dharwad</span>
            <span><FiClock aria-hidden="true" /> Availability confirmed by our team</span>
          </div>
          <div className="hero-actions">
            <a className="button button-primary" href="#catalog">Browse service groups <FiArrowDown aria-hidden="true" /></a>
            <WhatsAppLink site={site} className="button button-secondary" message={`Hello, I would like to enquire about ${category.name} services in Hubballi–Dharwad.`}>
              Ask on WhatsApp <FiArrowUpRight aria-hidden="true" />
            </WhatsAppLink>
          </div>
        </div>
        <div className="alexa-category-hero-groups" aria-label={`Featured ${category.name} service groups`}>
          {category.subcategories?.slice(0, 4).map((group) => {
            const GroupIcon = getSubcategoryIcon(group.name);
            return <a href={groupDetailPath(site.slug, category.slug, [group])} key={group.slug}>
              <span>{group.image_url ? <img src={group.image_url} alt={group.image_alt || group.name} /> : <GroupIcon aria-hidden="true" />}</span>
              <strong>{group.name}</strong>
              <FiArrowUpRight aria-hidden="true" />
            </a>;
          })}
          {!category.subcategories?.length && (image ? <img className="alexa-category-hero-fallback" src={image} alt={category.image_alt || category.name} /> : <Icon className="alexa-category-hero-fallback" aria-hidden="true" />)}
        </div>
      </section>

      <CategoryBannerCarousel banners={category.banners} categoryName={category.name} categorySlug={category.slug} />

      <section className="alexa-category-directory page-container" id="catalog" aria-labelledby="alexa-category-directory-title">
        <div className="section-heading section-heading-split">
          <div><p className="eyebrow">{category.name.toUpperCase()}</p><h2 id="alexa-category-directory-title">Explore {category.name.toLowerCase()} services.</h2></div>
          <p>Choose a service group to view repair, installation and care options.</p>
        </div>
        {category.subcategories?.length ? <div className="alexa-category-directory-grid">
          {category.subcategories.map((group) => {
            const GroupIcon = getSubcategoryIcon(group.name);
            const total = countGroupServices(group);
            return <a className="alexa-category-directory-card" href={groupDetailPath(site.slug, category.slug, [group])} key={group.slug}>
              <span className="alexa-category-directory-image">{group.image_url ? <img src={group.image_url} alt={group.image_alt || group.name} loading="lazy" /> : <GroupIcon aria-hidden="true" />}</span>
              <span className="alexa-category-directory-copy"><small>{total ? `${total} service option${total === 1 ? "" : "s"}` : category.name}</small><strong>{group.name}</strong><span>{group.description || `Explore available ${group.name.toLowerCase()} services and choose the right option.`}</span><span className="alexa-category-directory-action">View service details <FiArrowUpRight aria-hidden="true" /></span></span>
            </a>;
          })}
        </div> : <p className="empty-services">Service groups can be added from the G&amp;H VENTURES dashboard.</p>}
      </section>

      <section className="alexa-category-assurance content-section">
        <div className="page-container">
          <div className="section-heading section-heading-center">
            <p className="eyebrow">WHY CHOOSE GH ALEXA</p>
            <h2>Care that feels clear from the start.</h2>
            <p>Tell us about the service. Our team will confirm the details with you before anything is arranged.</p>
          </div>
          <div className="alexa-category-assurance-grid">
            <article><span><FiShield aria-hidden="true" /></span><h3>Clear service details</h3><p>Choose a service group and share the issue with our team.</p></article>
            <article><span><FiMapPin aria-hidden="true" /></span><h3>Local assistance</h3><p>Service enquiries are handled for Hubballi–Dharwad.</p></article>
            <article><span><FiCheck aria-hidden="true" /></span><h3>Confirm before visit</h3><p>Availability and next steps are confirmed over WhatsApp.</p></article>
          </div>
        </div>
      </section>

      <section className="alexa-category-process content-section" aria-labelledby="alexa-process-heading">
        <div className="page-container">
          <div className="section-heading">
            <p className="eyebrow">SERVICE PROCESS</p>
            <h2 id="alexa-process-heading">Three simple steps to get started.</h2>
          </div>
          <ol className="alexa-category-process-list">
            {[
              ["Choose a service", "Open a service group and select the work you need."],
              ["Share the details", "Send the service name and a short description on WhatsApp."],
              ["Confirm the visit", "Our team will confirm availability, timing and next steps."],
            ].map(([title, body], index) => (
              <li key={title}><span>0{index + 1}</span><div><h3>{title}</h3><p>{body}</p></div></li>
            ))}
          </ol>
        </div>
      </section>

      {category.icon_key === "appliance" && (
        <PartnerBrands site={site} brands={site.partner_brands?.filter((brand) => brand.kind === "repair")} />
      )}

      {relatedCategories.length > 0 && (
        <section className="alexa-related-services page-container content-section">
          <div className="section-heading section-heading-split">
            <div><p className="eyebrow">MORE FROM GH ALEXA</p><h2>Explore another service area.</h2></div>
            <p>Choose another category to see its service groups and available services.</p>
          </div>
          <div className="alexa-related-service-list">
            {relatedCategories.map((item) => {
              const itemImage = getCategoryImage(item);
              const ItemIcon = getCategoryVisual(item).icon;
              return (
                <a href={`/${site.slug}/${item.slug}`} key={item.slug}>
                  {itemImage ? <img src={itemImage} alt="" loading="lazy" /> : <span><ItemIcon aria-hidden="true" /></span>}
                  <strong>{item.name}</strong><FiArrowUpRight aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </section>
      )}
    </div>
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
        <WhatsAppLink site={site} className="button button-light">Talk to our team <FiArrowUpRight aria-hidden="true" /></WhatsAppLink>
      </div>
    </section>
  );
}

export default function BrandSitePage({ site, category = null, serviceRoute = null, groupRoute = null, aboutPage = false, openSubcategory, onOpenSubcategory }) {
  if (serviceRoute) {
    return <ServiceDetailPage site={site} serviceRoute={serviceRoute} />;
  }

  if (groupRoute) {
    return <ServiceGroupPage site={site} groupRoute={groupRoute} />;
  }

  if (aboutPage) {
    return <main className="brand-site-page alexa-about-page">
      <section className="alexa-about-hero page-container"><p className="eyebrow">GH ALEXA</p><h1>Care for your home, made simpler.</h1><p>{site.hero_copy || "Explore appliance care, beauty, home care and handyman services from GH Alexa."}</p><a className="button button-primary" href="/alexa">Explore our services <FiArrowUpRight aria-hidden="true" /></a></section>
      <AboutBlock site={site} />
      <HowItWorks site={site} />
      <PartnerBrands site={site} brands={site.partner_brands?.filter((brand) => brand.kind === "repair")} />
    </main>;
  }

  if (category) {
    return (
      <main className="brand-site-page">
        <AlexaCategoryPage site={site} category={category} />
      </main>
    );
  }

  return (
    <main className="brand-site-page">
      {site.slug === "alexa" ? (
        <section className="alexa-home-hero page-container">
          <AlexaBanner site={site} />
        </section>
      ) : (
        <section className="brand-hero page-container">
          <div className="brand-hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> {site.tagline || site.name}</p>
            {site.logo_url && <img className="brand-hero-logo" src={site.logo_url} alt={site.logo_alt || site.name} />}
            <h1>{site.hero_title}</h1>
            <p className="hero-lede">{site.hero_copy}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#catalog">Browse services <FiArrowDown aria-hidden="true" /></a>
              <WhatsAppLink site={site} className="button button-secondary">Ask on WhatsApp <FiArrowUpRight aria-hidden="true" /></WhatsAppLink>
            </div>
            <p className="service-area-note"><span aria-hidden="true"><FiMapPin /></span> Serving Hubballi–Dharwad, Karnataka</p>
          </div>
          <HeroArtwork site={site} />
        </section>
      )}
      <div className="service-assurance-strip">
        <div className="page-container assurance-inner">
          <span>Direct WhatsApp enquiry</span><i />
          <span>Local customer support</span><i />
          <span>Clear next steps before booking</span>
        </div>
      </div>
      {site.slug === "alexa" && <AlexaPromotions site={site} categories={site.categories || []} />}
      {site.slug === "alexa" && <AlexaServiceOverview categories={site.categories} site={site} />}
      {site.slug !== "alexa" && <ServiceCatalog site={site} openSubcategory={openSubcategory} onOpenSubcategory={onOpenSubcategory} />}
      {site.slug === "alexa" && !site.categories?.some((category) => category.icon_key === "beauty") && <PartnerBrands site={site} brands={site.partner_brands?.filter((brand) => brand.kind === "service")} heading="Our premium brands." eyebrow="PREMIUM BRANDS" description="Brands and partners working with GH Alexa." />}
      {site.slug === "alexa" && <ClientReviews reviews={site.customer_reviews} site={site} />}
      {site.slug === "alexa" && <PartnerBrands site={site} brands={site.partner_brands?.filter((brand) => brand.kind === "repair")} />}
      <HowItWorks site={site} />
      <AboutBlock site={site} />
      <FranchiseBlock site={site} />
    </main>
  );
}
