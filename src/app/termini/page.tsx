import type { Metadata } from "next";

export const metadata: Metadata = { title: "Termini" };

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-14 space-y-5">
      <h1 className="text-4xl">Termini di vendita</h1>
      <p className="rounded-xl bg-card p-4 text-sm text-mut">Bozza da completare con i dati del venditore e la partita IVA prima dell&apos;apertura delle vendite.</p>
      <h2 className="text-2xl">Cosa acquisti</h2>
      <p className="text-mut">Una licenza d&apos;uso del software, il pacchetto pronto da scaricare e 12 mesi di aggiornamenti. La licenza commerciale include il supporto via email.</p>
      <h2 className="text-2xl">Contenuto digitale e recesso</h2>
      <p className="text-mut">
        Il pacchetto è un contenuto digitale fornito subito dopo il pagamento. Con il tuo consenso espresso all&apos;esecuzione
        immediata, il diritto di recesso decade al primo download, come previsto dal Codice del consumo.
      </p>
      <h2 className="text-2xl">Prezzi</h2>
      <p className="text-mut">Prezzi in euro, pagamento unico tramite Stripe.</p>
    </article>
  );
}
