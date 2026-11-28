import type { Metadata } from "next";

export const metadata: Metadata = { title: "Licenza" };

export default function LicensePage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-14 space-y-6">
      <h1 className="text-4xl">Doppia licenza: AGPL gratis, commerciale a pagamento</h1>
      <p>
        Il codice di ogni prodotto è pubblico. Non si paga l&apos;accesso al codice, ma il diritto di usarlo senza gli
        obblighi dell&apos;AGPL e il servizio intorno: pacchetto pronto, guida, aggiornamenti e supporto.
      </p>
      <h2 className="text-2xl">AGPL-3.0, per tutti</h2>
      <p className="text-mut">
        Chiunque può leggere, usare e modificare il codice. Chi lo mette online per altri utenti deve pubblicare il codice
        delle proprie modifiche con la stessa licenza.
      </p>
      <h2 className="text-2xl">Licenza commerciale</h2>
      <p className="text-mut">
        Chi la acquista può usare e modificare il codice in privato, in azienda o come servizio per i propri clienti,
        senza pubblicare nulla. La licenza personale copre un solo uso (una persona, un reparto o un progetto); quella
        commerciale copre l&apos;uso in un&apos;organizzazione e la rivendita come servizio.
      </p>
      <h2 className="text-2xl">Aggiornamenti e rinnovo</h2>
      <p className="text-mut">
        Ogni licenza include 12 mesi di aggiornamenti. Dopo puoi continuare a usare l&apos;ultima versione ricevuta per
        sempre, oppure rinnovare per altri 12 mesi al 40% del prezzo.
      </p>
      <p className="rounded-xl bg-card p-4 text-sm text-mut">
        Il testo completo del contratto di licenza commerciale (EULA) sarà pubblicato qui prima dell&apos;apertura delle
        vendite.
      </p>
    </article>
  );
}
