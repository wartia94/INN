import { NextResponse, type NextRequest } from "next/server";
import { redeemLoginToken } from "@/lib/auth";
import { safeNextPath } from "@/lib/crypto";

// Il token si consuma solo con un POST (il pulsante nella pagina di conferma),
// così i programmi che aprono i link nelle email non lo bruciano.
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const token = String(form.get("token") ?? "");
  const result = token ? await redeemLoginToken(token) : null;
  const target = result ? safeNextPath(result.nextPath) : "/accesso?errore=1";
  return NextResponse.redirect(new URL(target, request.url), { status: 303 });
}
