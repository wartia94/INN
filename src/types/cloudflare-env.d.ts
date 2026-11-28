// Binding facoltativi: si attivano togliendo il commento in wrangler.jsonc.
declare global {
  interface CloudflareEnv extends Cloudflare.Env {
    DOWNLOADS?: R2Bucket;
    EMAIL?: SendEmail;
  }
}
export {};
