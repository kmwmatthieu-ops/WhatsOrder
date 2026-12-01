"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Store, Flag, BadgeCheck, Plus, Check } from "lucide-react";
import { formatFCFA } from "@/lib/format";
import { ReportModal } from "@/components/shop/report-modal";
import { trackCustomerActivityAction } from "@/app/compte/actions";
import { useExplorerCart } from "@/lib/cart/explorer-cart-context";
import { ExplorerProductModal } from "@/components/explorer/explorer-product-modal";
import type { ExplorerProduct } from "@/types/database";

interface ExplorerCardProps {
  product: ExplorerProduct;
  isFollowing?: boolean;
}

export function ExplorerCard({ product }: ExplorerCardProps) {
  const [showReport, setShowReport] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const { addItem } = useExplorerCart();

  const hasDiscount = (product.product_discount_percent ?? 0) > 0;
  const discountedPrice = hasDiscount
    ? Math.max(1, Math.round(product.product_price * (100 - product.product_discount_percent) / 100))
    : product.product_price;
  const isOutOfStock = product.product_stock !== null && product.product_stock <= 0;

  function track() {
    trackCustomerActivityAction(
      "click",
      product.product_id,
      product.shop_id,
      product.category_id
    ).catch(() => {});
  }

  function openDetail() {
    setShowDetail(true);
    track();
  }

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;

    addItem(product, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1200);
    track();
  }

  return (
    <>
      <div className="group relative flex min-w-0 flex-col rounded-3xl border border-line bg-white p-2.5 sm:p-3 shadow-xs hover:border-brand-600 hover:shadow-md transition-all">
        {/* Image : ouvre la fiche détaillée du produit */}
        <button
          type="button"
          onClick={openDetail}
          className="relative block aspect-square w-full overflow-hidden rounded-2xl bg-sand/60 cursor-pointer"
          aria-label={`Voir le détail de ${product.product_name}`}
        >
          {product.product_image_url ? (
            <Image
              src={product.product_image_url}
              alt={product.product_name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted text-xs">
              Pas d&apos;image
            </div>
          )}

          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
            {hasDiscount && (
              <span className="rounded-xl bg-danger-600 px-2 py-0.5 text-[10px] font-black text-white shadow-xs">
                -{product.product_discount_percent}%
              </span>
            )}
            {isOutOfStock && (
              <span className="rounded-xl bg-black/75 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                Rupture
              </span>
            )}
          </div>
        </button>

        {/* Informations produit */}
        <div className="flex flex-1 flex-col pt-2.5">
          {/* Boutique (seul lien vers la boutique) + signalement */}
          <div className="flex items-center justify-between gap-1 text-[11px] text-muted">
            <Link
              href={`/${product.shop_slug}`}
              onClick={track}
              className="inline-flex min-w-0 flex-1 items-center gap-1 rounded-md hover:text-brand-700 hover:underline underline-offset-2"
              title={`Visiter la boutique ${product.shop_name}`}
            >
              <Store className="size-3 shrink-0 text-brand-600" />
              <span className="truncate font-semibold text-ink/80">{product.shop_name}</span>
              {product.shop_is_certified && (
                <span title="Boutique vérifiée" className="shrink-0">
                  <BadgeCheck className="size-3.5 fill-blue-600 text-white" />
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowReport(true);
              }}
              className="shrink-0 p-0.5 text-muted hover:text-danger-600 transition-colors cursor-pointer"
              title="Signaler ce produit"
            >
              <Flag className="size-3" />
            </button>
          </div>

          {/* Nom + prix juste en dessous */}
          <button
            type="button"
            onClick={openDetail}
            className="mt-1 flex flex-1 flex-col items-start text-left cursor-pointer"
          >
            <h3 className="line-clamp-2 text-xs sm:text-sm font-bold leading-snug text-ink group-hover:text-brand-700 transition-colors break-words">
              {product.product_name}
            </h3>
            <span className="mt-1 text-sm sm:text-base font-extrabold text-ink">
              {formatFCFA(discountedPrice)}
            </span>
            {hasDiscount && (
              <span className="text-[10px] text-muted line-through">
                {formatFCFA(product.product_price)}
              </span>
            )}
          </button>

          {/* Sous la ligne : uniquement le bouton Ajouter */}
          <div className="mt-2.5 border-t border-line/60 pt-2.5">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
              className={`flex w-full items-center justify-center gap-1 rounded-2xl px-3 py-2 text-xs font-bold text-white shadow-xs transition-all active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                isAdded ? "bg-emerald-600" : "bg-brand-600 hover:bg-brand-700"
              }`}
              title={isOutOfStock ? "Rupture de stock" : "Ajouter au panier"}
            >
              {isAdded ? (
                <>
                  <Check className="size-3.5 stroke-[3]" />
                  <span>Ajouté</span>
                </>
              ) : (
                <>
                  <Plus className="size-3.5 stroke-[3]" />
                  <span>{isOutOfStock ? "Rupture" : "Ajouter"}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {showDetail && (
        <ExplorerProductModal product={product} onClose={() => setShowDetail(false)} />
      )}

      <ReportModal
        isOpen={showReport}
        onClose={() => setShowReport(false)}
        targetType="product"
        targetName={product.product_name}
        shopId={product.shop_id}
        productId={product.product_id}
      />
    </>
  );
}
