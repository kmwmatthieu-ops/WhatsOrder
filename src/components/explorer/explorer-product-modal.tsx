"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Minus, Plus, ShoppingBag, ImageIcon, Store, BadgeCheck, ArrowRight, Check } from "lucide-react";
import { formatFCFA } from "@/lib/format";
import { useExplorerCart } from "@/lib/cart/explorer-cart-context";
import type { ExplorerProduct } from "@/types/database";

/**
 * Fiche détaillée d'un produit Explorer : nom, prix, description complète,
 * ajout au panier et accès à la boutique propriétaire.
 */
export function ExplorerProductModal({
  product,
  onClose,
}: {
  product: ExplorerProduct;
  onClose: () => void;
}) {
  const { addItem } = useExplorerCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const hasDiscount = (product.product_discount_percent ?? 0) > 0;
  const price = hasDiscount
    ? Math.max(1, Math.round(product.product_price * (100 - product.product_discount_percent) / 100))
    : product.product_price;
  const isOutOfStock = product.product_stock !== null && product.product_stock <= 0;
  const maxQty = product.product_stock ?? 999;

  // Fermeture avec Échap + blocage du scroll de fond
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  function handleAdd() {
    if (isOutOfStock) return;
    addItem(product, quantity);
    setAdded(true);
    setTimeout(onClose, 650);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.product_name}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-line bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 z-10 grid size-9 place-items-center rounded-full bg-white/90 text-ink shadow-md backdrop-blur-xs hover:bg-white cursor-pointer"
          aria-label="Fermer"
        >
          <X className="size-5" />
        </button>

        <div className="flex-1 overflow-y-auto">
          <div className="relative aspect-4/3 w-full bg-sand">
            {product.product_image_url ? (
              <Image
                src={product.product_image_url}
                alt={product.product_name}
                fill
                sizes="(max-width: 640px) 100vw, 500px"
                className="object-cover"
              />
            ) : (
              <div className="grid h-full w-full place-items-center text-muted">
                <ImageIcon className="size-12" aria-hidden />
              </div>
            )}
            {hasDiscount && !isOutOfStock && (
              <span className="absolute left-3.5 top-3.5 rounded-xl bg-danger-600 px-3 py-1 text-xs font-black text-white shadow-md">
                -{product.product_discount_percent}%
              </span>
            )}
          </div>

          <div className="flex flex-col gap-4 p-5">
            <div>
              <Link
                href={`/${product.shop_slug}`}
                className="mb-1.5 inline-flex items-center gap-1.5 text-xs text-muted hover:text-brand-700"
              >
                <Store className="size-3.5 shrink-0 text-brand-600" />
                <span className="font-semibold text-ink/90">{product.shop_name}</span>
                {product.shop_is_certified && (
                  <BadgeCheck className="size-3.5 shrink-0 fill-blue-600 text-white" />
                )}
              </Link>
              <h2 className="text-lg sm:text-xl font-extrabold text-ink break-words">
                {product.product_name}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <p className="text-xl font-extrabold text-brand-700">{formatFCFA(price)}</p>
                {hasDiscount && (
                  <span className="text-sm font-semibold text-muted line-through">
                    {formatFCFA(product.product_price)}
                  </span>
                )}
              </div>
              {product.product_stock !== null && (
                <p className="mt-1 text-xs text-muted">
                  {product.product_stock > 0
                    ? `${product.product_stock} disponible${product.product_stock > 1 ? "s" : ""} en stock`
                    : "Rupture de stock"}
                </p>
              )}
            </div>

            <div className="border-t border-line pt-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted">Description</h4>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink/80">
                {product.product_description?.trim() || "Aucune description fournie par le commerçant."}
              </p>
            </div>

            <Link
              href={`/${product.shop_slug}`}
              className="flex items-center justify-between rounded-2xl border border-line bg-sand/40 px-4 py-3 text-sm font-bold text-ink hover:border-brand-600 hover:text-brand-700 transition-colors"
            >
              <span className="inline-flex min-w-0 items-center gap-2">
                <Store className="size-4 shrink-0 text-brand-600" />
                <span className="truncate">Visiter la boutique {product.shop_name}</span>
              </span>
              <ArrowRight className="size-4 shrink-0" />
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-3 border-t border-line bg-white p-4">
          {!isOutOfStock && (
            <div className="flex items-center rounded-2xl border border-line bg-sand/60 p-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="grid size-9 place-items-center rounded-xl bg-white text-ink shadow-xs disabled:opacity-40"
                aria-label="Diminuer la quantité"
              >
                <Minus className="size-4" />
              </button>
              <span className="w-8 text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                disabled={quantity >= maxQty}
                className="grid size-9 place-items-center rounded-xl bg-white text-ink shadow-xs disabled:opacity-40"
                aria-label="Augmenter la quantité"
              >
                <Plus className="size-4" />
              </button>
            </div>
          )}
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAdd}
            className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl font-bold text-white shadow-md transition-all active:scale-98 disabled:cursor-not-allowed disabled:bg-gray-400 ${
              added ? "bg-emerald-600" : "bg-brand-600 hover:bg-brand-700"
            }`}
          >
            {added ? <Check className="size-5" /> : <ShoppingBag className="size-5 shrink-0" />}
            <span>{isOutOfStock ? "Produit épuisé" : added ? "Ajouté" : "Ajouter au panier"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
