/* ── play-along-styles.ts ──
   One world for the whole Play Along screen. The falling-notes stage has
   always been a neon city at night, but everything around it — the header,
   the HUD, the keyboard, the ready and result screens — wore the app's light
   cream theme, so the screen read as two apps glued together. This dresses
   all of it in the stage's own colours:

     magenta #FF3CD2 · cyan #3CE6FF · electric violet #8C46FF
     on deep navy #070318, text in warm white #F4F1FF.

   Every rule is scoped to .songov.playal (and repeated under .tg where the cream
   theme has a rule of its own), so nothing outside Play Along changes. It is
   appended after the theme sheets, so it wins on equal footing.

   The neon world is the game itself. While a song waits to start (the ready
   screen) the overlay drops .playal and wears .pl-themed instead: the app's
   own theme, white in light mode and dark in dark mode (owner, 2026-09-30) —
   see the block at the end of this sheet. ── */
export const PA_CSS = `
.songov.playal,.tg .songov.playal{background:#070318;color:#f4f1ff;--pl-mag:#ff3cd2;--pl-cyan:#3ce6ff;--pl-run:#2cc6ff;--pl-vio:#8c46ff;--pl-ink:#f4f1ff;--pl-dim:#b9b0e6;--pl-faint:#8f86c0;--pl-panel:rgba(20,11,51,.78);--pl-line:rgba(140,70,255,.3)}
.songov.playal .pl-num{font-variant-numeric:tabular-nums}
/* header */
.songov.playal .songhdr,.tg .songov.playal .songhdr{background:rgba(7,3,24,.94);border-bottom:1px solid var(--pl-line);color:var(--pl-ink)}
.songov.playal .songhtitle{display:block;color:var(--pl-ink);font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.songov.playal .cbtn,.tg .songov.playal .cbtn{color:#dcd3ff;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14)}
.pl-hdr-btns{display:flex;gap:8px;align-items:center;flex-shrink:0}
.pl-pausebtn{min-height:34px;padding:0 13px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:var(--pl-ink);font-family:var(--f-app);font-size:15px;font-weight:600;cursor:pointer}
/* what plays with the song — the backing track or a metronome: two buttons,
   both always in view (owner, 2026-09-30). Icons over small words in the
   header, so the pair stays compact on a phone; written out on the pause card. */
.pl-mode,.pl-view{display:inline-flex;gap:2px;padding:2px;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);flex-shrink:0}
.pl-mode button,.pl-view button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;min-width:54px;min-height:38px;padding:2px 6px;border:0;border-radius:12px;background:transparent;color:var(--pl-dim);font-family:var(--f-app);cursor:pointer;line-height:1.15}
.pl-mode-i{font-size:15px}
.pl-mode-t{font-size:10px;font-weight:600;white-space:nowrap}
.pl-mode button.on,.pl-view button.on{background:rgba(60,230,255,.14);color:var(--pl-cyan);box-shadow:inset 0 0 0 1px rgba(60,230,255,.55)}
.pl-mode button.quiet{opacity:.55}
.pl-mode--pause,.pl-view--pause{display:flex;width:100%;box-sizing:border-box;border-radius:999px;padding:3px}
.pl-mode--pause button,.pl-view--pause button{flex:1;flex-direction:row;gap:6px;min-height:38px;border-radius:999px}
.pl-mode--pause .pl-mode-t,.pl-view--pause .pl-mode-t{font-size:13px}
@media (min-width:560px){.pl-mode--hdr button,.pl-view--hdr button{flex-direction:row;gap:6px;min-height:34px}.pl-mode--hdr .pl-mode-t,.pl-view--hdr .pl-mode-t{font-size:12px}}
/* the view switch — falling notes or the sheet alone — sits beside that pair; its words are short, so its buttons are narrower */
.pl-view--hdr button{min-width:42px}
@media (max-width:430px){
  .songov.playal .songhdr,.songov.pl-themed .songhdr{padding-left:12px;padding-right:12px}
  .pl-hdr-btns{gap:6px}
  .pl-mode--hdr button,.pl-view--hdr button{padding:2px 4px}
  .pl-pausebtn{padding:0 10px}
  .songov .songhdr .cbtn{padding-left:10px;padding-right:10px}
}
.pl-mode button:focus-visible,.pl-view button:focus-visible,.pl-pausebtn:focus-visible,.pl-link:focus-visible,.pl-toggle:focus-visible,.pl-drillbtn:focus-visible{outline:2px solid var(--pl-cyan);outline-offset:2px}
/* HUD + progress + reading strip */
.songov.playal .songhud{color:var(--pl-dim);background:#0b0620;align-items:center}
.songov.playal .songhud b{color:#fff;font-variant-numeric:tabular-nums}
.songov.playal .songhud small{color:var(--pl-faint)}
.songov.playal .combostat.t1 b{color:#c9f6ff}.songov.playal .combostat.t2 b{color:#8cf0ff}.songov.playal .combostat.t3 b{color:#5ce8ff}.songov.playal .combostat.t4 b{color:#3ce6ff;text-shadow:0 0 12px rgba(60,230,255,.8)}
.songov.playal .ghoststat.ahead{color:#5cf2c8}.songov.playal .ghoststat.behind{color:#ff6b8a}
.songov.playal .songprog{background:#150b33}
.songov.playal .songprog>div{background:linear-gradient(90deg,var(--pl-vio),var(--pl-mag))}
.songov.playal .songstaffwrap{background:#05020f;border-bottom:1px solid rgba(140,70,255,.18)}
/* the sheet view (owner, 2026-09-30): no falling notes. The stage above is the scene and its hit feedback; the staff comes down
   between it and the keyboard, so it sits right on the keys, and is drawn larger (the hook shows fewer bars to match). */
.songov.playal.pl-sheet .songstaffwrap{order:1;padding:0;border-bottom:0;border-top:1px solid rgba(140,70,255,.34)}
.songov.playal.pl-sheet .gpwrap,.songov.playal.pl-sheet .songsrcbar{order:2}
.songov.pl-sheet .songstaffwrap .pastaff{height:134px}
.songov.pl-sheet .songstaffwrap.grand .pastaff{height:210px}
@media (orientation:landscape) and (max-height:500px){.songov.pl-sheet .songstaffwrap .pastaff{height:90px}.songov.pl-sheet .songstaffwrap.grand .pastaff{height:132px}}
/* the note being played is marked by a still glow: a pulse inside the
   sliding music layer would repaint that whole layer every frame */
.songov.playal .pastaff-cur{animation:none;opacity:.85}
.pl-drillstop{min-height:30px;padding:0 10px;border-radius:999px;border:1px solid rgba(255,107,138,.5);background:rgba(255,107,138,.1);color:#ff9fb3;cursor:pointer}
/* the stage and its callouts */
.songov.playal .songjudge.perfect{color:var(--pl-cyan);text-shadow:0 0 16px rgba(60,230,255,.7)}
.songov.playal .songjudge.great{color:#a5f4ff;text-shadow:0 0 12px rgba(60,230,255,.4)}
.songov.playal .songjudge.good{color:#cdbdff}
.songov.playal .songjudge.miss,.songov.playal .songjudge.wrong{color:#ff6b8a;font-size:24px}
.songov.playal .pl-el{display:block;font-size:13px;font-weight:600;letter-spacing:.6px;opacity:.85;margin-top:2px;text-shadow:none}
.songov.playal .songpop{color:#e8e2ff}
.songov.playal .songpop.perfect{color:var(--pl-cyan);text-shadow:0 0 12px rgba(60,230,255,.6)}
.songov.playal .burst i{background:var(--pl-mag);color:var(--pl-mag)}
.songov.playal .burst.combo i{background:var(--pl-cyan);color:var(--pl-cyan)}
.songov.playal .songcount,.songov.playal .songgo{color:#fff;text-shadow:0 0 28px var(--pl-mag)}
.songov.playal .songannounce{color:#fff;text-shadow:0 0 18px var(--pl-vio)}
.songov.playal .songbonus{color:var(--pl-cyan);text-shadow:0 0 14px rgba(60,230,255,.5)}
/* fever: a still glow, not a gradient scrolling across the whole screen
   (that one repainted every frame) */
.songov.playal .feverbg{animation:none;opacity:1;background:radial-gradient(ellipse at 50% 100%,rgba(255,60,210,.22),rgba(140,70,255,.08) 55%,transparent 75%)}
.pl-hands{position:absolute;left:8px;bottom:4%;z-index:4;display:flex;gap:6px;pointer-events:none}
.pl-hands.two{right:8px;justify-content:space-between}
.pl-hands.rt{left:auto;right:8px}   /* a right-hand-only song: the hand on the right of the screen; left-hand-only: on the left (the default) */
.pl-hand{padding:4px 6px;border-radius:14px;background:rgba(10,6,28,.5);border:1.5px solid var(--hc,rgba(140,90,255,.35));box-shadow:0 0 10px -3px var(--hc,transparent)}
.pl-hand{display:flex;flex-direction:column;align-items:center}.pl-hand .fhand{width:112px;height:98px}
.pl-hands.two .pl-hand .fhand{width:92px;height:80px}
.pl-hand-n{font-size:10.5px;font-weight:800;color:var(--hc,#ffd166);letter-spacing:.2px;white-space:nowrap}
@media (orientation:landscape) and (max-height:500px){.pl-hands{bottom:6px}.pl-hand .fhand{width:56px;height:48px}}
/* falling view: the hand picture sits in the TOP corner, under the boss bar. At the bottom it covered the lanes beside it for the
   last second before a bar lands, exactly where the eye needs them. The sheet view (no bars) keeps it at the bottom; a short
   landscape stage has no spare corner, so there it stays put and lets the bars show through. */
.songov.playal:not(.pl-sheet) .pl-hands{bottom:auto;top:46px}
@media (orientation:landscape) and (max-height:500px){.songov.playal:not(.pl-sheet) .pl-hands{top:auto;bottom:6px;opacity:.5}.songov.playal:not(.pl-sheet) .pl-hand-n{display:none}}
.songov.playal .songstage.fever{box-shadow:inset 0 0 70px -12px rgba(255,60,210,.7)}
.songov.playal .feverbadge{text-shadow:0 0 14px var(--pl-mag);animation:none}
/* boss bar: the hit lands on the boss, not in the middle of the notes */
.songov.playal .bosshud.fx-hit .bosshud-face{animation:pl-bosshit .28s ease-out}
.songov.playal .bosshud.fx-attack{animation:pl-bossatk .34s ease-out}
.songov.playal .bosshud.fx-attack.b{animation-name:pl-bossatk2}
.songov.playal .bosshud-fill{width:100%;transition:transform .18s ease}
.songov.playal .bosshud.fx-defeat .bosshud-face{animation:pl-bosshit .5s ease-out}
.bosshud-spark{position:absolute;left:10px;top:50%;width:26px;height:26px;margin-top:-13px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,rgba(255,255,255,.9),rgba(255,60,210,.6) 40%,transparent 70%);animation:pl-spark .3s ease-out forwards}
.bosshud-down{margin-left:6px;font-size:11px;font-weight:800;color:#ffd86b;white-space:nowrap}
.songov.playal .bossfx{display:none}
.pl-intro-hint{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:8;max-width:92%;background:rgba(60,230,255,.14);border:1px solid rgba(60,230,255,.5);color:#dffaff;padding:8px 14px;border-radius:12px;font-family:var(--f-app);font-size:13px;pointer-events:none;text-align:center;animation:pl-bob 1.6s ease-in-out infinite}
/* ready screen */
.songov.playal .songready,.tg .songov.playal .songready{background:rgba(7,3,24,.74);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);gap:12px;padding:16px;overflow-y:auto;justify-content:center}
.pl-title{font-family:var(--f-app);font-size:22px;font-weight:700;color:#fff;text-align:center;text-wrap:balance;max-width:92vw}
.pl-meta{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;font-family:var(--f-app);font-size:13px;color:var(--pl-dim)}
.pl-stars{color:#ffd86b;letter-spacing:2px}
.pl-goal{font-family:var(--f-app);font-size:14.5px;font-weight:600;color:var(--pl-cyan);text-align:center}
.pl-daily{font-family:var(--f-app);font-size:13px;color:#ffd86b;text-align:center}
.pl-kindnote{font-family:var(--f-app);font-size:12px;color:#9ef0c9;text-align:center}
.pl-start{min-width:min(78vw,260px);font-size:17px !important;padding:14px 26px !important}
.songov.playal .songbtn.go,.tg .songov.playal .songbtn.go{background:linear-gradient(90deg,var(--pl-vio),var(--pl-mag));color:#fff;border:0;box-shadow:0 8px 26px -10px var(--pl-mag)}
.songov.playal .songbtn.ghost,.tg .songov.playal .songbtn.ghost{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.16);color:#e8e2ff;box-shadow:none}
.pl-remind{display:block;margin:4px auto 0;text-align:center;max-width:92%}
.pl-link{background:none;border:0;color:var(--pl-dim);font-family:var(--f-app);font-size:13px;padding:8px 10px;cursor:pointer;text-decoration:underline;text-underline-offset:3px;text-decoration-color:rgba(185,176,230,.4)}
.pl-ready-row{display:flex;gap:4px;justify-content:center;flex-wrap:wrap}
.pl-settings{width:min(92vw,440px);background:var(--pl-panel);border:1px solid var(--pl-line);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;text-align:left}
.pl-set-lbl{font-family:var(--f-app);font-size:11px;letter-spacing:.8px;text-transform:uppercase;color:var(--pl-faint)}
.pl-set-row{display:flex;gap:8px;flex-wrap:wrap}
.pl-set-hint{font-family:var(--f-app);font-size:11.5px;color:var(--pl-faint);line-height:1.45}
.pl-toggle{min-height:36px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:var(--pl-dim);font-family:var(--f-app);font-size:13px;cursor:pointer}
.pl-toggle.on{border-color:var(--pl-cyan);color:var(--pl-cyan);background:rgba(60,230,255,.08)}
.songov.playal .songtempobtn,.tg .songov.playal .songtempobtn,.songov.playal .songhandbtn,.tg .songov.playal .songhandbtn{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);color:#cfc6ff;box-shadow:none}
.songov.playal .songtempobtn.on,.tg .songov.playal .songtempobtn.on,.songov.playal .songhandbtn.on,.tg .songov.playal .songhandbtn.on{border-color:var(--pl-cyan);color:var(--pl-cyan);background:rgba(60,230,255,.08);box-shadow:none}
.songov.playal .songsrc,.tg .songov.playal .songsrc,.songov.playal .songsrcbar,.tg .songov.playal .songsrcbar{color:var(--pl-faint);background:#070318}
.songov.playal .setlistpos{color:#d9c8ff}
.pl-introcard{display:flex;flex-direction:column;align-items:center;gap:12px;max-width:360px;text-align:center}
.pl-sub{font-family:var(--f-app);color:#cfc6ff;font-size:14px;line-height:1.5}
.pl-pvp{width:100%;margin-top:4px;padding:12px;border-radius:12px;border:1px solid var(--pl-line);background:rgba(140,70,255,.08);color:var(--pl-ink)}
.pl-code{flex:1;min-width:0;padding:8px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:#0e0826;color:#fff;text-align:center;font-weight:800;letter-spacing:2px}
.pl-roomcode{font-size:28px;font-weight:900;letter-spacing:6px;text-align:center;margin:6px 0;color:#fff}
.pl-muted{margin-top:8px;font-family:var(--f-app);font-size:13px;color:var(--pl-faint)}
/* pause */
.pl-pause{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(7,3,24,.8);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.pl-pause.count{background:rgba(7,3,24,.45)}
.pl-pause-card{display:flex;flex-direction:column;gap:9px;width:min(340px,calc(100% - 32px));max-height:calc(100% - 24px);overflow-y:auto;overscroll-behavior:contain;padding:2px}
.pl-pause-row{display:flex;gap:8px}
.pl-pause-row .songbtn{flex:1}
.songov.playal .pl-pause .songbtn{min-height:46px;padding:10px 12px !important}
/* the ready screen's cover, drawn from the melody */
/* the result's medal row */
.pl-medalrow{display:flex;justify-content:center;gap:12px}
.pl-medalslot{display:flex;flex-direction:column;align-items:center;gap:3px;opacity:.28;filter:grayscale(1)}
.pl-medalslot.on{opacity:1;filter:none}
.pl-medalslot .pl-medal{width:24px;height:24px}
.pl-medalslot small{font-family:var(--f-app);font-size:10.5px;color:var(--pl-dim)}
.pl-medalslot.new{animation:pl-medalin .5s cubic-bezier(.2,1.4,.4,1) both}
@keyframes pl-medalin{0%{opacity:0;transform:scale(.3)}100%{opacity:1;transform:scale(1)}}
/* practice mode (the song waits for the right key) */
.pl-practice-btn{margin-top:2px}
.songov.playal .songhud.pl-practicehud{justify-content:center;color:var(--pl-cyan)}
.pl-practice-done{font-family:var(--f-app);font-size:22px;font-weight:700;color:var(--pl-ink);text-align:center;text-wrap:balance}
.pl-practice-sub{font-family:var(--f-app);font-size:14px;color:var(--pl-dim);text-align:center;max-width:34ch;text-wrap:balance}
/* a song's medal: a coin with a ring, bronze → silver → gold → crown */
.pl-medal{display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px;box-shadow:inset 0 0 0 2px rgba(0,0,0,.18),inset 0 -3px 4px rgba(0,0,0,.18)}
.pl-medal.m1{background:radial-gradient(circle at 35% 30%,#f3c08e,#b8733a 60%,#7a4520)}
.pl-medal.m2{background:radial-gradient(circle at 35% 30%,#ffffff,#c6ccd8 55%,#7d8595)}
.pl-medal.m3{background:radial-gradient(circle at 35% 30%,#fff3b0,#ffc83d 55%,#b8860b)}
.pl-medal.m4{background:radial-gradient(circle at 35% 30%,#fff,#ff9ff0 40%,#8c46ff 80%);box-shadow:0 0 8px rgba(255,60,210,.6),inset 0 0 0 2px rgba(255,255,255,.45)}
.pl-medal-new{display:inline-flex;align-items:center;gap:6px}
.pl-res-pay{display:flex;flex-direction:column;align-items:center;gap:2px;font-family:var(--f-app);font-size:13.5px;color:var(--pl-dim);font-variant-numeric:tabular-nums}
.pl-res-cap{font-size:12px;opacity:.85;text-align:center}
/* a three-way switch (the band's volume) */
.pl-seg{display:flex;align-items:center;gap:6px;min-height:40px;padding:3px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.04)}
.pl-seg-lbl{padding:0 6px 0 10px;color:var(--pl-dim);font-family:var(--f-app);font-size:13px;white-space:nowrap}
.pl-seg button{flex:1;min-height:34px;border-radius:999px;border:0;background:transparent;color:var(--pl-dim);font-family:var(--f-app);font-size:13px;cursor:pointer}
.pl-seg button.on{background:rgba(60,230,255,.16);color:var(--pl-cyan);box-shadow:inset 0 0 0 1px rgba(60,230,255,.5)}
.pl-seg button:focus-visible{outline:2px solid var(--pl-cyan);outline-offset:2px}
.pl-pause-t{font-family:var(--f-app);font-size:20px;font-weight:700;color:#fff;text-align:center;margin-bottom:4px}
.pl-pause-n{font-family:var(--f-app);font-size:84px;font-weight:800;color:#fff;text-shadow:0 0 30px var(--pl-mag);animation:popcount .6s ease-out}
/* keyboard */
.songov.playal .gpwrap{background:#070318;border-top:1px solid var(--pl-line)}
.songov.playal .gpw{background:linear-gradient(180deg,#1b1244,#0e0826);border-color:rgba(140,70,255,.35)}
.songov.playal .gpw span{color:var(--pl-faint)}
.songov.playal .gpw.lit{background:linear-gradient(180deg,rgba(255,255,255,.45),rgba(255,255,255,0) 65%),var(--kc,#27b6db);box-shadow:0 0 18px var(--kc,rgba(60,230,255,.65))}
.songov.playal .gpw.lit span{color:#0a0418}
/* practice: the keys of the chord the song is waiting for breathe (about once a second); a note that went by leaves a brief red on its key */
.songov.playal .gpw.wait,.songov.playal .gpb.wait{animation:pl-keywait 1.15s ease-in-out infinite}
@keyframes pl-keywait{0%,100%{filter:brightness(1)}50%{filter:brightness(1.5) saturate(1.2)}}
.songov.playal .gpw.missk,.songov.playal .gpb.missk{animation:pl-keymiss .33s ease-out}
@keyframes pl-keymiss{0%{box-shadow:inset 0 0 0 100px rgba(255,60,90,.6),0 0 14px rgba(255,60,90,.8)}100%{box-shadow:inset 0 0 0 100px rgba(255,60,90,0),0 0 0 rgba(255,60,90,0)}}
.songov.playal .gpw.pressed{filter:brightness(1.35)}
/* a pressed key sends out a wave of light — a still glow whose opacity and scale animate */
.songov.playal .gpw.pressed::after,.songov.playal .gpb.pressed::after{content:"";position:absolute;left:-30%;right:-30%;top:-18%;height:60%;pointer-events:none;border-radius:50%;background:radial-gradient(closest-side,var(--kc,rgba(140,240,255,.9)),transparent);animation:pl-keywave .38s ease-out forwards}
.songov.playal .gpb{background:#05020f;border-color:#2a1d5c;box-shadow:0 4px 8px rgba(0,0,0,.8)}
.songov.playal .gpb.lit{background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,0) 60%),var(--kc,#ff3cd2);box-shadow:0 0 16px var(--kc,rgba(255,60,210,.75))}
.songov.playal .gpfinger{background:var(--pl-vio)}
/* the keys (owner, 2026-10-01): a light runs along the top of the keys to the key that is due next, in every mode — falling or
   sheet, backing track or metronome. In the sheet view that key is lit neon blue too, the one colour, where a falling gem gives
   each lane its own. The light is one element per lit key (GamePiano runners); its left and right edges are both
   transitioned, and the edge facing the way it goes is the quick one, so it stretches across to the next key and settles
   there. Still when nothing moves; it moves only when the next key changes. */
.songov.playal.pl-sheet .gpw.lit,.songov.playal.pl-sheet .gpb.lit{--kc:var(--pl-run)}
.songov.playal.pl-sheet .gpw.lit{box-shadow:0 0 14px var(--kc),0 0 34px rgba(44,198,255,.5),inset 0 0 12px rgba(255,255,255,.4)}
.songov.playal.pl-sheet .gpb.lit{box-shadow:0 0 12px var(--kc),0 0 26px rgba(44,198,255,.55),inset 0 0 8px rgba(255,255,255,.4)}
.songov.playal .gprun{position:absolute;z-index:7;top:-4px;height:7px;border-radius:4px;pointer-events:none;background:linear-gradient(90deg,rgba(96,214,255,.75),#d9f8ff 26%,#d9f8ff 74%,rgba(96,214,255,.75));box-shadow:0 0 6px 1px #bff0ff,0 0 14px 4px var(--pl-run),0 0 30px 8px rgba(44,198,255,.55);transition:left .26s cubic-bezier(.2,.8,.25,1),right .26s cubic-bezier(.2,.8,.25,1);animation:pl-runin .2s ease-out}
.songov.playal .gprun.fwd{transition:right .12s ease-out,left .3s cubic-bezier(.2,.8,.25,1) .04s}
.songov.playal .gprun.back{transition:left .12s ease-out,right .3s cubic-bezier(.2,.8,.25,1) .04s}
@keyframes pl-runin{from{opacity:0}to{opacity:1}}
/* result screen */
.songov.playal .songresult,.tg .songov.playal .songresult{background:#070318;color:var(--pl-ink);padding:14px 16px calc(20px + env(safe-area-inset-bottom,0px));gap:12px;align-items:stretch;text-align:center}
.songov.playal .songresult>:first-child{margin-top:0}
.songov.playal .songresult>:last-child{margin-bottom:0}
.songov.playal .songresult>*{width:100%;max-width:460px;box-sizing:border-box;align-self:center}
.pl-res-top{display:flex;flex-direction:column;align-items:center;gap:4px}
.songov.playal .pl-bigstars{font-size:46px;letter-spacing:6px;text-shadow:none;animation:none;color:inherit;line-height:1.1}
.pl-bigstars span{display:inline-block;color:#2b2257}
.pl-bigstars span.on{color:#ffd86b;text-shadow:0 0 18px rgba(255,216,107,.7);animation:pl-star .5s cubic-bezier(.2,1.4,.4,1) both}
.pl-res-nums{display:flex;gap:14px;align-items:baseline;justify-content:center;font-family:var(--f-app)}
.pl-res-acc{font-size:34px;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}
.pl-res-score{font-size:14px;color:var(--pl-dim)}
.pl-res-score b{color:#fff;font-variant-numeric:tabular-nums}
.pl-res-tags{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;min-height:4px}
.pl-tag{font-family:var(--f-app);font-size:12px;padding:3px 10px;border-radius:999px;border:1px solid rgba(60,230,255,.45);color:var(--pl-cyan)}
.pl-tag.gold{border-color:rgba(255,216,107,.55);color:#ffd86b}
.pl-res-actions{display:flex;gap:10px}
.pl-res-actions .songbtn{flex:1;font-size:16px !important;padding:14px 10px !important;min-height:52px}
/* 12.2 — end-of-song mood: one optional tap (opt-in; no tap = no record) */
.pl-mood{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;font-family:var(--f-app)}
.pl-mood-q{font-size:13.5px;color:var(--pl-dim)}
.pl-mood-btn{min-height:44px;min-width:96px;padding:10px 14px;border-radius:12px;border:1px solid var(--pl-line);background:var(--pl-panel);color:var(--pl-ink);font-family:var(--f-app);font-size:15px;font-weight:600;cursor:pointer}
.pl-mood-btn:focus-visible{outline:2px solid var(--pl-cyan);outline-offset:2px}
.pl-mood-btn:disabled{opacity:.85;cursor:default}
.pl-mood-thanks{font-size:12.5px;color:var(--pl-faint)}
.pl-coach{background:var(--pl-panel);border:1px solid var(--pl-line);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;text-align:left}
.pl-coach-goal{font-family:var(--f-app);color:var(--pl-cyan);font-weight:600;font-size:14.5px}
.pl-tip{font-family:var(--f-app);font-size:13.5px;color:#e8e2ff;line-height:1.5}
.pl-tip-badge{font-size:10px;letter-spacing:.8px;padding:2px 6px;border-radius:6px;background:rgba(140,70,255,.32);color:#e0d4ff;margin-right:2px}
.pl-drillbtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:44px;border-radius:12px;border:1px solid rgba(255,216,107,.5);background:rgba(255,216,107,.08);color:#ffd86b;font-family:var(--f-app);font-size:14px;font-weight:600;cursor:pointer}
/* the result's ONE advice card: "do this next" (title, one line of why with the run's numbers, one big button), the bar strip and its small lines */
.pl-do{display:flex;flex-direction:column;gap:6px;text-align:left}
.pl-do-hd{font-family:var(--f-app);font-size:12px;font-weight:700;letter-spacing:.4px;color:var(--pl-cyan)}
.pl-do-title{font-family:var(--f-app);font-size:20px;font-weight:800;color:#fff;line-height:1.25}
.pl-do-why{font-family:var(--f-app);font-size:14.5px;color:#e8e2ff;line-height:1.45;font-variant-numeric:tabular-nums}
.songov.playal .pl-do-btn,.tg .songov.playal .pl-do-btn{width:100%;min-height:52px;font-size:16.5px !important;padding:13px 10px !important;margin-top:4px}
.pl-do.k-stretch .pl-do-hd{color:#ffd86b}
.pl-bars-wrap{display:flex;flex-direction:column;gap:5px;direction:ltr}
.pl-bars{display:flex;flex-wrap:wrap;gap:3px}
.pl-bar{flex:1 0 18px;max-width:44px;height:26px;border-radius:6px;border:0;padding:0;background:#2b2257;color:#070318;font-family:var(--f-app);font-size:11px;font-weight:700;cursor:pointer;font-variant-numeric:tabular-nums}
.pl-bars.dense .pl-bar{flex-basis:10px;height:18px;border-radius:4px}
.pl-bar.ok{background:#3fdc8b}.pl-bar.mid{background:#ffd86b}.pl-bar.bad{background:#ff6b8a}
.pl-bar.none{background:#2b2257;cursor:default;opacity:.6}
.pl-bar:focus-visible{outline:2px solid var(--pl-cyan);outline-offset:2px}
.pl-bars-cap{font-family:var(--f-app);font-size:11.5px;color:var(--pl-faint);text-align:left}
[dir="rtl"] .pl-bars-cap{text-align:right;direction:rtl}
.pl-rep-line{font-family:var(--f-app);font-size:13.5px;color:#e8e2ff;line-height:1.45;font-variant-numeric:tabular-nums}
.pl-coach .pl-coach-goal{font-size:12.5px;font-weight:600;opacity:.9}
.pl-more-btn{align-self:center}
.pl-more{display:flex;flex-direction:column;gap:10px}
.songov.playal .songresult-grid{max-width:none;grid-template-columns:repeat(3,1fr)}
.songov.playal .songresult-grid>div{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1)}
.songov.playal .songresult-grid span{color:var(--pl-faint)}
.songov.playal .songresult-grid b{color:#fff;font-variant-numeric:tabular-nums;font-size:16px}
.pl-grades{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;font-family:var(--f-app);font-size:12px}
.pl-grades span{padding:3px 9px;border-radius:8px;background:rgba(255,255,255,.06)}
.pl-grades .g-p{color:var(--pl-cyan)}.pl-grades .g-g{color:#a5f4ff}.pl-grades .g-o{color:#cdbdff}.pl-grades .g-m{color:#ff6b8a}
.songov.playal .drillcard{background:var(--pl-panel);border-color:var(--pl-line)}
.songov.playal .songanalysis{text-align:left}
.songov.playal .concertrecap-songs{color:var(--pl-dim)}
.pl-line{border-color:#06c755 !important;color:#06c755 !important}
.pl-back{align-self:center}
.songov.playal .kshelf-card{background:#120a2e;color:var(--pl-ink)}
/* the song list (app theme): earned stars in gold, level chip, search, lock notice */
.songcard-got{color:var(--muted);letter-spacing:1px}
/* 2026-12-10: find a song by name (behind the Filter button), and the first-time player's one pick */
.songfindrow{display:flex;gap:7px;padding:0 14px 10px}
.songfindrow[hidden]{display:none}
.songfind{flex:1;min-width:0;min-height:38px;padding:0 14px;border-radius:20px;border:1px solid var(--bd2);background:var(--card);color:var(--text);font-family:var(--f-app);font-size:14px;outline:none}
.songfind:focus{border-color:#d97757}
.songstarthere .songcontinue-lbl small{display:block;margin-top:2px;font-size:11.5px;font-weight:500;letter-spacing:0;color:var(--muted)}
.songcard-got.on{color:#e0a800}
html[data-theme="dark"] .songcard-got.on{color:#ffd86b}
.songcard-lv{padding:1px 7px;border-radius:999px;border:1px solid var(--bd2);font-size:11px}
.songlockmsg{margin:6px 0 10px;padding:10px 12px;border-radius:12px;background:var(--card2);border:1px solid var(--bd2);color:var(--text2);font-family:var(--f-app);font-size:13px;line-height:1.45}
@keyframes pl-star{0%{transform:scale(0) rotate(-30deg);opacity:0}70%{transform:scale(1.25) rotate(6deg);opacity:1}100%{transform:scale(1) rotate(0);opacity:1}}
@keyframes pl-bob{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,-5px)}}
@keyframes pl-bosshit{0%{transform:scale(1)}40%{transform:scale(1.35) rotate(-8deg)}100%{transform:scale(1)}}
@keyframes pl-bossatk{0%,100%{transform:translateX(-50%)}25%{transform:translateX(calc(-50% - 5px))}75%{transform:translateX(calc(-50% + 5px))}}
@keyframes pl-keywave{0%{opacity:.9;transform:scale(.6)}100%{opacity:0;transform:scale(1.35)}}
@keyframes pl-bossatk2{0%,100%{transform:translateX(-50%)}25%{transform:translateX(calc(-50% - 5px))}75%{transform:translateX(calc(-50% + 5px))}}
@keyframes pl-spark{0%{transform:scale(.4);opacity:1}100%{transform:scale(1.6);opacity:0}}
/* ── 2026-12-10 · parity round ──
   (1) one meaning per colour on the keys: RED is only ever "the key you pressed was not the note" (.wrongk, with a small cross);
       a note that went by unplayed leaves a pale ring on ITS key ("this was the key"), no longer the same red. */
.songov.playal .gpw.missk,.songov.playal .gpb.missk{animation:pl-keymiss2 .33s ease-out}
@keyframes pl-keymiss2{0%{box-shadow:inset 0 0 0 3px rgba(226,232,255,.95),0 0 12px rgba(226,232,255,.6)}100%{box-shadow:inset 0 0 0 3px rgba(226,232,255,0),0 0 0 rgba(226,232,255,0)}}
.songov.playal .gpw.wrongk,.songov.playal .gpb.wrongk{animation:pl-keywrong .42s ease-out}
.songov.playal .gpw.wrongk::before,.songov.playal .gpb.wrongk::before{content:"✕";position:absolute;left:0;right:0;top:34%;text-align:center;font:800 13px/1 var(--f-app);color:#fff;text-shadow:0 0 6px #ff2d55;pointer-events:none;z-index:8}
@keyframes pl-keywrong{0%,55%{box-shadow:inset 0 0 0 100px rgba(255,45,85,.78),0 0 14px rgba(255,45,85,.9)}100%{box-shadow:inset 0 0 0 100px rgba(255,45,85,0),0 0 0 rgba(255,45,85,0)}}
/* (2) a knowledge tip never floats over the lanes: it is one line under the keyboard for its 2.6 s */
.songov.playal .songsrcbar{position:relative}
.songov.playal .songsrcbar.has-tip .pl-srctxt{visibility:hidden}
.songov.playal .songsrcbar .pl-tipline{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:0 10px;color:#dff6ff;background:#0b1730;font-family:var(--f-app);font-size:12px;font-weight:600;line-height:1.25;text-align:center;overflow:hidden;animation:fadein .25s}
/* (3) the result's one accuracy number, split in two */
.pl-res-split{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;font-family:var(--f-app);font-size:13px;color:var(--pl-dim)}
.pl-res-split span{padding:4px 11px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);white-space:nowrap}
.pl-res-split b{color:#fff;font-weight:700}
/* (4) what the bars carry: four small buttons */
.pl-labels button{font-weight:700;font-variant-numeric:tabular-nums;min-width:38px}
.songov.pl-themed .pl-seg{border:1px solid var(--bd4);background:var(--card2)}
.songov.pl-themed .pl-seg-lbl{color:var(--text2)}
.songov.pl-themed .pl-seg button{color:var(--text2)}
.songov.pl-themed .pl-seg button.on{background:var(--clay-t1);color:var(--clay-ink);box-shadow:inset 0 0 0 1px var(--clay)}
/* (5) the count-in number: big, but it is a count, not a wall — it sits in the upper half, clear of the hit-line */
.songov.playal .songcount{align-items:flex-start;padding-top:22%;box-sizing:border-box}
/* (6) a phone on its side, falling view: the lanes get the height. The reading strip is hidden there (the bars carry the letter
   and the finger; the sheet view keeps its staff and is the place to read), the header, the HUD and the source line are
   slimmer, and the hand picture moves to the top corner, small, so nothing sits on the hit-line. */
@media (orientation:landscape) and (max-height:520px){
  .songov.playal:not(.pl-sheet) .songstaffwrap{display:none}
  .songov.playal .songhdr{padding-top:4px;padding-bottom:4px}
  .songov.playal .songhud{padding-top:3px;padding-bottom:3px}
  .songov.playal .songsrcbar{padding-top:1px;padding-bottom:calc(1px + env(safe-area-inset-bottom,0px));font-size:10px}
  .songov.playal:not(.pl-sheet) .pl-hands{top:6px;bottom:auto;opacity:.9}
  .songov.playal:not(.pl-sheet) .pl-hand{padding:2px 4px;border-radius:10px}
  .songov.playal:not(.pl-sheet) .pl-hand .fhand{width:46px;height:40px}
  .songov.playal .songcount{padding-top:8%;font-size:64px}
}
/* ── 2026-12-10 · graphics pass (CSS and baked bitmaps only: nothing new is drawn per frame) ──
   The keyboard is a real one now: ivory whites and glossy ebony blacks. On the old dark-violet keys the black keys could
   hardly be told from the white ones, which is the one thing a keyboard must show. A lit key is still the hand's colour
   (--kc) from edge to edge; the red felt line where the keys meet the stage is the only ornament. */
.songov.playal .gpwrap{background:#05030f;border-top:0;box-shadow:inset 0 3px 0 #6a1238,inset 0 4px 0 rgba(0,0,0,.6);padding-top:4px}
.songov.playal .gpw{background:linear-gradient(180deg,#c9cbdb 0,#f1f2f9 9%,#fbfbfe 52%,#e6e8f2 84%,#c3c6d8 100%);border-color:#8b8ea6;border-radius:0 0 7px 7px;box-shadow:inset 0 -6px 5px -2px rgba(36,28,90,.3),inset 1px 0 0 rgba(255,255,255,.7),0 3px 5px rgba(0,0,0,.55)}
.songov.playal .gpw span{color:#5a5d7a;font-weight:700}
.songov.playal .gpb{background:linear-gradient(180deg,#34314c 0,#15131f 14%,#07060c 78%,#23202f 100%);border-color:#000;border-radius:0 0 5px 5px;box-shadow:0 4px 6px rgba(0,0,0,.7),inset 0 -5px 3px -1px rgba(255,255,255,.16),inset 1px 0 0 rgba(255,255,255,.1),inset -1px 0 0 rgba(255,255,255,.06)}
.songov.playal .gpw.lit{background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,.05) 60%,rgba(0,0,30,.12)),var(--kc,#27b6db);border-color:rgba(255,255,255,.75);box-shadow:0 0 16px var(--kc,rgba(60,230,255,.65)),inset 0 -6px 6px -2px rgba(0,0,40,.25)}
.songov.playal .gpw.lit span{color:#06122c}
.songov.playal .gpb.lit{background:linear-gradient(180deg,rgba(255,255,255,.4),rgba(255,255,255,0) 60%),var(--kc,#ff3cd2);border-color:rgba(255,255,255,.6);box-shadow:0 0 14px var(--kc,rgba(255,60,210,.75)),inset 0 -4px 3px -1px rgba(0,0,30,.3)}
.songov.playal .gpw.pressed{filter:brightness(.9);transform:translateY(2px)}
.songov.playal .gpw.lit.pressed{filter:brightness(1.12)}
.songov.playal .gpb.pressed{filter:brightness(1.6);transform:translateY(1px)}
@keyframes pl-keywait{0%,100%{filter:brightness(1)}50%{filter:brightness(1.22) saturate(1.25)}}
/* a note that went by: its key greys for a moment, like its bar (red stays the colour of a wrong press) */
@keyframes pl-keymiss2{0%{box-shadow:inset 0 0 0 100px rgba(104,108,138,.62)}100%{box-shadow:inset 0 0 0 100px rgba(104,108,138,0)}}
.songov.playal .gpfinger{background:#fff;color:#0a1030;box-shadow:0 0 0 1.5px rgba(10,16,48,.55),0 1px 3px rgba(0,0,0,.4);font-weight:800}
/* the HUD: three quiet labels and three clear numbers on one glass strip */
.songov.playal .songhud{background:linear-gradient(180deg,#0d0726,#090419);border-bottom:1px solid rgba(140,70,255,.16);font-size:11px;letter-spacing:.7px;text-transform:uppercase}
.songov.playal .songhud b{font-size:17px;letter-spacing:0;margin-left:4px;font-weight:700}
.songov.playal .songhud.pl-practicehud,.songov.playal .songhud.pl-drillhud{text-transform:none;letter-spacing:0;font-size:12.5px}
.songov.playal .songprog{height:4px}
.songov.playal .songprog>div{box-shadow:0 0 8px rgba(255,60,210,.7);border-radius:0 3px 3px 0}
/* the hand picture: a dark card that the bars pass behind */
.songov.playal .pl-hand{background:rgba(8,5,24,.74)}   /* (no backdrop blur: it would be recomputed over the moving canvas every frame) */
/* the count-in number: one clean numeral with a soft halo, no hard magenta shadow */
.songov.playal .songcount{font-weight:800;text-shadow:0 0 18px rgba(60,230,255,.55),0 2px 0 rgba(0,0,30,.5)}
/* the result: the big number is the hero, the two halves sit under it as a pair */
.songov.playal .pl-res-acc{font-size:44px;line-height:1.05;letter-spacing:-.5px;background:linear-gradient(180deg,#fff,#bfeaff);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.songov.playal .pl-coach{box-shadow:0 14px 40px -24px rgba(140,70,255,.9),inset 0 1px 0 rgba(255,255,255,.05)}
.songov.playal .pl-bar{box-shadow:inset 0 -2px 0 rgba(0,0,0,.18)}
@media (orientation:landscape) and (max-height:520px){
  .songov.playal .songhud{font-size:10px}.songov.playal .songhud b{font-size:15px}
}
/* ── the ready screen wears the app's own theme (owner, 2026-09-30) ──
   White in light mode, dark in dark mode; the neon starts with the song. The
   overlay drops .playal here, so none of the neon rules above match and the
   app's own cream/obsidian rules for .songhdr, .songbtn, .songtempobtn and
   .songhandbtn apply again. What is left is the pl- pieces, in the app's
   tokens (--bg --card --text --clay …), so light, dark and every theme follow. */
.songov.pl-themed{--pl-ink:var(--text);--pl-dim:var(--text2);--pl-faint:var(--muted);--pl-panel:var(--card);--pl-line:var(--bd4);--pl-cyan:var(--clay-ink)}
.songov.pl-themed .songhtitle{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.songov.pl-themed .pl-mode,.songov.pl-themed .pl-view{border-color:var(--bd4);background:var(--card)}
.songov.pl-themed .pl-mode button,.songov.pl-themed .pl-view button{color:var(--text2)}
.songov.pl-themed .pl-mode button.on,.songov.pl-themed .pl-view button.on{background:var(--clay-t1);color:var(--clay-ink);box-shadow:inset 0 0 0 1px var(--clay)}
.tg .songov.pl-themed .songready{background:var(--bg);-webkit-backdrop-filter:none;backdrop-filter:none;justify-content:flex-start;gap:10px;padding:12px 16px 0;overflow-y:auto;overscroll-behavior:contain}
.songov.pl-themed .pl-introcard{margin:auto}
.songov.pl-themed .pl-title{color:var(--text)}
.songov.pl-themed .pl-sub{color:var(--text2)}
.songov.pl-themed .pl-stars{color:#e0a800}
.songov.pl-themed .pl-daily{color:#9a6700}
.songov.pl-themed .pl-kindnote{color:#2f7d5b}
html[data-theme="dark"] .songov.pl-themed .pl-stars,html[data-theme="dark"] .songov.pl-themed .pl-daily{color:#ffd86b}
html[data-theme="dark"] .songov.pl-themed .pl-kindnote{color:#8fe3b8}
.songov.pl-themed .setlistpos{color:var(--clay-ink)}
.songov.pl-themed .pl-link{text-decoration-color:var(--bd5)}
.songov.pl-themed .pl-toggle{border:1px solid var(--bd4);background:var(--card2);color:var(--text2)}
.songov.pl-themed .pl-toggle.on{border-color:var(--clay);background:var(--clay-t1);color:var(--clay-ink)}
.songov.pl-themed .pl-toggle:focus-visible,.songov.pl-themed .pl-link:focus-visible,.songov.pl-themed .pl-mode button:focus-visible,.songov.pl-themed .pl-view button:focus-visible{outline-color:var(--clay)}
/* the run's settings: always open, at the very top, kept compact so the song
   and Start still fit under them on a phone */
.songov.pl-themed .pl-settings{box-sizing:border-box;box-shadow:var(--sh1);gap:8px;padding:10px 12px}
.pl-set-line{display:flex;align-items:center;gap:10px}
.pl-set-line .pl-set-lbl{flex:0 0 56px}
.songov.pl-themed .pl-set-line .songtempo{flex:1;min-width:0;gap:6px;flex-wrap:nowrap;justify-content:flex-start}
.songov.pl-themed .pl-set-line .songtempobtn{flex:1;min-height:34px;padding:0 4px}
.songov.pl-themed .pl-set-line .songhands{flex:1;min-width:0;max-width:none;margin:0;gap:6px}
.songov.pl-themed .pl-set-line .songhandbtn{min-height:38px;padding:4px 6px;font-size:13px;border-radius:12px}
.songov.pl-themed .pl-settings .songbtn.ghost{min-height:40px;margin-top:2px !important}
.songov.pl-themed .pl-pvp{background:var(--card2);border:1px solid var(--bd4);color:var(--text)}
.songov.pl-themed .pl-code{background:var(--card);border:1px solid var(--bd5);color:var(--text)}
.songov.pl-themed .pl-roomcode{color:var(--text)}
/* Start (and the practice / preview links) pinned to the bottom edge */
.songov.pl-themed .pl-startbar{position:static;z-index:3;align-self:stretch;margin:0 -16px;padding:16px 16px calc(8px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;gap:0;background:linear-gradient(to bottom,transparent,var(--bg) 16px)}
.pl-startrow{display:flex;gap:0 6px;justify-content:center;flex-wrap:nowrap}
.pl-startrow .pl-link{white-space:nowrap}
/* the ready screen's rarely used settings (loop, the bars' labels, the online duel) behind ONE "More options" button, closed by default (owner 2026-12-10).
   The button shares its row with kind mode, so the folded screen is not a line taller than speed + hands; both are 44 px targets. The region stays in the page while closed
   (the hidden attribute), so the button's aria-controls always names something; display:flex would beat the attribute without the [hidden] rule. */
.pl-set-row--more{align-items:center}
.pl-set-row--more .pl-toggle{min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:6px;text-align:center;line-height:1.2}
.pl-moreopts-btn{margin-inline-start:auto}
.songov.pl-themed .pl-moreopts-btn{background:transparent}
.songov.pl-themed .pl-moreopts-btn[aria-expanded="true"]{border-color:var(--clay);color:var(--clay-ink)}
.pl-moreopts-chev{font-size:11px;line-height:1}
.pl-moreopts{display:flex;flex-direction:column;gap:8px}
.pl-moreopts[hidden]{display:none}
@media (prefers-reduced-motion: reduce){
  .songov.playal .songstage.shake,.songov.playal .bosshud.fx-attack,.songov.playal .bosshud .bosshud-face,.pl-intro-hint,.pl-bigstars span.on{animation:none !important}
  .songov.playal .gpw.pressed::after,.songov.playal .gpb.pressed::after{display:none}
  .songov.playal .gprun,.songov.playal .gprun.fwd,.songov.playal .gprun.back{transition:none;animation:none}
  .songov.playal .gpw.wait,.songov.playal .gpb.wait{animation:none;filter:brightness(1.3)}
  .pl-medalslot.new{animation:none}
}
/* ── 2026-12-12 · the clean look (owner: "more minimal, more modern, LESS cyberpunk; the colours of the main mode — white when the
   app is white, dark when it is dark — clean, elegant, easy to look at and easy to understand"; learners 8 to 20) ──
   The overlay wears .playal .pl-clean during a run and on the result (.pl-night keeps every neon rule above, untouched, for the
   player who chose the night stages). Everything here is the app's own tokens, so light, dark and the purchasable backgrounds
   follow, and the Pathway's card language: one hairline (--bd2), one 16 px radius, one shadow scale (--sh1 / --sh2), ONE filled
   call to action per screen (--clay-btn), the rest quiet. No glow, no gradient text, no full-screen flash; the structure rules
   above (the sheet view's order, the landscape layout, the running light's motion, the tip line) still apply. */
.tg .songov.playal.pl-clean{background:var(--bg);color:var(--text);--pl-ink:var(--text);--pl-dim:var(--text2);--pl-faint:var(--muted);--pl-panel:var(--card);--pl-line:var(--bd2);--pl-cyan:var(--clay-ink);--pl-run:#2cc6ff}
/* the header: the song's name, the two pairs of switches, pause and close — quiet, on the page's own ground */
.tg .songov.playal.pl-clean .songhdr{background:var(--bg);border-bottom:1px solid var(--bd2);color:var(--text)}
.tg .songov.playal.pl-clean .songhtitle{color:var(--text);font-weight:600}
.tg .songov.playal.pl-clean .cbtn{color:var(--text2);background:var(--card);border:1px solid var(--bd4);box-shadow:var(--sh1)}
.tg .songov.playal.pl-clean .pl-pausebtn{border:1px solid var(--bd4);background:var(--card);color:var(--text);box-shadow:var(--sh1)}
.tg .songov.playal.pl-clean .pl-mode,.tg .songov.playal.pl-clean .pl-view{border-color:var(--bd4);background:var(--card)}
.tg .songov.playal.pl-clean .pl-mode button,.tg .songov.playal.pl-clean .pl-view button{color:var(--text2)}
.tg .songov.playal.pl-clean .pl-mode button.on,.tg .songov.playal.pl-clean .pl-view button.on{background:var(--clay-t1);color:var(--clay-ink);box-shadow:inset 0 0 0 1px var(--clay)}
.tg .songov.playal.pl-clean :is(.pl-mode,.pl-view) button:not(.on) .pl-mode-i,.songov.pl-themed :is(.pl-mode,.pl-view) button:not(.on) .pl-mode-i{filter:grayscale(1);opacity:.62}
.tg .songov.playal.pl-clean :is(.pl-mode,.pl-view,.pl-pausebtn,.pl-toggle,.pl-link,.pl-drillbtn,.pl-seg) :focus-visible,.tg .songov.playal.pl-clean .pl-pausebtn:focus-visible,.tg .songov.playal.pl-clean .pl-toggle:focus-visible,.tg .songov.playal.pl-clean .pl-link:focus-visible{outline-color:var(--clay)}
/* the HUD: one calm line — the score, the combo as a small pill, the accuracy; the progress a thin accent line under it */
.tg .songov.playal.pl-clean .songhud{background:var(--bg);color:var(--muted);border-bottom:0;text-transform:none;letter-spacing:0;font-size:12px;justify-content:center;gap:18px;padding-top:6px;padding-bottom:6px}
.tg .songov.playal.pl-clean .songhud b{color:var(--text);font-size:18px;font-weight:700;margin-left:4px;text-shadow:none}
.tg .songov.playal.pl-clean .songhud small{color:var(--muted)}
.tg .songov.playal.pl-clean .combostat{display:inline-flex;align-items:center;gap:2px;padding:1px 10px;border-radius:999px;border:1px solid var(--bd4);background:var(--card);box-shadow:var(--sh1)}
.tg .songov.playal.pl-clean .combostat b{font-size:14px;color:var(--text);text-shadow:none}
.tg .songov.playal.pl-clean .combostat.t2,.tg .songov.playal.pl-clean .combostat.t3,.tg .songov.playal.pl-clean .combostat.t4{border-color:var(--clay-ln);background:var(--clay-t1)}
.tg .songov.playal.pl-clean .combostat.t2 b,.tg .songov.playal.pl-clean .combostat.t3 b,.tg .songov.playal.pl-clean .combostat.t4 b{color:var(--clay-ink);text-shadow:none}
.tg .songov.playal.pl-clean .ghoststat.ahead{color:#2f9e6b}.tg .songov.playal.pl-clean .ghoststat.behind{color:#c4452f}
html[data-theme="dark"] .tg .songov.playal.pl-clean .ghoststat.ahead{color:#4fd39a}html[data-theme="dark"] .tg .songov.playal.pl-clean .ghoststat.behind{color:#ff8a7a}
.tg .songov.playal.pl-clean .setlistpos{color:var(--clay-ink)}
.tg .songov.playal.pl-clean .songhud.pl-practicehud,.tg .songov.playal.pl-clean .songhud.pl-drillhud{color:var(--clay-ink);font-size:13px}
.tg .songov.playal.pl-clean .pl-drillstop{border-color:var(--bd4);background:var(--card);color:var(--clay-ink)}
.tg .songov.playal.pl-clean .songprog{height:3px;background:var(--bd2)}
.tg .songov.playal.pl-clean .songprog>div{background:var(--clay);box-shadow:none;border-radius:0 2px 2px 0}
/* the reading strip: printed music on the app's card (music-engine PlayAlongStaff takes the clean palette) */
.tg .songov.playal.pl-clean .songstaffwrap{background:var(--card);border-bottom:1px solid var(--bd2)}
.tg .songov.playal.pl-clean.pl-sheet .songstaffwrap{border-top:1px solid var(--bd2);border-bottom:0}
/* the stage frame and what is laid over it: small, crisp, never a glow */
.tg .songov.playal.pl-clean .songstage.shake{animation:none}
.tg .songov.playal.pl-clean .feverbg{display:none}
.tg .songov.playal.pl-clean .songstage.fever{box-shadow:inset 0 0 0 2px var(--clay-ln)}
.tg .songov.playal.pl-clean .feverbadge{top:10px;left:10px;transform:none;padding:3px 10px;border-radius:999px;background:var(--clay-btn,var(--clay));color:#fff;font-size:12px;font-weight:700;letter-spacing:.02em;text-shadow:none;animation:none;box-shadow:var(--sh1)}
.tg .songov.playal.pl-clean .songcount{color:var(--text);opacity:.85;font-size:76px;font-weight:700;text-shadow:none}
.tg .songov.playal.pl-clean .songgo{color:var(--clay-ink);font-size:44px;font-weight:700;text-shadow:none}
.tg .songov.playal.pl-clean :is(.songannounce,.songbonus){left:0;right:0;margin:0 auto;width:max-content;max-width:86%;padding:6px 14px;border-radius:999px;background:var(--card);border:1px solid var(--bd2);box-shadow:var(--sh2);font-size:15px;font-weight:700;letter-spacing:0;text-shadow:none;text-align:center;animation:pl-calmin 1.1s ease-out forwards}
.tg .songov.playal.pl-clean .songannounce{color:var(--text);top:max(30%,128px)}   /* under the judgement and the points (top centre), never on them */
.tg .songov.playal.pl-clean .songbonus{color:var(--clay-ink);top:max(40%,172px)}
@keyframes pl-calmin{0%{opacity:0;transform:translateY(6px)}15%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0}}
.tg .songov.playal.pl-clean .looprecap{background:rgba(250,249,245,.9)}
html[data-theme="dark"] .tg .songov.playal.pl-clean .looprecap{background:rgba(13,13,12,.88)}
.tg .songov.playal.pl-clean .looprecap-stars{color:#e0a800;text-shadow:none}
html[data-theme="dark"] .tg .songov.playal.pl-clean .looprecap-stars{color:#ffd86b}
.tg .songov.playal.pl-clean .looprecap-row{color:var(--text)}.tg .songov.playal.pl-clean .looprecap-next{color:var(--text2)}
.tg .songov.playal.pl-clean .pl-hand{background:var(--card);border:1.5px solid var(--hc,var(--bd4));box-shadow:var(--sh1)}
.tg .songov.playal.pl-clean .pl-hand-n{color:var(--text2)}
.tg .songov.playal.pl-clean .pl-intro-hint{background:var(--card);border:1px solid var(--clay-ln);color:var(--text);box-shadow:var(--sh2)}
.tg .songov.playal.pl-clean .bosshud{background:var(--card);border:1px solid var(--bd2);box-shadow:var(--sh1);-webkit-backdrop-filter:none;backdrop-filter:none}
.tg .songov.playal.pl-clean .bosshud-face{filter:none}
.tg .songov.playal.pl-clean .bosshud-track{background:var(--bd2)}
.tg .songov.playal.pl-clean .bosshud-fill{background:var(--clay)}.tg .songov.playal.pl-clean .bosshud-fill.low{background:#d0453a}
.tg .songov.playal.pl-clean .bosshud-pct{color:var(--text2)}
.tg .songov.playal.pl-clean .bosshud-spark{display:none}
.tg .songov.playal.pl-clean .bosshud-down{color:var(--clay-ink)}
.tg .songov.playal.pl-clean .songsrcbar{background:var(--bg);color:var(--muted)}
.tg .songov.playal.pl-clean .songsrcbar .pl-tipline{background:var(--card2);color:var(--text);border-top:1px solid var(--bd2)}
/* the keyboard: a real one in the app's tones — the lit key is the hand's colour (the same shade as the bar falling to it), the
   running light a solid blue bar (no glow; its motion is the rule above), a pressed key just sinks */
.tg .songov.playal.pl-clean .gpwrap{background:var(--card2);border-top:1px solid var(--bd2);box-shadow:none;padding-top:3px}
.tg .songov.playal.pl-clean .gpw{background:#fff;border:1px solid rgba(20,20,19,.16);border-top:0;border-radius:0 0 7px 7px;box-shadow:inset 0 -3px 0 rgba(20,20,19,.06),0 1px 2px rgba(20,20,19,.12)}
.tg .songov.playal.pl-clean .gpw span{color:#8a867c;font-weight:600}
.tg .songov.playal.pl-clean .gpb{background:linear-gradient(180deg,#3a3733,#1d1b19);border:1px solid #141413;border-radius:0 0 5px 5px;box-shadow:0 2px 3px rgba(20,20,19,.3)}
html[data-theme="dark"] .tg .songov.playal.pl-clean .gpwrap{background:var(--card)}
/* :not(.lit) — with the html[data-theme] attribute these two outweigh the ".lit" rules below, and the lit key lost its hand colour in dark mode */
html[data-theme="dark"] .tg .songov.playal.pl-clean .gpw:not(.lit){background:#ecebe6;border-color:rgba(0,0,0,.55);box-shadow:inset 0 -3px 0 rgba(0,0,0,.1)}
html[data-theme="dark"] .tg .songov.playal.pl-clean .gpw span{color:#6e6a60}
html[data-theme="dark"] .tg .songov.playal.pl-clean .gpb:not(.lit){background:linear-gradient(180deg,#2a2825,#0b0b0a);border-color:#000;box-shadow:0 2px 3px rgba(0,0,0,.6)}
.tg .songov.playal.pl-clean .gpw.lit{background:var(--kc,var(--clay));border-color:transparent;box-shadow:inset 0 -4px 0 rgba(0,0,0,.16)}
.tg .songov.playal.pl-clean .gpw.lit span{color:#fff}
html[data-theme="dark"] .tg .songov.playal.pl-clean .gpw.lit span{color:#0b1620}
.tg .songov.playal.pl-clean .gpb.lit{background:var(--kc,var(--clay));border-color:transparent;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2)}
.tg .songov.playal.pl-clean.pl-sheet .gpw.lit,.tg .songov.playal.pl-clean.pl-sheet .gpb.lit{box-shadow:inset 0 -4px 0 rgba(0,0,0,.16)}
.tg .songov.playal.pl-clean.pl-sheet .gpw.lit span{color:#0b1620}
.tg .songov.playal.pl-clean .gpw.pressed{filter:brightness(.95);transform:translateY(1px)}
.tg .songov.playal.pl-clean .gpw.lit.pressed{filter:brightness(.96)}
.tg .songov.playal.pl-clean .gpb.pressed{filter:brightness(1.25);transform:translateY(1px)}
.tg .songov.playal.pl-clean .gpw.pressed::after,.tg .songov.playal.pl-clean .gpb.pressed::after{display:none}
.tg .songov.playal.pl-clean .gpfinger{background:#fff;color:#141413;box-shadow:0 0 0 1px rgba(20,20,19,.25),0 1px 2px rgba(20,20,19,.25)}
.tg .songov.playal.pl-clean .gprun{top:-3px;height:5px;border-radius:3px;background:var(--pl-run);box-shadow:0 1px 2px rgba(20,20,19,.25);animation:none}
.tg .songov.playal.pl-clean .gpw.wrongk::before,.tg .songov.playal.pl-clean .gpb.wrongk::before{text-shadow:none}
/* a key skin the player bought still colours the lit key (the strip / badge rule of 2026-12-11, app-css.ts): with a skin other
   than the basic one the lit key takes the skin's colour and the hand moves to a strip along its front edge (and the finger badge) */
body[data-skin="sunset"] .songov.pl-clean{--pl-skin:#ff7a3d}body[data-skin="neon"] .songov.pl-clean{--pl-skin:#06ffa5}body[data-skin="candy"] .songov.pl-clean{--pl-skin:#ff76d8}
body[data-skin="gold"] .songov.pl-clean{--pl-skin:#ffd23f}body[data-skin="ocean"] .songov.pl-clean{--pl-skin:#00d4ff}body[data-skin="ice"] .songov.pl-clean{--pl-skin:#a5f3fc}
body[data-skin="fire"] .songov.pl-clean{--pl-skin:#ff6b35}body[data-skin="galaxy"] .songov.pl-clean{--pl-skin:#a855f7}body[data-skin="jade"] .songov.pl-clean{--pl-skin:#3ddc84}
body[data-skin="magma"] .songov.pl-clean{--pl-skin:#ff5a1a}body[data-skin="keysakura"] .songov.pl-clean{--pl-skin:#ff8fc0}body[data-skin="void"] .songov.pl-clean{--pl-skin:#a86bff}
body[data-skin="prism"] .songov.pl-clean{--pl-skin:linear-gradient(180deg,#ff5252,#ffd23f,#06ffa5,#00d4ff,#a855f7,#ff76d8)}
body[data-skin]:not([data-skin="aqua"]) .tg .songov.playal.pl-clean:not(.pl-sheet) :is(.gpw,.gpb).lit{background:var(--pl-skin,var(--kc));box-shadow:inset 0 -8px 0 var(--kc)}
body[data-skin]:not([data-skin="aqua"]) .tg .songov.playal.pl-clean:not(.pl-sheet) .gpw.lit span{color:rgba(0,0,0,.62);margin-bottom:6px}
body[data-skin]:not([data-skin="aqua"]) .tg .songov.playal.pl-clean:not(.pl-sheet) :is(.gpw,.gpb).lit .gpfinger{background:var(--kc);color:#fff}
/* the pause sheet: one card on a light (or dark) veil, Resume the one filled button */
.tg .songov.playal.pl-clean .pl-pause{background:rgba(250,249,245,.86);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
html[data-theme="dark"] .tg .songov.playal.pl-clean .pl-pause{background:rgba(13,13,12,.84)}
.tg .songov.playal.pl-clean .pl-pause.count{background:rgba(250,249,245,.35);-webkit-backdrop-filter:none;backdrop-filter:none}
html[data-theme="dark"] .tg .songov.playal.pl-clean .pl-pause.count{background:rgba(13,13,12,.35)}
.tg .songov.playal.pl-clean .pl-pause-card{box-sizing:border-box;padding:16px;border-radius:16px;background:var(--card);border:1px solid var(--bd2);box-shadow:var(--sh2)}
.tg .songov.playal.pl-clean .pl-pause-t{color:var(--text);font-weight:600}
.tg .songov.playal.pl-clean .pl-pause-n{color:var(--text);text-shadow:none;font-weight:700}
/* buttons: the app's own — the filled terracotta for the one thing to do, quiet cards for the rest */
.tg .songov.playal.pl-clean .songbtn.go{background:var(--clay-btn);color:#fff;border:0;box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 6px 16px -10px rgba(185,83,47,.9)}
.tg .songov.playal.pl-clean .songbtn.ghost{background:var(--card);border:1px solid var(--bd4);color:var(--text2);box-shadow:var(--sh1)}
.tg .songov.playal.pl-clean .pl-seg{border:1px solid var(--bd4);background:var(--card2)}
.tg .songov.playal.pl-clean .pl-seg-lbl{color:var(--text2)}
.tg .songov.playal.pl-clean .pl-seg button{color:var(--text2)}
.tg .songov.playal.pl-clean .pl-seg button.on{background:var(--card);color:var(--clay-ink);box-shadow:inset 0 0 0 1px var(--clay),var(--sh1)}
.tg .songov.playal.pl-clean .pl-toggle{border:1px solid var(--bd4);background:var(--card2);color:var(--text2)}
.tg .songov.playal.pl-clean .pl-toggle.on{border-color:var(--clay);background:var(--clay-t1);color:var(--clay-ink)}
.tg .songov.playal.pl-clean .pl-link{color:var(--text2);text-decoration-color:var(--bd5)}
/* the result: the stars and the one big number first, then ONE "do this next" card (a Pathway card) with the one filled button */
.tg .songov.playal.pl-clean .songresult{background:var(--bg);color:var(--text)}
.tg .songov.playal.pl-clean .pl-bigstars span{color:rgba(20,20,19,.14)}
html[data-theme="dark"] .tg .songov.playal.pl-clean .pl-bigstars span{color:rgba(250,249,245,.16)}
.tg .songov.playal.pl-clean .pl-bigstars span.on{color:#e0a800;text-shadow:none}
html[data-theme="dark"] .tg .songov.playal.pl-clean .pl-bigstars span.on{color:#ffd86b}
.tg .songov.playal.pl-clean .pl-res-acc{background:none;-webkit-background-clip:border-box;background-clip:border-box;-webkit-text-fill-color:currentColor;color:var(--text)}
.tg .songov.playal.pl-clean .pl-res-score{color:var(--muted)}.tg .songov.playal.pl-clean .pl-res-score b{color:var(--text)}
.tg .songov.playal.pl-clean .pl-res-split{color:var(--text2)}
.tg .songov.playal.pl-clean .pl-res-split span{background:var(--card);border:1px solid var(--bd2);box-shadow:var(--sh1)}
.tg .songov.playal.pl-clean .pl-res-split b{color:var(--text)}
.tg .songov.playal.pl-clean .pl-tag{border-color:var(--bd4);color:var(--text2);background:var(--card)}
.tg .songov.playal.pl-clean .pl-tag.gold{border-color:rgba(224,168,0,.5);color:#8a5c00;background:rgba(255,216,107,.12)}
html[data-theme="dark"] .tg .songov.playal.pl-clean .pl-tag.gold{color:#ffd86b}
.tg .songov.playal.pl-clean .pl-medalslot small{color:var(--muted)}
.tg .songov.playal.pl-clean .pl-medal.m4{box-shadow:inset 0 0 0 2px rgba(255,255,255,.45)}
.tg .songov.playal.pl-clean .pl-res-pay{color:var(--text2)}
.tg .songov.playal.pl-clean .pl-coach{background:var(--card);border:1px solid var(--bd2);border-radius:16px;box-shadow:var(--sh1)}
.tg .songov.playal.pl-clean .pl-do-hd{color:var(--clay-ink)}.tg .songov.playal.pl-clean .pl-do.k-stretch .pl-do-hd{color:#8a5c00}
html[data-theme="dark"] .tg .songov.playal.pl-clean .pl-do.k-stretch .pl-do-hd{color:#ffd86b}
.tg .songov.playal.pl-clean .pl-do-title{color:var(--text)}
.tg .songov.playal.pl-clean .pl-do-why{color:var(--text2)}
.tg .songov.playal.pl-clean .songbtn.go.pl-drillbtn{background:var(--clay-btn);color:#fff;border:0}
.tg .songov.playal.pl-clean .pl-drillbtn:not(.songbtn){border-color:var(--bd4);background:var(--card2);color:var(--clay-ink)}
.tg .songov.playal.pl-clean .pl-bar{background:var(--card3);color:#fff;box-shadow:none}
.tg .songov.playal.pl-clean .pl-bar.ok{background:#2f9e6b}.tg .songov.playal.pl-clean .pl-bar.mid{background:#e0a800;color:#141413}.tg .songov.playal.pl-clean .pl-bar.bad{background:#d0453a}
.tg .songov.playal.pl-clean .pl-bar.none{background:var(--card3)}
.tg .songov.playal.pl-clean .pl-bars-cap{color:var(--muted)}
.tg .songov.playal.pl-clean .pl-rep-line{color:var(--text2)}
.tg .songov.playal.pl-clean .pl-coach .pl-coach-goal,.tg .songov.playal.pl-clean .pl-coach-goal{color:var(--clay-ink)}
.tg .songov.playal.pl-clean .pl-tip{color:var(--text2)}.tg .songov.playal.pl-clean .pl-tip-badge{background:var(--clay-t2);color:var(--clay-ink)}
.tg .songov.playal.pl-clean .pl-mood-q{color:var(--text2)}
.tg .songov.playal.pl-clean .pl-mood-btn{border:1px solid var(--bd4);background:var(--card);color:var(--text);box-shadow:var(--sh1)}
.tg .songov.playal.pl-clean .pl-mood-thanks{color:var(--muted)}
.tg .songov.playal.pl-clean .songresult-grid>div{background:var(--card);border:1px solid var(--bd2)}
.tg .songov.playal.pl-clean .songresult-grid span{color:var(--muted)}.tg .songov.playal.pl-clean .songresult-grid b{color:var(--text)}
.tg .songov.playal.pl-clean .pl-grades span{background:var(--card2)}
.tg .songov.playal.pl-clean .pl-grades .g-p{color:var(--clay-ink)}.tg .songov.playal.pl-clean .pl-grades .g-g{color:#0e6d9a}.tg .songov.playal.pl-clean .pl-grades .g-o{color:var(--text2)}.tg .songov.playal.pl-clean .pl-grades .g-m{color:#c4452f}
html[data-theme="dark"] .tg .songov.playal.pl-clean .pl-grades .g-g{color:#7fd3ff}html[data-theme="dark"] .tg .songov.playal.pl-clean .pl-grades .g-m{color:#ff8a7a}
.tg .songov.playal.pl-clean .drillcard{background:var(--card);border:1px solid var(--bd2)}
.tg .songov.playal.pl-clean .drillcard-title,.tg .songov.playal.pl-clean .drillseg-num{color:var(--clay-ink)}
.tg .songov.playal.pl-clean .drillseg{background:var(--card2);border-color:var(--bd2);color:var(--text)}
.tg .songov.playal.pl-clean .songanalysis{background:var(--card);border:1px solid var(--bd2)}
.tg .songov.playal.pl-clean .concertrecap{background:var(--card);border:1px solid var(--bd2)}.tg .songov.playal.pl-clean .concertrecap-title{color:var(--clay-ink);text-shadow:none}
.tg .songov.playal.pl-clean .pl-pvp{background:var(--card2);border:1px solid var(--bd4);color:var(--text)}
.tg .songov.playal.pl-clean .pl-code{background:var(--card);border:1px solid var(--bd5);color:var(--text)}
.tg .songov.playal.pl-clean .pl-roomcode{color:var(--text)}.tg .songov.playal.pl-clean .pl-muted{color:var(--muted)}
.tg .songov.playal.pl-clean .kshelf-card{background:var(--card);color:var(--text)}
.tg .songov.playal.pl-clean .pl-practice-done{color:var(--text)}.tg .songov.playal.pl-clean .pl-practice-sub{color:var(--text2)}
/* the song list in the Pathway's card language (PW2, app-css.ts): one hairline, one 16 px radius, one shadow scale (--sh1 at rest,
   --sh2 raised), the icon in a 12 px tile */
.tg .songpage .songcard{border-radius:16px;border:1px solid var(--bd2)}
.tg .songpage .songcard:hover{border-color:var(--clay-ln);box-shadow:var(--sh2)}
.tg .songpage .songcard-ic{border-radius:12px}
/* the ready screen's stage switch (More options): the same segmented control as the others */
.songov.pl-themed .pl-lookseg button{min-height:38px}
@media (prefers-reduced-motion: reduce){.tg .songov.playal.pl-clean :is(.songannounce,.songbonus){animation:none}}
/* the pause card's two switches: a long label (Thai "เพลงประกอบ (Backing Track)") wraps inside its button instead of running out of it */
.pl-mode--pause button,.pl-view--pause button{min-width:0}
.pl-mode--pause .pl-mode-t,.pl-view--pause .pl-mode-t{white-space:normal;line-height:1.15;text-align:center}
`;
