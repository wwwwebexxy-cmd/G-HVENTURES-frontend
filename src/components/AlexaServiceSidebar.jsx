import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flattenSubcategories } from "../catalogTree.js";

function categoryImages(category) {
  return [...new Set([
    category.image_url,
    ...(category.banners || []).map((banner) => banner.image_url),
    ...flattenSubcategories(category.subcategories).flatMap(({ node }) => [
      node.image_url,
      ...(node.services || []).map((service) => service.image_url),
    ]),
  ].filter(Boolean))];
}

function SidebarThumbnail({ sources, name }) {
  const [index, setIndex] = useState(0);
  return (
    <span className="alexa-sidebar-thumbnail" aria-hidden="true">
      {sources[index] ? <img src={sources[index]} alt="" onError={() => setIndex((current) => current + 1)} /> : <span>{name.slice(0, 1)}</span>}
    </span>
  );
}

export default function AlexaServiceSidebar({ categories = [], activeCategory, routeHash = "" }) {
  const [expanded, setExpanded] = useState(false);
  const sidebar = useRef(null);
  const toggle = useRef(null);
  const items = categories.map((category) => ({ ...category, thumbnails: categoryImages(category) }));

  useLayoutEffect(() => {
    const header = document.querySelector(".site-header");
    if (!header || !sidebar.current) return undefined;
    const updateTop = () => sidebar.current?.style.setProperty("--alexa-sidebar-top", `${header.getBoundingClientRect().height}px`);
    updateTop();
    const observer = new ResizeObserver(updateTop);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function closeOutside(event) {
      if (!sidebar.current?.contains(event.target)) setExpanded(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  return (
    <aside className={`alexa-service-sidebar${expanded ? " is-expanded" : ""}`} ref={sidebar} onKeyDown={(event) => {
      if (event.key === "Escape" && expanded) {
        setExpanded(false);
        toggle.current?.focus();
      }
    }}>
      <div className="alexa-sidebar-heading">Services</div>
      <button ref={toggle} className="alexa-sidebar-toggle" type="button" aria-label={expanded ? "Close services menu" : "Open services menu"}
        aria-expanded={expanded} aria-controls="alexa-sidebar-nav" onClick={() => setExpanded((open) => !open)}>
        {expanded ? "Close" : "Menu"}
      </button>
      <nav id="alexa-sidebar-nav" aria-label="Alexa service shortcuts">
        <a href="/alexa#services" aria-label="All services" title="All services"
          aria-current={routeHash === "#services" ? "location" : undefined} onClick={() => setExpanded(false)}>
          <span className="alexa-sidebar-collage" aria-hidden="true">
            {items.slice(0, 4).map((item) => <SidebarThumbnail key={item.slug} sources={item.thumbnails} name={item.name} />)}
          </span>
          <span className="alexa-sidebar-label">All services</span>
        </a>
        {items.map((category) => {
          const current = activeCategory === category.slug || routeHash === `#alexa-service-cards-${category.slug}`;
          return <a key={category.slug} href={`/alexa#alexa-service-cards-${category.slug}`} aria-label={category.name} title={category.name}
            aria-current={current ? "location" : undefined} onClick={() => setExpanded(false)}>
            <SidebarThumbnail sources={category.thumbnails} name={category.name} />
            <span className="alexa-sidebar-label">{category.name}</span>
          </a>;
        })}
      </nav>
    </aside>
  );
}
