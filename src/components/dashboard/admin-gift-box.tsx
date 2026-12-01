"use client";

import { useEffect, useState, useTransition } from "react";
import { Gift, X, Sparkles, Crown, Briefcase, CalendarClock } from "lucide-react";
import { markAdminMessagesReadAction } from "@/app/tableau-de-bord/gift-actions";

export type AdminGiftMessage = {
  id: string;
  plan_id: string | null;
  duration_months: number | null;
  message: string | null;
  created_at: string;
};

const PLAN_LABELS: Record<string, string> = {
  business: "Business",
  premium: "Premium",
};

function durationLabel(months: number | null) {
  if (!months) return "sans limite de durée";
  if (months === 12) return "pour 1 an";
  return `pour ${months} mois`;
}

/**
 * Paquet cadeau pulsé affiché sur l'accueil du commerçant lorsqu'un
 * administrateur lui a offert un forfait. Un clic ouvre le message de l'admin.
 */
export function AdminGiftBox({ messages }: { messages: AdminGiftMessage[] }) {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && handleClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (messages.length === 0 || dismissed) return null;

  const latest = messages[0];
  const planName = PLAN_LABELS[latest.plan_id ?? ""] ?? latest.plan_id ?? "Premium";

  function handleClose() {
    setOpen(false);
    setDismissed(true);
    startTransition(async () => {
      await markAdminMessagesReadAction(messages.map((m) => m.id));
    });
  }

  return (
    <>
      {/* Bouton paquet cadeau pulsé */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative flex w-full items-center gap-4 overflow-hidden rounded-3xl border border-accent-100 bg-linear-to-r from-accent-100/60 via-white to-brand-50 p-4 text-left shadow-xs hover:shadow-md transition-all cursor-pointer"
        aria-label="Ouvrir le cadeau de l'administrateur"
      >
        <span className="relative grid size-14 shrink-0 place-items-center">
          <span className="absolute inset-0 rounded-2xl bg-accent-500/40 animate-ping" aria-hidden />
          <span className="relative grid size-14 place-items-center rounded-2xl bg-accent-500 text-white shadow-lg animate-heartbeat">
            <Gift className="size-7" />
          </span>
          {messages.length > 1 && (
            <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-brand-600 text-[10px] font-black text-white ring-2 ring-white">
              {messages.length}
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-extrabold text-ink">Vous avez reçu un cadeau ! 🎉</span>
          <span className="block text-xs text-muted">
            L&apos;équipe Bon Waz à Dealer vous a laissé un message. Touchez pour l&apos;ouvrir.
          </span>
        </span>
      </button>

      {/* Modal du message */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="gift-title"
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl animate-in zoom-in-95 fade-in duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleClose}
              className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-white/80 text-ink hover:bg-white cursor-pointer"
              aria-label="Fermer"
            >
              <X className="size-5" />
            </button>

            <div className="flex flex-col items-center gap-2 bg-linear-to-br from-accent-500 to-brand-600 px-6 pb-6 pt-8 text-center text-white">
              <span className="grid size-16 place-items-center rounded-3xl bg-white/20 backdrop-blur-xs">
                <Gift className="size-9" />
              </span>
              <h2 id="gift-title" className="text-lg font-black">
                Un forfait {planName} vous est offert !
              </h2>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90">
                <CalendarClock className="size-3.5" />
                <span>Actif dès maintenant, {durationLabel(latest.duration_months)}</span>
              </p>
            </div>

            <div className="flex max-h-[50vh] flex-col gap-3 overflow-y-auto p-5">
              {messages.map((m) => {
                const name = PLAN_LABELS[m.plan_id ?? ""] ?? m.plan_id ?? "";
                return (
                  <div key={m.id} className="rounded-2xl border border-line bg-sand/30 p-4">
                    <div className="mb-2 flex items-center justify-between gap-2 text-[11px] text-muted">
                      <span className="inline-flex items-center gap-1 font-bold text-ink">
                        {m.plan_id === "premium" ? (
                          <Crown className="size-3.5 text-accent-500" />
                        ) : (
                          <Briefcase className="size-3.5 text-brand-600" />
                        )}
                        Forfait {name} · {durationLabel(m.duration_months)}
                      </span>
                      <span>{new Date(m.created_at).toLocaleDateString("fr-FR")}</span>
                    </div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                      Message de l&apos;administrateur
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink">
                      {m.message?.trim() ||
                        `Bonne nouvelle ! L'équipe vous offre le forfait ${name} pour accompagner la croissance de votre boutique.`}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-line p-4">
              <button
                type="button"
                onClick={handleClose}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 text-sm font-bold text-white hover:bg-brand-700 transition-colors cursor-pointer"
              >
                <Sparkles className="size-4" />
                <span>Merci, j&apos;en profite !</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
