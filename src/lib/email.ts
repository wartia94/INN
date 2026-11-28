import "server-only";
import { cfEnv } from "@/lib/cf";
import { salesMode } from "@/lib/config";

type Mail = { to: string; subject: string; text: string; html: string };

/**
 * Invia un'email con Cloudflare Email Service (binding EMAIL) o, in alternativa, con Resend.
 * Senza nessuno dei due, fuori dalla modalità live, scrive il messaggio nei log del Worker:
 * utile per provare l'accesso prima di avere un dominio.
 */
export async function sendMail(mail: Mail): Promise<boolean> {
  const from = process.env.EMAIL_FROM;
  const env = cfEnv();

  if (env.EMAIL && from) {
    await env.EMAIL.send({ from, to: mail.to, subject: mail.subject, text: mail.text, html: mail.html });
    return true;
  }
  if (process.env.RESEND_API_KEY && from) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, text: mail.text, html: mail.html }),
    });
    if (!res.ok) console.error("resend", res.status, await res.text());
    return res.ok;
  }
  if (salesMode() !== "live") {
    console.log(`[email non configurata] a ${mail.to}: ${mail.subject}\n${mail.text}`);
    return true;
  }
  console.error("Nessun servizio email configurato.");
  return false;
}

export function loginMail(link: string, minutes: number): Omit<Mail, "to"> {
  return {
    subject: "Il tuo link per accedere",
    text: `Apri questo link per accedere all'area cliente:\n\n${link}\n\nScade tra ${minutes} minuti. Se non hai chiesto tu l'accesso, ignora questa email.`,
    html: `<p>Apri questo link per accedere all'area cliente:</p><p><a href="${link}">Accedi</a></p><p>Scade tra ${minutes} minuti. Se non hai chiesto tu l'accesso, ignora questa email.</p>`,
  };
}
