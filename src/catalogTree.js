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
