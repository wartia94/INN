import { ProductCard } from "@/components/ProductCard";
import { WaitlistForm } from "@/components/WaitlistForm";
import { PRODUCTS } from "@/lib/catalog";
import { salesMode } from "@/lib/config";

export default function Home() {
  const apps = PRODUCTS.filter((p) => p.kind === "app");
  const models = PRODUCTS.filter((p) => p.kind === "modello");
  const open = salesMode() === "live";

  return (
    <>
      <section className="bg-mint text-[#0d0d0d]">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-24 grid gap-10 md:grid-cols-[1.2fr_1fr] items-center">
          <div>
            <h1 className="text-4xl md:text-6xl">Il codice è aperto. La licenza commerciale si paga.</h1>
            <p className="mt-5 text-lg max-w-xl">
              App complete e modelli di siti costruiti con Next.js e Supabase. Il codice è pubblico con licenza AGPL e
              puoi usarlo gratis. Chi lo usa in azienda compra la licenza commerciale, il pacchetto pronto, gli
              aggiornamenti e il supporto.
            </p>
            {!open && (
              <div className="mt-8 max-w-xl">
                <p className="mb-3 font-semibold">Le vendite aprono a breve. Lascia l&apos;email per il prezzo di lancio.</p>
                <WaitlistForm compact />
              </div>
            )}
          </div>
          <ol className="space-y-3" aria-label="Come funziona">
            {[
              ["Scegli", "un'app o un modello"],
              ["Paga", "con Stripe, una volta sola"],
              ["Ricevi", "licenza e chiave nell'area cliente"],
              ["Scarica", "il pacchetto pronto, con 12 mesi di aggiornamenti"],
            ].map(([t, s], i) => (
              <li
                key={t}
                className={`rounded-xl border-[1.5px] border-[#0d0d0d] px-5 py-4 shadow-[4px_5px_0_rgba(13,13,13,.15)] ${
                  i === 3 ? "bg-[#0d0d0d] text-mint" : "bg-white"
                } ${i % 2 ? "md:ml-12" : "md:mr-12"}`}
              >
                <b className="font-display text-lg">{t}</b> <span className={i === 3 ? "text-[#e8e8e8]" : "text-[#555]"}>{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="catalogo" className="mx-auto max-w-6xl px-5 py-16 scroll-mt-4">
        <h2 className="text-3xl md:text-4xl">App complete</h2>
        <p className="mt-2 text-mut max-w-2xl">Progetti finiti, con test, migrazioni e guida di installazione.</p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {apps.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>

        <h2 className="mt-16 text-3xl md:text-4xl">Modelli pronti</h2>
        <p className="mt-2 text-mut max-w-2xl">Siti e pannelli da personalizzare per la tua attività o per i tuoi clienti.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {models.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-16 grid gap-6 md:grid-cols-3">
          {[
            ["Gratis, in AGPL", "Leggi, usa e modifica il codice. Se lo metti online per altri, pubblichi anche le tue modifiche."],
            ["Licenza commerciale", "Usi e modifichi il codice in privato, in azienda o come servizio per i clienti, senza obblighi AGPL."],
            ["Cosa compri davvero", "Il pacchetto pronto, la guida, 12 mesi di aggiornamenti, il supporto e la tranquillità legale."],
          ].map(([t, s]) => (
            <div key={t} className="rounded-2xl bg-card p-6">
              <h3 className="text-xl">{t}</h3>
              <p className="mt-2 text-mut">{s}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
