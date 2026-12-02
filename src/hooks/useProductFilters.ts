import { useCallback, useMemo, useState } from 'react';
import { useSiteContent } from '../contexts/SiteContentContext';
import { getCategoryLabel } from '../data/siteContent';
import type { LocationId, Product, ProductCategory } from '../types/clinic';
import { getPriceBounds } from '../utils/products';
import { totalStock } from '../utils/stock';

export type SortKey = 'popular' | 'priceAsc' | 'priceDesc' | 'newest';

export interface ProductFilters {
  query: string;
  categories: ProductCategory[];
  priceRange: [number, number];
  locations: LocationId[];
  inStockOnly: boolean;
  sort: SortKey;
}

export const PAGE_SIZE = 9;

function matchesQuery(product: Product, query: string, categoryLabel: string): boolean {
  if (!query.trim()) return true;
  const q = query.trim().toLowerCase();
  return [product.name, product.short, categoryLabel].some((s) => s.toLowerCase().includes(q));
}

function sortProducts(list: Product[], sort: SortKey): Product[] {
  const copy = [...list];
  switch (sort) {
    case 'priceAsc':
      return copy.sort((a, b) => a.price - b.price);
    case 'priceDesc':
      return copy.sort((a, b) => b.price - a.price);
    case 'newest':
      return copy.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
    default:
      return copy.sort((a, b) => b.popularity - a.popularity);
  }
}

export function useProductFilters() {
  const { content } = useSiteContent();
  const { products, productCategories } = content;
  const priceBounds = useMemo(() => getPriceBounds(), [products]);

  const [filters, setFilters] = useState<ProductFilters>(() => ({
    query: '',
    categories: [],
    priceRange: priceBounds,
    locations: [],
    inStockOnly: false,
    sort: 'popular'
  }));
  const [page, setPage] = useState(1);

  const update = useCallback((patch: Partial<ProductFilters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  }, []);

  const toggleCategory = useCallback((id: ProductCategory) => {
    setFilters((f) => ({
      ...f,
      categories: f.categories.includes(id) ? f.categories.filter((c) => c !== id) : [...f.categories, id]
    }));
    setPage(1);
  }, []);

  const toggleLocation = useCallback((id: LocationId) => {
    setFilters((f) => ({
      ...f,
      locations: f.locations.includes(id) ? f.locations.filter((l) => l !== id) : [...f.locations, id]
    }));
    setPage(1);
  }, []);

  const reset = useCallback(() => {
    setFilters((f) => ({ ...f, categories: [], locations: [], priceRange: priceBounds, inStockOnly: false }));
    setPage(1);
  }, [priceBounds]);

  const results = useMemo(() => {
    const filtered = products.filter((p) => {
      const categoryLabel = getCategoryLabel(productCategories, p.category, 'en');
      if (!matchesQuery(p, filters.query, categoryLabel)) return false;
      if (filters.categories.length && !filters.categories.includes(p.category)) return false;
      if (p.price < filters.priceRange[0] || p.price > filters.priceRange[1]) return false;
      if (filters.locations.length && !filters.locations.some((l) => (p.stock[l] ?? 0) > 0)) return false;
      if (filters.inStockOnly && totalStock(p) <= 0) return false;
      return true;
    });
    return sortProducts(filtered, filters.sort);
  }, [filters, products, productCategories]);

  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = results.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const priceChanged = filters.priceRange[0] !== priceBounds[0] || filters.priceRange[1] !== priceBounds[1];
  const activeCount =
    filters.categories.length + filters.locations.length + (filters.inStockOnly ? 1 : 0) + (priceChanged ? 1 : 0);

  return {
    filters,
    update,
    toggleCategory,
    toggleLocation,
    reset,
    results,
    pageItems,
    page: currentPage,
    setPage,
    totalPages,
    activeCount,
    priceBounds
  };
}

export type ProductFiltersController = ReturnType<typeof useProductFilters>;
