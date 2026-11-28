import { NextResponse } from "next/server";
import { z } from "zod";
import { getProduct } from "@/lib/catalog";
import { createAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  product: z.string().max(64).optional().nullable(),
  tier: z.enum(["personale", "commerciale"]).optional().nullable(),
  consent: z.literal(true),
  // Campo trappola per i bot: deve restare vuoto.
  website: z.string().max(0).optional(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Controlla l'email e accetta l'informativa." }, { status: 400 });
  }
  const { email, product, tier, consent } = parsed.data;
  if (product && !getProduct(product)) {
    return NextResponse.json({ error: "Prodotto sconosciuto." }, { status: 400 });
  }

  const { error } = await createAdminClient()
    .from("waitlist")
    .insert({ email, product_slug: product || null, tier: tier || null, consent });

  // 23505 = già iscritto: per non rivelare chi è in lista rispondiamo comunque ok.
  if (error && error.code !== "23505") {
    console.error("waitlist insert", error);
    return NextResponse.json({ error: "Non è stato possibile salvare l'iscrizione. Riprova." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
