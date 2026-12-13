import { useState, useEffect } from "react";
import { L, tr } from "./i18n";
import { OctaveStage, OCTAVE_CSS, spellNames, TeacherStaff } from "./OctaveStage";
import { Piano, playUi, playPianoNote, songKeyRange } from "./music-engine";
import { Msg, Typing, Input, ChatProgress, ChatHistoryButtons } from "./chat-ui";
import { FingerHand } from "./PracticeOverlay";
import { xl, by } from "./lang-extra";
/* ── SenseiView ──
   The default page (page==="sensei"), extracted verbatim from PianoApp's
   inline JSX as part of Phase 2 componentization — no logic changes. The
   main on-screen keyboard + recording/fingering controls interleaved with
   the AI chat list, with no sub-boundary of its own (per the plan: "today
   interleaving the keyboard and the chat list with no sub-boundary"). The
   expanded-chat modal (.mov) is a separate, always-mounted overlay outside
   this page==="sensei" block and stays in PianoApp. lc is derived from lang
   internally. recommendNext/toggleChordStyle are PianoApp closures (not
   top-level, not exported), so they're threaded as props. ── */
const DEFAULT_SCALE = ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"].map((note, i) => ({ note, finger: [1, 2, 3, 1, 2, 3, 4, 5][i] }));
export function SenseiView({ onPlayBeat = null, stopDemo = null, startOctavePractice = null, chatHistory = null, lang, activeStageId, setPage, onBack, recommendNext, pianoOct, setPianoOct, seqNotes = null, replayLast, seqIsChord, chordStyle, toggleChordStyle, litNote, litSet, fingerMap, handleMainKey, recording, toggleRecord, hasSeq, togglePlayPause, seqPlaying, hasClip, playingClip, playClip, critiqueRecording, fingerChart, hand, setHand, startPractice, msgs, activeSpk, setActiveSpk, playSequence, loading, slow, endRef, input, setInput, send, retryLast, setModal, chatStarters, onStarterTap, chatNote = null, chatNoteOut = false, onMore = null, speakMode = "off", onSpeakLocked = null, onMark = null, onGoStep = null, chatProg = null, todayPlan = null, todayTags = null, onTodayOpen = null, resumeCard = null, onResumeDrill = null, missCard = null, sessionDone = null}) {
  const lc = L[lang];
  const [octaves, setOctaves] = useState(1);
  useEffect(() => { if (octaves > 1 && stopDemo) stopDemo(); }, [octaves]);   // opening the landscape octave page ends the portrait page's demo (its timers would keep sounding and lighting keys)
  /* The keyboard is fitted to the lesson on it by the same helper Play Along lays its keys out with (songKeyRange): when a new
     lesson arrives the two octaves shown start at the C its notes need, so a lit key is never off the screen because the keyboard
     was left shifted by the lesson before. Two octaves (the keys keep their size) unless the demo's notes cannot fit in any two
     octaves that start on a C (card 10's 9ths in B and B♭ reach C♯6 / C6 from B4 / B♭4): then three, the way Practice fits
     them. The notes are every note the last demo sounds (seqNotes, its resolution tail included), so a lesson with no finger
     chart is fitted too; the finger chart's notes are the fallback. The arrows still move it by hand. */
  const fitNotes = seqNotes && seqNotes.length ? seqNotes : fingerChart && fingerChart.notes ? fingerChart.notes.map((p: any) => p.note) : [];
  const lessonSig = fitNotes.join();
  const [pianoOcts, setPianoOcts] = useState(2);
  useEffect(() => {
    if (!lessonSig || !setPianoOct) return;
    const r = songKeyRange(fitNotes, "right");
    const o = r.octs > 2 ? 3 : 2;
    setPianoOcts(o);
    setPianoOct(Math.max(2, Math.min(o === 3 ? 4 : 5, r.baseOct)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonSig]);
  const tt = todayTags || {};
  const TT = by({
    th: { doneTitle: "ครบทุกข้อของวันนี้แล้ว", lastDrill: "เล่นซ้ำ", missed: "พลาดบ่อย 7 วันนี้", now: "ตอนนี้", start: "ฝึก", more: "เพิ่มเติม", notes: "โน้ต", min: "นาที", listen: "ฟังตัวอย่างก่อน", beat: "เล่นกับจังหวะ" },
    en: { doneTitle: "Today's plan is done", lastDrill: "Play again", missed: "Missed most this week", now: "Now", start: "Practice", more: "More", notes: "notes", min: "min", listen: "Listen to the demo first", beat: "Play with the beat" },
    zh: { doneTitle: "今日计划已完成", lastDrill: "再练一次", missed: "本周最常错", now: "现在", start: "练习", more: "更多", notes: "个音", min: "分钟", listen: "先听示范", beat: "跟着节奏弹" },
  }, lang);
  const planNext = todayPlan && todayPlan.next;
  const merged = !!(hasSeq || (fingerChart && fingerChart.notes));
  const nowEl = (() => {
              const rec = recommendNext();
              const nNotes = fingerChart && fingerChart.notes ? fingerChart.notes.length : 0;
              const mins = Math.max(1, Math.round(nNotes / 6));
              if (hasSeq) {
                return (
                  <div className="nowcard">
                    <div className="nowcard-act">
                      <button className={`practicebtn nowcard-go${!seqPlaying ? " ready" : ""}`} onClick={startPractice} title={lc.practiceBtn}>▶ {TT.start}</button>
                      <button className="handbtn on handtoggle handmini" onClick={() => setHand(hand === "left" ? "right" : "left")}
                  title={hand === "left" ? lc.leftHand : lc.rightHand} aria-label={hand === "left" ? lc.leftHand : lc.rightHand}>
                  <svg className="handsvg" width="16" height="16" viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ flexShrink: 0, transform: hand === "right" ? "scaleX(-1)" : undefined }}>
                    <path d="M11 14V7.5a1.8 1.8 0 0 1 3.6 0V13M14.6 13V6a1.8 1.8 0 0 1 3.6 0v7M18.2 13.5V8a1.8 1.8 0 0 1 3.6 0v8.5c0 4.5-2.6 8-7.4 8-3 0-4.6-1.2-6.4-3.6l-2.8-3.8a1.9 1.9 0 0 1 3-2.3l1.8 2V9a1.8 1.8 0 0 1 3.6 0v5"
                      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg><span className="handlbl">{hand === "left" ? lc.leftHand : lc.rightHand}</span>
                  <span className="handswap" aria-hidden="true">⇄</span>
                </button>
                      <button className="nowcard-sub" onClick={togglePlayPause} title={TT.listen}>{seqPlaying ? "⏸ " + lc.demoPause : "👂 " + TT.listen}</button>
                    </div>
                    <span className="nowcard-tag">{TT.now}</span>
                    <b className="nowcard-t">{fingerChart && fingerChart.label ? fingerChart.label : lc.practiceBtn}</b>
                    <span className="nowcard-s">{nNotes ? `${nNotes} ${TT.notes} · ~${mins} ${TT.min}` : ""}{rec && rec.label ? ` · ${lc.recFor}: ${rec.label}` : ""}</span>
                    {/* a Hit Chords lesson has a second way to practise: the same chords in Play Along, falling in time (owner's order, 2026-12-10) */}
                    {onPlayBeat && <button className="nowcard-beat" data-beat="1" onClick={onPlayBeat}><span aria-hidden="true">🥁</span> {TT.beat}</button>}
                  </div>
                );
              }
              return (
                <button className="nowcard nowcard-rec" onClick={rec.fn}>
                  <span className="nowcard-tag">{TT.now}</span>
                  <b className="nowcard-t"><span aria-hidden="true">{rec.icon}</span> {rec.label}</b>
                  <span className="nowcard-s">{lc.recFor} →</span>
                </button>
              );
            })();
  return (
        <>
          {/* Plan 26 · P2 — the goal bar sits at the TOP now, not buried under the
              chat input, and it renders even when streak/quest are still zero:
              a brand-new learner is exactly who most needs to see a target. */}
          {false && chatProg && <ChatProgress lang={lang} streak={chatProg.streak} askedToday={chatProg.askedToday} questCount={chatProg.questCount} questGoal={chatProg.questGoal} expToday={chatProg.expToday} always />}
          {/* Plan 26 · P1 + P3 — today's plan on the page the learner stands on.
              The numbers come from buildTodaySteps(), the SAME function TodayPage
              renders, so the two can never disagree. One button, and it runs the
              first step that is not done yet (or opens the full plan for the
              homework step, which has no "go" of its own and must not be ticked
              off from here without doing it). */}
          {/* Plan 26 · P7 — shown only when the whole plan is actually done, and
              only with two REAL numbers from readPracticeLog()._recent (the
              learner's last session and the one before it). No number is ever
              invented to fill this card in. */}
          {sessionDone && (
            <div className="todaydone">
              <span className="todaydone-ic" aria-hidden="true">🎉</span>
              <span className="todaydone-tx">
                <b>{TT.doneTitle}</b>
                <span className="todaydone-acc">
                  {sessionDone.before}% <span className="todaydone-arrow" aria-hidden="true">→</span> <b>{sessionDone.after}%</b>
                  {sessionDone.delta !== 0 && (
                    <em className={sessionDone.delta > 0 ? "up" : "down"}>
                      {sessionDone.delta > 0 ? "+" : ""}{sessionDone.delta}
                    </em>
                  )}
                </span>
              </span>
            </div>
          )}
          {/* Plan 26 · P5 — the learner's own last drill, one tap from playing
              it again. The drill comes from readPracticeBests(), the same store
              the profile's Drill Deck replays from. */}
          {false && resumeCard && (
            <button className="resumebar" onClick={() => onResumeDrill && onResumeDrill(resumeCard)}>
              <span className="resumebar-ic" aria-hidden="true">⏯</span>
              <span className="resumebar-tx">
                <b className="resumebar-tag">{TT.lastDrill}</b>
                <span className="resumebar-lb">{resumeCard.label}</span>
              </span>
              <span className="resumebar-acc">{resumeCard.accuracy}%</span>
            </button>
          )}
          {/* Plan 26 · P6 — pitch classes the learner actually misses, counted
              by recordNoteMisses() on every drill and, until now, read by
              nothing on screen. Tap plays the note; it does not navigate away. */}
          {missCard && (
            <div className="missbar">
              <span className="missbar-lbl">{TT.missed}</span>
              {missCard.map(m => (
                <button key={m.pc} className="misschip" onClick={() => { playPianoNote(m.pc + "4", 0.4); }} title={TT.missed + ` · ${m.n}×`}>
                  {m.pc}<em>{m.n}</em>
                </button>
              ))}
            </div>
          )}
          <div className="sbrow">
            <button className="senseiback" onClick={() => { playUi("click"); onBack(); }} aria-label={activeStageId ? lc.backChangeKey : lc.back}>
              <span>←</span> {activeStageId ? lc.backChangeKey : lc.back}
            </button>
            {chatHistory && <ChatHistoryButtons lang={lang} count={chatHistory.count} onHistory={chatHistory.onHistory} onNew={chatHistory.onNew} />}
          </div>
          <div className="pw">
            {seqIsChord && (
              <div className="chordstylerow">
                <button className={`chordstylebtn${chordStyle === "broken" ? " on" : ""}`} onClick={() => chordStyle !== "broken" && toggleChordStyle()}>{lc.chordBroken}</button>
                <button className={`chordstylebtn${chordStyle === "block" ? " on" : ""}`} onClick={() => chordStyle !== "block" && toggleChordStyle()}>{lc.chordBlock}</button>
              </div>
            )}
            {fingerChart && fingerChart.notes && fingerChart.notes.length > 1 && !seqIsChord && <TeacherStaff notes={fingerChart.notes} litNote={litNote} />}
            <Piano litNote={litNote} litSet={litSet} fingerMap={fingerMap} baseOct={pianoOct} octs={pianoOcts > 2 ? pianoOcts : null} onNote={handleMainKey} hand={hand} />
            {/* Plan 28 · B3 — the finger table is a hand: the finger for the note that is lit (demo or key) is the one that glows,
                the same drawing the practice screen uses; the note names stay as quiet text below. */}
            <div className={merged ? "tcard" : undefined}>
            {fingerChart && fingerChart.notes.some(p => p.finger != null) && (() => {
              const cur = fingerChart.notes.find(p => p.note === litNote);
              return (
                <div className="fchart fchart-hand">
                  <div className="fchart-head">
                    <span className="fchart-title">{lc.fingerLabel}</span>
                    <span className="fchart-key">{fingerChart.label}</span>
                  </div>
                  <FingerHand finger={cur && cur.finger != null ? cur.finger : 0} hand={hand} />
                  <div className="fchart-notes"><span>{spellNames(fingerChart.notes).join(" · ")}</span><div className="octctl" title={lc.octaveHint}>
                <button className="octbtn" onClick={() => setPianoOct(o => Math.max(2, o - 1))} disabled={pianoOct <= 2} aria-label={xl(lang, "Octave down")}>◀</button>
                <span className="octlbl">C{pianoOct}–B{pianoOct + pianoOcts - 1}</span>
                <button className="octbtn" onClick={() => setPianoOct(o => Math.min(7 - pianoOcts, o + 1))} disabled={pianoOct >= 7 - pianoOcts} aria-label={xl(lang, "Octave up")}>▶</button>
              </div></div>
                </div>
              );
            })()}

            <style>{OCTAVE_CSS + ".sensei-scroll .sbrow{margin-bottom:-8px}.sensei-scroll .tstaff{margin:0 0 2px}.sensei-scroll .tcard{margin-top:-16px}.nowcard>.nowcard-act{margin:0 0 8px}.nowcard>.nowcard-s{display:block}.tcard .recbar{flex-wrap:wrap}.tcard .recrow2{flex:1 0 100%;display:flex;align-items:center;justify-content:space-between;gap:8px}.tcard .recrow2 .octctl{display:flex;align-items:center;gap:6px}.tcard .recrow2 .octbtn{width:36px;height:36px;min-height:0}.tcard .recbar>.replaybtn{min-height:38px;padding:0 14px;margin:0 0 0 auto}.tcard .recrow2{justify-content:center}.tcard .fchart-notes{display:flex;align-items:center;justify-content:space-between;gap:8px}.tcard .fchart-notes .octctl{display:flex;align-items:center;gap:4px;flex:0 0 auto}.tcard .fchart-notes .octbtn{width:34px;height:34px;min-height:0}.tcard .fchart-notes .octlbl{font-size:12px}.tcard{background:var(--card,#fff);border:1.5px solid var(--bd,rgba(0,0,0,.1));border-radius:22px;padding:10px 12px 12px;margin:8px 0;box-shadow:0 6px 18px rgba(0,0,0,.06);display:flex;flex-direction:column;gap:8px}.tcard .fchart{margin:0!important;border:0!important;background:transparent!important;box-shadow:none!important;padding:0!important;display:grid;grid-template-columns:72px 1fr;grid-template-areas:'h hd' 'h n';align-items:center;column-gap:12px}.tcard .fchart>svg,.tcard .fchart .fingerhand{grid-area:h;width:72px;height:auto}.tcard .fchart-head{grid-area:hd;display:flex;justify-content:space-between;gap:8px}.tcard .fchart-notes{grid-area:n;text-align:left!important;font-size:13px;opacity:.85}.tcard .recbar{margin:0!important;padding:8px 0 0!important;border-top:1px dashed var(--bd,rgba(0,0,0,.12));justify-content:flex-start;gap:8px}.tcard .nowcard{margin:0!important;border:0!important;box-shadow:none!important;background:transparent!important;padding:8px 0 0!important;border-top:1px dashed var(--bd,rgba(0,0,0,.12))!important}.octrow{display:flex;justify-content:center;margin:8px 0}.octsel{display:flex;align-items:center;gap:8px;font-weight:800;font-size:14px}.octsel select{min-height:44px;border-radius:999px;border:1.5px solid var(--bd3,rgba(0,0,0,.2));background:var(--card,#fff);color:var(--text);padding:0 14px;font-weight:800}"}</style>
            {octaves > 1 && (
              <OctaveStage onPractice={(sq: any) => { setOctaves(1); startOctavePractice && startOctavePractice(sq); }} notes={fingerChart && fingerChart.notes && fingerChart.notes.length > 1 ? fingerChart.notes : DEFAULT_SCALE} label={fingerChart && fingerChart.notes && fingerChart.notes.length > 1 ? fingerChart.label : "C Major Scale"} octaves={octaves} setOctaves={setOctaves} hand={hand} setHand={setHand} lang={lang} onClose={() => setOctaves(1)} />
            )}
            <div className="recbar">
              <button className={`recbtn${recording ? " on" : ""}`} onClick={toggleRecord}>
                {recording ? `■ ${lc.recStop}` : `● ${lc.recRecord}`}
              </button>
              {hasClip && !recording && <button className="recbtn ghost" onClick={playClip} disabled={playingClip}>
                ▶ {playingClip ? lc.recPlaying : lc.recPlay}
              </button>}
              {hasClip && !recording && <button className="recbtn ai" onClick={critiqueRecording}>
                🎓 {lc.recCritique}
              </button>}
              {recording && <span className="recdot">● REC</span>}
              <label className="octsel"><select value={octaves} onChange={e => setOctaves(parseInt(e.target.value, 10))} aria-label={lang === "th" ? "ช่วงเสียง" : lang === "zh" ? "音域" : xl(lang, "Range")}>
                {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} {lang === "th" ? "ออกเทฟ" : lang === "zh" ? "个八度" : xl(lang, n === 1 ? "octave" : "octaves")}</option>)}
              </select></label>

                <button className="replaybtn" onClick={replayLast} title={lc.replay} aria-label={lc.replay}>
                <span className="replayicon">↻</span>
                <span>{lc.replay}</span>
              </button>
              {!(fingerChart && fingerChart.notes && fingerChart.notes.some(p => p.finger != null)) && <div className="recrow2"><div className="octctl" title={lc.octaveHint}>
                <button className="octbtn" onClick={() => setPianoOct(o => Math.max(2, o - 1))} disabled={pianoOct <= 2} aria-label={xl(lang, "Octave down")}>◀</button>
                <span className="octlbl">C{pianoOct}–B{pianoOct + pianoOcts - 1}</span>
                <button className="octbtn" onClick={() => setPianoOct(o => Math.min(7 - pianoOcts, o + 1))} disabled={pianoOct >= 7 - pianoOcts} aria-label={xl(lang, "Octave up")}>▶</button>
              </div></div>}
            </div>
            {merged && nowEl}
            </div>

          </div>
          {/* Plan 28 · B1 — ONE card answers "what do I do now": what, how many notes, about how long, and one big button.
              With a demo on the keys it is the practice run of that demo; without one it is the same recommendation
              the Daily Mentor shows (recommendNext), so the pages cannot disagree. */}
          {!merged && nowEl}
          <div className="cw">
            <div className="chdr">
              <div className="ailbl"><div className="dot" />{lc.aiLabel}</div>
              <button className="ebtn" onClick={() => setModal(true)}>{lc.expand}</button>
            </div>
            <div className="msgs">
              {msgs.map((m, i) => (
                <Msg key={i} m={m} idx={i} lang={lang}
                  activeSpk={activeSpk} setActiveSpk={setActiveSpk} onPlay={playSequence} onRetry={retryLast}
                  speakMode={speakMode} onSpeakLocked={onSpeakLocked} onMark={onMark} onGoStep={onGoStep}
                  onMore={i === msgs.length - 1 ? onMore : null} />
              ))}
              {loading && <Typing slow={slow} lang={lang} />}
              <div ref={endRef} />
            </div>
            {/* Knowledge Quest starters — 3 unread "why music matters" case
                studies, re-rolled each time this page is entered (see
                chatStarters in PianoApp). Surfaces the curated deep-dive
                content early instead of leaving it undiscovered until the
                pathway naturally reaches level 9+. Disappears once every
                case in every domain has been read. */}
            {chatStarters && chatStarters.length > 0 && (
              <div className="chatstarters">
                <span className="chatstarters-hint">💡 {lc.chatStartersHint}</span>
                {chatStarters.map(s => (
                  <button key={s.stage.id + "/" + s.c.id} className="starterchip" onClick={() => onStarterTap(s.stage, s.c)}>
                    <span className="starterchip-ic">{s.c.icon || s.stage.icon}</span>
                    <span className="starterchip-tx">{tr(s.c.title, lang)}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="iw">
              {/* ChatProgress moved to the top of the page (plan 26 · P2) — it is
                  the learner's goal, not a footnote under a text box. */}
              <Input val={input} onChange={setInput} onSend={send} loading={loading} ph={lc.ph} note={chatNote} noteOut={chatNoteOut} />
              <div className="hint">{lc.hint}</div>
            </div>
          </div>
        </>
  );
}
