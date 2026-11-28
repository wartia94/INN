import type { Metadata } from "next";

export const metadata: Metadata = { title: "Conferma accesso", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function VerifyPage(props: PageProps<"/auth/verify">) {
  const { token } = await props.searchParams;
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-4xl">Conferma l&apos;accesso</h1>
      {typeof token === "string" && token ? (
        <form action="/api/auth/verify" method="post" className="mt-8">
          <input type="hidden" name="token" value={token} />
          <button className="min-h-11 w-full rounded-xl bg-ink font-semibold text-bg">Entra nell&apos;area cliente</button>
        </form>
      ) : (
        <p className="mt-4 text-mut">Il link non è completo. Richiedine un altro dalla pagina di accesso.</p>
      )}
    </div>
  );
}
