import { SOCIAL_LINKS } from "@/lib/site";

/**
 * The emails people on the waitlist get: a welcome email right after they sign
 * up, and one on launch day. Swedish for Swedish visitors, English for everyone
 * else. Plain table layout with inline styles, because that is what email
 * programs (Gmail, Outlook, Apple Mail) show reliably.
 */

/** Sender of the waitlist emails. Set WAITLIST_MAIL_FROM once nekreta.com is verified in Resend. */
export const WAITLIST_MAIL_FROM = process.env.WAITLIST_MAIL_FROM ?? "Nekreta <hej@realtai.tech>";
/** Where replies go. */
export const WAITLIST_REPLY_TO = "support@nekreta.com";

/** Launch: 1 February 2027 at 10:00 Swedish time (09:00 UTC). */
export const LAUNCH_AT = new Date("2027-02-01T09:00:00Z");

/**
 * Public address used for links and the logo inside emails. Emails are read
 * outside the site, so this must never be localhost.
 */
export function emailBaseUrl(): string {
  const fromEnv =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined);
  return (fromEnv ?? "https://realt-ai-six.vercel.app").replace(/\/$/, "");
}

export function unsubscribeUrl(token: string): string {
  return `${emailBaseUrl()}/api/waitlist/unsubscribe?token=${encodeURIComponent(token)}`;
}

const SOCIAL_NAMES: Record<(typeof SOCIAL_LINKS)[number]["key"], string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
  x: "X",
};

type Lang = "sv" | "en";
const langOf = (locale?: string | null): Lang => (locale?.toLowerCase().startsWith("sv") ? "sv" : "en");

type EmailContent = { subject: string; html: string; text: string };

const COPY = {
  sv: {
    welcome: {
      subject: "Du är med på Nekretas kölista",
      preheader: "Tack för att du skrev upp dig. Du får veta först när vi öppnar.",
      heading: "Välkommen till Nekreta",
      paragraphs: [
        "Tack för att du skrev upp dig! Du är nu med på kölistan och får veta först när Nekreta öppnar.",
        "Nekreta hjälper dig att hitta ett hem som passar ditt liv, inte bara ett ställe att bo. Du berättar vad som är viktigt för dig, och vi visar vilka bostäder som passar och varför.",
      ],
      datesTitle: "Viktiga datum",
      dates: [
        ["Webben öppnar", "1 februari 2027 kl. 10:00"],
        ["Appen för iPhone och Android", "15 februari 2027"],
      ],
      button: "Besök Nekreta",
      signoff: "Vi hörs snart!",
      signature: "Team Nekreta",
    },
    launch: {
      subject: "Nekreta är här",
      preheader: "Nu kan du hitta dit du hör hemma. Helt gratis.",
      heading: "Nu är vi igång",
      paragraphs: [
        "Dagen är här. Nekreta har öppnat, och du som stod på kölistan är bland de första att få veta.",
        "Berätta vad som är viktigt för dig, så tar vi fram de bostäder som passar ditt liv och förklarar varför. Det tar några minuter och är helt gratis.",
      ],
      datesTitle: "",
      dates: [] as string[][],
      button: "Hitta mitt nästa hem",
      signoff: "Tack för att du väntade.",
      signature: "Team Nekreta",
    },
    footer: "Du får det här mejlet eftersom du skrev upp dig på Nekretas kölista.",
    unsubscribe: "Avregistrera dig",
    follow: "Följ oss",
  },
  en: {
    welcome: {
      subject: "You're on the Nekreta waitlist",
      preheader: "Thanks for signing up. You'll be the first to know when we open.",
      heading: "Welcome to Nekreta",
      paragraphs: [
        "Thanks for signing up! You're now on the waitlist and will be the first to know when Nekreta opens.",
        "Nekreta helps you find a home that fits your life, not just a place to live. Tell us what matters to you, and we'll show which homes fit and why.",
      ],
      datesTitle: "Key dates",
      dates: [
        ["The website opens", "1 February 2027, 10:00 (CET)"],
        ["The iPhone and Android app", "15 February 2027"],
      ],
      button: "Visit Nekreta",
      signoff: "Talk soon!",
      signature: "Team Nekreta",
    },
    launch: {
      subject: "Nekreta is here",
      preheader: "Find where you belong. Completely free.",
      heading: "We're live",
      paragraphs: [
        "The day is here. Nekreta is open, and as someone on the waitlist you're among the first to know.",
        "Tell us what matters to you, and we'll find the homes that fit your life and explain why. It takes a few minutes and is completely free.",
      ],
      datesTitle: "",
      dates: [] as string[][],
      button: "Find my next home",
      signoff: "Thanks for waiting.",
      signature: "Team Nekreta",
    },
    footer: "You're getting this email because you joined the Nekreta waitlist.",
    unsubscribe: "Unsubscribe",
    follow: "Follow us",
  },
} as const;

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function render(kind: "welcome" | "launch", locale: string | null | undefined, token: string): EmailContent {
  const lang = langOf(locale);
  const copy = COPY[lang];
  const c = copy[kind];
  const base = emailBaseUrl();
  const buttonHref = kind === "launch" ? `${base}/${lang}/assistant` : `${base}/${lang}`; // welcome: the home page
  const unsub = unsubscribeUrl(token);
  const banner = `${base}/images/email/${kind === "launch" ? "launch-banner" : "waitlist-banner"}.png`;

  const paragraphs = c.paragraphs
    .map(
      (p) =>
        `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#3f3f46;">${escape(p)}</p>`,
    )
    .join("");

  const dates =
    c.dates.length > 0
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;border:1px solid #e4e4e7;border-radius:14px;">
          <tr><td style="padding:16px 20px 4px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#71717a;">${escape(c.datesTitle)}</td></tr>
          ${c.dates
            .map(
              ([label, value]) =>
                `<tr><td style="padding:6px 20px;font-size:15px;color:#18181b;"><span style="color:#71717a;">${escape(label)}</span><br><strong>${escape(value)}</strong></td></tr>`,
            )
            .join("")}
          <tr><td style="height:12px;"></td></tr>
        </table>`
      : "";

  const socials = SOCIAL_LINKS.map(
    (s) =>
      `<a href="${escape(s.href)}" style="color:#52525b;text-decoration:none;margin:0 8px;">${escape(SOCIAL_NAMES[s.key])}</a>`,
  ).join("·");

  const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escape(c.subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escape(c.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;">
  <tr><td align="center" style="padding:40px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:20px;overflow:hidden;">
      <tr><td style="padding:0;">
        <img src="${banner}" alt="Nekreta" width="560" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:20px 20px 0 0;">
      </td></tr>
      <tr><td style="padding:8px 40px 8px;">
        <h1 style="margin:0 0 20px;font-size:26px;line-height:1.25;font-weight:600;color:#09090b;">${escape(c.heading)}</h1>
        ${paragraphs}
        ${dates}
        <table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 28px;">
          <tr><td style="background:#09090b;border-radius:999px;">
            <a href="${buttonHref}" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">${escape(c.button)}</a>
          </td></tr>
        </table>
        <p style="margin:0 0 4px;font-size:16px;line-height:1.6;color:#3f3f46;">${escape(c.signoff)}</p>
        <p style="margin:0 0 32px;font-size:16px;line-height:1.6;color:#09090b;font-weight:600;">${escape(c.signature)}</p>
      </td></tr>
      <tr><td style="padding:24px 40px 32px;border-top:1px solid #f4f4f5;text-align:center;">
        <p style="margin:0 0 12px;font-size:13px;color:#52525b;">${escape(copy.follow)}: ${socials}</p>
        <p style="margin:0;font-size:12px;line-height:1.6;color:#a1a1aa;">${escape(copy.footer)}<br>
          <a href="${unsub}" style="color:#a1a1aa;text-decoration:underline;">${escape(copy.unsubscribe)}</a></p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;

  const text = [
    c.heading,
    "",
    ...c.paragraphs.flatMap((p) => [p, ""]),
    ...(c.dates.length ? [c.datesTitle, ...c.dates.map(([l, v]) => `${l}: ${v}`), ""] : []),
    `${c.button}: ${buttonHref}`,
    "",
    c.signoff,
    c.signature,
    "",
    copy.footer,
    `${copy.unsubscribe}: ${unsub}`,
  ].join("\n");

  return { subject: c.subject, html, text };
}

export const welcomeEmail = (locale: string | null | undefined, token: string) => render("welcome", locale, token);
export const launchEmail = (locale: string | null | undefined, token: string) => render("launch", locale, token);

/** Headers that let Gmail and Apple Mail show their own "Unsubscribe" button. */
export function unsubscribeHeaders(token: string): Record<string, string> {
  return {
    "List-Unsubscribe": `<${unsubscribeUrl(token)}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}
