// Modalità di vendita del negozio.
// - "waitlist": nessun pagamento, solo lista d'attesa (predefinita)
// - "test": lista d'attesa + checkout Stripe in modalità test (nessun addebito reale)
// - "live": vendite reali. Da attivare solo con partita IVA e fatturazione elettronica.
export type SalesMode = "waitlist" | "test" | "live";

export function salesMode(env: NodeJS.ProcessEnv = process.env): SalesMode {
  const v = env.SALES_MODE;
  return v === "test" || v === "live" ? v : "waitlist";
}

/**
 * Il checkout è permesso solo se la chiave Stripe corrisponde alla modalità:
 * in "test" accetta solo chiavi sk_test_, in "live" solo sk_live_ e solo
 * con ALLOW_LIVE_SALES=yes. Così una chiave live non può finire in uso per errore.
 */
export function checkoutAllowed(env: NodeJS.ProcessEnv = process.env): { ok: true; mode: "test" | "live" } | { ok: false; reason: string } {
  const mode = salesMode(env);
  const key = env.STRIPE_SECRET_KEY ?? "";
  if (mode === "waitlist") return { ok: false, reason: "Le vendite non sono ancora aperte." };
  if (mode === "test") {
    if (!key.startsWith("sk_test_") && !key.startsWith("rk_test_"))
      return { ok: false, reason: "In modalità test serve una chiave Stripe di test." };
    return { ok: true, mode };
  }
  if (env.ALLOW_LIVE_SALES !== "yes") return { ok: false, reason: "Le vendite reali non sono abilitate." };
  if (!key.startsWith("sk_live_") && !key.startsWith("rk_live_"))
    return { ok: false, reason: "In modalità live serve una chiave Stripe live." };
  return { ok: true, mode };
}

export function siteUrl(env: NodeJS.ProcessEnv = process.env): string {
  const url = env.NEXT_PUBLIC_SITE_URL || (env.VERCEL_URL ? `https://${env.VERCEL_URL}` : "http://localhost:3000");
  return url.replace(/\/$/, "");
}

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
