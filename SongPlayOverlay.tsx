import { useState, useEffect, useMemo, useRef, memo } from "react";
import { L, tr } from "./i18n";
import { PlayAlongStaff, GamePiano, laneHue, gpKeyBox, defaultKeyRange, handColor } from "./music-engine";
import { FingerHand } from "./PracticeOverlay";
import { CountUp } from "./app-shell";
import { useGameField, PA_LABELS, setPaLabels } from "./play-along-store";
import { songStars, songBestAcc, songMedal, songLengthSec, readDailyState, DAILY_SONG_REWARD, logSongMood } from "./play-along-progress";
import { logActivity, logUsage, LINE_OA_URL } from "./shared-infra";
import { nextStarGoal, SONG_CHEST, SONG_CHEST_MEDAL } from "./play-along-judge";
import { pickNextAction, afterDrillAction, reportLines, stripCells, barOfBeat, barsLabel } from "./play-along-report";
import { barsToSeg } from "./mistake-drill";
import { useWeekly } from "./play-along-online";

import { pickT, xl, by } from "./lang-extra";
import { appIsDark, handColorFor, staffPalette } from "./play-along-look";
import { buildShareUrl } from "./share-links";
import { track as trackEvent } from "./analytics";
/** "Song of the week" line for the ready screen: shown only when the chosen song is this week's, with the top of the board. Honour only, pays nothing. */
function WeeklyLine({ songId, T }: { songId: string; T: (th: string, en: string, zh: string) => string }) {
  const w = useWeekly();
  if (!w || w.songId !== songId) return null;
  const me = w.rows.find(r => r.isMe);
  return (
    <div className="pl-daily" data-weekly="1">🏆 {T("เพลงประจำสัปดาห์ · ติดอันดับ 1–3 รับป้ายเกียรติยศ", "Song of the week · finish 1st–3rd for an honour badge", "本周歌曲 · 前三名获荣誉徽章")}
      {w.rows.length > 0 && <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>{w.rows.slice(0, 3).map(r => `${r.rank}. ${r.name} ${r.score}`).join("  ·  ")}{me && me.rank > 3 ? `  ·  ${T("คุณ", "You", "你")} #${me.rank}` : ""}</div>}
    </div>
  );
}
/* ── SongPlayOverlay ──
   The Play Along (falling-notes song mode) full-screen overlay.

   Everything that changes while a song runs — score, combo, the lit key,
   the reading staff, every Perfect/Miss flash — is read from the game store
   (play-along-store.ts) by the small pieces below, each subscribed to its
   own fields. This component itself only re-renders when the phase or the
   result changes, and PianoApp never re-renders for a hit at all.

   Every screen has one job and one big button: the ready screen starts the
   song, the result screen plays it again. Everything else is folded away
   until it is wanted, and every button leads somewhere inside Play Along. ── */
const T3 = (lang) => (th, en, zh) => pickT(lang, th, en, zh);
const handName = (hand, T) => hand === "left" ? T("มือซ้าย", "Left hand", "左手")
  : hand === "right" ? T("มือขวา", "Right hand", "右手") : T("สองมือ", "Both hands", "双手");
function repeatSummary(c, T) {
  return T(`พลาดซ้ำที่เดิม ${c.repeat} จาก ${c.before} โน้ต · พลาดรวมในห้องเดิม ${c.after}`,
    `Repeated misses ${c.repeat} of ${c.before} · Total misses in that bar ${c.after}`,
    `原来的 ${c.before} 个错音中又错了 ${c.repeat} 个 · 本小节共错 ${c.after} 个`);
}
/* the app's light / dark mode, followed while Play Along is open (App.tsx sets document.documentElement.dataset.theme) */
function useAppDark() {
  const [dark, setDark] = useState(() => appIsDark());
  useEffect(() => {
    let mo = null;
    try { mo = new MutationObserver(() => setDark(appIsDark())); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); } catch (e) {}
    return () => { try { if (mo) mo.disconnect(); } catch (e) {} };
  }, []);
  return dark;
}

/* ── PLAN v3.8 ระลอก 12 (12.1) — the share signal JoyIndex reads ──
   One row into the unified activity journal (k="share") from the result
   card's existing share button, so the joy metric's fifth signal has a real
   source. No new UI, no prompt — it rides along with what the player does. ── */
function logSongShare(what: string) {
  try { logActivity("share", String(what || ""), 0, 0, 0); } catch (e) {}
  try { logUsage("share", String(what || "")); } catch (e) {}
}
const fmtTime = (sec) => { const s2 = Math.max(0, Math.floor(Number(sec) || 0)); return Math.floor(s2 / 60) + ":" + String(s2 % 60).padStart(2, "0"); };
const starRow = (n) => "★".repeat(Math.max(0, n)) + "☆".repeat(Math.max(0, 3 - n));

/* ── Online PvP room panel (Play Along plan #10) — the ready-screen UI for
   realtime duel rooms: host a 6-char room / join by code / accept the
   challenger / synchronized start. State + handlers live in use-play-along
   (see pvp-online.ts for the transport). ── */
function OnlinePvpPanel({ pvpOnline, openPvpOnline, closePvpOnline, hostPvpOnline, joinPvpOnline, acceptPvpOnline, startPvpTogether, rematchPvpOnline, songMeta, lang, codeInput, setCodeInput }) {
  const T = T3(lang);
  const p = pvpOnline;
  const copyLink = () => {
    try { navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?pvp=${p.code}`); } catch (e) {}
  };
  if (!p) return (
    <button className="songbtn ghost" style={{ width: "100%", marginTop: 8 }} onClick={openPvpOnline}>
      ⚔ {T("ดวลออนไลน์กับเพื่อน", "Online duel with a friend", "与好友在线对决")}
    </button>
  );
  return (
    <div className="pl-pvp">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <b>⚔ {T("ดวลออนไลน์", "Online Duel", "在线对决")}</b>
        <button className="cbtn" onClick={closePvpOnline}>×</button>
      </div>
      {p.err && <div style={{ color: "#ff6b8a", fontSize: 13, marginTop: 6 }}>{p.err === "opponent-left" ? T("ฝ่ายตรงข้ามออกจากห้อง", "Opponent left", "对方已离开") : p.err === "declined" ? T("ถูกปฏิเสธ", "Declined", "被拒绝") : p.err}</div>}
      {p.phase === "idle" && (
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <button className="songbtn go" style={{ flex: 1 }} onClick={hostPvpOnline}>{T("สร้างห้อง", "Host room", "创建房间")}</button>
          <div style={{ flex: 1, display: "flex", gap: 4 }}>
            <input className="pl-code" value={codeInput} onChange={e => setCodeInput(e.target.value.toUpperCase().slice(0, 6))} placeholder={T("รหัสห้อง", "ROOM CODE", "房间码")} />
            <button className="songbtn go" onClick={() => joinPvpOnline(codeInput)}>{T("เข้า", "Join", "加入")}</button>
          </div>
        </div>
      )}
      {p.phase === "hosting" && <div className="pl-muted">{T("กำลังสร้างห้อง...", "Creating room...", "正在创建...")}</div>}
      {p.phase === "joining" && <div className="pl-muted">{T("กำลังเข้าห้อง...", "Joining...", "正在加入...")}</div>}
      {p.phase === "waiting" && p.role === "host" && (
        <div style={{ marginTop: 8 }}>
          <div className="pl-muted">{T("รหัสห้อง — ส่งให้เพื่อน", "Room code — share it", "房间码 — 发给好友")}</div>
          <div className="pl-roomcode">{p.code}</div>
          <button className="songbtn ghost" style={{ width: "100%" }} onClick={copyLink}>🔗 {T("คัดลอกลิงก์เชิญ", "Copy invite link", "复制邀请链接")}</button>
          {p.guestName ? (
            <div style={{ marginTop: 10 }}>
              <div style={{ marginBottom: 6 }}>🤝 {p.guestName} {T("ต้องการดวลด้วย — เพลง:", "wants to duel — song:", "请求对决 — 曲目：")} <b>{tr(songMeta, lang)}</b></div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="songbtn go" style={{ flex: 1 }} onClick={() => acceptPvpOnline(true)}>✓ {T("รับ", "Accept", "接受")}</button>
                <button className="songbtn ghost" style={{ flex: 1 }} onClick={() => acceptPvpOnline(false)}>✕ {T("ปฏิเสธ", "Decline", "拒绝")}</button>
              </div>
            </div>
          ) : <div className="pl-muted">{T("รอผู้ท้าชิง...", "Waiting for a challenger...", "等待挑战者...")}</div>}
          {p.accepted && <button className="songbtn go" style={{ width: "100%", marginTop: 8 }} onClick={startPvpTogether}>⚔ {T("เริ่มดวล", "Start the duel", "开始对决")}</button>}
        </div>
      )}
      {p.phase === "waiting" && p.role === "guest" && (
        <div className="pl-muted">
          {p.accepted ? T("รับแล้ว — รอหัวห้องเริ่ม...", "Accepted — waiting for host to start...", "已接受 — 等待房主开始...") : T("ส่งคำขอแล้ว รอตอบรับ...", "Request sent, waiting...", "请求已发送...")}
        </div>
      )}
      {p.phase === "racing" && (() => {
        const waitMs = Math.max(0, (p.startAt || 0) - Date.now());
        return (
          <div style={{ marginTop: 8, textAlign: "center" }}>
            {waitMs > 300 ? <b style={{ fontSize: 20 }}>⚔ {T("เริ่มใน", "Starting in", "即将开始")} {Math.ceil(waitMs / 1000)}s</b> : <b style={{ fontSize: 16 }}>⚔ {T("สู้ ๆ!", "Go!", "加油！")}</b>}
          </div>
        );
      })()}
      {p.phase === "waiting-result" && <div className="pl-muted" style={{ textAlign: "center" }}>{T("ส่งผลแล้ว — รอฝ่ายตรงข้ามจบ", "Result sent — waiting for opponent", "已发送 — 等待对方")}</div>}
    </div>
  );
}

/* ── the playing screen, piece by piece ── */
const PaHud = memo(function PaHud({ store, lang, pvpOnline, onStopDrill, practice = false }) {
  const hud = useGameField(store, "songHud");
  const ghost = useGameField(store, "songGhost");
  const setlist = useGameField(store, "songSetlistPos");
  const drill = useGameField(store, "drillHud");
  const lc = L[lang];
  const T = T3(lang);
  if (practice) return (
    <>
      <div className="songhud pl-practicehud">
        <span>🐢 {T("โหมดฝึก — เพลงรอจนกดถูก", "Practice — the song waits for you", "练习——歌曲等你弹对")}</span>
      </div>
      <div className="songprog"><div style={{ width: hud.progress + "%" }} /></div>
    </>
  );
  if (drill?.stage) {
    const stage = drill.stage;
    const label = stage === "demo" ? T("ฟังตัวอย่าง", "Listen", "听示范")
      : stage === "focus" ? (drill.short ? T("ท่อนสั้น", "Short phrase", "短乐句") : T("เล่นตาม", "Your turn", "跟弹")) + " · " + drill.streak + "/2"
      : stage === "context" ? T("ต่อท่อน", "Connect bars", "连起来弹")
      : stage === "check" ? T("ปิดไฟนำ", "Lights off", "关灯测试") : T("เล่นต่อ", "Resume", "继续");
    return <>
      <div className="songhud pl-drillhud" data-recovery={stage} style={{flexWrap:"wrap", height:"auto", gap:"4px 10px"}}>
        <b role="status">{label}</b>
        <span>{barsLabel(lang, drill.bars[0], drill.bars[1])} · {handName(drill.hand, T)}</span>
        <span className="pl-num">{Math.round(drill.rung * 100)}%</span>
        {stage !== "demo" && <span className="pl-num">🎯 {hud.acc}%{stage === "focus" || stage === "context" ? " / 90%" : ""}</span>}
        <button className="pl-drillstop" onClick={onStopDrill} aria-label={T("หยุดซ้อม", "Stop practising", "停止练习")}>⏹</button>
      </div>
      <div className="songprog"><div style={{ width: hud.progress + "%" }} /></div>
    </>;
  }
  if (drill) return (
    <>
      <div className="songhud pl-drillhud">
        <span>🎯 {Array.isArray(drill.bars) ? <b>{barsLabel(lang, drill.bars[0], drill.bars[1])}</b> : <>{T("ท่อน", "Part", "片段")} <b>{drill.idx + 1}</b></>}</span>
        <span>{T("เท็มโป", "Tempo", "速度")} <b className="pl-num">{Math.round(drill.rung * 100)}%</b></span>
        <span>{T("รอบ", "Pass", "第")} <b className="pl-num">{drill.pass}</b></span>
        <span>{lc.practiceAcc} <b className="pl-num">{hud.acc}%</b><small> / {drill.need}%</small></span>
        <button className="pl-drillstop" onClick={onStopDrill} aria-label={T("หยุดซ้อม", "Stop practising", "停止练习")}>⏹</button>
      </div>
      <div className="songprog"><div style={{ width: hud.progress + "%" }} /></div>
    </>
  );
  return (
    <>
      <div className="songhud">
        <span>{lc.songScore} <b className="pl-num">{hud.score}</b></span>
        <span className={`combostat${hud.combo >= 30 ? " t4" : hud.combo >= 20 ? " t3" : hud.combo >= 10 ? " t2" : hud.combo >= 5 ? " t1" : ""}`}>
          {lc.songCombo} <b className="pl-num">{hud.combo}×</b>
        </span>
        <span>{lc.practiceAcc} <b className="pl-num">{hud.acc}%</b></span>
        {ghost && <span className={`ghoststat ${ghost.diff >= 0 ? "ahead" : "behind"}`}>👻 {ghost.diff >= 0 ? "▲" : "▼"}{Math.abs(ghost.diff)}</span>}
        {pvpOnline && pvpOnline.phase === "racing" && pvpOnline.opp && <span className="pvplive">⚔ {pvpOnline.opp.score}</span>}
        {setlist && <span className="setlistpos">🎤 {setlist.idx + 1}/{setlist.total}</span>}
      </div>
      <div className="songprog"><div style={{ width: hud.progress + "%" }} /></div>
    </>
  );
});
const PaStaff = memo(function PaStaff({ store, songMeta, handMode, sheet = false, pal = null }) {
  const win = useGameField(store, "songStaffNotes");
  return (
    <div className={`songstaffwrap${handMode === "both" ? " grand" : ""}`}>
      <PlayAlongStaff notes={win.list} startBeat={win.startBeat} spanBeats={win.spanBeats} margin={win.margin || 0} liveClock={store.staffClock || null} songMeta={songMeta} handMode={handMode} trim={sheet ? 16 : 0} pal={pal} />
    </div>
  );
});
const PaBoss = memo(function PaBoss({ store, bossMax, lang }) {
  const hp = useGameField(store, "bossHp");
  const fx = useGameField(store, "bossFx");
  const verdict = useGameField(store, "bossVerdict");   // plan 2.4: the engine's verdict shown the moment the boss falls
  const T = T3(lang);
  const maxHp = bossMax > 0 ? bossMax : Math.max(1, hp || 1);
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const face = hp <= 0 ? "😵" : fx && fx.kind === "attack" ? "😡" : "👾";
  /* The bar stays mounted: it used to be re-keyed on every hit to restart
     its animations, which rebuilt the whole bar each note. Now only the face
     and the spark are keyed, each with a prefix of its own (one shared key
     made React keep every old face and pile them up across the bar), the
     shake alternates between two copies of its keyframes (so back-to-back
     attacks each restart it), and the fill slides with a transform, which
     never needs a layout. */
  return (
    <>
    <div className={"bosshud" + (fx ? " fx-" + fx.kind + (fx.id % 2 ? " b" : "") : "")} aria-label={T("เลือดบอส", "Boss HP", "首领血量")}>
      <span className="bosshud-face" key={fx ? "f" + fx.id : "idle"}>{face}</span>
      <div className="bosshud-track"><div className={"bosshud-fill" + (pct < 30 ? " low" : "")} style={{ transform: `translateX(${pct - 100}%)` }} /></div>
      <span className="bosshud-pct pl-num">{Math.round(pct)}%</span>
      {fx && fx.kind === "hit" && <span className="bosshud-spark" key={"s" + fx.id} />}
      {hp <= 0 && <span className="bosshud-down">{T("ชนะบอส!", "Boss down!", "击败首领！")}</span>}
      </div>
      {/* plan 2.4: the engine's verdict when the boss falls — real run numbers, 3 languages; hides honestly when no engine answered */}
      {hp <= 0 && verdict && <div className="tigatipbar song" key={verdict.id}>
        <span className="tigatipbadge">🧠 TIGA</span>
        <span>{by(verdict.text, lang) || verdict.text.en}</span>
      </div>}
    </>
  );
});
const PaBanners = memo(function PaBanners({ store, lang }) {
  const countdown = useGameField(store, "songCountdown");
  const go = useGameField(store, "songGo");
  const fever = useGameField(store, "songFever");
  const bonus = useGameField(store, "songBonus");
  const announce = useGameField(store, "songAnnounce");
  const recap = useGameField(store, "songLoopRecap");
  const lc = L[lang];
  const T = T3(lang);
  return (
    <>
      {countdown != null && <div className="songcount" key={countdown}>{countdown}</div>}
      {go && <div className="songgo">GO!</div>}
      {fever && <div className="feverbadge">FEVER ×2</div>}
      {bonus && <div className="songbonus" key={bonus.id}>{lc.dhBonus} {bonus.text}</div>}
      {announce && <div className="songannounce" key={announce.id}>{announce.text}</div>}
      {/* the knowledge tip is no longer drawn here: nothing may cover the lanes or the hit-line during a run. It shows
          in the line under the keyboard (PaSrc) and is kept on the shelf as before. */}
      {/* Between-run recap — auto-loop and Setlist mode both skip the full
          result screen and restart within ~2s. */}
      {recap && (
        <div className="looprecap">
          <div className="looprecap-stars">{starRow(recap.stars)}</div>
          <div className="looprecap-row"><b>{recap.acc}%</b> · 🔥{recap.maxCombo} · +{recap.exp} EXP</div>
          {/* a concert or an auto-loop never mounts the result screen: the first-three-star chest paid by this run is said here */}
          {recap.chest && <span className="pl-tag gold" data-pa-chest="loop">{String(recap.chest.icon || "🎁")} {T(`ได้ 3 ดาวครั้งแรกในเพลงนี้ +${recap.chest.coins} 🪙 +${recap.chest.exp} EXP`, `First 3 stars on this song +${recap.chest.coins} 🪙 +${recap.chest.exp} EXP`, `本曲首次三星 +${recap.chest.coins} 🪙 +${recap.chest.exp} EXP`)}</span>}
          {recap.nextSong && <div className="looprecap-next">{lc.songNextUp} {recap.nextSong}</div>}
        </div>
      )}
    </>
  );
});
/* The stage frame: shakes and glows with the store's shake/fever flags. */
const PaStageFrame = memo(function PaStageFrame({ store, children }) {
  const shake = useGameField(store, "songShake");
  const fever = useGameField(store, "songFever");
  return <div className={`songstage${shake ? " shake" : ""}${fever ? " fever" : ""}`}>{fever && <div className="feverbg" />}{children}</div>;
});
/* the hand, in the corner of the stage: which finger plays the next note. One hand for the right-hand or
   left-hand song, both side by side (left on the left) for two hands, with the finger's name under it. */
const FINGER_NAME = { th: ["", "นิ้วโป้ง", "นิ้วชี้", "นิ้วกลาง", "นิ้วนาง", "นิ้วก้อย"], en: ["", "Thumb", "Index", "Middle", "Ring", "Little"], zh: ["", "拇指", "食指", "中指", "无名指", "小指"] };
const PaHands = memo(function PaHands({ store, handMode, lang, tone = "night" }) {
  const hf = useGameField(store, "songHandFingers") || { right: null, left: null };
  const hands = handMode === "both" ? ["left", "right"] : [handMode === "left" ? "left" : "right"];
  const names = by(FINGER_NAME, lang) || FINGER_NAME.en;
  return (
    <div className={"pl-hands" + (hands.length > 1 ? " two" : hands[0] === "right" ? " rt" : " lf")} aria-hidden="true">
      {hands.map(h => (
        <div key={h} className="pl-hand" style={{ "--hc": tone === "night" ? handColor(h) : handColorFor(h, tone === "dark") } as any}>
          <FingerHand finger={hf[h]} hand={h} />
          <span className="pl-hand-n">{hf[h] != null ? hf[h] + " · " + names[hf[h]] : "–"}</span>
        </div>
      ))}
    </div>
  );
});
/* "Clean" as the name of the stage's look ("Clean" in the shared catalog means cleanliness), in every language */
const LOOK_CLEAN = { th: "เรียบง่าย", en: "Clean", zh: "简洁", ja: "シンプル", ko: "깔끔하게", ru: "Простая", hi: "सादा", es: "Limpio", fr: "Épuré", ar: "بسيط", de: "Schlicht" };
const PaPiano = memo(function PaPiano({ store, handMode, sheet, onNote, tone = "night" }) {
  const lit1 = useGameField(store, "songNextLit");
  const lit2 = useGameField(store, "songNextLit2");
  const fm = useGameField(store, "songFingerMap");
  const hand1 = useGameField(store, "songNextHand");
  const waitKeys = useGameField(store, "songWaitKeys");
  const missKey = useGameField(store, "songMissKey");
  const wrongKey = useGameField(store, "songWrongKey");
  // the keyboard range: the SAME value the frame places the falling bars with (the store's, fitted to the song at Start)
  const { baseOct, octs } = useGameField(store, "songRange") || defaultKeyRange(handMode);
  const litSet = useMemo(() => [lit1, lit2].filter(Boolean), [lit1, lit2]);
  // each lit key glows in its hand's colour, the colour of the bar falling to it (right cyan-blue, left orange); the sheet view
  // has no bars, so its lit keys wear one neon blue instead (owner, 2026-10-01 — the colour is in the styles, `.pl-sheet .gpw.lit`)
  // the clean look tunes the hand's colour to the mode, the same shade as the bar falling to the key (play-along-look handColorFor)
  const litColors = useMemo(() => {
    if (sheet) return null;
    const col = (h) => (tone === "night" ? handColor(h) : handColorFor(h, tone === "dark"));
    const m = {};
    if (lit1) m[lit1] = col(hand1);
    if (lit2) m[lit2] = col("left");
    return m;
  }, [lit1, lit2, hand1, sheet, tone]);
  // the running light (owner, 2026-10-01: it must be on the keys in every mode — falling or sheet, backing track or metronome,
  // practice, drills, every hand): along the top of the keys, to the key that is due next. It remembers where it was so
  // that the edge facing the way it goes leads and the other follows — it stretches across, then settles. The memory is
  // written after the commit, not during the render, so StrictMode's second render reads the same past.
  const prevRun = useRef([]);
  const runners = useMemo(() => {
    const out = [];
    litSet.forEach((n, i) => {
      const b = gpKeyBox(n, baseOct, octs);
      if (!b) return;
      const cx = b.left + b.width / 2, p = prevRun.current[i];
      out.push({ ...b, cx, dir: p ? Math.sign(cx - p.cx) : 0 });
    });
    return out;
  }, [litSet, baseOct, octs]);
  useEffect(() => { prevRun.current = runners || []; }, [runners]);
  return (
    <GamePiano fullWidth litSet={litSet} fingerMap={fm} litColors={litColors} runners={runners}
      baseOct={baseOct} octs={octs} waitSet={waitKeys} missNote={missKey ? missKey.note : null} wrongNote={wrongKey ? wrongKey.note : null}
      onNote={onNote} />
  );
});
const PaSrc = memo(function PaSrc({ store, lang, intro }) {
  const src = useGameField(store, "songSrc");
  const heard = useGameField(store, "songHeardMic");
  const kDrop = useGameField(store, "kDrop");
  const lc = L[lang];
  const T = T3(lang);
  // A knowledge tip earned on a Perfect shows HERE, under the keys, for its 2.6 s (it used to float over the lanes). It lies over
  // the source line, which keeps its place and its height underneath: a bar that changed height would resize the stage mid-song.
  const tip = kDrop && kDrop.text ? String(kDrop.text) : "";
  return (
    <div className={"songsrcbar" + (tip ? " has-tip" : "")}>
      <span className="pl-srctxt">{!src ? "…" : src.type === "midi" ? lc.practiceMidi : src.type === "mic" ? (intro && heard ? T("🎤 ได้ยินเสียงเปียโนแล้ว ✓", "🎤 Heard your piano ✓", "🎤 听到你的琴声了 ✓") : lc.practiceMic) : lc.practiceMicErr}</span>
      {tip && <span className="pl-tipline" key={kDrop.id} data-tip="1">💡 {tip}</span>}
    </div>
  );
});
/* What plays with the song: the backing track (the band) or a metronome —
   two buttons, both always in view. It sits in the header, top right (owner,
   2026-09-30), and in the pause card. In the header the words are small under
   the icons so it stays a compact pair on a phone; elsewhere they are written
   out. */
const AccompMode = memo(function AccompMode({ lang, mode, setMode, bandOn = true, variant = "hdr" }) {
  const T = T3(lang);
  if (!setMode) return null;
  const opts = [
    { id: "track", icon: "🎼", short: T("เพลงประกอบ", "Backing", "伴奏"), full: T("เพลงประกอบ (Backing Track)", "Backing track", "伴奏音轨") },
    { id: "metro", icon: "⏱", short: T("เมโทรนอม", "Metronome", "节拍器"), full: T("เมโทรนอม", "Metronome", "节拍器") },
  ];
  return (
    <div className={`pl-mode pl-mode--${variant}`} role="group" aria-label={T("เสียงที่เล่นประกอบเพลง", "What plays with the song", "伴奏方式")}>
      {opts.map(o => (
        <button key={o.id} className={`${mode === o.id ? "on" : ""}${o.id === "track" && mode === "track" && !bandOn ? " quiet" : ""}`} aria-pressed={mode === o.id} aria-label={o.full} title={o.full} onClick={() => setMode(o.id)}>
          <span className="pl-mode-i">{o.icon}</span>
          <span className="pl-mode-t">{variant === "hdr" ? o.short : o.full}</span>
        </button>
      ))}
    </div>
  );
});
/* How the song is shown (owner, 2026-09-30): gems falling to the keys, or the sheet alone — no falling notes, the staff big and
   sitting on the keys, no key lit to point the way — for a player who reads and plays without them. Beside the accompaniment
   pair in the header, top right, and in the pause card; same compact look, icons over small words in the header. */
const ViewMode = memo(function ViewMode({ lang, mode, setMode, variant = "hdr" }) {
  const T = T3(lang);
  if (!setMode) return null;
  const opts = [
    { id: "fall", icon: "🌠", short: T("โน้ตตก", "Falling", "下落"), full: T("โน้ตตก (มีโน้ตตกลงมา)", "Falling notes", "下落音符"), mid: T("โน้ตตก", "Falling notes", "下落音符") },
    { id: "sheet", icon: "📖", short: T("โน้ตเพลง", "Sheet", "乐谱"), full: T("โน้ตเพลง (ไม่มีโน้ตตก)", "Sheet music, no falling notes", "乐谱模式（没有下落音符）"), mid: T("โน้ตเพลง", "Sheet music", "乐谱") },
  ];
  return (
    <div className={`pl-view pl-view--${variant}`} role="group" aria-label={T("รูปแบบการเล่น", "How the song is shown", "显示方式")}>
      {opts.map(o => (
        <button key={o.id} className={mode === o.id ? "on" : ""} aria-pressed={mode === o.id} aria-label={o.full} title={o.full} onClick={() => setMode(o.id)}>
          <span className="pl-mode-i">{o.icon}</span>
          <span className="pl-mode-t">{variant === "hdr" ? o.short : o.mid}</span>
        </button>
      ))}
    </div>
  );
});
/* What a falling bar carries (2026-12-10): the note's letter and the finger number, one of them, or nothing — for a player
   who is past needing them. One choice for the device (tg_pa_labels); the stage reads it from the store on the next frame. */
const LabelMode = memo(function LabelMode({ store, lang }) {
  const mode = useGameField(store, "songLabels") || "both";
  const T = T3(lang);
  const name = (v) => v === "both" ? T("ชื่อโน้ต + นิ้ว", "Name + finger", "音名 + 指法") : v === "names" ? T("ชื่อโน้ต", "Note names", "音名") : v === "fingers" ? T("เลขนิ้ว", "Finger numbers", "指法") : T("ไม่แสดง", "None", "不显示");
  return (
    <div className="pl-seg pl-labels" role="group" aria-label={T("ตัวหนังสือบนแท่งโน้ต", "Labels on the bars", "音符条上的标记")}>
      <span className="pl-seg-lbl">🔤 {T("บนแท่งโน้ต", "On the bars", "音符条")}</span>
      {PA_LABELS.map(v => (
        <button key={v} className={mode === v ? "on" : ""} aria-pressed={mode === v} aria-label={name(v)} title={name(v)} data-lab={v} onClick={() => setPaLabels(store, v)}>
          {v === "both" ? "C 1" : v === "names" ? "C" : v === "fingers" ? "1" : "—"}
        </button>
      ))}
    </div>
  );
});
const PaPause = memo(function PaPause({ store, lang, onResume, onRestart, onExit, sfxMuted, onToggleSfx, band = 2, setBand = null, accomp = "track", setAccomp = null, view = "fall", setView = null, fxOn = true, setFx = null, gfx = "auto", setGfx = null }) {
  const p = useGameField(store, "songPause");
  const T = T3(lang);
  if (!p) return null;
  if (p.n > 0) return <div className="pl-pause count"><div className="pl-pause-n" key={p.n}>{p.n}</div></div>;
  return (
    <div className="pl-pause" role="dialog" aria-label={T("หยุดชั่วคราว", "Paused", "已暂停")}>
      <div className="pl-pause-card">
        <div className="pl-pause-t">{T("หยุดชั่วคราว", "Paused", "已暂停")}</div>
        <button className="songbtn go" onClick={onResume}>▶ {T("เล่นต่อ", "Resume", "继续")}</button>
        <div className="pl-pause-row">
          <button className="songbtn ghost" onClick={onRestart}>↻ {T("เริ่มใหม่", "Restart", "重新开始")}</button>
          <button className="songbtn ghost" onClick={onExit}>✕ {T("ออก", "Quit", "退出")}</button>
        </div>
        {setAccomp && <AccompMode lang={lang} mode={accomp} setMode={setAccomp} bandOn={band > 0} variant="pause" />}
        {setView && <ViewMode lang={lang} mode={view} setMode={setView} variant="pause" />}
        {setBand && accomp === "track" && (
          <div className="pl-seg" role="group" aria-label={T("ความดังเพลงประกอบ", "Backing track volume", "伴奏音量")}>
            <span className="pl-seg-lbl">🔉 {T("ความดัง", "Volume", "音量")}</span>
            {[0, 1, 2, 3].map(v => (
              <button key={v} className={band === v ? "on" : ""} aria-pressed={band === v} onClick={() => setBand(v)}>
                {v === 0 ? T("ปิด", "Off", "关") : v === 1 ? T("เบา", "Soft", "轻") : v === 2 ? T("ปกติ", "Normal", "正常") : T("เต็ม", "Full", "完整")}
              </button>
            ))}
          </div>
        )}
        {view !== "sheet" && <LabelMode store={store} lang={lang} />}
        {setGfx && (
          <div className="pl-seg" role="group" aria-label={T("ความสวยของภาพ", "Graphics", "画面")}>
            <span className="pl-seg-lbl">✦ {T("ภาพ", "Graphics", "画面")}</span>
            {["auto", "high", "mid", "low"].map(v => (
              <button key={v} className={gfx === v ? "on" : ""} aria-pressed={gfx === v} onClick={() => setGfx(v)}>
                {v === "auto" ? T("อัตโนมัติ", "Auto", "自动") : v === "high" ? T("สูง", "High", "高") : v === "mid" ? T("กลาง", "Medium", "中") : T("เบา", "Low", "低")}
              </button>
            ))}
          </div>
        )}
        {setFx && (
          <button className={`pl-toggle${fxOn ? " on" : ""}`} onClick={() => setFx(v => !v)}>
            ✨ {T("เสียงเอฟเฟกต์", "Effect sounds", "音效")} · {fxOn ? T("เปิด", "on", "开") : T("ปิด", "off", "关")}
          </button>
        )}
        {onToggleSfx && (
          <button className={`pl-toggle${!sfxMuted ? " on" : ""}`} onClick={onToggleSfx}>
            {!sfxMuted ? "🔊" : "🔇"} {T("เสียงทั้งหมด", "All sound", "所有声音")} · {!sfxMuted ? T("เปิด", "on", "开") : T("ปิด", "off", "关")}
          </button>
        )}
      </div>
    </div>
  );
});
/* The four medals of a song as a row: the earned ones lit, the new ones
   popping in one after another. */
function MedalRow({ tier = 0, gained = [], lang }) {
  const T = T3(lang);
  return (
    <div className="pl-medalrow" role="img" aria-label={T(`เหรียญตรา: ${MEDAL_NAME.th[tier] || "ยังไม่มี"}`, `Medal: ${MEDAL_NAME.en[tier] || "none yet"}`, `奖牌：${MEDAL_NAME.zh[tier] || "暂无"}`)}>
      {[1, 2, 3, 4].map(t => (
        <span key={t} className={"pl-medalslot" + (t <= tier ? " on" : "") + (gained.includes(t) ? " new" : "")} style={gained.includes(t) ? { animationDelay: (0.9 + gained.indexOf(t) * 0.35) + "s" } : undefined}>
          <i className={"pl-medal m" + t} />
          <small>{(by(MEDAL_NAME, lang) || MEDAL_NAME.en)[t]}</small>
        </span>
      ))}
    </div>
  );
}
export const MEDAL_NAME = {
  th: ["", "ทองแดง", "เงิน", "ทอง", "มงกุฎ"],
  en: ["", "Bronze", "Silver", "Gold", "Crown"],
  zh: ["", "铜", "银", "金", "皇冠"],
};
const PaSetlistBadge = memo(function PaSetlistBadge({ store, lang }) {
  const setlist = useGameField(store, "songSetlistPos");
  const lc = L[lang];
  if (!setlist) return null;
  return <div className="setlistpos ready">🎤 {lc.setlistSong} {setlist.idx + 1}/{setlist.total}</div>;
});

export function SongPlayOverlay({ gameStore, pvpOnline, openPvpOnline, closePvpOnline, hostPvpOnline, joinPvpOnline, acceptPvpOnline, startPvpTogether, rematchPvpOnline, codeInput, setCodeInput, songMeta, lang, songPhase, songResult, songCanvasRef, songDataRef, songTempo, setSongTempo, songAutoLoop, setSongAutoLoop, songInputRef, songAnalysisBusy, songAnalysis, requestSongAnalysis, stylePickOpen, setStylePickOpen, styleLoading, profile, exitSong, startSongPlay, previewSong, shareCard, shareLine, styleTransform, songTigaTip = null, playAlongHand, changePlayAlongHand, drillPlan, drillActive, drillCleared = [], startDrill, endDrill, bossOn, bossMax, kShelfOpen, setKShelfOpen, kShelf, openKnowledgeShelf, pauseSong, resumeSong, restartSong, playAgain, playNext, nextSongFor, songKind, setSongKind, songAccomp = "track", setSongAccomp, songView = "fall", setSongView, songLook = "clean", setSongLook = null, songBand = 2, setSongBand, songFx = true, setSongFx, songPractice = false, songGfx = "auto", setSongGfx, songIntro, startIntro, skipIntro, sfxMuted, onToggleSfx, onRemind = null }) {
  const lc = L[lang];
  const T = T3(lang);
  const store = gameStore;
  const [moreOpen, setMoreOpen] = useState(false);
  /* the look (owner, 2026-12-12): clean, in the app's own light / dark colours, unless the player chose the night stages */
  const dark = useAppDark();
  const night = songLook === "night";
  const tone = night ? "night" : dark ? "dark" : "light";
  const staffPal = useMemo(() => (night ? null : staffPalette(dark)), [night, dark]);
  /* the ready screen's "More options" (loop, the bars' labels, the online duel): closed by default and never saved anywhere. Two things open it by themselves, so that nothing that is ON
     is ever out of sight: Loop left on from an earlier song of this visit, and a duel room (opened from here, or by an invitation link) whenever its state changes. */
  const [readyMore, setReadyMore] = useState(() => !!songAutoLoop);
  const pvpSeen = pvpOnline ? [pvpOnline.phase || "open", pvpOnline.guestName || "", pvpOnline.accepted ? 1 : 0, pvpOnline.err || ""].join("|") : "";   // a challenger asking, an answer, an error: each is news the host must see
  useEffect(() => { if (pvpSeen) setReadyMore(true); }, [pvpSeen]);
  /* the newest run functions, for the "do this next" button: it changes a setting (speed, hand) and starts the run a moment
     later, when the hook has seen the new setting, so it must call the functions of THAT render, not of the one that drew the button */
  const actsRef = useRef<any>(null);
  actsRef.current = { playAgain, startSongPlay, playNext };
  /* 12.2: one mood row per song per run — a fresh result object resets it. */
  const [moodDone, setMoodDone] = useState(false);
  useEffect(() => { if (songPhase === "done" && songResult) setMoodDone(false); }, [songPhase, songResult]);
  const kShelfCount = Array.isArray(kShelf) ? kShelf.length : 0;
  // Landscape orientation hint — a one-time lesson, never a recurring nag.
  const ORIENT_SEEN_KEY = "tg_orient_hint_seen";
  const [orientSkipped, setOrientSkipped] = useState(() => {
    try { return localStorage.getItem(ORIENT_SEEN_KEY) === "1"; } catch (e) { return false; }
  });
  function dismissOrientHint() {
    setOrientSkipped(true);
    try { localStorage.setItem(ORIENT_SEEN_KEY, "1"); } catch (e) {}
  }
  useEffect(() => {
    if (orientSkipped || songPhase !== "playing") return;
    try { localStorage.setItem(ORIENT_SEEN_KEY, "1"); } catch (e) {}
  }, [orientSkipped, songPhase]);
  const [isPortrait, setIsPortrait] = useState(() => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(orientation: portrait)").matches && window.innerHeight > window.innerWidth);
  useEffect(() => {
    if (orientSkipped) return;
    const mq = window.matchMedia("(orientation: portrait)");
    const handler = (e) => setIsPortrait(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [orientSkipped]);
  useEffect(() => { if (songPhase === "done") setMoreOpen(false); }, [songPhase, songResult]);
  const showOrientPrompt = isPortrait && !orientSkipped && songPhase === "playing" && !songMeta.intro && typeof window !== "undefined" && window.innerWidth < 600;
  const racing = !!(pvpOnline && pvpOnline.phase === "racing");
  const intro = !!songMeta.intro;

  // what this player has earned on this song (current scoring rules)
  const sid = songMeta.id;
  const earned = songMeta.custom ? 0 : songStars(sid);
  const bestAcc = songMeta.custom ? 0 : songBestAcc(sid);
  const lenSec = songLengthSec(songMeta);
  const daily = readDailyState();
  const isDaily = daily.id === sid;
  const goal = nextStarGoal(bestAcc);
  const goalText = bestAcc <= 0
    ? T("เป้ารอบนี้: แม่น 50% ได้ 1 ดาว", "Goal: 50% accuracy for your first star", "目标：准确率 50% 得第一颗星")
    : goal ? T(`เป้ารอบนี้: แม่นอีก ${goal.more}% ได้ ${goal.stars} ดาว`, `Goal: ${goal.more}% more accuracy for ${goal.stars} star${goal.stars > 1 ? "s" : ""}`, `目标：准确率再提高 ${goal.more}% 得 ${goal.stars} 星`)
    : T("ได้ 3 ดาวแล้ว — ลองไม่พลาดเลยสักโน้ต", "3 stars already — try it without a single miss", "已得 3 星 — 试试一个都不错");
  // the end-of-run chest is fixed and said BEFORE it is earned (owner decision 2, 2026-12-11): one quiet line on the ready
  // screen and under the result's goal, until the song's medal is gold (three stars at the song's speed, play-along-judge)
  const chestAhead = !songMeta.custom && !intro && songMedal(sid) < SONG_CHEST_MEDAL;
  const chestAheadText = T(`ได้ 3 ดาวครั้งแรกที่ความเร็วจริง: +${SONG_CHEST.coins} 🪙 +${SONG_CHEST.exp} EXP`, `First 3 stars at the song's speed: +${SONG_CHEST.coins} 🪙 +${SONG_CHEST.exp} EXP`, `首次以原速得 3 星：+${SONG_CHEST.coins} 🪙 +${SONG_CHEST.exp} EXP`);

  // the sheet view (the first-song intro teaches the falling gems, so it is always shown falling)
  const sheetView = songView === "sheet" && !intro;
  const nextSong = songPhase === "done" && nextSongFor ? nextSongFor(songMeta) : null;

  /* ── the result screen's advice: ONE "do this next" card, read from this run's own evidence (play-along-report) ──
     Everything here is plain computation inside a try: a report that cannot be read costs the card its numbers
     (the action falls back to "play it once more"), never the screen. */
  const rawRep = songPhase === "done" && songResult && !songResult.practice ? songResult.report : null;
  const runRep = rawRep && rawRep.v === 1 && Array.isArray(rawRep.bars) ? rawRep : null;   // only a report this build wrote
  // "on the beat": of the notes that were hit, the share that landed Perfect or Great (the report's rhythm score; null for a microphone or too few notes)
  const beatPct = runRep && runRep.rhythmScore != null ? Math.round(runRep.rhythmScore) : null;
  let nextAct = null, repLines = { hands: null, timing: null, compare: null, compareBars: null }, barCells = [];
  if (songPhase === "done" && songResult && !songResult.practice) {
    try { nextAct = pickNextAction(runRep, { lang, hasNext: !!nextSong, goal: songResult.goal }); } catch (e) { nextAct = null; }
    try {
      const dl = nextAct && nextAct.launch;
      if (dl && dl.type === "drill" && drillCleared.includes(1000 + dl.from)) nextAct = afterDrillAction(dl.from, dl.to, { lang });
    } catch (e) {}
    if (!nextAct) { try { nextAct = pickNextAction(null, { lang }); } catch (e) { nextAct = null; } }
    if (songResult.spot) {
      const s = songResult.spot;
      nextAct = {
        kind: "bars", title: barsLabel(lang, s.bar, s.bar) + " · " + s.note + " · " + handName(s.isolate, T),
        why: T(`พลาด ${s.failed.length} จาก ${s.count} โน้ต ลองเล่นช้าให้ครบทุกตัวและแม่น 90% สองรอบติดกัน แล้วต่อห้องข้างเคียง`,
          `You missed ${s.failed.length} of ${s.count} notes. Play slowly with no wrong or missed notes at 90% twice in a row, then add the surrounding bars.`,
          `${s.count} 个音错了 ${s.failed.length} 个。慢练两次，连续没有错漏且准确率达 90%，再加上前后小节。`),
        button: T("ฟังแล้วซ้อม", "Listen and practise", "听示范再练习"), launch: { type: "drill", spot: s }
      };
    }
    try { repLines = reportLines(runRep, songResult.prevReport || null, lang); } catch (e) {}
    try { barCells = runRep && runRep.bars.length >= 2 ? stripCells(runRep) : []; } catch (e) { barCells = []; }
  }
  /* bars -> the drill segment over those bars (mistake-drill barsToSeg), with the run's own counts for them:
     the notes' flags are rewritten by every drill pass, the report is the run's snapshot */
  function segForBars(from, to) {
    try {
      const data = songDataRef && songDataRef.current;
      if (!runRep || !data || !Array.isArray(data.notes) || (data.hand && data.hand !== runRep.hand)) return null;
      const seg = barsToSeg([from, to], data.notes, (n) => barOfBeat(n.beat, runRep.beatsPerBar, runRep.pickup));
      if (!seg) return null;
      let n = 0, miss = 0;
      for (const c of runRep.bars) if (c.bar >= seg.bars[0] && c.bar <= seg.bars[1]) { n += c.n; miss += c.miss; }
      return { ...seg, misses: miss, before: n > 0 ? Math.round((n - miss) * 100 / n) : null };
    } catch (e) { return null; }
  }
  function drillBars(from, to, via) {
    const seg = segForBars(from, to);
    try { logUsage("event", "pa-next:" + via); } catch (e) {}
    if (seg) startDrill(seg); else playAgain();
  }
  function doNext(a) {
    const l = (a && a.launch) || { type: "again" };
    if (l.spot) { startDrill({ spot: l.spot }); return; }
    if (l.type === "drill") { drillBars(l.from, l.to, a.kind); return; }
    try { logUsage("event", "pa-next:" + a.kind); } catch (e) {}
    const later = (fn) => setTimeout(() => { try { fn(actsRef.current); } catch (e) {} }, 60);
    if (l.type === "hand") { if (l.hand === playAlongHand) playAgain(); else { changePlayAlongHand(l.hand); later(x => x.playAgain()); } }
    else if (l.type === "tempo") { if (l.tempo === songTempo) playAgain(); else { setSongTempo(l.tempo); later(x => x.playAgain()); } }
    else if (l.type === "practice") startSongPlay(false, { practice: true });
    else if (l.type === "next" && nextSong) playNext();
    else playAgain();
  }
  const segBars = (seg) => {
    if (!runRep || !(runRep.bpm > 0)) return null;
    const spb = 60 / runRep.bpm;
    return [barOfBeat(seg.start / spb, runRep.beatsPerBar, runRep.pickup), barOfBeat(seg.end / spb, runRep.beatsPerBar, runRep.pickup)];
  };

  // Family Battle has its own hand-off and final cards on the Studio page.
  if (songPhase === "done" && songResult?.battle) return null;
  const localResult = songPhase === "done" && (songResult?.section || songResult?.retryMic || songResult?.localExercise);
  return (
    // The neon world (.playal) is the game itself. While a song waits to start
    // the screen wears the app's own theme instead — white in light mode, dark
    // in dark mode (owner, 2026-09-30) — and the neon starts with the song.
    <div className={"songov " + (songPhase === "ready" ? "pl-themed" : "playal " + (night ? "pl-night" : "pl-clean")) + (sheetView ? " pl-sheet" : "")} data-look={night ? "night" : "clean"}>
      <div className="songhdr">
        <div className="songhtitle">{tr(songMeta, lang)}</div>
        <div className="pl-hdr-btns">
          <ViewMode lang={lang} mode={songView} setMode={setSongView} variant="hdr" />
          <AccompMode lang={lang} mode={songAccomp} setMode={setSongAccomp} bandOn={songBand > 0} variant="hdr" />
          {songPhase === "playing" && !racing && pauseSong && (
            <button className="pl-pausebtn" onClick={pauseSong} aria-label={T("หยุดชั่วคราว", "Pause", "暂停")}>⏸</button>
          )}
          <button className="cbtn" onClick={exitSong} aria-label={lc.close}>{songPhase === "playing" ? "✕" : lc.close}</button>
        </div>
      </div>

      {songPhase === "playing" && (
        <>
          <PaHud store={store} lang={lang} pvpOnline={pvpOnline} onStopDrill={endDrill} practice={songPractice} />
          <PaStaff store={store} songMeta={songMeta} handMode={playAlongHand} sheet={sheetView} pal={staffPal} />
        </>
      )}

      {songPhase !== "done" && (
        <PaStageFrame store={store}>
          <canvas ref={songCanvasRef} className="songcanvas" />
          {songPhase === "playing" && <PaHands store={store} handMode={playAlongHand} lang={lang} tone={tone} />}
          <PaBanners store={store} lang={lang} />
          {bossOn && songPhase === "playing" && <PaBoss store={store} bossMax={bossMax} lang={lang} />}
          {songPhase === "playing" && intro && (
            <div className="pl-intro-hint">{T("กดคีย์ที่เรืองแสง ตอนเพชรถึงเส้น ↓", "Press the glowing key when the gem reaches the line ↓", "宝石到线时按发光的键 ↓")}</div>
          )}
          {songPhase === "ready" && (
            <div className="songready pl-ready">
              {songIntro && !songIntro.playing ? (
                <>
                  <PaSetlistBadge store={store} lang={lang} />
                  <div className="pl-introcard">
                    <div className="pl-title">{T("ครั้งแรกใน Play Along?", "First time in Play Along?", "第一次玩 Play Along？")}</div>
                    <div className="pl-sub">{T("ลองก่อน 8 โน้ต แล้วค่อยเล่นเพลงจริง: กดคีย์ที่เรืองแสงตอนเพชรตกถึงเส้น", "Try 8 notes first: press the glowing key as the gem reaches the line", "先试 8 个音：宝石落到线时按发光的键")}</div>
                    <button className="songbtn go pl-start" onClick={startIntro}>▶ {T("ลอง 8 โน้ต", "Try 8 notes", "试 8 个音")}</button>
                    <button className="pl-link" onClick={skipIntro}>{T("ข้าม ไปเพลงเลย", "Skip — go to the song", "跳过，直接开始")}</button>
                  </div>
                </>
              ) : (
                <>
                  {/* The song's name and details come first (owner, 2026-10-10), above the run settings. */}
                  <PaSetlistBadge store={store} lang={lang} />
                  <div className="pl-title">{tr(songMeta, lang)}</div>
                  <div className="pl-meta">
                    {!songMeta.custom && <span className="pl-stars" aria-label={T(`ได้ ${earned} ดาว`, `${earned} stars earned`, `已得 ${earned} 星`)}>{starRow(earned)}</span>}
                    {!songMeta.custom && <span>{T("ระดับ", "Level", "难度")} {songMeta.diff}</span>}
                    {lenSec > 0 && <span>⏱ {fmtTime(lenSec)}</span>}
                    {bestAcc > 0 && <span>{T("ดีที่สุด", "Best", "最佳")} {bestAcc}%</span>}
                  </div>
                  {!songMeta.custom && <div className="pl-goal">{goalText}</div>}
                  {!songMeta.custom && <WeeklyLine songId={String(songMeta.id)} T={T} />}
                  {isDaily && !daily.done && <div className="pl-daily">📆 {T(`เพลงประจำวัน · ได้ 1 ดาวขึ้นไปรับ ${DAILY_SONG_REWARD.coins} 🪙 + ${DAILY_SONG_REWARD.exp} EXP`, `Today's song · 1 star or more pays ${DAILY_SONG_REWARD.coins} 🪙 + ${DAILY_SONG_REWARD.exp} EXP`, `今日歌曲 · 得 1 星以上奖励 ${DAILY_SONG_REWARD.coins} 🪙 + ${DAILY_SONG_REWARD.exp} EXP`)}</div>}
                  {chestAhead && <div className="pl-daily" data-pa-chest-ahead="ready">🎁 {chestAheadText}</div>}
                  {songKind && <div className="pl-kindnote">{T("โหมดใจดีเปิดอยู่ — ช่วงรับโน้ตกว้างขึ้น", "Kind mode is on — a wider timing window", "宽松模式已开启 — 判定更宽")}</div>}
                  {sheetView && <div className="pl-kindnote">📖 {T("โหมดโน้ตเพลง — ไม่มีโน้ตตก อ่านโน้ตแล้วกดคีย์ที่ไฟสีฟ้าวิ่งไปหา ให้ตรงจังหวะ", "Sheet mode — no falling notes: read the staff and play the key the blue light runs to, on the beat", "乐谱模式 — 没有下落音符：看谱，按蓝色光跑到的琴键，踩准节拍")}</div>}
                  <div className="songsrc">{lc.songInputHint}</div>
                  {/* Start sits right under the song details (owner, 2026-10-10), above the run settings. */}
                  <div className="pl-startbar">
                    <button className="songbtn go pl-start" onClick={() => startSongPlay()}>▶ {lc.songStart}</button>
                    <div className="pl-startrow">
                      {!racing && !store.localOnly && (
                        <button className="pl-link pl-practice-btn" onClick={() => startSongPlay(false, { practice: true })}>
                          🐢 {T("ฝึกก่อน (เพลงรอเรา)", "Practise first (song waits)", "先练习（歌曲等你）")}
                        </button>
                      )}
                      <button className="pl-link" onClick={previewSong}>♪ {lc.songPreview}</button>
                    </div>
                  </div>
                  {/* This run's settings. The choices a player makes for a run are always open: speed, hands and
                      kind mode here, the view and backing track / metronome in the header (behind a "Settings" link
                      most players never learned that they can be changed: owner, 2026-09-30). What is rarely touched
                      (loop, the bars' labels, the online duel) sits behind ONE "More options" button, closed by
                      default (owner, 2026-12-10, which reverses "no fold link on this screen" for those three). */}
                  <div className="pl-settings" role="group" aria-label={T("ตั้งค่ารอบนี้", "Settings for this run", "本轮设置")}>
                    <div className="pl-set-line">
                      <span className="pl-set-lbl">{T("ความเร็ว", "Speed", "速度")}</span>
                      <div className="songtempo">
                        {[0.5, 0.75, 1, 1.25].map(tp => (
                          <button key={tp} className={`songtempobtn${songTempo === tp ? " on" : ""}`} onClick={() => setSongTempo(tp)} title={tp === 0.5 ? lc.songSlowHint : undefined}>
                            {tp === 1 ? "1×" : tp + "×"}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="pl-set-line">
                      <span className="pl-set-lbl">{T("มือที่ฝึก", "Hands", "练习的手")}</span>
                      <div className="songhands">
                        {["right", "left", "both"].map(h => (
                          <button key={h} className={`songhandbtn${playAlongHand === h ? " on" : ""}`} onClick={() => changePlayAlongHand(h)}>
                            {h === "right" ? T("มือขวา", "Right", "右手") : h === "left" ? T("มือซ้าย", "Left", "左手") : T("สองมือ", "Both", "双手")}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="pl-set-row pl-set-row--more">
                      <button className={`pl-toggle${songKind ? " on" : ""}`} onClick={() => setSongKind && setSongKind(!songKind)} aria-pressed={!!songKind}>
                        🌱 {T("โหมดใจดี", "Kind mode", "宽松模式")} · {songKind ? T("เปิด", "on", "开") : T("ปิด", "off", "关")}
                      </button>
                      {/* a real button: one tap, or Enter / Space from the keyboard; the region it opens stays in the page (hidden), so aria-controls always names something */}
                      <button type="button" className="pl-toggle pl-moreopts-btn" onClick={() => setReadyMore(v => !v)} aria-expanded={readyMore} aria-controls="pl-moreopts">
                        ⚙ {T("ตัวเลือกเพิ่มเติม", "More options", "更多选项")}{songAutoLoop && !readyMore ? <span aria-hidden="true"> · 🔁</span> : null} <span className="pl-moreopts-chev" aria-hidden="true">{readyMore ? "▴" : "▾"}</span>{/* loop switched on and then folded away still shows its mark on the button */}
                      </button>
                    </div>
                    <div id="pl-moreopts" className="pl-moreopts" hidden={!readyMore}>
                      <div className="pl-set-hint">{T("โหมดใจดี: ช่วงรับโน้ตกว้างขึ้น และกดผิดคีย์เดียวแค่คอมโบหลุด ไม่เสียความแม่น", "Kind mode: a wider window, and one wrong key only breaks the combo", "宽松模式：判定更宽，按错一个键只断连击")}</div>
                      <div className="pl-set-row">
                        <button className={`pl-toggle${songAutoLoop ? " on" : ""}`} onClick={() => setSongAutoLoop(v => !v)} aria-pressed={!!songAutoLoop}>
                          🔁 {T("เล่นวน", "Loop", "循环")} · {songAutoLoop ? T("เปิด", "on", "开") : T("ปิด", "off", "关")}
                        </button>
                      </div>
                      {!sheetView && <LabelMode store={store} lang={lang} />}
                      {/* the stage behind the notes (owner, 2026-12-12): the clean one in the app's colours by default, or the ten night places, one at random per song */}
                      {setSongLook && (
                        <div className="pl-seg pl-lookseg" role="group" aria-label={T("ฉากหลังของเพลง", "The stage behind the notes", "音符后面的舞台")}>
                          <span className="pl-seg-lbl">{T("ฉาก", "Stage", "舞台")}</span>
                          {["clean", "night"].map(v => (
                            <button key={v} className={songLook === v ? "on" : ""} aria-pressed={songLook === v} data-look={v} onClick={() => setSongLook(v)}>
                              {v === "clean" ? by(LOOK_CLEAN, lang) : T("ฉากกลางคืน", "Night stages", "夜景舞台")}
                            </button>
                          ))}
                        </div>
                      )}
                      <OnlinePvpPanel pvpOnline={pvpOnline} openPvpOnline={openPvpOnline} closePvpOnline={closePvpOnline} hostPvpOnline={hostPvpOnline} joinPvpOnline={joinPvpOnline} acceptPvpOnline={acceptPvpOnline} startPvpTogether={startPvpTogether} rematchPvpOnline={rematchPvpOnline} songMeta={songMeta} lang={lang} codeInput={codeInput} setCodeInput={setCodeInput} />
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

        </PaStageFrame>
      )}

      {songPhase === "playing" && (
        <>
          <PaPiano store={store} handMode={playAlongHand} sheet={sheetView} tone={tone} onNote={(n) => songInputRef.current({ note: n, freq: null, source: "tap" })} />
          <PaSrc store={store} lang={lang} intro={intro} />
        </>
      )}

      {songPhase === "playing" && (
        <PaPause store={store} lang={lang} onResume={resumeSong} onRestart={restartSong} onExit={exitSong} sfxMuted={sfxMuted} onToggleSfx={onToggleSfx} band={songBand} setBand={setSongBand} accomp={songAccomp} setAccomp={setSongAccomp} view={songView} setView={setSongView} fxOn={songFx} setFx={setSongFx} gfx={songGfx} setGfx={setSongGfx} />
      )}
      {localResult && (
        <div className="songresult pl-result pl-practice-result" data-section-result={songResult.section ? "1" : undefined}>
          <div className="pl-res-top">
            <div className="pl-practice-done">{songResult.retryMic
              ? T("เสียงไม่ชัด ลองอีกครั้ง", "Unclear audio. Try again", "声音不清楚，请重试")
              : songResult.section ? T("ผลซ้อมเฉพาะท่อน", "Section practice", "分段练习")
              : tr(songMeta, lang)}</div>
            {songResult.retryMic
              ? <div className="pl-practice-sub">{T("ลดเสียงรอบข้างหรือลองกดคีย์บนจอ รอบนี้ไม่คิดคะแนน", "Reduce background noise or use the on-screen keys. This attempt was not scored.", "请减少背景噪音或使用屏幕键盘。本次不计分。")}</div>
              : <>
                {songResult.bars && <div className="pl-practice-sub">{barsLabel(lang, songResult.bars[0], songResult.bars[1])} · {Math.round(songResult.tempo * 100)}%</div>}
                <div className="pl-res-pay"><span>{T("กดถูกโน้ต", "Right notes", "按对的音")} {songResult.hits}/{songResult.total}{!songResult.waiting && " · " + songResult.acc + "%"}</span></div>
                {songResult.comparison && <div className="pl-practice-sub">{repeatSummary(songResult.comparison, T)}</div>}
              </>}
          </div>
          <div className="pl-res-actions">
            {songResult.section && songResult.spot && (
              <button className={"songbtn " + (songResult.retry ? "go" : "ghost")} onClick={() => startDrill({ spot: songResult.spot })}>
                ♪ {T("ฟังแล้วซ้อม", "Listen and practise", "听示范再练习")} · {barsLabel(lang, songResult.spot.bar, songResult.spot.bar)}
              </button>
            )}
            {songResult.section && !songResult.retryMic
              ? <button className={"songbtn pl-again " + (songResult.retry ? "ghost" : "go")} onClick={() => startSongPlay(false, {
                  blind: true, retest: songResult.spot ? { spot: songResult.spot, tempo: songResult.tempo } : null
                })}>▶ {T("เล่นเต็มเพลง ปิดไฟนำ", "Full song, lights off", "全曲关灯演奏")} · {Math.round(songResult.tempo * 100)}%</button>
              : <button className="songbtn go pl-again" onClick={playAgain}>↻ {lc.songRetry}</button>}
          </div>
          <button className="pl-link" onClick={exitSong}>{lc.close}</button>
        </div>
      )}
      {!localResult && songPhase === "done" && songResult && songResult.practice && (
        <div className="songresult pl-result pl-practice-result">
          <div className="pl-res-top">
            <div className="pl-practice-done">🐢 {T("ฝึกจบทั้งเพลงแล้ว!", "You practised the whole song!", "整首歌练完了！")}</div>
            <div className="pl-res-pay"><span>+{songResult.exp} EXP</span></div>
            <div className="pl-practice-sub">{T("พร้อมลองรอบจริงไหม? รอบจริงโน้ตไม่รอ ได้ดาวและเหรียญตรา", "Ready for the real round? It won't wait — and it earns stars and medals", "准备好正式弹一遍了吗？正式一遍不会等你，能拿星星和奖牌")}</div>
          </div>
          <div className="pl-res-actions">
            <button className="songbtn go pl-again" onClick={() => startSongPlay()}>▶ {T("เล่นรอบจริง", "Play it for real", "正式弹一遍")}</button>
            <button className="songbtn ghost pl-next" onClick={() => startSongPlay(false, { practice: true })}>🐢 {T("ฝึกอีกรอบ", "Practise again", "再练一遍")}</button>
          </div>
          <button className="pl-link" onClick={exitSong}>↩ {T("เพลงอื่น", "Other songs", "其他歌曲")}</button>
        </div>
      )}
      {!localResult && songPhase === "done" && songResult && !songResult.practice && (
        <div className="songresult pl-result">
          {/* Setlist finale — the whole concert's combined totals, each song's own stars. */}
          {songResult.setlist && (
            <div className="concertrecap">
              <div className="concertrecap-title">🎤 {lc.concertComplete}</div>
              <div className="concertrecap-songs">
                {Array.isArray(songResult.setlist) && songResult.setlist.map((s, i) => (
                  <span key={i} className="concertrecap-song">{tr(s.song, lang)} {starRow(s.stars)}</span>
                ))}
              </div>
            </div>
          )}
          <div className="pl-res-top">
            <div className="songstars pl-bigstars" aria-label={T(`${songResult.stars} ดาว`, `${songResult.stars} stars`, `${songResult.stars} 星`)}>
              {[0, 1, 2].map(i => <span key={i} className={i < songResult.stars ? "on" : ""} style={{ animationDelay: (0.15 + i * 0.28) + "s" }}>★</span>)}
            </div>
            <div className="pl-res-nums">
              <span className="pl-res-acc"><CountUp value={songResult.acc} dur={700} />%</span>
              <span className="pl-res-score">{lc.songScore} <b><CountUp value={songResult.score} /></b></span>
            </div>
            {/* the one accuracy number, split into its two halves: did the right keys go down, and did they land on the beat.
                The timing half is only shown when it was measured (tap / MIDI, enough notes): the microphone cannot time a note. */}
            {songResult.total > 0 && (
              <div className="pl-res-split" role="group" aria-label={T("ความแม่นแยกเป็นสองส่วน", "Accuracy in two parts", "准确率分两部分")}>
                <span data-split="notes">🎯 {T("กดถูกโน้ต", "Right notes", "按对的音")} <b className="pl-num">{songResult.hits}/{songResult.total}</b></span>
                {runRep?.jitterMs != null && <span>⏱ {T("ความแกว่งของจังหวะ","Timing variation","节拍波动")} <b>{runRep.jitterMs} ms</b></span>}
                {beatPct != null && <span data-split="timing">⏱ {T("ตรงจังหวะ", "On the beat", "踩准节拍")} <b className="pl-num">{beatPct}%</b></span>}
              </div>
            )}
            <div className="pl-res-tags">
              {songResult.allPerfect ? <span className="pl-tag gold">{lc.songAllPerfect}</span> : songResult.fullCombo ? <span className="pl-tag">{lc.songFullCombo}</span> : null}
              {songResult.newStars && <span className="pl-tag gold">{T("ดาวใหม่!", "New star!", "新星！")}</span>}
              {songResult.newBest && <span className="pl-tag">{lc.songNewBest}</span>}
              {songResult.bossWon && <span className="pl-tag">👾 {T("ชนะบอส", "Boss down", "击败首领")}</span>}
              {songResult.dailyPaid && <span className="pl-tag gold">📆 +{DAILY_SONG_REWARD.coins} 🪙</span>}
              {songResult.chest && <span className="pl-tag gold" data-pa-chest="1">{String(songResult.chest.icon || "🎁")} {T(`ได้ 3 ดาวครั้งแรกในเพลงนี้ +${songResult.chest.coins} 🪙 +${songResult.chest.exp} EXP`, `First 3 stars on this song +${songResult.chest.coins} 🪙 +${songResult.chest.exp} EXP`, `本曲首次三星 +${songResult.chest.coins} 🪙 +${songResult.chest.exp} EXP`)}</span>}
              {songResult.medalNew && songResult.medalNew.length > 0 && (
                <span className="pl-tag gold pl-medal-new">
                  <i className={"pl-medal m" + songResult.medal} aria-hidden="true" />
                  {T(`เหรียญ${MEDAL_NAME.th[songResult.medal]}ใหม่!`, `New ${MEDAL_NAME.en[songResult.medal]} medal!`, `新${MEDAL_NAME.zh[songResult.medal]}牌！`)} +{songResult.medalCoins} 🪙 +{songResult.medalExp} EXP
                </span>
              )}
            </div>
            {!songMeta.custom && <MedalRow tier={songResult.medal || 0} gained={songResult.medalNew || []} lang={lang} />}
            <div className="pl-res-pay">
              {songResult.coins > 0
                ? <span>+{songResult.coins} 🪙 · +{songResult.exp} EXP</span>
                : <span>+{songResult.exp} EXP</span>}
              {songResult.coinCapped && <span className="pl-res-cap">{T("เพลงนี้ได้เหรียญครบ 3 รอบของวันนี้แล้ว — EXP และเหรียญตรายังได้", "This song has paid coins 3 times today — EXP and medals still count", "这首歌今天已给过 3 次金币——经验和奖牌照常")}</span>}
            </div>
          </div>
          <div className="pl-res-actions">
            <button className={"songbtn pl-again " + (nextAct ? "ghost" : "go")} onClick={playAgain}>↻ {lc.songRetry}</button>
            {nextSong && <button className="songbtn ghost pl-next" onClick={playNext}>{songMeta && songMeta.drill ? (songMeta.cat === "interval" ? T("ถัดไป", "Next", "下一个") : T("คีย์ถัดไป", "Next key", "下一个调")) : T("เพลงถัดไป", "Next song", "下一首")} ▶</button>}
          </div>
          <div className="pl-coach" data-next={nextAct ? nextAct.kind : ""}>
            {songResult.comparison && <div className="pl-do-why">{repeatSummary(songResult.comparison, T)}</div>}
            {nextAct && (
              <div className={"pl-do k-" + nextAct.kind}>
                <div className="pl-do-hd">👉 {T("ทำสิ่งนี้ต่อ", "Do this next", "下一步做这个")}</div>
                <div className="pl-do-title">{String(nextAct.title)}</div>
                <div className="pl-do-why">{String(nextAct.why)}</div>
                <button className={"songbtn go pl-do-btn" + (nextAct.launch && nextAct.launch.type === "drill" ? " pl-drillbtn" : "")} onClick={() => doNext(nextAct)}>{String(nextAct.button)} ▶</button>
              </div>
            )}
            {barCells.length > 0 && (
              <div className="pl-bars-wrap">
                <div className={"pl-bars" + (barCells.length > 32 ? " dense" : barCells.length <= 16 ? " num" : "")} role="group" aria-label={T("แต่ละห้องของเพลง", "The bars of the song", "歌曲的每一小节")}>
                  {barCells.map(c => (
                    <button key={c.bar} className={"pl-bar " + c.level} disabled={!c.n} onClick={() => drillBars(c.bar, c.bar, "strip")}
                      aria-label={c.n ? barsLabel(lang, c.bar, c.bar) + ": " + T(`พลาด ${c.miss} จาก ${c.n} โน้ต`, `missed ${c.miss} of ${c.n} notes`, `${c.n} 个音错了 ${c.miss} 个`) : barsLabel(lang, c.bar, c.bar)}>
                      {barCells.length <= 16 ? c.bar : ""}
                    </button>
                  ))}
                </div>
                <div className="pl-bars-cap">{T("แตะห้องไหนก็ซ้อมห้องนั้น · เขียว = ดี · เหลือง = พลาดบ้าง · แดง = พลาดเยอะ", "Tap a bar to practise it · green = good · yellow = some misses · red = many misses", "点哪一小节就练哪一小节 · 绿 = 好 · 黄 = 错了一些 · 红 = 错得多")}</div>
              </div>
            )}
            {repLines.hands && !(nextAct && nextAct.kind === "hand") && <div className="pl-rep-line" data-rep="hands">🙌 {String(repLines.hands)}</div>}
            {repLines.timing && !(nextAct && nextAct.kind === "timing") && <div className="pl-rep-line" data-rep="timing">⏱ {String(repLines.timing)}</div>}
            {repLines.compare && <div className="pl-rep-line" data-rep="compare">📈 {String(repLines.compare)}{repLines.compareBars ? <><br />{String(repLines.compareBars)}</> : null}</div>}
            <div className="pl-coach-goal">
              {songResult.goal
                ? T(`แม่นอีก ${songResult.goal.more}% ได้ ${songResult.goal.stars} ดาว`, `${songResult.goal.more}% more accuracy for ${songResult.goal.stars} star${songResult.goal.stars > 1 ? "s" : ""}`, `准确率再提高 ${songResult.goal.more}% 得 ${songResult.goal.stars} 星`)
                /* Only claim the sweep when the run actually has the three
                   stars under it: goal is null at bestAcc ≥ 90, which can be a
                   past best while THIS run scored less — the line used to read
                   "All 3 stars!" over a 0%/2-star result. */
                : songResult.stars >= 3
                  ? T("ได้ 3 ดาวเต็มแล้ว!", "All 3 stars!", "满 3 星！")
                  : T("เป้าหมายถัดไป: แม่น 50% ได้ 1 ดาว", "Next goal: 50% accuracy for your first star", "下一个目标：准确率 50% 得第一颗星")}
              {chestAhead && !songResult.chest && <><br /><span data-pa-chest-ahead="result">🎁 {chestAheadText}</span></>}
            </div>
          </div>
          {/* PLAN v3.8 ระลอก 12 (12.2) — end-of-song mood: one optional tap.
              Opt-in by construction: no tap = no record, ever; a second tap
              replaces the song's row for this run. Never required to proceed. */}
          {songMeta && !songMeta.custom && (
            <div className="pl-mood" role="group" aria-label={T("อารมณ์หลังจบเพลง (ไม่บังคับ)", "Mood after this song (optional)", "弹完的心情（可选）")}>
              <span className="pl-mood-q">{T("เล่นจบแล้วรู้สึกยังไง", "How did it feel?", "弹完感觉如何？")}</span>
              <button className="pl-mood-btn" disabled={moodDone} aria-pressed={moodDone} onClick={() => { if (!moodDone) { logSongMood(songMeta.id, "good"); setMoodDone(true); } }}>😄 {T("ดี", "Good", "好")}</button>
              <button className="pl-mood-btn" disabled={moodDone} aria-pressed={moodDone} onClick={() => { if (!moodDone) { logSongMood(songMeta.id, "normal"); setMoodDone(true); } }}>🙂 {T("ปกติ", "Normal", "一般")}</button>
              {moodDone && <span className="pl-mood-thanks">{T("ขอบคุณ", "Thanks", "谢谢")}</span>}
            </div>
          )}
          {/* A reason to come back, offered at the one moment it is easy to say yes
              to: the song just ended well. The app passes onRemind only to a signed-in
              player who has not turned notifications on and has not claimed the
              one-time notification gift (it reuses joinNotifEvent, so the permission
              box opens inside this tap). */}
          {LINE_OA_URL && !songResult.setlist && songResult.stars >= 1 && (
            <a className="pl-link pl-remind" href={LINE_OA_URL} target="_blank" rel="noopener noreferrer"
              onClick={() => { try { logUsage("event", "line-oa-tap"); } catch (e) {} }}>
              💚 {T("เพิ่มเพื่อน LINE รับเพลงประจำวัน", "Add us on LINE for the daily song", "加 LINE 好友收每日歌曲")}
            </a>
          )}
          {onRemind && !songResult.setlist && songResult.stars >= 1 && (
            <button className="pl-link pl-remind" onClick={onRemind}>
              🔔 {T("พรุ่งนี้มีเพลงประจำวันใหม่ — ให้ TIGA เตือนไหม", "A new daily song tomorrow — want a reminder?", "明天有新的每日歌曲——要提醒你吗？")}
            </button>
          )}
          <button className="pl-link pl-more-btn" onClick={() => setMoreOpen(o => !o)} aria-expanded={moreOpen}>
            {T("รายละเอียด แชร์ และท้าเพื่อน", "Details, share and challenge", "详情、分享与挑战")} {moreOpen ? "▴" : "▾"}
          </button>
          {moreOpen && (
            <div className="pl-more">
              {/* plan v3.4 6.3 — KB-grounded next-song advice (which song to pick next; it names no speed) */}
              {songTigaTip && songTigaTip.nextSong && songTigaTip.nextSong.tip && (
                <div className="pl-tip"><span className="pl-tip-badge">TIGA</span> {by(songTigaTip.nextSong.tip, lang) || songTigaTip.nextSong.tip.en}</div>
              )}
              <div className="songresult-grid">
                <div><span>{lc.songBest}</span><b>{songResult.best}</b></div>
                <div><span>{lc.songMaxCombo}</span><b>{songResult.maxCombo}×</b></div>
                <div><span>✓</span><b>{songResult.hits}/{songResult.total}</b></div>
                <div><span>EXP</span><b>+{songResult.exp}</b></div>
                <div><span>🪙</span><b>+{songResult.coins}</b></div>
                {songResult.grades && <div><span>{T("ผิดคีย์", "Wrong keys", "按错")}</span><b>{songResult.grades.wrong + songResult.grades.mash}</b></div>}
              </div>
              {songResult.grades && (
                <div className="pl-grades">
                  <span className="g-p">Perfect {songResult.grades.perfect}</span>
                  <span className="g-g">Great {songResult.grades.great}</span>
                  <span className="g-o">Good {songResult.grades.good}</span>
                  <span className="g-m">Miss {songResult.grades.miss}</span>
                </div>
              )}
              {Array.isArray(drillPlan) && drillPlan.length > 1 && (
                <div className="drillcard">
                  <div className="drillcard-title">🎯 {T("ท่อนที่พลาดทั้งหมด", "All the parts you missed", "所有错的片段")}</div>
                  <div className="drillcard-segs">
                    {drillPlan.map((seg, i) => (
                      <button key={seg.idx} className="drillseg" onClick={() => startDrill(seg)}>
                        <span className="drillseg-num">{drillCleared.includes(seg.idx) ? "✓" : "#" + (i + 1)}</span>
                        <span className="drillseg-bar" style={{ opacity: 0.35 + Math.min(0.65, seg.misses * 0.18) }} />
                        <span className="drillseg-info">{(() => { const sb = segBars(seg); return sb ? barsLabel(lang, sb[0], sb[1]) : fmtTime(seg.start) + "–" + fmtTime(seg.end); })()} · ✗{seg.misses}{seg.notes.length ? " · " + seg.notes.slice(0, 3).join(" ") : ""}</span>
                      </button>
                    ))}
                  </div>
                  <div className="drillcard-hint">{T("วนเฉพาะท่อนนั้น เริ่มช้าก่อน แม่น 90% แล้วเร็วขึ้นเองจนเท่าเพลงจริง", "Loops just that part, slowly first — at 90% it speeds up by itself to the song's speed", "只循环这一段，先慢 — 准确率到 90% 会自动加快到原速")}</div>
                </div>
              )}
              <div className="songanalysis">
                {songAnalysisBusy ? (
                  <div className="songanalysis-load">🎯 {T("กำลังวิเคราะห์การเล่น...", "Analyzing your run...", "正在分析演奏...")}</div>
                ) : songAnalysis ? (<>
                  <div className="songanalysis-hd">🎯 {T("จุดที่ควรแก้", "What to fix", "需要改进的地方")}</div>
                  <div className="songanalysis-weak">{songAnalysis.weakness}</div>
                  <ol className="songanalysis-steps">
                    {Array.isArray(songAnalysis.steps) && songAnalysis.steps.map((s, i) => <li key={i}>{String(s)}</li>)}
                  </ol>
                </>) : (
                  <button className="songbtn ghost" style={{ width: "100%" }} onClick={requestSongAnalysis}>🎯 {T("วิเคราะห์การเล่นรอบนี้", "Analyse this run", "分析这一轮")}</button>
                )}
              </div>
              {(kShelfCount > 0 || kShelfOpen) && (
                <button className="songbtn ghost" style={{ width: "100%", marginTop: 8, fontSize: 12 }} onClick={openKnowledgeShelf}>
                  💡 {T("ความรู้ที่เก็บได้", "Knowledge collected", "收集到的知识")}{kShelfCount > 0 ? " · " + kShelfCount : ""}
                </button>
              )}
              <div className="songready-btns" style={{ marginTop: 10 }}>
                <button className="songbtn ghost" onClick={() => { logSongShare(String(songMeta && songMeta.id || "song")); shareCard({ title: tr(songMeta, lang), big: songResult.acc + "%", sub: starRow(songResult.stars), lines: [`${lc.songScore}: ${songResult.score}`, `${lc.songCombo} ${songResult.maxCombo}×`] }); }}>📤 {lc.shareBtn}</button>
                <button className="songbtn ghost pl-line" onClick={() => shareLine(`🎹 ${tr(songMeta, lang)} — ${"★".repeat(songResult.stars)} ${songResult.acc}% 🎵 TIGA ALPHA ${buildShareUrl({ medium: "line", campaign: "song" })}`)}>LINE</button>
                <button className="songbtn ghost" data-share-friend onClick={() => { const url = buildShareUrl({ medium: "native", campaign: "song" }); const text = `🎹 ${tr(songMeta, lang)} — ${"★".repeat(songResult.stars)} ${songResult.acc}% 🎵 TIGA ALPHA`; logSongShare(String(songMeta && songMeta.id || "song")); trackEvent("share", { method: (navigator as any).share ? "native" : "copy", content_type: "song" }); if ((navigator as any).share) { (navigator as any).share({ title: "TIGA ALPHA", text, url }).catch(() => {}); } else { try { navigator.clipboard.writeText(text + " " + url); } catch (e) {} } }}>🔗 {T("แชร์ให้เพื่อน", xl(lang, "Share with a friend"), "分享给朋友")}</button>
              </div>
              {/* C1: Friend Challenge — share a challenge link */}
              <button className="songbtn ghost" style={{ width: "100%", marginTop: 6, fontSize: 12 }}
                onClick={() => {
                  const name = encodeURIComponent((profile && (profile.full_name || profile.email)) || "Friend");
                  const link = `${window.location.origin}${window.location.pathname}?challenge=${songMeta.id}:${songResult.acc}:${name}`;
                  const txt = lang === "th"
                    ? `🏆 ฉันทำได้ ${songResult.acc}% ใน "${tr(songMeta, lang)}" บน TIGA ALPHA — แกสู้ได้ไหม? ${link}`
                    : lang === "zh"
                    ? `🏆 我在TIGA ALPHA弹 "${tr(songMeta, lang)}" 得了 ${songResult.acc}%，你能超过我吗？${link}`
                    : xl(lang, `🏆 I scored ${songResult.acc}% on "${tr(songMeta, lang)}" in TIGA ALPHA — can you beat me? ${link}`);
                  try { navigator.clipboard.writeText(txt); } catch (_) {}
                  shareLine(txt);
                }}>
                🏆 {T("ท้าเพื่อน!", "Challenge a Friend!", "挑战朋友!")}
              </button>
              {/* D2: Style Transformer — shown after getting ≥1 star */}
              {songResult.stars >= 1 && (
                <div style={{ marginTop: 10 }}>
                  {!stylePickOpen && !styleLoading && (
                    <button className="songbtn ghost" style={{ width: "100%" }} onClick={() => setStylePickOpen(true)}>
                      🎭 {T("ลองในสไตล์อื่น", "Try in another style", "试试其他风格")}
                    </button>
                  )}
                  {styleLoading && <div className="pl-muted" style={{ textAlign: "center", padding: "8px 0" }}>⏳ {T("กำลังสร้างสไตล์ใหม่...", "Generating new style...", "正在生成新风格...")}</div>}
                  {stylePickOpen && (
                    <div style={{ display: "flex", gap: 7, flexWrap: "wrap", justifyContent: "center" }}>
                      {[["jazz", "🎷 Jazz"], ["pop", "🎤 Pop"], ["classical", "🎻 Classical"]].map(([s, l]) => (
                        <button key={s} className="filter-chip" style={{ flex: 1 }} onClick={() => styleTransform(s)}>{l}</button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          {pvpOnline && (pvpOnline.phase === "done" || pvpOnline.phase === "waiting-result") && (() => {
            const mine = pvpOnline.myResult, theirs = pvpOnline.oppResult;
            const winner = mine && theirs ? (mine.score > theirs.score ? "me" : theirs.score > mine.score ? "them" : "tie") : null;
            return (
              <div className="pl-pvp" style={{ marginTop: 10 }}>
                <div style={{ fontWeight: 800, marginBottom: 4 }}>
                  ⚔ {T("ดวลเพลงออนไลน์", "Online Duel", "在线对决")}
                  {winner === "me" && <span style={{ color: "#5cf2c8" }}> — {T("คุณชนะ!", "You win!", "你赢了！")}</span>}
                  {winner === "them" && <span style={{ color: "#ff6b8a" }}> — {T("แพ้แล้ว ลองใหม่!", "Defeated — rematch!", "惜败 — 再来！")}</span>}
                  {winner === "tie" && <span> — {T("เสมอ!", "Tie!", "平局！")}</span>}
                  {!winner && <span> — {T("รอผลฝ่ายตรงข้าม...", "Waiting for opponent...", "等待对方...")}</span>}
                </div>
                <div className="pl-muted">
                  {T("ฉัน", "Me", "我")}: {mine ? mine.score : "–"} · {T("ฝ่ายตรงข้าม", "Opponent", "对手")}: {theirs ? theirs.score : (pvpOnline.opp ? pvpOnline.opp.score : "–")}
                </div>
              </div>
            );
          })()}
          <button className="pl-link pl-back" onClick={exitSong}>↩ {lc.songBackList}</button>
        </div>
      )}

      {kShelfOpen && (
        <div className="kshelf-modal" onClick={() => setKShelfOpen(false)}>
          <div className="kshelf-card" onClick={e => e.stopPropagation()}>
            <div className="kshelf-hd">
              <span>💡 {T("ความรู้ที่เก็บได้", "Knowledge collected", "收集到的知识")}</span>
              <button className="cbtn" onClick={() => setKShelfOpen(false)}>✕</button>
            </div>
            <div className="kshelf-list">
              {Array.isArray(kShelf) && kShelf.length ? kShelf.map((k, i) => (
                <div key={i} className="kshelf-item">
                  <span className="kshelf-key">{k.pc}</span>
                  <span className="kshelf-txt">{lang === "th" ? (k.th || k.text) : lang === "zh" ? (k.zh || k.text) : (xl(lang, k.en || k.text))}</span>
                </div>
              )) : <div className="kshelf-empty">{T("เล่นให้แม่นเพื่อเก็บการ์ดความรู้!", "Nail perfect hits to collect fact cards!", "弹得准就能收集知识卡片！")}</div>}
            </div>
          </div>
        </div>
      )}

      {showOrientPrompt && (
        <div className="orientation-prompt">
          <div className="op-icon">📱↻</div>
          <div className="op-title">{T("เล่นได้ทั้งแนวตั้งและแนวนอน", "Play in portrait or landscape", "竖屏、横屏都能弹")}</div>
          <div className="op-sub">
            {T("ถนัดแบบไหนใช้แบบนั้นได้เลย ทำได้ทั้งคู่ — ถ้าหมุนเป็นแนวนอน เปียโนจะกว้างขึ้นและโน้ตชัดขึ้น (บอกครั้งเดียว ไม่กวนอีก)",
              "Whichever you prefer — both work fully. Turning sideways just gives you a wider piano and clearer notes. (Shown once only.)",
              "两种都可以，看你习惯 — 横屏时钢琴更宽、音符更清晰。（只提示这一次）")}
          </div>
          <button className="op-skip" onClick={dismissOrientHint}>{T("รับทราบ เริ่มเล่นเลย", "Got it — let's play", "知道了，开始弹")}</button>
        </div>
      )}
    </div>
  );
}
