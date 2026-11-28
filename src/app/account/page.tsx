import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { TIER_INFO, formatEuro, getProduct, isTier } from "@/lib/catalog";
import { db } from "@/lib/cf";

export const metadata: Metadata = { title: "Area cliente" };
export const dynamic = "force-dynamic";

type LicenseRow = {
  id: string;
  product_slug: string;
  tier: string;
  license_key: string;
  updates_until: string;
  status: string;
  livemode: number;
  amount_cents: number;
  ordered_at: string;
};

export default async function AccountPage() {
  const user = await getUser();
  if (!user) redirect("/accesso?next=/account");

  const { results: licenses } = await db()
    .prepare(
      `SELECT l.id, l.product_slug, l.tier, l.license_key, l.updates_until, l.status, l.livemode,
              o.amount_cents, o.created_at AS ordered_at
       FROM licenses l JOIN orders o ON o.id = l.order_id
       WHERE l.user_id = ?1 ORDER BY l.created_at DESC`,
    )
    .bind(user.id)
    .all<LicenseRow>();
  const dateFmt = new Intl.DateTimeFormat("it-IT", { dateStyle: "long" });

  return (
    <div className="mx-auto max-w-4xl px-5 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl">Area cliente</h1>
          <p className="mt-2 text-mut">{user.email}</p>
        </div>
        <form action="/api/auth/logout" method="post">
          <button className="min-h-11 rounded-xl border border-line px-4">Esci</button>
        </form>
      </div>

      {licenses.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-card p-8">
          <p>Non hai ancora licenze.</p>
          <Link href="/#catalogo" className="mt-3 inline-block underline">Guarda il catalogo</Link>
        </div>
      ) : (
        <ul className="mt-10 space-y-4">
          {licenses.map((l) => {
            const product = getProduct(l.product_slug);
            const active = l.status === "active";
            const until = new Date(l.updates_until);
            return (
              <li key={l.id} className="rounded-2xl bg-card p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-2xl">{product?.name ?? l.product_slug}</h2>
                    <p className="text-sm text-mut">
                      {isTier(l.tier) ? TIER_INFO[l.tier].label : l.tier} · {formatEuro(l.amount_cents)} ·{" "}
                      {dateFmt.format(new Date(l.ordered_at))}
                      {!l.livemode && <> · <span className="rounded bg-mint px-1 text-[#0d0d0d]">test</span></>}
                    </p>
                  </div>
                  {active && product && (
                    <a href={`/api/download/${product.slug}`} className="min-h-11 inline-flex items-center rounded-xl bg-ink px-5 font-semibold text-bg">
                      Scarica il pacchetto
                    </a>
                  )}
                </div>
                <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-[10rem_1fr]">
                  <dt className="text-mut">Chiave di licenza</dt>
                  <dd><code className="rounded bg-bg px-2 py-1 font-mono">{l.license_key}</code></dd>
                  <dt className="text-mut">Aggiornamenti</dt>
                  <dd>{until > new Date() ? `fino al ${dateFmt.format(until)}` : `scaduti il ${dateFmt.format(until)}`}</dd>
                  <dt className="text-mut">Stato</dt>
                  <dd>{active ? "Attiva" : "Revocata (rimborso)"}</dd>
                </dl>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
