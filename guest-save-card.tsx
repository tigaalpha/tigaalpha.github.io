/* guest-save-card.tsx — see the comment below. Plain module (no imports) so PracticeOverlay and its test harness stay light. */

/* ── "save your progress" card (D3, owner 2026-11-30): shown to a guest on the result page of a finished lesson drill, below everything the page already has. One line and one button; the button opens the
   existing sign-in card (the caller does that), and the guest's progress travels with the log-in through saveGuestProfile + mergeGuestProgressIntoProfile (App.tsx). Never an overlay. Closable, so it
   never traps the Restart / Exit row. ── */
const SAVE_T: any = {
  th: { t: "บันทึกความคืบหน้าของคุณไว้", b: "สมัครฟรีเพื่อเก็บความคืบหน้า" }, en: { t: "Keep the progress you just made", b: "Sign up free to save it" }, zh: { t: "保存你刚取得的进度", b: "免费注册即可保存" },
  ja: { t: "いまの進捗を残しましょう", b: "無料登録で保存" }, ko: { t: "방금 쌓은 진행 상황을 저장하세요", b: "무료 가입으로 저장" }, ru: { t: "Сохраните свой прогресс", b: "Бесплатная регистрация" },
  hi: { t: "अपनी प्रगति सहेजें", b: "सहेजने के लिए मुफ़्त साइन-अप" }, es: { t: "Guarda tu progreso", b: "Regístrate gratis para guardarlo" }, fr: { t: "Gardez votre progression", b: "Inscrivez-vous gratuitement" },
  ar: { t: "احفظ تقدّمك", b: "سجّل مجانًا للحفظ" }, de: { t: "Speichere deinen Fortschritt", b: "Kostenlos registrieren" },
};
const CLOSE_T: any = { th: "ปิด", en: "Close", zh: "关闭", ja: "閉じる", ko: "닫기", ru: "Закрыть", hi: "बंद करें", es: "Cerrar", fr: "Fermer", ar: "إغلاق", de: "Schließen" };
export function GuestSaveCard({ lang, onSave, onClose }: { lang: string; onSave: () => void; onClose?: () => void }) {
  const T = SAVE_T[lang] || SAVE_T.en;   // no app imports on purpose: PracticeOverlay stays a light module
  return (
    <div data-guest-save style={{ position: "relative", margin: "14px 0 6px", padding: "12px 14px", borderRadius: 12, border: "1px solid rgba(217,119,87,.45)", background: "rgba(217,119,87,.10)", textAlign: "center", direction: lang === "ar" ? "rtl" : "ltr" }}>
      {onClose && <button type="button" data-guest-save-close aria-label={CLOSE_T[lang] || CLOSE_T.en} onClick={onClose} style={{ position: "absolute", top: 2, insetInlineEnd: 2, width: 36, height: 36, border: "none", background: "transparent", color: "inherit", fontSize: 22, lineHeight: 1, cursor: "pointer", opacity: 0.7 }}>×</button>}
      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>{T.t}</div>
      <button type="button" data-guest-save-btn onClick={onSave} style={{ minHeight: 44, padding: "10px 16px", borderRadius: 10, border: "none", background: "#d97757", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>{T.b}</button>
    </div>
  );
}
