"use client";

import { ShoppingBag } from "lucide-react";
import { useExplorerCart } from "@/lib/cart/explorer-cart-context";

/**
 * Icône panier flottante (coin inférieur droit), façon bouton « support client ».
 * N'apparaît qu'à partir du premier produit ajouté, avec une pastille du nombre d'articles.
 */
export function ExplorerFloatingCart() {
  const { itemCount, setIsCartDrawerOpen, isCartDrawerOpen } = useExplorerCart();

  if (itemCount === 0 || isCartDrawerOpen) return null;

  return (
    <button
      type="button"
      onClick={() => setIsCartDrawerOpen(true)}
      aria-label={`Ouvrir mon panier (${itemCount} article${itemCount > 1 ? "s" : ""})`}
      title="Mon panier"
      className="fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-brand-600 text-white shadow-xl hover:bg-brand-700 active:scale-95 transition-all cursor-pointer animate-in zoom-in duration-200"
    >
      {/* Halo pulsé */}
      <span className="absolute inset-0 rounded-full bg-brand-500/50 animate-ping" aria-hidden />
      <ShoppingBag className="relative size-6" />
      <span className="absolute -top-1 -right-1 grid min-w-5 h-5 place-items-center rounded-full bg-accent-500 px-1 text-[10px] font-black text-white ring-2 ring-white">
        {itemCount > 99 ? "99+" : itemCount}
      </span>
    </button>
  );
}
