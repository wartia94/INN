import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { UPDATES_MONTHS, getProduct, isTier } from "@/lib/catalog";
import { db } from "@/lib/cf";
import { generateLicenseKey, updatesUntil } from "@/lib/license";
import { cryptoProvider, stripe } from "@/lib/stripe";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) return NextResponse.json({ error: "Firma mancante." }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(await request.text(), signature, secret, undefined, cryptoProvider);
  } catch {
    return NextResponse.json({ error: "Firma non valida." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    if (session.payment_status === "paid") await recordPurchase(session);
  } else if (event.type === "charge.refunded") {
    const charge = event.data.object;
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
  const orderId = crypto.randomUUID();
  const now = new Date();

  // Idempotente: se Stripe ripete l'evento, ordine e licenza non vengono duplicati.
  await db().batch([
    db()
      .prepare(
        `INSERT INTO orders (id, user_id, stripe_session_id, stripe_payment_intent, product_slug, tier,
           amount_cents, currency, livemode, customer_email)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
         ON CONFLICT (stripe_session_id) DO NOTHING`,
      )
      .bind(
        orderId,
        userId,
        session.id,
        typeof session.payment_intent === "string" ? session.payment_intent : null,
        product.slug,
        tier,
        session.amount_total ?? 0,
        session.currency ?? "eur",
        session.livemode ? 1 : 0,
        session.customer_details?.email ?? session.customer_email ?? null,
      ),
    db()
      .prepare(
        `INSERT INTO licenses (id, user_id, order_id, product_slug, tier, license_key, updates_until, livemode)
         SELECT ?1, user_id, id, product_slug, tier, ?2, ?3, livemode FROM orders WHERE stripe_session_id = ?4
         ON CONFLICT (order_id) DO NOTHING`,
      )
      .bind(crypto.randomUUID(), generateLicenseKey(), updatesUntil(now, UPDATES_MONTHS).toISOString(), session.id),
  ]);
}

async function recordRefund(paymentIntent: string) {
  await db().batch([
    db().prepare("UPDATE orders SET status = 'refunded' WHERE stripe_payment_intent = ?1").bind(paymentIntent),
    db()
      .prepare(
        "UPDATE licenses SET status = 'revoked' WHERE order_id IN (SELECT id FROM orders WHERE stripe_payment_intent = ?1)",
      )
      .bind(paymentIntent),
  ]);
}
