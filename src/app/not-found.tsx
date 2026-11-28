import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-20 text-center">
      <h1 className="text-4xl">Pagina non trovata</h1>
      <Link href="/" className="mt-6 inline-block underline">Torna alla home</Link>
    </div>
  );
}
