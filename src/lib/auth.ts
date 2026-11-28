import "server-only";
import { cookies } from "next/headers";
import { db } from "@/lib/cf";
import { randomToken, sha256 } from "@/lib/crypto";

export const SESSION_COOKIE = "sid";
const SESSION_DAYS = 30;
export const LOGIN_TOKEN_MINUTES = 20;
export const LOGIN_REQUESTS_PER_HOUR = 5;

export type User = { id: string; email: string };

export async function getUser(): Promise<User | null> {
  const sid = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!sid) return null;
  return db()
    .prepare(
      `SELECT u.id, u.email FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.id_hash = ?1 AND s.expires_at > ?2`,
    )
    .bind(await sha256(sid), Date.now())
    .first<User>();
}

/** Crea un token di accesso e restituisce il valore in chiaro (va solo nell'email). */
export async function createLoginToken(email: string, nextPath: string): Promise<string | null> {
  const now = Date.now();
  const recent = await db()
    .prepare("SELECT COUNT(*) AS n FROM login_tokens WHERE email = ?1 AND created_at > ?2")
    .bind(email, now - 60 * 60 * 1000)
    .first<{ n: number }>();
  if ((recent?.n ?? 0) >= LOGIN_REQUESTS_PER_HOUR) return null;

  const token = randomToken();
  await db()
    .prepare("INSERT INTO login_tokens (token_hash, email, next_path, expires_at, created_at) VALUES (?1, ?2, ?3, ?4, ?5)")
    .bind(await sha256(token), email, nextPath, now + LOGIN_TOKEN_MINUTES * 60 * 1000, now)
    .run();
  return token;
}

/** Consuma il token (una sola volta), crea l'utente se serve e apre la sessione. */
export async function redeemLoginToken(token: string): Promise<{ nextPath: string } | null> {
  const now = Date.now();
  const row = await db()
    .prepare(
      `UPDATE login_tokens SET used_at = ?2
       WHERE token_hash = ?1 AND used_at IS NULL AND expires_at > ?2
       RETURNING email, next_path`,
    )
    .bind(await sha256(token), now)
    .first<{ email: string; next_path: string }>();
  if (!row) return null;

  await db()
    .prepare("INSERT INTO users (id, email) VALUES (?1, ?2) ON CONFLICT (email) DO NOTHING")
    .bind(crypto.randomUUID(), row.email)
    .run();
  const user = await db().prepare("SELECT id FROM users WHERE email = ?1").bind(row.email).first<{ id: string }>();
  if (!user) return null;

  const sid = randomToken();
  const expires = now + SESSION_DAYS * 24 * 60 * 60 * 1000;
  await db()
    .prepare("INSERT INTO sessions (id_hash, user_id, expires_at, created_at) VALUES (?1, ?2, ?3, ?4)")
    .bind(await sha256(sid), user.id, expires, now)
    .run();

  (await cookies()).set(SESSION_COOKIE, sid, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expires),
  });
  return { nextPath: row.next_path };
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  const sid = store.get(SESSION_COOKIE)?.value;
  if (sid) await db().prepare("DELETE FROM sessions WHERE id_hash = ?1").bind(await sha256(sid)).run();
  store.delete(SESSION_COOKIE);
}
