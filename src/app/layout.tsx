import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import Link from "next/link";
import { salesMode } from "@/lib/config";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-grotesk" });

export const metadata: Metadata = {
  title: { default: "Codice aperto, licenza commerciale", template: "%s · Codice aperto" },
  description:
    "App e modelli con codice pubblico in licenza AGPL. A pagamento: licenza commerciale, pacchetto pronto, aggiornamenti e supporto.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const mode = salesMode();
  return (
    <html lang="it" className={`${inter.variable} ${grotesk.variable}`}>
      <body className="min-h-screen font-sans antialiased flex flex-col">
        {mode === "test" && (
          <div className="bg-ink text-bg text-center text-sm px-4 py-2">
            Modalità test: i pagamenti usano Stripe in test e non addebitano nulla. Carta di prova 4242 4242 4242 4242.
          </div>
        )}
        <header className="border-b border-line">
          <nav className="mx-auto max-w-6xl flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4" aria-label="Principale">
            <Link href="/" className="font-display font-bold text-lg mr-auto">
              codice<span className="bg-mint text-[#0d0d0d] px-1 rounded">aperto</span>
            </Link>
            <Link href="/#catalogo" className="hover:underline">Catalogo</Link>
            <Link href="/licenza" className="hover:underline">Licenza</Link>
            <Link href="/account" className="hover:underline">Area cliente</Link>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line text-sm text-mut">
          <div className="mx-auto max-w-6xl px-5 py-8 flex flex-wrap gap-x-6 gap-y-2">
            <span className="mr-auto">Codice pubblico con licenza AGPL-3.0. Licenza commerciale a pagamento.</span>
            <Link href="/licenza" className="hover:underline">Licenza</Link>
            <Link href="/privacy" className="hover:underline">Privacy</Link>
            <Link href="/termini" className="hover:underline">Termini</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
