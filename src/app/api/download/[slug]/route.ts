import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/auth";
import { getProduct } from "@/lib/catalog";
import { cfEnv, db } from "@/lib/cf";

const MAX_DOWNLOADS_PER_DAY = 20;

export async function GET(request: NextRequest, ctx: RouteContext<"/api/download/[slug]">) {
  const { slug } = await ctx.params;
  const product = getProduct(slug);
  if (!product) return NextResponse.json({ error: "Prodotto sconosciuto." }, { status: 404 });

  const user = await getUser();
  if (!user) return NextResponse.redirect(new URL("/accesso?next=/account", request.url));

  const license = await db()
    .prepare(
      `SELECT id FROM licenses WHERE user_id = ?1 AND product_slug = ?2 AND status = 'active'
       ORDER BY updates_until DESC LIMIT 1`,
    )
    .bind(user.id, slug)
    .first<{ id: string }>();
  if (!license) return NextResponse.json({ error: "Nessuna licenza attiva per questo prodotto." }, { status: 403 });

  const bucket = cfEnv().DOWNLOADS;
  if (!bucket) return NextResponse.json({ error: "I download non sono ancora attivi." }, { status: 503 });

  const now = Date.now();
  const recent = await db()
    .prepare("SELECT COUNT(*) AS n FROM downloads WHERE license_id = ?1 AND created_at > ?2")
    .bind(license.id, now - 24 * 60 * 60 * 1000)
    .first<{ n: number }>();
  if ((recent?.n ?? 0) >= MAX_DOWNLOADS_PER_DAY) {
    return NextResponse.json({ error: "Troppi download oggi. Riprova domani." }, { status: 429 });
  }

  const object = await bucket.get(product.downloadKey);
  if (!object) return NextResponse.json({ error: "Pacchetto non ancora caricato." }, { status: 404 });

  await db()
    .prepare("INSERT INTO downloads (license_id, user_id, created_at) VALUES (?1, ?2, ?3)")
    .bind(license.id, user.id, now)
    .run();

  return new Response(object.body as ReadableStream, {
    headers: {
      "content-type": "application/zip",
      "content-length": String(object.size),
      "content-disposition": `attachment; filename="${product.slug}.zip"`,
      "cache-control": "private, no-store",
    },
  });
}
