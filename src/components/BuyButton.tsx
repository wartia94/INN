"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function BuyButton({ product, tier, label }: { product: string; tier: "personale" | "commerciale"; label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function buy() {
    setBusy(true);
    setError("");
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ product, tier }),
    }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as { url?: string; login?: boolean; error?: string } | null;
    if (res?.ok && data?.url) {
      window.location.href = data.url;
      return;
    }
    if (data?.login) {
      router.push(`/accesso?next=/prodotti/${product}`);
      return;
    }
    setBusy(false);
    setError(data?.error ?? "Pagamento non disponibile al momento.");
  }

  return (
    <div>
      <button
        type="button"
        onClick={buy}
        disabled={busy}
        className="min-h-11 w-full rounded-xl border-2 border-ink px-5 font-semibold disabled:opacity-60"
      >
        {busy ? "Apertura di Stripe…" : label}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
