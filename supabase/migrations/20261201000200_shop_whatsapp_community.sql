-- =====================================================================
-- Lien de communauté / groupe WhatsApp propre à chaque boutique
-- Réservé aux forfaits Business et Premium (contrôlé côté serveur).
-- =====================================================================

alter table public.shops
  add column if not exists whatsapp_community_url text
  check (whatsapp_community_url is null or char_length(whatsapp_community_url) <= 500);
