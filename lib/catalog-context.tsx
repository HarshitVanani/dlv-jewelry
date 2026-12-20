'use client';

import { createContext, useContext, useMemo } from 'react';
import { CATEGORIES, PRODUCTS, type Product } from '@/lib/catalog';

/**
 * The shop's live product list (from the database, passed down by the root
 * layout). Every component reads products from here, so an admin change
 * shows everywhere at once.
 */
interface Catalog {
  products: Product[];
  byId: (id: string) => Product | undefined;
  categories: typeof CATEGORIES;
}

const Ctx = createContext<Catalog | null>(null);

function build(products: Product[]): Catalog {
  const map = new Map(products.map((p) => [p.id, p]));
  return { products, byId: (id) => map.get(id), categories: CATEGORIES };
}

export function CatalogProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  const value = useMemo(() => build(products), [products]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

const FALLBACK = build(PRODUCTS.map((p) => ({ ...p, render: true })));

export function useCatalog(): Catalog {
  return useContext(Ctx) ?? FALLBACK;
}
