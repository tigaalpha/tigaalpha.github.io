/* The link a player shares (owner 2026-11-26): the real domain's landing page with the campaign tags that say where the visit came from.
   utm_medium is the channel that carried it: line (the LINE share), native (the phone's share sheet), copy (the clipboard), facebook (the Facebook share dialog).
   No app or backend dependencies: the landing can reuse the same URL rules. */
export const SHARE_LANDING = "https://www.tigaalpha.com/landing/";
export const SHARE_HOST = "www.tigaalpha.com";   // what a share IMAGE prints (a picture cannot be tapped)
export type ShareMedium = "line" | "native" | "copy" | "facebook";
// Legacy storage key, deliberately never read: a shared browser can change accounts.
export const MY_REF_KEY = "tg_my_ref";
let shareAccount = "", shareReferral = "";
const validCode = (code: unknown) => {
  const v = typeof code === "string" ? code.trim().toUpperCase() : "";
  return /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{7}$/.test(v) ? v : "";
};
export function setShareAccount(uid: unknown) {
  const next = typeof uid === "string" ? uid : "";
  if (next !== shareAccount) { shareAccount = next; shareReferral = ""; }
  try { localStorage.removeItem(MY_REF_KEY); } catch (e) {}
}
export function setShareReferral(profileId: unknown, code: unknown) {
  shareReferral = shareAccount && profileId === shareAccount ? validCode(code) : "";
}
export const getShareReferral = () => shareReferral;
/* The ONE builder of a shared link (Step 3.4): the landing page of the real domain + the campaign tags + the sharer's referral code when this browser knows it. Every share point calls this. */
export function buildShareUrl({ medium, campaign = "", accountId }: { medium: ShareMedium; campaign?: string; accountId?: string | null }): string {
  const ref = accountId === undefined || (accountId && accountId === shareAccount) ? shareReferral : "";
  const camp = String(campaign || "").replace(/[^a-z0-9_-]/gi, "").slice(0, 30);
  return SHARE_LANDING + "?" + (ref ? "ref=" + ref + "&" : "") + "utm_source=share&utm_medium=" + medium + (camp ? "&utm_campaign=" + camp : "");
}
export const shareUrl = (medium: ShareMedium): string => buildShareUrl({ medium });


// Used only after a user chooses Share. A dismissed native share is not copied.
export async function shareAppInvite(accountId: string | null) {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: "TIGA ALPHA", url: buildShareUrl({ medium: "native", campaign: "invite", accountId }) });
      return { status: "shared" as const };
    } catch (e) {
      if ((e as any)?.name === "AbortError") return { status: "cancelled" as const };
    }
  }
  const url = buildShareUrl({ medium: "copy", campaign: "invite", accountId });
  try {
    await navigator.clipboard.writeText(url);
    return { status: "copied" as const };
  } catch (e) { return { status: "manual" as const, url }; }
}
export function sharedGuestPath(search: string): string | null {
  const q = new URLSearchParams(search);
  const ref = validCode(q.get("ref"));
  if (q.get("utm_source") !== "share" && !ref) return null;
  const p = new URLSearchParams();
  if (ref) p.set("ref", ref);
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id"]) {
    const v = q.get(k);
    if (v) p.set(k, v.slice(0, 80));
  }
  const qs = p.toString();
  return "/" + (qs ? "?" + qs : "") + "#pathway";
}
