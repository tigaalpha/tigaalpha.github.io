import {useState,useEffect} from "react";
import {Mic, Keyboard, MessageSquareText, ArrowLeft, Pause, RotateCcw, AudioLines} from "lucide-react";
import {playPianoNote} from "./music-engine";
import "./voice-coach.css";
const tiger = new URL("./titanium-red.webp",import.meta.url).href;
import { L, FLAGS, FLAG_NAMES } from "./i18n";
import { tigaTherapyDisclaimer } from "./tiga-gateway"; // plan v3.4 11.4 — lazy-safe forward, null until tigamodel lands
import { GamePiano, StaffNotes, playUi, getAC } from "./music-engine";
import { VM_VOICES } from "./speech";
import { xl, by, ALL_LANGS } from "./lang-extra";
/* ── VoiceTutorOverlay ──
   The AI Voice Tutor full-screen overlay (vmOpen), extracted verbatim from
   PianoApp's inline JSX as part of Phase 2 componentization — no logic
   changes. Available on the Android app and on web browsers with
   SpeechRecognition (the old isAndroidNative-only gate was lifted); in a
   headless context it can't be driven end-to-end (mic + real STT needed),
   but the overlay itself is plain JSX verified by build + prop audit.
   lc is derived from lang internally, same convention as the other
   overlay components. ── */
export function VoiceTutorOverlay({ lang, setLang, vmLangOpen, setVmLangOpen, exitVoice, onBack, vmState, vmErr, vmOrbTap, vmInstant, vmCaption, vmStaff, vmNotes, vmMsgs, vmEndRef, vmLit, vmOnNote, vmMenuOpen, setVmMenuOpen, vmSpeed, setVmSpeed, vmSpeedRef, vmVoice, setVmVoice, vmFast, setVmFast, vmFastRef, vmCloudDeadRef, vmPoly, vmTogglePoly, vmInput, setVmInput, vmEarResetRef, vmActiveRef, vmProcess, vmToggle, navigation, startCoach, replayCoach, onText }) {
  const lc = L[lang];
  /* plan v3.4 11.4 — the wellbeing wall: the voice tutor is the surface most
     likely to hear something heavier than a lesson, so it carries the
     KB-grounded trilingual disclaimer (honest-null until the model loads). */
  const vtDisclaimer = tigaTherapyDisclaimer(lang);
  const backLbl = lang === "th" ? "กลับหน้า Studio" : lang === "zh" ? "返回工作室" : xl(lang, "Back to Studio");

  const [log,setLog] = useState(false);
  const [wide,setWide] = useState(()=>matchMedia("(min-width: 740px) and (min-height: 600px)").matches);
  useEffect(()=>{
    const mq=matchMedia("(min-width: 740px) and (min-height: 600px)");
    const update=()=>setWide(mq.matches);
    update(); mq.addEventListener("change",update);
    return ()=>mq.removeEventListener("change",update);
  },[]);
  const th=lang==="th";
  const active=["speaking","thinking","listening"].includes(vmState);
  const demo=!active && !vmMsgs.length && !vmErr;
  const chord=["C4","E4","G4"];
  const lit=demo?chord:vmLit;
  const oct=Number(lit[0]?.slice(-1)) || 4;
  const status=vmState==="listening"?lc.vmListening:vmState==="speaking"?(th?"ครูกำลังพูด":"TIGA is speaking"):vmState==="thinking"?"•••":th?"แตะไมค์เพื่อเริ่มพูด":"Tap the mic to talk";
  return <div className="songov vmov vc" role="dialog" aria-label="TIGA Voice Coach">
    <div className="vc-top">
      <button onClick={onBack} aria-label={lc.close}><ArrowLeft/></button>
      <img src={tiger} alt=""/>TIGA <strong>Voice Coach</strong>
      <div style={{flex:1}}/>
              <div className="flagwrap" onClick={e => e.stopPropagation()}>
                <button className="flagbtn" onClick={() => setVmLangOpen(o => !o)}
                  aria-label="Language" aria-expanded={vmLangOpen} title={lc.vmLangHint}>
                  <span>{FLAGS[lang]}</span>
                  <span className="caret">{vmLangOpen ? "▲" : "▼"}</span>
                </button>
                {vmLangOpen && (
                  <div className="flagmenu">
                    {ALL_LANGS.map(lg => (
                      <button key={lg} className={`flagitem${lang === lg ? " active" : ""}`}
                        onClick={() => { setLang(lg); setVmLangOpen(false); playUi("click"); }}>
                        <span>{FLAGS[lg]}</span>
                        <span className="fn">{FLAG_NAMES[lg]}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
                <div className="vmmorewrap" onClick={e => e.stopPropagation()}>
                  {vmMenuOpen && (
                    <div className="vmmenu">
                      <div className="vmspeed">
                        <span className="vmspeed-lbl">{lc.vmSpeedLbl}</span>
                        {[0.75, 1, 1.25, 1.5, 1.75, 2].map(s => (
                          <button key={s} className={`vmspeed-b${vmSpeed === s ? " on" : ""}`}
                            onClick={() => { setVmSpeed(s); vmSpeedRef.current = s; playUi("click"); }}>{s}x</button>
                        ))}
                      </div>
                      <div className="vmspeed">
                        <span className="vmspeed-lbl">{lc.vmVoiceLbl}</span>
                        {VM_VOICES.map(v => (
                          <button key={v.k} className={`vmspeed-b${vmVoice === v.k ? " on" : ""}`}
                            onClick={() => { setVmVoice(v.k); try { localStorage.setItem("tg_vmvoice", v.k); } catch (e) {} playUi("click"); }}>{by(v, lang) || v.en}</button>
                        ))}
                      </div>
                      <button className="vmvoicetgl" onClick={() => { const v = !vmFast; setVmFast(v); vmFastRef.current = v; if (!v) vmCloudDeadRef.current = false; }}>
                        {vmFast ? `⚡ ${lc.vmFastVoice}` : `🎙️ ${lc.vmHqVoice}`}
                      </button>
                      <button className={`vmvoicetgl${vmPoly ? " on" : ""}`} title={lc.vmPolyHint} onClick={vmTogglePoly}>
                        {vmPoly ? lc.vmPolyOn : lc.vmPolyOff}
                      </button>
                    </div>
                  )}
                  <button className="vmmore" aria-label={lc.vmSettings} title={lc.vmSettings} aria-expanded={vmMenuOpen}
                    onClick={() => { playUi("click"); setVmMenuOpen(o => !o); }}>⋯</button>
                </div>

    </div>
    <div className="vc-stage">
      <div className={"vc-hero "+vmState}>
        <svg viewBox="0 0 1000 160" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="vcgrad"><stop stopColor="#2786ff"/><stop offset=".42" stopColor="#36faff"/><stop offset="1" stopColor="#e346ff"/></linearGradient></defs>
          {Array.from({length:20},(_,i)=><path key={i} d={`M0 80 Q70 ${30+i*3} 148 82 T300 70 Q380 ${-50+i*6} 500 85 T720 75 T880 85 Q940 ${50+i*3} 1000 80`} fill="none" stroke="url(#vcgrad)" opacity={i===4?1:.18}/>)}
        </svg>
        <img src={tiger} alt="TIGA"/><small>{status}</small>
      </div>
      <GamePiano fullWidth baseOct={wide?Math.min(3,Math.max(2,oct-3)):Math.max(1,Math.min(5,oct===5?4:oct))} octs={wide?4:2} litSet={lit}
        onNote={note=>vmOnNote({note,freq:null,source:"tap"})}/>
      <div className="vc-caption" key={vmCaption}>
        {vmInstant && (vmInstant.ok?"✓ ":"✗ ")}
        {vmErr || vmCaption || (demo?(th?"ลองกด C E และ G พร้อมกันเพื่อเล่นคอร์ด C เมเจอร์":"Play C, E and G together for a C major chord."):vmMsgs.at(-1)?.text)}
        {vmStaff?.length>0 && <StaffNotes notes={vmStaff}/>}
      </div>
      <div className="vc-row">
        <button disabled={!demo && vmState!=="listening"} onClick={()=>{if(demo){getAC();chord.forEach(n=>playPianoNote(n,1.2/vmSpeed));}else replayCoach();}}>
          <RotateCcw/>{demo?(th?"ฟังตัวอย่าง":"Demo"):(th?"ฟังอีกครั้ง":"Replay")}</button>
        <button disabled={!active} onClick={vmToggle}><Pause/>{th?"พัก":"Pause"}</button>
        <button onClick={()=>{const v=vmSpeed>=2?.75:vmSpeed+.25;setVmSpeed(v);vmSpeedRef.current=v;}}>{vmSpeed}×</button>
      </div>
      <div className="vc-row vc-actions">
        <button onClick={onText}><Keyboard/>{th?"พิมพ์":"Type"}</button>
        <button className="vc-mic" aria-label={active?lc.vmTapStop:lc.vmStart} onClick={active?(vmState==="listening"?vmToggle:vmOrbTap):startCoach}>
          {vmState==="speaking"?<AudioLines/>:<Mic/>}
        </button>
        <button onClick={()=>setLog(true)}><MessageSquareText/>{th?"บทสนทนา":"Transcript"}</button>
      </div>
    </div>
    {navigation}
    {log && <div className="vc-log"><button onClick={()=>setLog(false)}>× {lc.close}</button>
      {!vmMsgs.length && <p>{th?"ยังไม่มีบทสนทนา":"No messages yet"}</p>}
      {vmMsgs.map((m,i)=><p key={i}><b>{m.role==="user"?(th?"คุณ":"You"):"TIGA"}</b> {m.text}</p>)}
      {vtDisclaimer && <small>{by(vtDisclaimer,lang)||vtDisclaimer.en}</small>}<div ref={vmEndRef}/>
    </div>}
  </div>
}
