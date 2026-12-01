import type { Metadata } from "next";
import Link from "next/link";
import { CreditCard, ArrowRight, LogOut } from "lucide-react";
import { requireShop, getUser } from "@/lib/supabase/server";
import { getShopSubscription } from "@/lib/subscription";
import { FEATURES } from "@/config/features";
import { signOut } from "@/app/(auth)/actions";
import { SettingsForm } from "./settings-form";
import { AccountSettingsCard } from "./account-settings-card";
import { OrderNotificationsCard } from "./order-notifications-card";
import type { DeliveryZone } from "@/types/database";

export const metadata: Metadata = { title: "Paramètres de la boutique" };

export default async function SettingsPage() {
  const [{ shop, supabase }, user] = await Promise.all([
    requireShop(),
    getUser(),
  ]);
  const subscription = await getShopSubscription(shop.id);
  const hasWhatsappCommunity =
    subscription.effectivePlan.id === "business" || subscription.effectivePlan.id === "premium";

  const { data: zones } = await supabase
    .from("delivery_zones")
    .select("*")
    .eq("shop_id", shop.id)
    .order("name");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Paramètres</h1>
        <p className="text-muted text-sm">
          Gérez les coordonnées, options de livraison, horaires, sécurité et{" "}
          {FEATURES.ENABLE_ORDER_AUDIO_AND_VISUAL_ALERTS || FEATURES.ENABLE_WEB_PUSH_NOTIFICATIONS
            ? "notifications"
            : "e-mails"}{" "}
          de votre boutique.
        </p>
      </div>

      <Link
        href="/tableau-de-bord/abonnement"
        className="flex items-center justify-between rounded-3xl border border-line bg-white p-5 shadow-xs hover:border-brand-600 hover:shadow-md transition-all group"
      >
        <div className="flex items-center gap-3.5">
          <span className="grid size-11 place-items-center rounded-2xl bg-brand-50 text-brand-600 group-hover:scale-105 transition-transform">
            <CreditCard className="size-6" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-ink">Mon Abonnement & Limites</h2>
            <p className="text-xs text-muted">Consultez votre formule, vos quotas de produits et vos commandes mensuelles.</p>
          </div>
        </div>
        <ArrowRight className="size-5 text-muted group-hover:text-brand-600 group-hover:translate-x-1 transition-all" />
      </Link>

      {/* 1. Informations et style de la boutique */}
      <SettingsForm
        shop={shop}
        initialZones={(zones as DeliveryZone[]) ?? []}
        hasWhatsappCommunity={hasWhatsappCommunity}
      />

      {/* 2. Notifications de commande par e-mail (Point 3) */}
      <OrderNotificationsCard
        initialEnabled={shop.order_notifications_enabled ?? true}
        hasOrderEmailNotifications={subscription.effectivePlan.has_order_email_notifications}
        currentPlanName={subscription.effectivePlan.name}
      />

      {/* 3. Compte Commerçant & Sécurité (Point 2) */}
      <AccountSettingsCard currentEmail={user?.email || ""} />

      {/* 5. Déconnexion (accessible sur mobile sous les paramètres) */}
      <div className="pt-2 md:hidden">
        <form action={signOut}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-danger-200 bg-danger-50/60 py-3 text-sm font-bold text-danger-700 hover:bg-danger-100 transition-colors"
          >
            <LogOut className="size-4" />
            <span>Se déconnecter</span>
          </button>
        </form>
      </div>
    </div>
  );
}
