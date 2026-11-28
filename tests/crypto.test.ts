import { describe, expect, it } from "vitest";
import { randomToken, safeNextPath, sha256 } from "@/lib/crypto";

describe("crypto e redirect", () => {
  it("genera token casuali in base64url", () => {
    const t = randomToken();
    expect(t).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(randomToken()).not.toBe(t);
  });
  it("calcola sha256 in esadecimale", async () => {
    expect(await sha256("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
  it("accetta solo percorsi interni", () => {
    expect(safeNextPath("/prodotti/sentinella")).toBe("/prodotti/sentinella");
    expect(safeNextPath("//evil.com")).toBe("/account");
    expect(safeNextPath("https://evil.com")).toBe("/account");
    expect(safeNextPath("/\\evil.com")).toBe("/account");
    expect(safeNextPath(undefined)).toBe("/account");
  });
});
