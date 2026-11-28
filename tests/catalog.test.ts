import { describe, expect, it } from "vitest";
import { PRODUCTS, formatEuro, getProduct, priceFor, renewalPrice } from "@/lib/catalog";

describe("catalogo", () => {
  it("ha le due app e i quattro modelli", () => {
    expect(PRODUCTS.filter((p) => p.kind === "app").map((p) => p.slug)).toEqual(["turni-di-reparto", "sentinella"]);
    expect(PRODUCTS.filter((p) => p.kind === "modello")).toHaveLength(4);
  });
  it("ha slug unici", () => {
    expect(new Set(PRODUCTS.map((p) => p.slug)).size).toBe(PRODUCTS.length);
  });
  it("applica i prezzi del piano", () => {
    expect(priceFor("turni-di-reparto", "personale")).toBe(14900);
    expect(priceFor("turni-di-reparto", "commerciale")).toBe(39000);
    expect(priceFor("sentinella", "commerciale")).toBe(14900);
    for (const p of PRODUCTS.filter((p) => p.kind === "modello")) {
      expect(p.prices).toEqual({ personale: 1900, commerciale: 5900 });
    }
  });
  it("formatta in euro e calcola il rinnovo al 40%", () => {
    expect(formatEuro(14900).replace(/\s/g, " ")).toBe("149 €");
    expect(renewalPrice(14900)).toBe(5960);
    expect(getProduct("nessuno")).toBeUndefined();
  });
});
