// Catalogo del negozio. Prezzi in centesimi di euro, IVA esclusa
// (regime forfettario: nessuna IVA addebitata ai clienti italiani).

export type Tier = "personale" | "commerciale";

export type Product = {
  slug: string;
  name: string;
  kind: "app" | "modello";
  status: "pronto" | "quasi-pronto" | "modello";
  tagline: string;
  description: string;
  features: string[];
  stack: string[];
  /** Repository GitHub con il codice AGPL. */
  repo: string;
  /** false finché il repository è privato. */
  repoPublic: boolean;
  /** Chiave dell'oggetto su R2 per il pacchetto pronto. */
  downloadKey: string;
  prices: Record<Tier, number>;
  /** Installazione assistita, solo per le app (su richiesta). */
  setupPrice?: number;
  demoUrl?: string;
};

export const TIER_INFO: Record<Tier, { label: string; summary: string; includes: string[] }> = {
  personale: {
    label: "Licenza personale",
    summary: "Per te o per un solo reparto o progetto.",
    includes: [
      "Pacchetto pronto all'installazione",
      "Guida di installazione",
      "12 mesi di aggiornamenti",
    ],
  },
  commerciale: {
    label: "Licenza commerciale",
    summary: "Uso in azienda o rivendita come servizio, senza gli obblighi AGPL.",
    includes: [
      "Tutto quello della licenza personale",
      "Uso e modifiche private, senza pubblicare il codice",
      "Supporto via email per 12 mesi",
    ],
  },
};

export const UPDATES_MONTHS = 12;
export const RENEWAL_PERCENT = 40;

export const PRODUCTS: Product[] = [
  {
    slug: "turni-di-reparto",
    name: "Turni di reparto",
    kind: "app",
    status: "pronto",
    tagline: "I turni di un reparto ospedaliero, nel rispetto delle regole, in pochi minuti.",
    description:
      "Pianifica i turni di un reparto fino a circa 15 persone con un motore di regole che controlla riposi e orari secondo il D.Lgs. 66/2003. Gestisce richieste di ferie, pubblicazione del mese ed esportazione.",
    features: [
      "Riposo minimo di 11 ore e media di 48 ore settimanali",
      "Notti, esoneri e preferenze del personale",
      "Richieste di ferie con approvazione",
      "Pubblicazione del mese e invio via email",
      "Export in Excel e PDF",
      "Modalità demo per provarlo subito",
    ],
    stack: ["Next.js 16", "Supabase", "Cloudflare"],
    repo: "https://github.com/wartia94/turni-ospedale",
    repoPublic: false,
    downloadKey: "turni-di-reparto/latest.zip",
    prices: { personale: 14900, commerciale: 39000 },
    setupPrice: 49000,
  },
  {
    slug: "sentinella",
    name: "Sentinella",
    kind: "app",
    status: "quasi-pronto",
    tagline: "Controlla file e link con più fonti di sicurezza, da un solo account.",
    description:
      "Verifica file e link incrociando più servizi di sicurezza. Un solo account per app web, estensione Chrome/Edge, agente desktop e bot Telegram. Dei file viene inviato solo l'hash, mai il contenuto.",
    features: [
      "Più fonti di analisi in un solo risultato",
      "App web, estensione browser, agente desktop e bot Telegram",
      "Solo l'hash dei file, nessun caricamento",
      "Schema dati con Row Level Security",
    ],
    stack: ["Next.js 16", "Supabase", "Vercel"],
    repo: "https://github.com/wartia94/Sentinella",
    repoPublic: false,
    downloadKey: "sentinella/latest.zip",
    prices: { personale: 4900, commerciale: 14900 },
    setupPrice: 29000,
  },
  {
    slug: "telaio-serigrafia",
    name: "Telaio Serigrafia",
    kind: "modello",
    status: "modello",
    tagline: "Il sito di una serigrafia con configuratore della maglia e prezzi a scaglioni.",
    description:
      "Modello di sito per una serigrafia o una stamperia: configuratore del capo, prezzo calcolato per scaglioni di quantità, pagina di amministrazione e informativa privacy.",
    features: ["Configuratore della maglia", "Prezzi per scaglioni", "Pagina admin", "Pagina privacy"],
    stack: ["HTML", "CSS", "JavaScript"],
    repo: "https://github.com/wartia94",
    repoPublic: false,
    downloadKey: "telaio-serigrafia/latest.zip",
    prices: { personale: 1900, commerciale: 5900 },
  },
  {
    slug: "osteria-ventotto",
    name: "Osteria Ventotto",
    kind: "modello",
    status: "modello",
    tagline: "Il sito di un ristorante con prenotazione online e richiesta di recensioni.",
    description:
      "Modello di sito per ristoranti e osterie: prenotazione dei tavoli, assistente in chat per le domande frequenti e richiesta automatica di recensioni dopo la visita.",
    features: ["Prenotazione online", "Chatbot per le domande frequenti", "Richiesta automatica di recensioni"],
    stack: ["HTML", "CSS", "JavaScript"],
    repo: "https://github.com/wartia94",
    repoPublic: false,
    downloadKey: "osteria-ventotto/latest.zip",
    prices: { personale: 1900, commerciale: 5900 },
  },
  {
    slug: "cve-hub",
    name: "CVE Hub",
    kind: "modello",
    status: "modello",
    tagline: "Le vulnerabilità di più database in un solo posto.",
    description:
      "Modello di pannello che raccoglie le vulnerabilità da più database, con connettori, filtri per severità e sincronizzazione automatica.",
    features: ["Connettori a più database", "Filtri per severità", "Sincronizzazione automatica"],
    stack: ["HTML", "CSS", "JavaScript"],
    repo: "https://github.com/wartia94",
    repoPublic: false,
    downloadKey: "cve-hub/latest.zip",
    prices: { personale: 1900, commerciale: 5900 },
  },
  {
    slug: "allinea",
    name: "Allinea",
    kind: "modello",
    status: "modello",
    tagline: "Catalogo prodotti, posizionamento di mercato e post social in un'unica app.",
    description:
      "Modello di app con catalogo prodotti, analisi del posizionamento di mercato e generatore di post per i social.",
    features: ["Catalogo prodotti", "Posizionamento di mercato", "Generatore di post social"],
    stack: ["HTML", "CSS", "JavaScript"],
    repo: "https://github.com/wartia94",
    repoPublic: false,
    downloadKey: "allinea/latest.zip",
    prices: { personale: 1900, commerciale: 5900 },
  },
];

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function isTier(value: unknown): value is Tier {
  return value === "personale" || value === "commerciale";
}

export function priceFor(slug: string, tier: Tier): number | undefined {
  return getProduct(slug)?.prices[tier];
}

export function formatEuro(cents: number): string {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function renewalPrice(cents: number): number {
  return Math.round((cents * RENEWAL_PERCENT) / 100);
}
