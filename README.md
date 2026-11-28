# Negozio codice

Sito per vendere licenze commerciali, pacchetti pronti, aggiornamenti e supporto dei miei progetti.
Il codice dei prodotti resta pubblico con licenza AGPL-3.0.

Stack: Next.js 16 su Vercel, Supabase (account, ordini, licenze), Stripe Checkout, Cloudflare R2 (download con link firmati).

## Modalità di vendita

| `SALES_MODE` | Cosa succede |
| --- | --- |
| `waitlist` (predefinita) | Nessun pagamento. Le pagine prodotto raccolgono la lista d'attesa. |
| `test` | Lista d'attesa più pulsanti di acquisto con Stripe in modalità test. Accetta solo chiavi `sk_test_`. |
| `live` | Vendite reali. Richiede anche `ALLOW_LIVE_SALES=yes` e una chiave `sk_live_`. Da attivare solo con partita IVA e fatturazione elettronica. |

## Flusso di acquisto

1. Il cliente accede con un link via email (Supabase Auth) e sceglie la licenza.
2. `/api/checkout` crea una sessione Stripe Checkout con prezzo, prodotto e utente nei metadati.
3. Il webhook `/api/stripe/webhook` riceve `checkout.session.completed`, salva l'ordine e crea la licenza
   (una per ordine, con chiave e 12 mesi di aggiornamenti). Su `charge.refunded` revoca la licenza.
4. Nell'area cliente `/account` compaiono le licenze. `/api/download/[slug]` controlla la licenza
   e reindirizza a un link R2 firmato che scade in 5 minuti (massimo 20 download al giorno per licenza).

## Avvio in locale

```bash
cp .env.example .env.local   # compila le variabili
npm install
npm run dev
npm test
```

## Configurazione

1. **Supabase**: crea un progetto, esegui `supabase/migrations/0001_negozio.sql` nell'editor SQL.
   In Authentication → URL Configuration aggiungi `https://<dominio>/auth/callback` ai Redirect URLs.
2. **Stripe** (modalità test): copia la chiave segreta di test. Crea un endpoint webhook verso
   `https://<dominio>/api/stripe/webhook` con gli eventi `checkout.session.completed` e `charge.refunded`
   e copia il signing secret. In locale: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.
3. **R2**: crea un bucket privato e un token API con permesso di lettura. Carica i pacchetti con le chiavi
   indicate in `src/lib/catalog.ts` (ad esempio `turni-di-reparto/latest.zip`).
4. **Vercel**: importa il repository e imposta le variabili di `.env.example`.

Per provare un acquisto in modalità test usa la carta `4242 4242 4242 4242`, una data futura e un CVC qualsiasi.

## Catalogo e prezzi

Prodotti, prezzi e descrizioni sono in `src/lib/catalog.ts`. Prezzi in centesimi, IVA esclusa.

## Prima di aprire le vendite

- Partita IVA in regime forfettario e fatturazione elettronica collegata agli ordini.
- Completare privacy, termini ed EULA della licenza commerciale con i dati del venditore.
- Rendere pubblici i repository dei prodotti con `LICENSE` (AGPL-3.0) e impostare `repoPublic: true` nel catalogo.
