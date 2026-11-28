import { NextResponse } from "next/server";
import { z } from "zod";
import { LOGIN_TOKEN_MINUTES, createLoginToken } from "@/lib/auth";
import { safeNextPath } from "@/lib/crypto";
import { siteUrl } from "@/lib/config";
import { loginMail, sendMail } from "@/lib/email";

const schema = z.object({ email: z.string().trim().toLowerCase().email().max(254), next: z.string().max(200).optional() });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Email non valida." }, { status: 400 });
  const { email } = parsed.data;

  const token = await createLoginToken(email, safeNextPath(parsed.data.next));
  // Oltre il limite orario rispondiamo comunque ok, senza inviare nulla.
  if (token) {
    const link = `${siteUrl()}/auth/verify?token=${encodeURIComponent(token)}`;
    const sent = await sendMail({ to: email, ...loginMail(link, LOGIN_TOKEN_MINUTES) });
    if (!sent) return NextResponse.json({ error: "Invio dell'email non riuscito. Riprova tra poco." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
