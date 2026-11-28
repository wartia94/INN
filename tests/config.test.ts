import { describe, expect, it } from "vitest";
import { checkoutAllowed, salesMode } from "@/lib/config";

const env = (e: Record<string, string>) => e as unknown as NodeJS.ProcessEnv;

describe("modalità di vendita", () => {
  it("parte in lista d'attesa", () => {
    expect(salesMode(env({}))).toBe("waitlist");
    expect(checkoutAllowed(env({ STRIPE_SECRET_KEY: "sk_test_x" })).ok).toBe(false);
  });
  it("in test accetta solo chiavi di test", () => {
    expect(checkoutAllowed(env({ SALES_MODE: "test", STRIPE_SECRET_KEY: "sk_test_x" })).ok).toBe(true);
    expect(checkoutAllowed(env({ SALES_MODE: "test", STRIPE_SECRET_KEY: "sk_live_x" })).ok).toBe(false);
  });
  it("in live serve anche ALLOW_LIVE_SALES=yes", () => {
    expect(checkoutAllowed(env({ SALES_MODE: "live", STRIPE_SECRET_KEY: "sk_live_x" })).ok).toBe(false);
    expect(checkoutAllowed(env({ SALES_MODE: "live", STRIPE_SECRET_KEY: "sk_live_x", ALLOW_LIVE_SALES: "yes" })).ok).toBe(true);
    expect(checkoutAllowed(env({ SALES_MODE: "live", STRIPE_SECRET_KEY: "sk_test_x", ALLOW_LIVE_SALES: "yes" })).ok).toBe(false);
  });
});
