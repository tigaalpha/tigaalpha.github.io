/* ── auth-return.tsx ──
   What a visitor sees when a sign-in comes BACK with an error in the address (Supabase puts it in ?query or #hash):
   "OAuth state has expired" (the Google round trip took too long or the code verifier is gone), "access_denied" (the person pressed Cancel on Google),
   "otp_expired" (an e-mail link that was already used or is too old). Until now the page just opened as a guest with the error text left in the address bar and no word to the person.
   Not a wall: a small closable card at the top, one primary button, a Close. Shown once per arrival (the parameters are stripped).

   likelyBot() is also here: the blog's ?go=google link used to start a Google sign-in for crawlers and data-centre browsers that follow it (12 of 17 unfinished Google flows in 30 days
   were Googlebot, OAI-SearchBot or headless browsers). Nothing is blocked and no content is hidden from a crawler; we only do not START a sign-in for something that is not a person,
   and the funnel events skip it (reporting filter, never a gate). */
import React, { useEffect, useState } from "react";
import { ALL_LANGS, by, dirOf } from "./lang-extra";

export type AuthReturnKind = "oauth" | "denied" | "link";
export type AuthReturnError = { kind: AuthReturnKind; code: string };

/* Pure: parses the error a sign-in came back with from the query string and the #hash. It needs `error` plus a code or a description, so a normal "?error=" on some other page is ignored. */
export function readAuthReturnError(search: string, hash: string): AuthReturnError | null {
  const pick = (raw: string) => {
    const p = new URLSearchParams(String(raw || "").replace(/^[?#]/, ""));
    return { error: p.get("error") || "", code: p.get("error_code") || "", desc: p.get("error_description") || "" };
  };
  const q = pick(search), h = pick(hash);
  const e = q.error ? q : h.error ? h : null;
  if (!e || !(e.code || e.desc)) return null;
  const text = (e.code + " " + e.desc).toLowerCase();
  if (e.code === "otp_expired" || /email link is invalid or has expired|otp has expired|token has expired/.test(text)) return { kind: "link", code: e.code || "otp_expired" };
  if (e.error === "access_denied" && !/otp/.test(text)) return { kind: "denied", code: e.code || "access_denied" };
  return { kind: "oauth", code: e.code || e.error };
}

export const AUTH_RETURN_ERROR: AuthReturnError | null = (() => {
  try { return readAuthReturnError(window.location.search, window.location.hash); } catch (e) { return null; }
})();

export function stripAuthReturnParams() {
  try {
    const u = new URL(window.location.href);
    ["error", "error_code", "error_description"].forEach(k => u.searchParams.delete(k));
    const hp = new URLSearchParams(u.hash.replace(/^#/, ""));
    let hashChanged = false;
    ["error", "error_code", "error_description"].forEach(k => { if (hp.has(k)) { hp.delete(k); hashChanged = true; } });
    const hash = hashChanged ? (hp.toString() ? "#" + hp.toString() : "") : u.hash;
    window.history.replaceState(null, "", u.pathname + u.search + hash);
  } catch (e) {}
}

const BOT_UA = /bot|crawler|spider|slurp|googleother|google-inspectiontool|adsbot|mediapartners|bingpreview|facebookexternalhit|meta-externalagent|gptbot|chatgpt-user|oai-searchbot|perplexity|claude|anthropic|bytespider|amazonbot|applebot|yandex|baidu|petalbot|semrush|ahrefs|headlesschrome|lighthouse|puppeteer|playwright|selenium/i;
export function likelyBot(): boolean {
  try {
    if (typeof navigator === "undefined") return false;
    if ((navigator as any).webdriver) return true;
    return BOT_UA.test(navigator.userAgent || "");
  } catch (e) { return false; }
}

const TXT: any = {
  en: { oauthT: "Sign-in did not finish", oauthB: "The Google sign-in expired or was interrupted. Nothing is wrong with your account. Please try again.", deniedT: "Sign-in cancelled", deniedB: "Access was not allowed, so we did not sign you in. You can try again any time.", linkT: "That link has expired", linkB: "E-mail links work once and expire. Get a new code or link and open it in this same browser.", retry: "Try again", fresh: "Get a new code", close: "Close" },
  th: { oauthT: "เข้าสู่ระบบยังไม่สำเร็จ", oauthB: "การเข้าสู่ระบบด้วย Google หมดอายุหรือถูกขัดจังหวะ บัญชีของคุณไม่ได้เสียหายอะไร ลองอีกครั้งได้เลย", deniedT: "ยกเลิกการเข้าสู่ระบบ", deniedB: "ยังไม่ได้อนุญาตการเข้าถึง เราจึงยังไม่ได้พาเข้าสู่ระบบ ลองใหม่ได้ทุกเมื่อ", linkT: "ลิงก์นี้หมดอายุแล้ว", linkB: "ลิงก์ในอีเมลใช้ได้ครั้งเดียวและมีอายุจำกัด ขอรหัสหรือลิงก์ใหม่ แล้วเปิดในเบราว์เซอร์เดียวกันนี้", retry: "ลองอีกครั้ง", fresh: "ขอรหัสใหม่", close: "ปิด" },
  zh: { oauthT: "登录未完成", oauthB: "Google 登录已过期或被中断，您的账号没有任何问题，请再试一次。", deniedT: "登录已取消", deniedB: "您没有授权访问，所以我们没有为您登录。您可以随时再试。", linkT: "该链接已失效", linkB: "邮件链接只能使用一次且会过期。请获取新的验证码或链接，并在同一个浏览器中打开。", retry: "再试一次", fresh: "获取新验证码", close: "关闭" },
  es: { oauthT: "No se completó el inicio de sesión", oauthB: "El inicio de sesión con Google caducó o se interrumpió. Tu cuenta está bien. Inténtalo de nuevo.", deniedT: "Inicio de sesión cancelado", deniedB: "No se permitió el acceso, así que no iniciamos tu sesión. Puedes intentarlo cuando quieras.", linkT: "Ese enlace ha caducado", linkB: "Los enlaces del correo funcionan una sola vez y caducan. Pide un código o enlace nuevo y ábrelo en este mismo navegador.", retry: "Intentar de nuevo", fresh: "Pedir un código nuevo", close: "Cerrar" },
  hi: { oauthT: "साइन-इन पूरा नहीं हुआ", oauthB: "Google साइन-इन की अवधि समाप्त हो गई या वह बीच में रुक गया। आपके खाते में कोई समस्या नहीं है। कृपया फिर से कोशिश करें।", deniedT: "साइन-इन रद्द हुआ", deniedB: "एक्सेस की अनुमति नहीं दी गई, इसलिए हमने आपको साइन इन नहीं किया। आप कभी भी फिर कोशिश कर सकते हैं।", linkT: "यह लिंक समाप्त हो चुका है", linkB: "ईमेल के लिंक सिर्फ़ एक बार काम करते हैं और समाप्त हो जाते हैं। नया कोड या लिंक मँगवाएँ और उसे इसी ब्राउज़र में खोलें।", retry: "फिर से कोशिश करें", fresh: "नया कोड पाएँ", close: "बंद करें" },
  de: { oauthT: "Anmeldung nicht abgeschlossen", oauthB: "Die Google-Anmeldung ist abgelaufen oder wurde unterbrochen. Mit Ihrem Konto ist alles in Ordnung. Bitte versuchen Sie es erneut.", deniedT: "Anmeldung abgebrochen", deniedB: "Der Zugriff wurde nicht erlaubt, deshalb haben wir Sie nicht angemeldet. Sie können es jederzeit erneut versuchen.", linkT: "Dieser Link ist abgelaufen", linkB: "E-Mail-Links funktionieren nur einmal und laufen ab. Fordern Sie einen neuen Code oder Link an und öffnen Sie ihn in diesem Browser.", retry: "Erneut versuchen", fresh: "Neuen Code anfordern", close: "Schließen" },
  ar: { oauthT: "لم يكتمل تسجيل الدخول", oauthB: "انتهت صلاحية تسجيل الدخول عبر Google أو توقّف في منتصفه. حسابك سليم. يرجى المحاولة مرة أخرى.", deniedT: "تم إلغاء تسجيل الدخول", deniedB: "لم يتم السماح بالوصول، لذلك لم نسجّل دخولك. يمكنك المحاولة في أي وقت.", linkT: "انتهت صلاحية هذا الرابط", linkB: "روابط البريد الإلكتروني تعمل مرة واحدة فقط وتنتهي صلاحيتها. اطلب رمزًا أو رابطًا جديدًا وافتحه في هذا المتصفح نفسه.", retry: "حاول مرة أخرى", fresh: "احصل على رمز جديد", close: "إغلاق" },
  fr: { oauthT: "Connexion non terminée", oauthB: "La connexion avec Google a expiré ou a été interrompue. Votre compte n'a aucun problème. Veuillez réessayer.", deniedT: "Connexion annulée", deniedB: "L'accès n'a pas été autorisé, nous ne vous avons donc pas connecté. Vous pouvez réessayer à tout moment.", linkT: "Ce lien a expiré", linkB: "Les liens reçus par e-mail ne fonctionnent qu'une fois et expirent. Demandez un nouveau code ou lien et ouvrez-le dans ce même navigateur.", retry: "Réessayer", fresh: "Obtenir un nouveau code", close: "Fermer" },
  ru: { oauthT: "Вход не завершён", oauthB: "Вход через Google истёк или был прерван. С вашим аккаунтом всё в порядке. Попробуйте ещё раз.", deniedT: "Вход отменён", deniedB: "Доступ не был разрешён, поэтому мы не выполнили вход. Вы можете повторить попытку в любое время.", linkT: "Срок действия ссылки истёк", linkB: "Ссылки из письма работают один раз и истекают. Получите новый код или ссылку и откройте её в этом же браузере.", retry: "Повторить", fresh: "Получить новый код", close: "Закрыть" },
  ja: { oauthT: "ログインが完了しませんでした", oauthB: "Googleでのログインの有効期限が切れたか、途中で中断されました。アカウントに問題はありません。もう一度お試しください。", deniedT: "ログインをキャンセルしました", deniedB: "アクセスが許可されなかったため、ログインしませんでした。いつでもやり直せます。", linkT: "このリンクは期限切れです", linkB: "メールのリンクは一度しか使えず、期限があります。新しいコードまたはリンクを取得し、同じブラウザーで開いてください。", retry: "もう一度試す", fresh: "新しいコードを取得", close: "閉じる" },
  ko: { oauthT: "로그인이 완료되지 않았습니다", oauthB: "Google 로그인이 만료되었거나 중간에 끊겼습니다. 계정에는 문제가 없습니다. 다시 시도해 주세요.", deniedT: "로그인이 취소되었습니다", deniedB: "접근이 허용되지 않아 로그인하지 않았습니다. 언제든 다시 시도할 수 있습니다.", linkT: "이 링크는 만료되었습니다", linkB: "이메일 링크는 한 번만 사용할 수 있고 만료됩니다. 새 코드나 링크를 받아 같은 브라우저에서 여세요.", retry: "다시 시도", fresh: "새 코드 받기", close: "닫기" },
};

/* What the device used last, read ONCE at load: PianoApp rewrites tg_lang_hint on its first render, and a fresh visitor's default profile says Thai, so reading either later would
   turn "a visitor we know nothing about" into Thai. The caller passes profileLang only for a signed-in member (their saved choice). */
const INITIAL_HINT: string = (() => { try { return localStorage.getItem("tg_lang_hint") || ""; } catch (e) { return ""; } })();
/* A member's profile.lang when it is one of the eleven, else the language this device used last, else English. */
export function authReturnLang(profileLang?: string | null): string {
  if (profileLang && ALL_LANGS.indexOf(profileLang) >= 0) return profileLang;
  if (INITIAL_HINT && ALL_LANGS.indexOf(INITIAL_HINT) >= 0) return INITIAL_HINT;
  return "en";
}

export function AuthReturnNotice({ error, profileLang, onRetryGoogle, onNewCode }: { error: AuthReturnError; profileLang?: string | null; onRetryGoogle: () => void; onNewCode: () => void }) {
  const [open, setOpen] = useState(true);
  useEffect(() => { stripAuthReturnParams(); }, []);
  if (!open) return null;
  const lang = authReturnLang(profileLang);
  const t = by(TXT, lang) || TXT.en;
  const title = error.kind === "link" ? t.linkT : error.kind === "denied" ? t.deniedT : t.oauthT;
  const body = error.kind === "link" ? t.linkB : error.kind === "denied" ? t.deniedB : t.oauthB;
  const primary = error.kind === "link" ? t.fresh : t.retry;
  const act = () => { setOpen(false); if (error.kind === "link") onNewCode(); else onRetryGoogle(); };
  return (
    <div role="alert" data-auth-return={error.kind} dir={dirOf(lang)} style={{ position: "fixed", top: 8, left: 8, right: 8, zIndex: 100000, maxWidth: 460, margin: "0 auto", boxSizing: "border-box", background: "#1d1a22", color: "#f4f0f8", border: "1px solid #4a4357", borderRadius: 12, padding: "12px 14px", boxShadow: "0 8px 28px rgba(0,0,0,.45)", fontSize: 14, lineHeight: 1.45 }}>
      <b style={{ display: "block", fontSize: 15, marginBottom: 3 }}>{title}</b>
      <div style={{ opacity: 0.88 }}>{body}</div>
      <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
        <button type="button" data-auth-return-act onClick={act} style={{ background: "#d97757", color: "#fff", border: "none", borderRadius: 9, padding: "9px 14px", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>{primary}</button>
        <button type="button" data-auth-return-close onClick={() => setOpen(false)} style={{ background: "transparent", color: "#cfc7da", border: "1px solid #4a4357", borderRadius: 9, padding: "9px 14px", fontSize: 14, cursor: "pointer" }}>{t.close}</button>
      </div>
    </div>
  );
}
