import { useEffect, useMemo, useRef, useState } from "react";
import { FiArrowUpRight, FiSearch, FiX } from "react-icons/fi";
import { flattenSubcategories, groupDetailPath } from "../catalogTree.js";

function searchEntries(categories) {
  return (categories || []).flatMap((category) => [
    { title: category.name, context: "Service area", href: `/alexa/${category.slug}#catalog`, text: category.description },
    ...flattenSubcategories(category.subcategories).flatMap(({ node, path }) => {
      const groupHref = groupDetailPath("alexa", category.slug, path);
      return [
        { title: node.name, context: [category.name, ...path.slice(0, -1).map((item) => item.name)].join(" / "), href: `${groupHref}#group-service-list`, text: node.description },
        ...(node.services || []).map((service) => ({
          title: service.title,
          context: [category.name, ...path.map((item) => item.name)].join(" / "),
          href: `${groupHref}?service=${encodeURIComponent(service.slug)}#service-${encodeURIComponent(service.slug)}`,
          text: [service.description, service.detail_points].filter(Boolean).join(" "),
        })),
      ];
    }),
  ]);
}

export default function AlexaNavSearch({ categories }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const input = useRef(null);
  const entries = useMemo(() => searchEntries(categories), [categories]);
  const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = terms.length ? entries.filter((entry) => {
    const text = [entry.title, entry.context, entry.text].filter(Boolean).join(" ").toLocaleLowerCase();
    return terms.every((term) => text.includes(term));
  }) : [];

  useEffect(() => {
    function closeOutside(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  return (
    <div className="alexa-nav-search" ref={root} onKeyDown={(event) => {
      if (event.key === "Escape") { setOpen(false); input.current?.focus(); }
    }} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <div className="alexa-nav-search-field">
        <FiSearch aria-hidden="true" />
        <input ref={input} type="search" aria-label="Search services" placeholder="Search services" value={query} autoComplete="off"
          onFocus={() => setOpen(true)} onChange={(event) => { setQuery(event.target.value); setOpen(true); }} />
        {query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(""); input.current?.focus(); }}><FiX aria-hidden="true" /></button>}
      </div>
      {open && terms.length > 0 && <div className="alexa-nav-search-results">
        <p role="status">{matches.length ? `${matches.length} results found` : "No services found. Try another search."}</p>
        {matches.length > 0 && <ul>{matches.slice(0, 12).map((entry) => <li key={entry.href}>
          <a href={entry.href} onClick={() => { setOpen(false); setQuery(""); }}>
            <span><strong>{entry.title}</strong><small>{entry.context}</small></span><FiArrowUpRight aria-hidden="true" />
          </a>
        </li>)}</ul>}
        {matches.length > 12 && <p>Showing 12 results. Refine your search for more.</p>}
      </div>}
    </div>
  );
}
