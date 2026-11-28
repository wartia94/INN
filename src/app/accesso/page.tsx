import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import { supabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Accesso" };

export default function LoginPage(props: PageProps<"/accesso">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-5 py-16"><h1 className="text-4xl">Accedi</h1></div>}>
      <Login searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Login({ searchParams }: { searchParams: PageProps<"/accesso">["searchParams"] }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/account";
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-4xl">Accedi</h1>
      <p className="mt-3 text-mut">Ti mando un link via email. Nessuna password da ricordare.</p>
      {sp.errore && <p role="alert" className="mt-4 text-sm text-red-600">Il link non è valido o è scaduto. Richiedine un altro.</p>}
      <div className="mt-8">
        {supabaseConfigured() ? <LoginForm next={next} /> : <p className="text-mut">L&apos;accesso non è ancora configurato.</p>}
      </div>
    </div>
  );
}
