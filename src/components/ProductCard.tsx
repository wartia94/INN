import Link from "next/link";
import { formatEuro, type Product } from "@/lib/catalog";

const STATUS: Record<Product["status"], string> = {
  pronto: "Pronto",
  "quasi-pronto": "Quasi pronto",
  modello: "Modello",
};

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/prodotti/${product.slug}`}
      className="group block rounded-2xl bg-card p-6 transition hover:-translate-y-0.5 hover:shadow-[4px_5px_0_var(--ink)] border border-transparent hover:border-ink"
    >
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-mint px-2.5 py-0.5 text-[#0d0d0d]">{STATUS[product.status]}</span>
        {product.stack.map((s) => (
          <span key={s} className="rounded-full border border-line px-2.5 py-0.5 text-mut">{s}</span>
        ))}
      </div>
      <h3 className="mt-4 text-2xl">{product.name}</h3>
      <p className="mt-2 text-mut">{product.tagline}</p>
      <p className="mt-4 text-sm">
        da <b className="font-display text-lg">{formatEuro(product.prices.personale)}</b>
        <span className="text-mut"> · codice gratis in AGPL</span>
      </p>
    </Link>
  );
}
