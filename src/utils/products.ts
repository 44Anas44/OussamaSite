import { getSiteContent } from '../data/siteContent';
import type { Product } from '../types/clinic';

export function getProductById(id: string | undefined): Product | undefined {
  return getSiteContent().products.find((p) => p.id === id);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const products = getSiteContent().products;
  const sameCategory = products.filter((p) => p.id !== product.id && p.category === product.category);
  const others = products
    .filter((p) => p.id !== product.id && p.category !== product.category)
    .sort((a, b) => b.popularity - a.popularity);
  return [...sameCategory, ...others].slice(0, limit);
}

export function getPriceBounds(): [number, number] {
  const products = getSiteContent().products;
  const max = products.length ? Math.max(...products.map((p) => p.price)) : 0;
  return [0, Math.max(10, Math.ceil(max / 10) * 10)];
}
