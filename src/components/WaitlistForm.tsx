"use client";

import Link from "next/link";
import { useState } from "react";

type Props = { product?: string; tier?: "personale" | "commerciale"; compact?: boolean };

export function WaitlistForm({ product, tier, compact }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState("sending");
    const res = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        product,
        tier: form.get("tier") || tier,
        consent: form.get("consent") === "on",
        website: form.get("website") || undefined,
      }),
    }).catch(() => null);
    if (res?.ok) {
      setState("done");
    } else {
      setState("error");
      setMessage(((await res?.json().catch(() => null)) as { error?: string } | null)?.error ?? "Qualcosa è andato storto. Riprova.");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="rounded-xl bg-mint p-4 text-[#0d0d0d]">
        Sei in lista. Ti scrivo quando le vendite aprono, con il prezzo di lancio riservato agli iscritti.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate={false}>
      <div className={compact ? "flex flex-col sm:flex-row gap-2" : "flex flex-col gap-2"}>
        <label className="sr-only" htmlFor={`email-${product ?? "all"}`}>Email</label>
        <input
          id={`email-${product ?? "all"}`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="la-tua@email.it"
          className="min-h-11 flex-1 rounded-xl border border-line bg-bg px-4"
        />
        {product && !tier && (
          <select name="tier" className="min-h-11 rounded-xl border border-line bg-bg px-3" defaultValue="personale" aria-label="Licenza">
            <option value="personale">Licenza personale</option>
            <option value="commerciale">Licenza commerciale</option>
          </select>
        )}
        <button
          type="submit"
          disabled={state === "sending"}
          className="min-h-11 rounded-xl bg-ink px-5 font-semibold text-bg disabled:opacity-60"
        >
          {state === "sending" ? "Invio…" : "Avvisami all'apertura"}
        </button>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="flex items-start gap-2 text-sm text-mut">
        <input type="checkbox" name="consent" required className="mt-1" />
        <span>
          Accetto di ricevere un&apos;email all&apos;apertura delle vendite. Ho letto l&apos;
          <Link href="/privacy" className="underline">informativa privacy</Link>.
        </span>
      </label>
      {state === "error" && <p role="alert" className="text-sm text-red-600">{message}</p>}
    </form>
  );
}
