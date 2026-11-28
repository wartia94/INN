import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Accesso" };

export default function LoginPage(props: PageProps<"/accesso">) {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-4xl">Accedi</h1>
      <p className="mt-3 text-mut">Ti mando un link via email. Nessuna password da ricordare.</p>
      <Suspense>
        <LoginArea searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function LoginArea({ searchParams }: { searchParams: PageProps<"/accesso">["searchParams"] }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/account";
  return (
    <>
      {sp.errore && (
        <p role="alert" className="mt-4 text-sm text-red-600">Il link non è valido o è scaduto. Richiedine un altro.</p>
      )}
      <div className="mt-8">
        <LoginForm next={next} />
      </div>
    </>
  );
}
