/** Launch: 1 February 2027 at 10:00 Swedish time (09:00 UTC). */
export const LAUNCH_TIME = new Date("2027-02-01T09:00:00Z");

/**
 * Whether the home seekers' chat is open. Before the launch the live site shows
 * a "coming soon" page instead. Local development always has the chat open.
 * SEEKER_CHAT_OPEN=true opens it early (for example for testers), false closes it.
 */
export function isSeekerChatOpen(): boolean {
  const flag = process.env.SEEKER_CHAT_OPEN;
  if (flag === "true") return true;
  if (flag === "false") return false;
  if (process.env.NODE_ENV !== "production") return true;
  return Date.now() >= LAUNCH_TIME.getTime();
}
