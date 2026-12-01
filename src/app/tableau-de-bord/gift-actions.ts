"use server";

import { revalidatePath } from "next/cache";
import { requireShop } from "@/lib/supabase/server";

/** Marque comme lus les messages / cadeaux de l'administrateur pour la boutique courante. */
export async function markAdminMessagesReadAction(ids: string[]): Promise<{ ok: boolean }> {
  if (!Array.isArray(ids) || ids.length === 0) return { ok: true };
  const { shop, supabase } = await requireShop();

  const { error } = await supabase
    .from("shop_admin_messages")
    .update({ read_at: new Date().toISOString() })
    .in("id", ids.slice(0, 50))
    .eq("shop_id", shop.id)
    .is("read_at", null);

  if (error) return { ok: false };
  revalidatePath("/tableau-de-bord");
  return { ok: true };
}
