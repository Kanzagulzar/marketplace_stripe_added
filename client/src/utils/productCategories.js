export function groupProductsByCategory(products) {
  const groups = new Map();

  for (const product of products) {
    const name = product.category?.trim().replace(/\s+/g, ' ') || 'Uncategorized';
    const key = name.toLowerCase();
    const group = groups.get(key);

    if (group) {
      group.products.push(product);
    } else {
      groups.set(key, { key, name, products: [product] });
    }
  }

  return Array.from(groups.values());
}
