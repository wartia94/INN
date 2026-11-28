"use client";

import { useState } from "react";

export function LoginForm({ next }: { next: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "");
    setState("sending");
    const res = await fetch("/api/auth/request", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, next }),
    }).catch(() => null);
    setState(res?.ok ? "sent" : "error");
  }

  if (state === "sent") {
    return <p role="status" className="rounded-xl bg-mint p-4 text-[#0d0d0d]">Controlla la posta: il link per entrare è in arrivo.</p>;
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <label htmlFor="email" className="font-semibold">Email</label>
      <input id="email" name="email" type="email" required autoComplete="email" className="min-h-11 rounded-xl border border-line bg-bg px-4" />
      <button type="submit" disabled={state === "sending"} className="min-h-11 rounded-xl bg-ink font-semibold text-bg disabled:opacity-60">
        {state === "sending" ? "Invio…" : "Mandami il link"}
      </button>
      {state === "error" && <p role="alert" className="text-sm text-red-600">Invio non riuscito. Riprova tra poco.</p>}
    </form>
  );
}
