# Negozio codice

Sito per vendere licenze commerciali, pacchetti pronti, aggiornamenti e supporto dei miei progetti.
Il codice dei prodotti resta pubblico con licenza AGPL-3.0.

Tutto su Cloudflare, piano gratuito: Next.js 16 su **Workers** (con OpenNext), database **D1**,
file da scaricare su **R2**. Pagamenti con **Stripe Checkout**.

## Modalità di vendita

`SALES_MODE` è in `.env.production` (valore pubblico, letto in build: dopo una modifica serve un nuovo deploy).

| `SALES_MODE` | Cosa succede |
| --- | --- |
| `waitlist` | Nessun pagamento. Le pagine prodotto raccolgono la lista d'attesa. |
| `test` (attuale) | Lista d'attesa più pulsanti di acquisto con Stripe in modalità test. `/api/checkout` accetta solo chiavi `sk_test_`. |
| `live` | Vendite reali. Richiede anche il secret `ALLOW_LIVE_SALES=yes` e una chiave `sk_live_`. Solo con partita IVA e fatturazione elettronica. |

## Come funziona

1. **Accesso**: il cliente inserisce l'email e riceve un link (valido 20 minuti, max 5 richieste l'ora).
   Il link apre una pagina di conferma: il token si consuma solo premendo il pulsante, così i filtri
   antispam che aprono i link non lo bruciano. La sessione è un cookie httpOnly di 30 giorni;
   in D1 ci sono solo gli hash di token e sessioni.
2. **Acquisto**: `/api/checkout` crea una sessione Stripe Checkout con prodotto, licenza e utente nei metadati.
3. **Webhook**: `/api/stripe/webhook` riceve `checkout.session.completed`, salva ordine e licenza
   (una per ordine, chiave `XXXX-XXXX-XXXX-XXXX`, 12 mesi di aggiornamenti). Su `charge.refunded` revoca la licenza.
4. **Download**: `/api/download/[slug]` controlla la licenza e invia il file dal bucket R2
   (massimo 20 download al giorno per licenza).

## Email di accesso

In ordine di preferenza:

1. **Cloudflare Email Service**: binding `send_email` in `wrangler.jsonc` + secret `EMAIL_FROM`.
   Richiede Workers Paid (5 $/mese) e un dominio su Cloudflare.
2. **Resend**: secret `RESEND_API_KEY` + `EMAIL_FROM` (piano gratuito, serve un dominio verificato).
3. **Nessuno dei due**: fuori dalla modalità live il link viene scritto nei log del Worker
   (pannello Cloudflare → Workers → negozio-codice → Logs). Utile per le prove.

## Sviluppo locale

```bash
npm install
cp .env.example .dev.vars           # compila i valori
npm run db:migrate -- --local        # oppure: npx wrangler d1 migrations apply negozio-codice --local
npm run dev                          # next dev, con D1 locale
npm run preview                      # build OpenNext + Worker in locale
npm test
```

## Pubblicazione su Cloudflare

Database D1 `negozio-codice` già creato, con lo schema di `migrations/0001_negozio.sql` applicato.

1. Pannello Cloudflare → **Workers & Pages** → **Create** → **Import a repository** → `wartia94/INN`.
2. Nome del Worker: **negozio-codice** (deve coincidere con `wrangler.jsonc`).
3. Build command: `npx opennextjs-cloudflare build` · Deploy command: `npx opennextjs-cloudflare deploy`.
4. Dopo il primo deploy, in **Settings → Variables and Secrets** aggiungi i secret:
   `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (e quelli per l'email, se servono).
5. Stripe (modalità test) → Developers → Webhooks → endpoint
   `https://negozio-codice.<sottodominio>.workers.dev/api/stripe/webhook` con gli eventi
   `checkout.session.completed` e `charge.refunded`. Il signing secret va in `STRIPE_WEBHOOK_SECRET`.
6. Se il sottodominio `workers.dev` è diverso da `wartia94`, aggiorna `NEXT_PUBLIC_SITE_URL` in `.env.production`.

Carta di prova Stripe: `4242 4242 4242 4242`, una data futura e un CVC qualsiasi.

### Download (R2)

1. Attiva R2 dal pannello Cloudflare (piano gratuito fino a 10 GB).
2. `npx wrangler r2 bucket create negozio-codice-pacchetti`
3. Togli il commento a `r2_buckets` in `wrangler.jsonc`.
4. Carica i pacchetti con le chiavi indicate in `src/lib/catalog.ts`, ad esempio
   `npx wrangler r2 object put negozio-codice-pacchetti/turni-di-reparto/latest.zip --file turni.zip --remote`.

## Catalogo e prezzi

Prodotti, prezzi e descrizioni sono in `src/lib/catalog.ts`. Prezzi in centesimi, IVA esclusa.

## Prima di aprire le vendite

- Partita IVA in regime forfettario e fatturazione elettronica collegata agli ordini.
- Completare privacy, termini ed EULA della licenza commerciale con i dati del venditore.
- Rendere pubblici i repository dei prodotti con `LICENSE` (AGPL-3.0) e impostare `repoPublic: true` nel catalogo.
- Valutare Workers Paid (5 $/mese): limite di CPU più alto per le pagine dinamiche e invio email da Cloudflare.
