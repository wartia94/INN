import type { Metadata } from "next";
import { CONTACT_EMAIL } from "@/lib/config";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-14 space-y-5">
      <h1 className="text-4xl">Informativa privacy</h1>
      <p className="rounded-xl bg-card p-4 text-sm text-mut">Bozza da completare con i dati del titolare prima dell&apos;apertura delle vendite.</p>
      <h2 className="text-2xl">Quali dati raccolgo</h2>
      <ul className="list-disc pl-6 text-mut space-y-1">
        <li>Lista d&apos;attesa: l&apos;email e il prodotto che ti interessa, per avvisarti all&apos;apertura delle vendite.</li>
        <li>Account: l&apos;email con cui accedi e un cookie tecnico di sessione.</li>
        <li>Acquisti: prodotto, importo, data e chiave di licenza. I dati della carta li tratta solo Stripe.</li>
        <li>Download: data di ogni download, per limitare gli abusi.</li>
      </ul>
      <h2 className="text-2xl">Fornitori</h2>
      <p className="text-mut">Cloudflare (hosting, database e file da scaricare), Stripe (pagamenti), il servizio che invia le email di accesso.</p>
      <h2 className="text-2xl">I tuoi diritti</h2>
      <p className="text-mut">
        Puoi chiedere in ogni momento di vedere, correggere o cancellare i tuoi dati e di uscire dalla lista d&apos;attesa
        {CONTACT_EMAIL ? <> scrivendo a <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></> : null}.
      </p>
    </article>
  );
}
