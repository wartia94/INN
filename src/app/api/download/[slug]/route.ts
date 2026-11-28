import { NextResponse, type NextRequest } from "next/server";
import { getProduct } from "@/lib/catalog";
import { signedDownloadUrl } from "@/lib/r2";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient, getUser } from "@/lib/supabase/server";

const MAX_DOWNLOADS_PER_DAY = 20;

export async function GET(request: NextRequest, ctx: RouteContext<"/api/download/[slug]">) {
  const { slug } = await ctx.params;
  const product = getProduct(slug);
  if (!product) return NextResponse.json({ error: "Prodotto sconosciuto." }, { status: 404 });

  const user = await getUser();
  if (!user) return NextResponse.redirect(new URL(`/accesso?next=/account`, request.url));

  // Letta con la sessione dell'utente: la RLS mostra solo le sue licenze.
  const supabase = await createClient();
  const { data: license } = await supabase
    .from("licenses")
    .select("id, updates_until")
    .eq("product_slug", slug)
    .eq("status", "active")
    .order("updates_until", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!license) return NextResponse.json({ error: "Nessuna licenza attiva per questo prodotto." }, { status: 403 });

  const admin = createAdminClient();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from("downloads")
    .select("id", { count: "exact", head: true })
    .eq("license_id", license.id)
    .gte("created_at", since);
  if ((count ?? 0) >= MAX_DOWNLOADS_PER_DAY) {
    return NextResponse.json({ error: "Troppi download oggi. Riprova domani." }, { status: 429 });
  }

  await admin.from("downloads").insert({ license_id: license.id, user_id: user.id });
  const url = await signedDownloadUrl(product.downloadKey, `${product.slug}.zip`);
  return NextResponse.redirect(url, { status: 303 });
}
