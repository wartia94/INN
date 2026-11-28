import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Grazie" };

export default function ThanksPage() {
  return (
    <div className="mx-auto max-w-xl px-5 py-20 text-center">
      <h1 className="text-4xl">Pagamento ricevuto</h1>
      <p className="mt-4 text-mut">
        La licenza compare nell&apos;area cliente entro pochi secondi, insieme al link per scaricare il pacchetto.
      </p>
      <Link href="/account" className="mt-8 inline-flex min-h-11 items-center rounded-xl bg-ink px-6 font-semibold text-bg">
        Vai all&apos;area cliente
      </Link>
    </div>
  );
}
