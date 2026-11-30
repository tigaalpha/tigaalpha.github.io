/* ── otp-code.tsx ──
   "Or type the 6-digit code from the e-mail": the second way in beside the magic link. The link is opened later and usually in ANOTHER browser (the mail app's own), which
   in a Facebook/LINE/Instagram webview is the normal case, and then the session lands in the wrong place. The code is typed in the page that asked for it, so it always
   completes where the person is. Plain React, no app imports: the landing bundle imports this file too.

   EMAIL_CODE_ENABLED stays false until the Supabase "Magic Link" and "Confirm signup" e-mail templates contain {{ .Token }}. Without it the mail has no code and the field would
   only confuse. (Owner step; see the D2 report.) The code is ready behind the flag: flip it to true once the templates are changed, no other edit is needed. */
import React, { useState } from "react";

export const EMAIL_CODE_ENABLED = false;

const RTL = ["ar"];
const TXT: any = {
  en: { label: "Or type the 6-digit code from the email", ph: "6-digit code", btn: "Log in with the code", busy: "Checking…", err: "That code is wrong or has expired. Check the newest email, or send a new one.", need: "Type the 6 digits from the email.", inApp: "You're inside an app: type the code here, the link may open in another browser." },
  th: { label: "หรือพิมพ์รหัส 6 หลักจากอีเมล", ph: "รหัส 6 หลัก", btn: "เข้าสู่ระบบด้วยรหัส", busy: "กำลังตรวจ…", err: "รหัสไม่ถูกต้องหรือหมดอายุ ลองดูอีเมลฉบับล่าสุด หรือขอรหัสใหม่", need: "พิมพ์เลข 6 หลักจากอีเมล", inApp: "คุณอยู่ในแอปอื่น พิมพ์รหัสตรงนี้ได้เลย ลิงก์อาจไปเปิดในเบราว์เซอร์อื่น" },
  zh: { label: "或输入邮件中的 6 位验证码", ph: "6 位验证码", btn: "用验证码登录", busy: "验证中…", err: "验证码错误或已过期。请查看最新的邮件，或重新发送。", need: "请输入邮件中的 6 位数字。", inApp: "您正在应用内浏览器中：请直接在这里输入验证码，链接可能会在另一个浏览器打开。" },
  es: { label: "O escribe el código de 6 dígitos del correo", ph: "Código de 6 dígitos", btn: "Entrar con el código", busy: "Comprobando…", err: "Ese código es incorrecto o ha caducado. Mira el correo más reciente o pide uno nuevo.", need: "Escribe los 6 dígitos del correo.", inApp: "Estás dentro de una app: escribe el código aquí, el enlace puede abrirse en otro navegador." },
  hi: { label: "या ईमेल में आया 6 अंकों का कोड लिखें", ph: "6 अंकों का कोड", btn: "कोड से लॉग इन करें", busy: "जाँच हो रही है…", err: "यह कोड गलत है या समाप्त हो चुका है। सबसे नया ईमेल देखें या नया भेजें।", need: "ईमेल के 6 अंक लिखें।", inApp: "आप किसी ऐप के अंदर हैं: कोड यहीं लिखें, लिंक किसी दूसरे ब्राउज़र में खुल सकता है।" },
  de: { label: "Oder geben Sie den 6-stelligen Code aus der E-Mail ein", ph: "6-stelliger Code", btn: "Mit dem Code anmelden", busy: "Wird geprüft…", err: "Dieser Code ist falsch oder abgelaufen. Prüfen Sie die neueste E-Mail oder fordern Sie eine neue an.", need: "Geben Sie die 6 Ziffern aus der E-Mail ein.", inApp: "Sie sind in einer App: Geben Sie den Code hier ein, der Link kann sich in einem anderen Browser öffnen." },
  ar: { label: "أو اكتب الرمز المكوّن من 6 أرقام من البريد", ph: "رمز من 6 أرقام", btn: "تسجيل الدخول بالرمز", busy: "جارٍ التحقق…", err: "هذا الرمز خاطئ أو منتهي الصلاحية. راجع أحدث رسالة أو اطلب رسالة جديدة.", need: "اكتب الأرقام الستة من البريد.", inApp: "أنت داخل تطبيق: اكتب الرمز هنا، فقد يُفتح الرابط في متصفح آخر." },
  fr: { label: "Ou saisissez le code à 6 chiffres reçu par e-mail", ph: "Code à 6 chiffres", btn: "Se connecter avec le code", busy: "Vérification…", err: "Ce code est incorrect ou a expiré. Regardez l'e-mail le plus récent ou demandez-en un nouveau.", need: "Saisissez les 6 chiffres de l'e-mail.", inApp: "Vous êtes dans une application : saisissez le code ici, le lien peut s'ouvrir dans un autre navigateur." },
  ru: { label: "Или введите 6-значный код из письма", ph: "6-значный код", btn: "Войти по коду", busy: "Проверяем…", err: "Код неверный или истёк. Посмотрите самое новое письмо или запросите новое.", need: "Введите 6 цифр из письма.", inApp: "Вы внутри приложения: введите код здесь, ссылка может открыться в другом браузере." },
  ja: { label: "または、メールの6桁のコードを入力", ph: "6桁のコード", btn: "コードでログイン", busy: "確認中…", err: "コードが違うか、期限切れです。最新のメールを確認するか、新しく送ってください。", need: "メールの6桁の数字を入力してください。", inApp: "アプリの中で開いています。ここにコードを入力してください。リンクは別のブラウザーで開くことがあります。" },
  ko: { label: "또는 이메일의 6자리 코드를 입력하세요", ph: "6자리 코드", btn: "코드로 로그인", busy: "확인 중…", err: "코드가 틀렸거나 만료되었습니다. 가장 최근 이메일을 확인하거나 새로 보내 주세요.", need: "이메일의 6자리 숫자를 입력하세요.", inApp: "앱 안에서 열려 있습니다. 여기에 코드를 입력하세요. 링크는 다른 브라우저에서 열릴 수 있습니다." },
};
const pickTxt = (lang: string) => TXT[lang] || TXT.en;   // a language without a row reads English

/* A session must come back, otherwise it is not a log-in. */
export async function verifyEmailCode(sb: any, email: string, code: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const { data, error } = await sb.auth.verifyOtp({ email: String(email || "").trim(), token: String(code || "").trim(), type: "email" });
    if (error) return { ok: false, error: error.message || "error" };
    if (data && data.session) { try { sessionStorage.setItem("tg_auth_via", "email_code"); } catch (e) {} return { ok: true }; }
    return { ok: false, error: "no-session" };
  } catch (e: any) {
    return { ok: false, error: (e && e.message) || "error" };
  }
}

export function EmailCodeEntry({ getSb, email, lang, inApp, onDone, onEvent, light }: { getSb: () => any; email: string; lang: string; inApp?: boolean; onDone?: () => void; onEvent?: (name: string) => void; light?: boolean }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  if (!EMAIL_CODE_ENABLED) return null;
  const t = pickTxt(lang);
  const dir = RTL.indexOf(lang) >= 0 ? "rtl" : "ltr";
  async function go() {
    if (busy) return;
    const c = code.replace(/\D/g, "");
    if (c.length !== 6) { setErr(t.need); return; }
    setBusy(true); setErr("");
    if (onEvent) onEvent("code:try");
    const r = await verifyEmailCode(await getSb(), email, c);
    setBusy(false);
    if (!r.ok) { setErr(t.err); if (onEvent) onEvent("code:fail"); return; }
    if (onEvent) onEvent("code:ok");
    if (onDone) onDone();   // in the app the session arrives through onAuthStateChange
  }
  const ink = light ? "#2a211b" : "#f4efe9";
  return (
    <div data-email-code dir={dir} style={{ marginTop: 10, textAlign: dir === "rtl" ? "right" : "left" }}>
      {inApp && <div style={{ fontSize: 12.5, opacity: 0.85, marginBottom: 6, color: ink }}>{t.inApp}</div>}
      <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: ink }}>{t.label}</label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input data-email-code-input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} placeholder={t.ph}
          onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          onKeyDown={e => { if (e.key === "Enter" && !(e.nativeEvent && (e.nativeEvent as any).isComposing)) { e.preventDefault(); go(); } }}
          style={{ flex: "1 1 130px", minWidth: 0, boxSizing: "border-box", padding: "11px 12px", borderRadius: 10, border: "1.5px solid " + (light ? "#e2d8cf" : "#5a4f66"), background: light ? "#fff" : "#2a2431", color: ink, fontSize: 18, letterSpacing: 4, direction: "ltr", textAlign: "center" }} />
        <button type="button" data-email-code-go disabled={busy} onClick={go}
          style={{ flex: "0 0 auto", padding: "11px 14px", borderRadius: 10, border: "none", background: "#d97757", color: "#fff", fontWeight: 700, fontSize: 14, cursor: busy ? "default" : "pointer", opacity: busy ? 0.7 : 1 }}>
          {busy ? t.busy : t.btn}
        </button>
      </div>
      {err && <div role="alert" style={{ fontSize: 12.5, color: light ? "#b3261e" : "#ff8a80", marginTop: 6 }}>{err}</div>}
    </div>
  );
}
