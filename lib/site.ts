/** Public contact address on the company domain: the CEO and lead developer. */
export const CONTACT_EMAIL = "filip@realtai.tech";

export const SOCIAL_LINKS = [
  { key: "instagram", handle: "@nekretahq", href: "https://www.instagram.com/nekretahq" },
  { key: "tiktok", handle: "@nekreta", href: "https://www.tiktok.com/@nekreta" },
  { key: "linkedin", handle: "Nekreta AI", href: "https://www.linkedin.com/in/nekreta-ai-5b9745438/" },
  { key: "x", handle: "@Nekreta", href: "https://x.com/Nekreta" },
] as const;

/**
 * The public address search engines and shared links use. Set NEXT_PUBLIC_SITE_URL
 * once there is an own domain; until then Vercel's production address is used.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
