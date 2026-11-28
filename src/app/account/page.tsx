import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { TIER_INFO, formatEuro, getProduct, isTier } from "@/lib/catalog";
import { createClient, getUser, supabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Area cliente" };

type LicenseRow = {
  id: string;
  product_slug: string;
  tier: string;
  license_key: string;
  updates_until: string;
  status: string;
  livemode: boolean;
  orders: { amount_cents: number; created_at: string } | null;
};

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-5 py-14"><h1 className="text-4xl">Area cliente</h1></div>}>
      <Account />
    </Suspense>
  );
}

async function Account() {
  if (!supabaseConfigured()) {
    return <p className="mx-auto max-w-3xl px-5 py-16 text-mut">L&apos;area cliente non è ancora configurata.</p>;
  }
  const user = await getUser();
  if (!user) redirect("/accesso?next=/account");

  const supabase = await createClient();
  const { data } = await supabase
    .from("licenses")
    .select("id, product_slug, tier, license_key, updates_until, status, livemode, orders(amount_cents, created_at)")
    .order("created_at", { ascending: false });
  const licenses = (data ?? []) as unknown as LicenseRow[];
  const dateFmt = new Intl.DateTimeFormat("it-IT", { dateStyle: "long" });

  return (
    <div className="mx-auto max-w-4xl px-5 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl">Area cliente</h1>
          <p className="mt-2 text-mut">{user.email}</p>
        </div>
        <form action="/auth/logout" method="post">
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
            const updates = new Date(l.updates_until) > new Date();
            return (
              <li key={l.id} className="rounded-2xl bg-card p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-2xl">{product?.name ?? l.product_slug}</h2>
                    <p className="text-sm text-mut">
                      {isTier(l.tier) ? TIER_INFO[l.tier].label : l.tier}
                      {l.orders && <> · {formatEuro(l.orders.amount_cents)} · {dateFmt.format(new Date(l.orders.created_at))}</>}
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
                  <dd>{updates ? `fino al ${dateFmt.format(new Date(l.updates_until))}` : `scaduti il ${dateFmt.format(new Date(l.updates_until))}`}</dd>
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
