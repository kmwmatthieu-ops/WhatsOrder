"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Store, ShoppingBag, ArrowRight, Info } from "lucide-react";
import { formatFCFA } from "@/lib/format";
import {
  EXPLORER_CART_STORAGE_KEY,
  type ExplorerCartItem,
} from "@/lib/cart/explorer-cart-context";

type ShopGroup = {
  shopId: string;
  shopName: string;
  shopSlug: string;
  items: ExplorerCartItem[];
  total: number;
};

/**
 * Affiché sur la page de confirmation d'une commande :
 * 1. retire du panier Explorer les articles de la boutique qui vient d'être commandée ;
 * 2. si le panier contenait des produits d'autres boutiques, liste ces boutiques
 *    (avec leurs produits) pour que le client sache à qui ils appartiennent.
 */
export function ExplorerRemainingShopsNotice({
  shopId,
  shopName,
}: {
  shopId: string;
  shopName: string;
}) {
  const [groups, setGroups] = useState<ShopGroup[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(EXPLORER_CART_STORAGE_KEY);
      if (!raw) return;
      const all: ExplorerCartItem[] = JSON.parse(raw);
      if (!all.some((i) => i.shopId === shopId)) return; // commande hors panier Explorer

      const remaining = all.filter((i) => i.shopId !== shopId);
      localStorage.setItem(EXPLORER_CART_STORAGE_KEY, JSON.stringify(remaining));

      const map = new Map<string, ShopGroup>();
      for (const it of remaining) {
        const g = map.get(it.shopId) ?? {
          shopId: it.shopId,
          shopName: it.shopName,
          shopSlug: it.shopSlug,
          items: [],
          total: 0,
        };
        g.items.push(it);
        g.total += it.price * it.quantity;
        map.set(it.shopId, g);
      }
      setGroups(Array.from(map.values()));
    } catch {
      /* ignore */
    }
  }, [shopId]);

  if (groups.length === 0) return null;

  return (
    <section className="rounded-3xl border border-amber-200 bg-amber-50 p-5 shadow-xs flex flex-col gap-3">
      <div className="flex items-start gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700">
          <Info className="size-5" />
        </span>
        <div>
          <h2 className="text-sm font-extrabold text-amber-950">
            Vous avez choisi des produits de plusieurs boutiques
          </h2>
          <p className="mt-0.5 text-xs text-amber-800">
            Votre commande chez <strong>{shopName}</strong> est enregistrée et le commerçant a été
            prévenu. Les produits suivants appartiennent à d&apos;autres boutiques et doivent être
            commandés séparément :
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {groups.map((g) => (
          <div key={g.shopId} className="rounded-2xl border border-amber-200 bg-white p-3">
            <div className="flex items-center justify-between gap-2 border-b border-line/60 pb-2">
              <Link
                href={`/${g.shopSlug}`}
                className="inline-flex min-w-0 items-center gap-1.5 text-xs font-extrabold text-ink hover:text-brand-700"
              >
                <Store className="size-3.5 shrink-0 text-brand-600" />
                <span className="truncate">{g.shopName}</span>
              </Link>
              <span className="shrink-0 text-xs font-black text-ink">{formatFCFA(g.total)}</span>
            </div>
            <ul className="mt-2 flex flex-col gap-1 text-xs text-muted">
              {g.items.map((it) => (
                <li key={it.productId} className="flex justify-between gap-2">
                  <span className="truncate">
                    {it.quantity}× {it.name}
                  </span>
                  <span className="shrink-0">{formatFCFA(it.price * it.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <Link
        href="/explorer?panier=1"
        className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-brand-600 text-xs font-bold text-white shadow-xs hover:bg-brand-700 transition-colors"
      >
        <ShoppingBag className="size-4" />
        <span>Finaliser mes autres commandes</span>
        <ArrowRight className="size-3.5" />
      </Link>
    </section>
  );
}
