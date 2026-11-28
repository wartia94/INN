import { NextResponse } from "next/server";
import { z } from "zod";
import { TIER_INFO, getProduct } from "@/lib/catalog";
import { checkoutAllowed, siteUrl } from "@/lib/config";
import { stripe } from "@/lib/stripe";
import { getUser } from "@/lib/supabase/server";

const schema = z.object({
  product: z.string().max(64),
  tier: z.enum(["personale", "commerciale"]),
});

export async function POST(request: Request) {
  const allowed = checkoutAllowed();
  if (!allowed.ok) return NextResponse.json({ error: allowed.reason }, { status: 403 });

  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Accedi per acquistare.", login: true }, { status: 401 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  const product = parsed.success ? getProduct(parsed.data.product) : undefined;
  if (!parsed.success || !product) return NextResponse.json({ error: "Prodotto non valido." }, { status: 400 });
  const tier = parsed.data.tier;

  const base = siteUrl();
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    customer_email: user.email,
    client_reference_id: user.id,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: product.prices[tier],
          product_data: {
            name: `${product.name} · ${TIER_INFO[tier].label}`,
            description: TIER_INFO[tier].summary,
          },
        },
      },
    ],
    custom_text: {
      submit: {
        message:
          "Confermando chiedi la fornitura immediata del contenuto digitale e accetti che il diritto di recesso decada al primo download.",
      },
    },
    metadata: { product: product.slug, tier, user_id: user.id },
    success_url: `${base}/grazie?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/prodotti/${product.slug}`,
  });

  return NextResponse.json({ url: session.url });
}
