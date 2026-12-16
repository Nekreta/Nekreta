/**
 * Sending email through Resend (https://resend.com). Needs RESEND_API_KEY on
 * the server. Nothing here throws: a failed email never breaks the page that
 * sent it, it is only logged.
 */

export type OutgoingEmail = {
  from: string;
  to: string[];
  subject: string;
  html: string;
  text: string;
  reply_to?: string;
  headers?: Record<string, string>;
};

const API = "https://api.resend.com";

function apiKey(): string | undefined {
  const key = process.env.RESEND_API_KEY;
  if (!key) console.warn("RESEND_API_KEY is not set: no email was sent.");
  return key;
}

/** Sends one email. Returns true when Resend accepted it. */
export async function sendEmail(email: OutgoingEmail): Promise<boolean> {
  const key = apiKey();
  if (!key) return false;
  try {
    const response = await fetch(`${API}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(email),
    });
    if (!response.ok) console.error("Email failed with status", response.status, await response.text());
    return response.ok;
  } catch (error) {
    console.error("Email failed", error);
    return false;
  }
}

/** Sends up to 100 emails in one call. Returns true when Resend accepted the batch. */
export async function sendEmailBatch(emails: OutgoingEmail[]): Promise<boolean> {
  if (emails.length === 0) return true;
  const key = apiKey();
  if (!key) return false;
  try {
    const response = await fetch(`${API}/emails/batch`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(emails.slice(0, 100)),
    });
    if (!response.ok) console.error("Email batch failed with status", response.status, await response.text());
    return response.ok;
  } catch (error) {
    console.error("Email batch failed", error);
    return false;
  }
}
