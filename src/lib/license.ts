const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // senza 0/O e 1/I, 32 simboli

/** Chiave nel formato XXXX-XXXX-XXXX-XXXX. */
export function generateLicenseKey(bytes?: Uint8Array): string {
  const b = bytes ?? crypto.getRandomValues(new Uint8Array(16));
  let out = "";
  for (let i = 0; i < 16; i++) {
    out += ALPHABET[b[i] % ALPHABET.length];
    if (i % 4 === 3 && i < 15) out += "-";
  }
  return out;
}

export function updatesUntil(from: Date, months: number): Date {
  const d = new Date(from);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d;
}
