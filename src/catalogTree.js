export function subcategoryKey(categorySlug, path) {
  return `${categorySlug}:${path.map((item) => item.slug).join("/")}`;
}

export function subcategoryAnchor(categorySlug, path) {
  return `subcategory-${categorySlug}-${path.map((item) => item.slug).join("--")}`;
}

export function findSubcategoryPath(category, anchor) {
  if (!category || !anchor) return null;

  function visit(nodes, ancestors = []) {
    for (const node of nodes || []) {
      const path = [...ancestors, node];
      if (subcategoryAnchor(category.slug, path) === anchor) return path;
      const nested = visit(node.children, path);
      if (nested) return nested;
    }
    return null;
  }

  return visit(category.subcategories);
}

export function flattenSubcategories(nodes, ancestors = []) {
  return (nodes || []).flatMap((node) => {
    const path = [...ancestors, node];
    return [{ node, path }, ...flattenSubcategories(node.children, path)];
  });
}

export function serviceDetailPath(siteSlug, categorySlug, path, serviceSlug) {
  return `/${[siteSlug, categorySlug, ...path.map((node) => node.slug), serviceSlug].join("/")}`;
}

export function groupDetailPath(siteSlug, categorySlug, path) {
  return `/${[siteSlug, categorySlug, ...path.map((node) => node.slug)].join("/")}`;
}

export function findGroupRoute(category, segments = []) {
  if (!category || !segments.length) return null;
  const path = [];
  let siblings = category.subcategories || [];
  for (const slug of segments) {
    const node = siblings.find((candidate) => candidate.slug === slug);
    if (!node) return null;
    path.push(node);
    siblings = node.children || [];
  }
  return { category, path, group: path.at(-1) };
}

export function findServiceRoute(category, segments = []) {
  if (!category || segments.length < 2) return null;

  const serviceSlug = segments.at(-1);
  const groupSlugs = segments.slice(0, -1);
  const path = [];
  let siblings = category.subcategories || [];

  for (const slug of groupSlugs) {
    const node = siblings.find((candidate) => candidate.slug === slug);
    if (!node) return null;
    path.push(node);
    siblings = node.children || [];
  }

  const service = path.at(-1)?.services?.find((item) => item.slug === serviceSlug);
  return service ? { category, path, service } : null;
}
