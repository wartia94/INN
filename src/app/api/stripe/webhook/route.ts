import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { UPDATES_MONTHS, getProduct, isTier } from "@/lib/catalog";
import { generateLicenseKey, updatesUntil } from "@/lib/license";
import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) return NextResponse.json({ error: "Firma mancante." }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Firma non valida." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status === "paid") await recordPurchase(session);
  } else if (event.type === "charge.refunded") {
    const charge = event.data.object as Stripe.Charge;
    if (typeof charge.payment_intent === "string") await recordRefund(charge.payment_intent);
  }
  return NextResponse.json({ received: true });
}

async function recordPurchase(session: Stripe.Checkout.Session) {
  const { product: slug, tier, user_id: userId } = session.metadata ?? {};
  const product = slug ? getProduct(slug) : undefined;
  if (!product || !isTier(tier) || !userId) {
    console.error("webhook: metadati non validi", session.id);
    return;
  }
  const db = createAdminClient();

  const { data: order, error } = await db
    .from("orders")
    .upsert(
      {
        user_id: userId,
        stripe_session_id: session.id,
        stripe_payment_intent: typeof session.payment_intent === "string" ? session.payment_intent : null,
        product_slug: product.slug,
        tier,
        amount_cents: session.amount_total ?? 0,
        currency: session.currency ?? "eur",
        livemode: session.livemode,
        customer_email: session.customer_details?.email ?? session.customer_email,
      },
      { onConflict: "stripe_session_id", ignoreDuplicates: false },
    )
    .select("id, created_at")
    .single();
  if (error || !order) throw new Error(`webhook: ordine non salvato: ${error?.message}`);

  // Una licenza per ordine: se Stripe ripete l'evento, non ne crea un'altra.
  const { error: licError } = await db.from("licenses").upsert(
    {
      user_id: userId,
      order_id: order.id,
      product_slug: product.slug,
      tier,
      license_key: generateLicenseKey(),
      updates_until: updatesUntil(new Date(order.created_at), UPDATES_MONTHS).toISOString(),
      livemode: session.livemode,
    },
    { onConflict: "order_id", ignoreDuplicates: true },
  );
  if (licError) throw new Error(`webhook: licenza non salvata: ${licError.message}`);
}

async function recordRefund(paymentIntent: string) {
  const db = createAdminClient();
  const { data: orders } = await db
    .from("orders")
    .update({ status: "refunded" })
    .eq("stripe_payment_intent", paymentIntent)
    .select("id");
  const ids = (orders ?? []).map((o) => o.id);
  if (ids.length) await db.from("licenses").update({ status: "revoked" }).in("order_id", ids);
}
