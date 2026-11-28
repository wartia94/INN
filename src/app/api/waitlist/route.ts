import { NextResponse } from "next/server";
import { z } from "zod";
import { getProduct } from "@/lib/catalog";
import { db } from "@/lib/cf";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  product: z.string().max(64).optional().nullable(),
  tier: z.enum(["personale", "commerciale"]).optional().nullable(),
  consent: z.literal(true),
  // Campo trappola per i bot: deve restare vuoto.
  website: z.string().max(0).optional(),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Controlla l'email e accetta l'informativa." }, { status: 400 });
  }
  const { email, product, tier } = parsed.data;
  if (product && !getProduct(product)) return NextResponse.json({ error: "Prodotto sconosciuto." }, { status: 400 });

  // Se l'email è già in lista per quel prodotto non succede nulla: non riveliamo chi è iscritto.
  await db()
    .prepare(
      `INSERT INTO waitlist (id, email, product_slug, tier, consent) VALUES (?1, ?2, ?3, ?4, 1)
       ON CONFLICT (email, product_slug) DO NOTHING`,
    )
    .bind(crypto.randomUUID(), email, product ?? "", tier ?? null)
    .run();
  return NextResponse.json({ ok: true });
}
