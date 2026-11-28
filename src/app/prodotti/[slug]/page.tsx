import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyButton } from "@/components/BuyButton";
import { WaitlistForm } from "@/components/WaitlistForm";
import { PRODUCTS, TIER_INFO, formatEuro, getProduct, renewalPrice, type Tier } from "@/lib/catalog";
import { CONTACT_EMAIL, salesMode } from "@/lib/config";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/prodotti/[slug]">): Promise<Metadata> {
  const product = getProduct((await props.params).slug);
  return product ? { title: product.name, description: product.tagline } : {};
}

export default async function ProductPage(props: PageProps<"/prodotti/[slug]">) {
  const { slug } = await props.params;
  const product = getProduct(slug);
  if (!product) notFound();

  const mode = salesMode();
  // Il controllo vero (chiave Stripe giusta per la modalità) lo fa /api/checkout.
  const canCheckout = mode !== "waitlist";
  const tiers: Tier[] = ["personale", "commerciale"];

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <Link href="/#catalogo" className="text-sm text-mut hover:underline">← Catalogo</Link>
      <div className="mt-4 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h1 className="text-4xl md:text-5xl">{product.name}</h1>
          <p className="mt-3 text-xl text-mut">{product.tagline}</p>
          <p className="mt-6 max-w-[65ch]">{product.description}</p>
          <h2 className="mt-10 text-2xl">Cosa fa</h2>
          <ul className="mt-3 space-y-2">
            {product.features.map((f) => (
              <li key={f} className="flex gap-3">
                <span aria-hidden className="mt-2 h-2 w-2 shrink-0 rounded-full bg-ink" />
                {f}
              </li>
            ))}
          </ul>
          <h2 className="mt-10 text-2xl">Codice sorgente</h2>
          <p className="mt-3 max-w-[65ch] text-mut">
            {product.repoPublic ? (
              <>
                Il codice è pubblico su{" "}
                <a href={product.repo} className="underline text-ink">GitHub</a> con licenza AGPL-3.0. Puoi usarlo gratis
                rispettandone gli obblighi.
              </>
            ) : (
              <>Il codice sarà pubblicato su GitHub con licenza AGPL-3.0 all&apos;apertura del negozio.</>
            )}
          </p>
          {product.demoUrl && (
            <p className="mt-4">
              <a href={product.demoUrl} className="underline">Prova la demo</a>
            </p>
          )}
        </div>

        <aside className="space-y-4" aria-label="Licenze">
          {tiers.map((tier) => (
            <div key={tier} className={`rounded-2xl p-6 ${tier === "commerciale" ? "bg-ink text-bg" : "bg-card"}`}>
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-xl">{TIER_INFO[tier].label}</h2>
                <b className="font-display text-2xl whitespace-nowrap">{formatEuro(product.prices[tier])}</b>
              </div>
              <p className="mt-1 text-sm opacity-80">{TIER_INFO[tier].summary}</p>
              <ul className="mt-4 space-y-1 text-sm">
                {TIER_INFO[tier].includes.map((i) => <li key={i}>✓ {i}</li>)}
              </ul>
              <p className="mt-3 text-xs opacity-70">
                Rinnovo aggiornamenti: {formatEuro(renewalPrice(product.prices[tier]))} per altri 12 mesi.
              </p>
              {canCheckout && (
                <div className="mt-4">
                  <BuyButton
                    product={product.slug}
                    tier={tier}
                    label={mode === "test" ? "Acquista (test, nessun addebito)" : "Acquista"}
                  />
                </div>
              )}
            </div>
          ))}
          {product.setupPrice && (
            <p className="text-sm text-mut">
              Installazione assistita: + {formatEuro(product.setupPrice)}. Configuro Supabase, dominio ed email per te
              {CONTACT_EMAIL ? (
                <>
                  , <a className="underline" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Installazione ${product.name}`)}`}>scrivimi</a>
                </>
              ) : null}
              .
            </p>
          )}
          {mode !== "live" && (
            <div className="rounded-2xl border border-line p-6">
              <h2 className="text-lg">Le vendite aprono a breve</h2>
              <p className="mt-1 mb-4 text-sm text-mut">Lascia l&apos;email: gli iscritti avranno un prezzo di lancio.</p>
              <WaitlistForm product={product.slug} />
            </div>
          )}
          <p className="text-xs text-mut">Prezzi IVA esclusa. Pagamento unico, nessun abbonamento.</p>
        </aside>
      </div>
    </div>
  );
}
