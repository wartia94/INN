import { describe, expect, it } from "vitest";
import { generateLicenseKey, updatesUntil } from "@/lib/license";

describe("licenze", () => {
  it("genera chiavi nel formato XXXX-XXXX-XXXX-XXXX senza caratteri ambigui", () => {
    const key = generateLicenseKey();
    expect(key).toMatch(/^[A-HJ-NP-Z2-9]{4}(-[A-HJ-NP-Z2-9]{4}){3}$/);
    expect(generateLicenseKey()).not.toBe(key);
  });
  it("calcola 12 mesi di aggiornamenti", () => {
    expect(updatesUntil(new Date("2026-11-28T10:00:00Z"), 12).toISOString()).toBe("2027-11-28T10:00:00.000Z");
  });
});
