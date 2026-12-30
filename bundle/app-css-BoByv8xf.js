const b=""+new URL("ibmplexmono-latin-300-BRS-C4KA.woff2",import.meta.url).href,m=""+new URL("ibmplexmono-latin-400-DMJ8VG8y.woff2",import.meta.url).href,u=""+new URL("prompt-thai-200-oRSxJNE_.woff2",import.meta.url).href,v=""+new URL("prompt-latin-200-Bf6TI4Px.woff2",import.meta.url).href,w=""+new URL("prompt-thai-300-qs9oCq2b.woff2",import.meta.url).href,y=""+new URL("prompt-latin-300-CW7rmI5T.woff2",import.meta.url).href,k=""+new URL("prompt-thai-400-BrkKv8cO.woff2",import.meta.url).href,z=""+new URL("prompt-latin-400-BQ9zjSN8.woff2",import.meta.url).href,d=(t,n,e,o)=>`@font-face{font-family:"${t}";font-style:normal;font-weight:${n};font-display:swap;src:url(${e}) format("woff2");unicode-range:${o}}`,j=[d("IBM Plex Mono",300,b,"U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"),d("IBM Plex Mono",400,m,"U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"),d("Prompt",200,u,"U+02D7, U+0303, U+0331, U+0E01-0E5B, U+200C-200D, U+25CC"),d("Prompt",200,v,"U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"),d("Prompt",300,w,"U+02D7, U+0303, U+0331, U+0E01-0E5B, U+200C-200D, U+25CC"),d("Prompt",300,y,"U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"),d("Prompt",400,k,"U+02D7, U+0303, U+0331, U+0E01-0E5B, U+200C-200D, U+25CC"),d("Prompt",400,z,"U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD")].join(`
`),c=`
.x3,.setcard.shop-full,.charcard,.stgpage,.petpage.x3,.ob3{
  --ob0:#030407;--ob1:#05070b;--ob2:#0a0d13;
  --gl:rgba(13,17,25,.62);--gl2:rgba(20,25,35,.66);--gl3:rgba(9,12,18,.78);
  --glhi:rgba(255,255,255,.055);--hair:rgba(200,215,240,.1);--hair2:rgba(200,215,240,.18);--hair3:rgba(200,215,240,.3);
  --ti1:#eef2f8;--ti2:#aeb8c8;--ti3:#6f7a8c;
  --cy:#39d8ff;--cy2:#8fe6ff;--cys:rgba(57,216,255,.13);
  --vi:#7d5bff;--vi2:#a992ff;--vis:rgba(125,91,255,.15);
  --ice:#dfe8ff;--warn:#ff7d8c;
  --f-ui:"Prompt","Noto Sans Thai","Sukhumvit Set","Leelawadee UI",system-ui,-apple-system,"Segoe UI",sans-serif;
  --f-data:"IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,"Prompt","Noto Sans Thai",monospace;
  /* tracking: generous in Latin, none at all in Thai — spacing Thai letters
     apart pulls the vowels and tone marks off the consonants they sit on */
  --tk1:.06em;--tk2:.14em;--tk3:.22em;
  /* the rarity scale, inside the palette: titanium, cyan, violet, champagne, ice */
  --r-common:#8e98a9;--r-rare:#39d8ff;--r-epic:#8f6dff;--r-legendary:#d8c79f;--r-mythic:#eef2ff;
}
html[lang="th"] .x3,html[lang="th"] .setcard.shop-full,html[lang="th"] .charcard,html[lang="th"] .stgpage,html[lang="th"] .ob3{--tk1:0;--tk2:0;--tk3:0}
html:is([lang="hi"],[lang="ar"]) :is(.x3,.setcard.shop-full,.charcard,.stgpage,.ob3){--tk1:0;--tk2:0;--tk3:0}   /* hi / ar (2026-11-13): tracking pulls Devanagari matras and Arabic joins apart, as it does Thai */
/* the app's own theme tokens, re-pointed at glass so every existing rule in
   these rooms that says var(--card) or var(--text) lands on the new material */
.x3,.petpage.x3,.ob3{
  --bg:#05070b;--card:var(--gl);--card2:var(--gl2);--card3:var(--gl3);--grad1:var(--hair2);
  --text:var(--ti1);--text2:var(--ti2);--muted:var(--ti3);
  --bd1:var(--hair);--bd2:var(--hair);--bd3:rgba(200,215,240,.07);--bd4:var(--hair2);--bd5:var(--hair3);--bd6:rgba(200,215,240,.05);
  color-scheme:dark;
}

/* ══════════ the 3D layer ══════════ */
.sp3{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0;background:#030407;contain:strict}
/* the still room, shown instantly and kept for any device that does not get
   the real one: a key light pooled on the floor, a horizon filament, a floor
   grid receding under it, and the two accent washes, faint */
.sp3-bg{position:absolute;inset:0;background:
  radial-gradient(46% 30% at 50% 74%,rgba(223,232,255,.075),transparent 72%),
  radial-gradient(70% 46% at 12% 30%,rgba(57,216,255,.045),transparent 70%),
  radial-gradient(70% 46% at 90% 36%,rgba(125,91,255,.06),transparent 70%),
  linear-gradient(180deg,#05060a 0%,#080a11 46%,#040507 47%,#030406 100%)}
.sp3-bg::before{content:"";position:absolute;left:0;right:0;top:46.5%;height:1px;
  background:linear-gradient(90deg,transparent 4%,rgba(57,216,255,.32) 30%,rgba(223,232,255,.5) 50%,rgba(125,91,255,.32) 70%,transparent 96%)}
.sp3-bg::after{content:"";position:absolute;left:-30%;right:-30%;bottom:0;height:54%;
  background:repeating-linear-gradient(90deg,rgba(170,195,255,.06) 0 1px,transparent 1px 58px),repeating-linear-gradient(0deg,rgba(170,195,255,.05) 0 1px,transparent 1px 44px);
  transform:perspective(380px) rotateX(62deg);transform-origin:50% 100%;
  -webkit-mask-image:linear-gradient(transparent,#000 45%);mask-image:linear-gradient(transparent,#000 45%)}
.sp3-cvw{position:absolute;inset:0;opacity:0;transition:opacity 1.1s cubic-bezier(.2,.7,.2,1)}
.sp3.ready .sp3-cvw{opacity:1}
.sp3-cv{width:100%!important;height:100%!important;display:block}
.sp3-cv canvas{display:block}
@media (prefers-reduced-motion:reduce){.sp3-cvw,.pvphero-fig::before,.pr3 .pr-pet::before,.shopstage-fig::before{transition:none}}

/* ══════════ shared pieces ══════════ */
.x3 .stgback,.x3 .pvpfs{width:34px;height:34px;border-radius:50%;background:var(--gl2);border:1px solid var(--hair2);color:var(--ti1);
  box-shadow:inset 0 1px 0 var(--glhi);font-family:var(--f-ui);font-weight:300}
.x3 .stgback:hover,.x3 .pvpfs:hover{border-color:var(--hair3)}
.x3 .pvpfs.on{border-color:var(--cy);color:var(--cy2);background:var(--cys)}
/* the robot's own summoning sigil gives way to the room's real plinth */
.x3 .ca-base{display:none}
/* until the room is up, and on any device that never gets it, the subject
   still stands on something: the plinth drawn flat — an obsidian disc, its
   titanium lip, one faint inner ring and a contact shadow — handing over to
   the real one as that fades in */
.pvphero-fig::before,.pr3 .pr-pet::before,.shopstage-fig::before{content:"";position:absolute;z-index:-1;left:50%;bottom:var(--pf);
  width:var(--pw);aspect-ratio:4.2/1;transform:translate(-50%,50%);border-radius:50%;pointer-events:none;
  background:radial-gradient(closest-side,rgba(0,0,0,.7),rgba(0,0,0,.3) 44%,transparent 45%),
    radial-gradient(closest-side,transparent 70%,rgba(57,216,255,.2) 71.5%,transparent 73.5%),
    radial-gradient(closest-side,#0e121b,#080a10 96%,transparent 100%);
  box-shadow:inset 0 1px 0 rgba(223,232,255,.24),0 4px 0 -1px #06080d,0 5px 0 -1px rgba(223,232,255,.1),0 20px 30px -10px rgba(0,0,0,.9);
  transition:opacity .9s cubic-bezier(.2,.7,.2,1)}
.sp3.ready~.pvphero-fig::before,.sp3.ready~.pr-pet::before,.sp3.ready~.shopstage-fig::before{opacity:0}
.pvphero-fig{--pw:172%;--pf:1.8%}
.shop-bot .shopstage-fig{--pw:190%;--pf:1.8%}
.pr3 .pr-pet,.shop-pet .shopstage-fig{--pw:98%;--pf:7.05%}

/* ══════════ PvP: every screen ══════════ */
.pvppage.x3{background:#05070b;color:var(--ti1);font-family:var(--f-ui);scrollbar-color:var(--hair2) transparent}
.x3 .pvphdr{background:linear-gradient(180deg,rgba(4,6,10,.9),rgba(4,6,10,.6));border-bottom:1px solid var(--hair);
  -webkit-backdrop-filter:blur(12px) saturate(1.2);backdrop-filter:blur(12px) saturate(1.2)}
.x3 .pvphdr-t{font-family:var(--f-ui);font-weight:300;font-size:15px;letter-spacing:var(--tk1);color:var(--ti1)}
.x3 .pvpscore{font-family:var(--f-data);font-weight:300;color:var(--cy2);letter-spacing:var(--tk1)}
.x3 .pvparena{font-family:var(--f-data);font-weight:300;letter-spacing:var(--tk2);text-transform:uppercase;font-size:9.5px;
  background:var(--gl);border:1px solid var(--hair2);color:var(--ti2)}
.x3 .mdv-cls{background:var(--gl);border:1px solid var(--hair2);color:var(--ti1);font-family:var(--f-ui);font-weight:400;box-shadow:inset 0 1px 0 var(--glhi)}
.x3 .mdv-cls-ic svg{filter:drop-shadow(0 0 4px rgba(57,216,255,.35))}

/* ── the lobby ── */
/* the hero is a window onto the room: the 3D stage fills it, and its lower
   edge dissolves into the page so the glass panels below sit on the same
   darkness the room is made of */
.pvphero{position:relative;height:clamp(320px,56vh,470px);display:flex;align-items:flex-end;justify-content:center;pointer-events:none;overflow:hidden}
.pvphero>.sp3,.pr3>.sp3{position:absolute;inset:0;z-index:0}
.pvphero::after,.pr3::after{content:"";position:absolute;left:0;right:0;bottom:0;height:16%;z-index:1;pointer-events:none;background:linear-gradient(rgba(5,7,11,0),#05070b)}
.pvphero::before,.pr3::before{content:"";position:absolute;left:0;right:0;top:0;height:10%;z-index:1;pointer-events:none;background:linear-gradient(#05070b,rgba(5,7,11,0))}
/* a % margin follows the WIDTH, which pushed the robot's head out of a wide
   hero (tablet, landscape): tie it to the hero's height instead */
.pvphero-fig{position:relative;z-index:2;height:69.7%;margin-bottom:calc(clamp(320px,56vh,470px) * .09);display:flex;align-items:flex-end;justify-content:center}
.pvphero-fig svg.ca{display:block;height:100%;width:auto;filter:drop-shadow(0 22px 20px rgba(0,0,0,.6));
  -webkit-box-reflect:below -6px linear-gradient(transparent 76%,rgba(255,255,255,.13))}
/* ── the squad on the plinth ── the pet stands beside the robot ("both"),
   or alone in its place ("pet"); the art faces left, so it is turned to
   face into the room like the robot does */
.pvphero-pet{position:absolute;z-index:3;left:-72%;bottom:0;height:34%;aspect-ratio:144/156;pointer-events:none;
  transform:scaleX(-1);transform-origin:50% 100%;filter:drop-shadow(0 14px 12px rgba(0,0,0,.45))}
.pvphero-pet svg{display:block;width:100%;height:100%}
.pvphero-pet.solo{position:relative;left:auto;height:62%}
/* ── who fights: robot · pet · both ── */
.x3 .pvpsquad{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 10px}
.x3 .pvpsquad-b{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:64px;padding:10px 6px 9px;
  border-radius:14px;cursor:pointer;color:var(--ti1);font-family:var(--f-ui);font-weight:400;font-size:12.5px}
.x3 .pvpsquad-b b{font-size:21px;line-height:1;font-weight:400;letter-spacing:0}
.x3 .pvpsquad-b.on{border-color:var(--cy);box-shadow:inset 0 0 0 1px var(--cy),0 6px 18px var(--cys)}
.x3 .pvpsquad-b.on span{color:var(--cy)}
.x3 .pvpsquad-b:disabled{opacity:.4;cursor:not-allowed}
.x3 .pvpsquad-b:focus-visible,.x3 .pvppick-b:focus-visible{outline:2px solid var(--cy);outline-offset:2px}
.x3 .pvpsquad-hint{margin:-2px 2px 10px;font-family:var(--f-ui);font-weight:300;font-size:11.5px;color:var(--ti2)}
/* the robots you own first, then the rest (locked, with their price) */
.x3 .pvppick{display:flex;gap:8px;overflow-x:auto;overscroll-behavior-x:contain;padding:2px 2px 10px;margin:0 0 6px;
  scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;scrollbar-width:none}
.x3 .pvppick::-webkit-scrollbar{display:none}
.x3 .pvppick-b{flex:0 0 auto;width:76px;display:flex;flex-direction:column;align-items:center;gap:5px;padding:8px 4px 7px;
  border-radius:12px;cursor:pointer;scroll-snap-align:start}
.x3 .pvppick-av{display:block;width:46px;height:46px}
.x3 .pvppick-av svg{display:block;width:100%;height:100%}
.x3 .pvppick-b i{font-style:normal;font-family:var(--f-ui);font-weight:400;font-size:10px;line-height:1.2;color:var(--ti2);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.x3 .pvppick-b.on{border-color:var(--cy);box-shadow:inset 0 0 0 1px var(--cy)}
.x3 .pvppick-b.on i{color:var(--cy)}
.x3 .pvppick-b.locked .pvppick-av{filter:grayscale(1);opacity:.5}
.x3 .pvppick-b.locked i{color:var(--ti3);font-family:var(--f-data);font-size:9.5px}
.x3 .pvppick.pets .pvppick-av{transform:scaleX(-1)}
.x3 .pvppick-b em{font-style:normal;font-family:var(--f-data);font-weight:300;font-size:9px;color:var(--ti3);margin-top:-3px}
.pvpres-pet{display:block;height:150px;aspect-ratio:144/156;margin:0 auto;transform:scaleX(-1)}
.pvpres-pet svg{display:block;width:100%;height:100%}
.pvpres-pet.win{animation:pvpfpetcheer .7s ease 3}
.pvphero-hud{position:absolute;z-index:3;left:18px;top:22px;display:flex;flex-direction:column;gap:3px;max-width:52%;text-align:left}
/* on a phone the read-out takes the left column and the robot stands right
   of centre, the way a product shot leaves room for its caption */
@media (max-width:560px){.pvphero{justify-content:flex-end;padding-right:9%}.pvphero-hud{max-width:46%}.hx-n{font-size:26px}}
.hx-k{font-family:var(--f-data);font-size:9.5px;font-weight:400;letter-spacing:var(--tk3);text-transform:uppercase;color:var(--cy2);opacity:.85}
.hx-n{font-family:var(--f-ui);font-weight:200;font-size:30px;line-height:1.05;letter-spacing:.01em;color:var(--ti1);text-wrap:balance}
.hx-l{display:block;width:44px;height:1px;margin:7px 0 6px;background:linear-gradient(90deg,var(--cy),transparent)}
.hx-m{display:flex;align-items:baseline;gap:10px;font-family:var(--f-data)}
.hx-m i{font-style:normal;font-size:9px;letter-spacing:var(--tk3);color:var(--ti3);min-width:74px}
.hx-m b{font-weight:400;font-size:11.5px;letter-spacing:var(--tk1);color:var(--ti1);font-variant-numeric:tabular-nums}
.pvplobby3 .pvpbody{position:relative;padding-top:4px}
/* the hero already says who this is */
.pvplobby3 .pvpme-nm,.pvplobby3 .pvpme-rank{display:none}
/* the glass panels */
.x3 .pvprank,.x3 .pvpseason,.x3 .pvpme,.x3 .pvpnote,.x3 .pvpempty,.x3 .pvpghostbar{
  background:linear-gradient(180deg,rgba(18,23,33,.66),rgba(10,13,20,.7));border:1px solid var(--hair);
  box-shadow:inset 0 1px 0 var(--glhi),0 18px 40px -26px rgba(0,0,0,.9);
  -webkit-backdrop-filter:blur(14px) saturate(1.15);backdrop-filter:blur(14px) saturate(1.15)}
.x3 .pvprank{border-radius:14px;box-shadow:inset 0 1px 0 var(--glhi)}
.x3 .pvprank-ic{width:18px;height:18px;border-radius:50%;border:1px solid var(--cc,var(--cy));box-shadow:inset 0 0 0 3px rgba(5,7,11,.9),inset 0 0 0 5px var(--cc,var(--cy));opacity:.9;font-size:0}
.x3 .pvprank-b b{font-family:var(--f-ui);font-weight:400;letter-spacing:var(--tk1);color:var(--ti1)}
.x3 .pvprank-bar{background:rgba(200,215,240,.1);height:2px}
.x3 .pvprank-bar i{background:linear-gradient(90deg,var(--cy),var(--vi2))}
.x3 .pvprank-daily{font-family:var(--f-data);font-weight:300;letter-spacing:var(--tk1);color:var(--ti2)}
.x3 .pvpseason{border-radius:14px}
.x3 .pvpseason b{font-family:var(--f-ui);font-weight:400;color:var(--ti1)}
.x3 .pvpseason i,.x3 .pvpseason em{font-family:var(--f-data);font-weight:300;color:var(--ti2)}
.x3 .pvpseason em.pl{color:var(--cy2)}
.x3 .pvpme{border-radius:16px}
.x3 .pvpme-nm{font-family:var(--f-ui);font-weight:300;font-size:18px;letter-spacing:.02em}
.x3 .pvpme-rank{font-family:var(--f-data);letter-spacing:var(--tk2);color:var(--cy2)}
.x3 .pvpsk-b b{font-family:var(--f-ui);font-weight:400;color:var(--ti1)}
.x3 .pvpsk-b b i{background:rgba(200,215,240,.08);color:var(--ti2);font-family:var(--f-data);letter-spacing:var(--tk1)}
.x3 .pvpsk-b span{color:var(--ti2)}
.x3 .pvpsk-ic svg{filter:drop-shadow(0 0 4px rgba(57,216,255,.3))}
.x3 .pvpme-gear,.x3 .pvpmoves{border-top:1px solid var(--hair)}
.x3 .pvpme-gear span,.x3 .pvpmoves span{font-family:var(--f-data);font-weight:300;color:var(--ti2)}
.x3 .pvpmoves b{font-family:var(--f-data);font-weight:400;letter-spacing:var(--tk2);text-transform:uppercase;font-size:9px;color:var(--ti2)}
.x3 .pvpmoves em{background:transparent;border:1px solid rgba(57,216,255,.35);color:var(--cy2);border-radius:4px}
.x3 .pvpmoves i{color:var(--ti1)}
.x3 .pvpsec-h{margin:22px 2px 10px;font-family:var(--f-data);font-weight:400;font-size:10px;letter-spacing:var(--tk3);text-transform:uppercase;color:var(--ti2);gap:10px}
.x3 .pvpsec-h::before{content:"";width:14px;height:1px;background:var(--cy);flex:none}
.x3 .pvpsec-h::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,var(--hair2),transparent);order:3}
.x3 .pvpsec-n{order:2;font-family:var(--f-data);color:var(--ti1);letter-spacing:var(--tk1)}
.x3 .pvpsec-t{order:4;background:transparent;border:1px solid var(--hair2);color:var(--ti2);border-radius:999px;font-family:var(--f-data);font-size:9px;letter-spacing:var(--tk2);padding:3px 10px}
/* cards you can press: glass tiles with a single hairline of colour */
.x3 .pvptier,.x3 .pvploadout,.x3 .pvpcw,.x3 .pvpfriend,.x3 .pvpsquad-b,.x3 .pvppick-b{
  background:linear-gradient(180deg,rgba(18,23,33,.62),rgba(9,12,19,.7));border:1px solid var(--hair);
  box-shadow:inset 0 1px 0 var(--glhi);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);
  transition:border-color .25s ease,transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .25s ease}
.x3 .pvptier{position:relative;overflow:hidden;border-radius:14px;padding:13px 10px 12px;align-items:flex-start;text-align:left}
.x3 .pvptier::before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:1px;background:var(--tc,var(--hair3));opacity:.9}
.x3 .pvptier:hover{border-color:var(--hair3);transform:translateY(-1px)}
.x3 .pvptier:active{transform:scale(.985)}
.x3 .pvptier b{font-family:var(--f-ui);font-weight:400;font-size:13.5px;letter-spacing:.02em;color:var(--ti1)}
.x3 .pvptier i{font-family:var(--f-ui);font-weight:300;font-size:10.5px;color:var(--ti2)}
.x3 .pvptier span{font-family:var(--f-data);font-weight:300;font-size:9px;letter-spacing:var(--tk1);color:var(--ti3)}
.x3 .pvptier em.pvpbossrule{font-style:normal;font-family:var(--f-ui);font-weight:300;font-size:10px;color:var(--warn)}
/* the ladder: one quiet ramp from titanium through cyan to violet */
.x3 .pvptier.t-novice{--tc:#6f7a8c}.x3 .pvptier.t-rookie{--tc:#8e98a9}.x3 .pvptier.t-cadet{--tc:#8fb8d8}
.x3 .pvptier.t-veteran{--tc:#5fc8f0}.x3 .pvptier.t-ranger{--tc:#39d8ff}.x3 .pvptier.t-ace{--tc:#5ea8ff}
.x3 .pvptier.t-elite{--tc:#7b8cff}.x3 .pvptier.t-warlord{--tc:#8f6dff}.x3 .pvptier.t-overlord{--tc:#a992ff}
.x3 .pvptier.t-legend{--tc:#dfe8ff;box-shadow:inset 0 1px 0 var(--glhi),0 0 0 1px rgba(223,232,255,.12)}
.x3 .pvptier.t-gauntlet,.x3 .pvptier.t-weeklyboss,.x3 .pvptier.t-rival,.x3 .pvptier.t-practice,.x3 .pvptier.t-ghost{background:linear-gradient(180deg,rgba(18,23,33,.62),rgba(9,12,19,.7));border-color:var(--hair)}
.x3 .pvptier.t-gauntlet{--tc:#a992ff}.x3 .pvptier.t-weeklyboss{--tc:#d8c79f}.x3 .pvptier.t-rival{--tc:#8f6dff}
.x3 .pvptier.t-practice{--tc:#39d8ff}.x3 .pvptier.t-ghost{--tc:#aeb8c8}
.x3 .pvptier.off{opacity:.5}
.x3 .pvploadout{border-radius:12px;border-style:solid}
.x3 .pvploadout.empty{border-style:dashed;border-color:var(--hair2);background:rgba(10,13,20,.45)}
.x3 .pvploadout b{font-family:var(--f-ui);font-weight:400}
.x3 .pvploadout.empty b{font-weight:200;font-size:20px;color:var(--ti2)}
.x3 .pvploadout i{font-family:var(--f-ui);font-weight:300;color:var(--ti3)}
.x3 .pvpcw{border-radius:12px}
.x3 .pvpcw.on{border-color:var(--g);box-shadow:inset 0 1px 0 var(--glhi),0 0 0 1px color-mix(in srgb,var(--g) 40%,transparent)}
.x3 .pvpcw-sw{box-shadow:0 0 0 1px rgba(255,255,255,.14),0 0 12px -3px var(--g)}
.x3 .pvpcw b{font-family:var(--f-ui);font-weight:400}
.x3 .pvpcw i{font-family:var(--f-data);font-weight:300;color:var(--ti3)}
.x3 .pvpghostbar{border-radius:12px;padding:8px}
.x3 .pvpghostbar button{background:transparent;border:1px solid var(--hair2);color:var(--ti1);font-family:var(--f-ui);font-weight:300;border-radius:999px}
.x3 .pvpghostbar em{color:var(--cy2)}
.x3 .pvptrial{background:rgba(10,13,20,.5);border:1px solid var(--hair);color:var(--ti2)}
.x3 .pvptrial b{font-family:var(--f-data);font-weight:300;color:var(--ti3)}
.x3 .pvptrial.on{border-color:rgba(57,216,255,.35)}
.x3 .pvptrial.on b,.x3 .pvptrial.on span{color:var(--cy2)}
.x3 .pvpfriend-nm{font-family:var(--f-ui);font-weight:400}
.x3 .pvpfriend-go{font-family:var(--f-data);color:var(--cy2);letter-spacing:var(--tk1)}
.x3 .pvpfriend-av{background:rgba(200,215,240,.06)}
.x3 .pvpnote,.x3 .pvpempty{color:var(--ti2);font-family:var(--f-ui);font-weight:300}

/* ── the fight ── */
.pvpstage.x3s{background:#030407;border:1px solid var(--hair);box-shadow:0 30px 60px -30px #000}
.pvpstage.x3s>.sp3{z-index:0}
/* the CSS floor and the old rim wash are both replaced by the room's own
   light; what stays is a thin cyan-and-violet rim, screened, from each side */
.pvpstage.x3s::after{content:"";position:absolute;inset:0;transform:none;-webkit-mask-image:none;mask-image:none;pointer-events:none;z-index:6;
  mix-blend-mode:screen;background:linear-gradient(100deg,rgba(57,216,255,.1) 0%,rgba(57,216,255,0) 24%,rgba(125,91,255,0) 76%,rgba(125,91,255,.12) 100%)}
.pvpstage.x3s::before{background:radial-gradient(84% 76% at 50% 54%,rgba(0,0,0,0) 46%,rgba(0,0,4,.5) 100%)}
.pvpstage.g3 .pvpfighter::before{opacity:.35}
/* the fighters step up off the bottom edge so the polished floor has room to
   show them reflected — the one thing a mirror floor must do */
.pvpstage.x3s{--pvpfloor:26px}
.pvppage.x3.land .pvpstage.x3s{--pvpfloor:88px}
@media (max-width:360px){.pvpstage.x3s{--pvpfloor:16px}}
.pvpstage.x3s .pvpfighter svg.ca,.pvpstage.x3s .pvppet3-in svg{-webkit-box-reflect:below 1px linear-gradient(transparent 74%,rgba(255,255,255,.16))}
.x3 .pvpfighter svg.ca{filter:drop-shadow(0 10px 10px rgba(0,0,0,.55))}
.x3 .pvphps{background:linear-gradient(180deg,rgba(3,4,7,.78),rgba(3,4,7,0))}
.x3 .pvphp{height:5px;border-radius:0;background:rgba(200,215,240,.08);border:none;box-shadow:none;
  clip-path:polygon(0 0,100% 0,calc(100% - 4px) 100%,0 100%)}
.x3 .pvphp.op{clip-path:polygon(0 0,100% 0,100% 100%,4px 100%)}
.x3 .pvphp i{background:linear-gradient(90deg,#1b9fd6,#39d8ff 70%,#bff2ff)}
.x3 .pvphp.op i{background:linear-gradient(90deg,#c5b3ff,#8f6dff 30%,#5b3fd6)}
.x3 .pvphp u{background:rgba(223,232,255,.55);opacity:1}
.x3 .pvphp-n{font-family:var(--f-data);font-weight:300;font-size:9.5px;letter-spacing:var(--tk1);color:var(--ti2);text-shadow:none}
.x3 .pvppips b{width:10px;height:2px;border-radius:0;background:rgba(200,215,240,.18);border:none}
.x3 .pvppips b.on{background:var(--ice);box-shadow:0 0 6px rgba(223,232,255,.7)}
.x3 .pvpvs{font-family:var(--f-data);color:var(--ti1);text-shadow:none}
.x3 .pvpvs b{font-weight:300;font-size:22px;letter-spacing:.02em}
.x3 .pvpvs b.low{color:var(--warn);text-shadow:0 0 10px rgba(255,125,140,.5)}
.x3 .pvpvs i{font-size:8.5px;letter-spacing:var(--tk3);color:var(--ti3)}
.x3 .pvpwall.l{background:linear-gradient(90deg,rgba(57,216,255,.26),rgba(57,216,255,0))}
.x3 .pvpwall.r{background:linear-gradient(270deg,rgba(125,91,255,.3),rgba(125,91,255,0))}
.x3 .pvpflash{font-family:var(--f-data);font-weight:400;letter-spacing:var(--tk1);text-shadow:0 0 12px currentColor,0 2px 4px #000}
.x3 .pvpflash.dmg{color:#eef2ff}.x3 .pvpflash.crit{color:#8fe6ff;font-size:19px}
.x3 .pvpflash.heal{color:#5fe0ff}.x3 .pvpflash.block,.x3 .pvpflash.miss{color:#aeb8c8}.x3 .pvpflash.buff{color:#a992ff}
.x3 .pvpcombo b{font-family:var(--f-ui);font-weight:200;color:var(--ti1);text-shadow:0 0 18px rgba(57,216,255,.55)}
.x3 .pvpcombo i{font-family:var(--f-data);letter-spacing:var(--tk3);color:var(--cy2)}
.x3 .pvpann b{font-family:var(--f-ui);font-weight:200;letter-spacing:var(--tk2);color:#fff;text-shadow:0 0 24px rgba(57,216,255,.45),0 2px 10px #000}
.x3 .pvpann i{font-family:var(--f-data);font-weight:300;letter-spacing:var(--tk3);color:var(--ti2)}
.x3 .pvpko b{font-family:var(--f-ui);font-weight:200;letter-spacing:var(--tk3)}
.x3 .pvpbanner{font-family:var(--f-data);font-weight:400;letter-spacing:var(--tk2);background:rgba(5,7,11,.72);border:1px solid var(--hair2);color:var(--ti1);
  -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
/* the controls: smoked glass keys, one hairline of colour per action */
.x3 .pvpdir,.x3 .pvpact,.x3 .pvpskbtn,.x3 .pvpopt{background:linear-gradient(180deg,rgba(22,27,38,.78),rgba(10,13,20,.84));
  border:1px solid var(--hair2);color:var(--ti1);box-shadow:inset 0 1px 0 var(--glhi),0 10px 24px -14px #000;font-family:var(--f-ui)}
.x3 .pvpact.punch{border-color:rgba(57,216,255,.55)}
.x3 .pvpact.kick{border-color:rgba(125,91,255,.6)}
.x3 .pvpact.fire,.x3 .pvpact.rocket{border-color:rgba(223,232,255,.34)}
.x3 .pvpdir:active,.x3 .pvpact:active{background:linear-gradient(180deg,rgba(57,216,255,.18),rgba(10,13,20,.9))}
.pvppage.x3.land .pvpdir,.pvppage.x3.land .pvpact,.pvppage.x3.land .pvpskbtn,.pvppage.x3.land .pvpopt{background:linear-gradient(180deg,rgba(22,27,38,.62),rgba(10,13,20,.7))}
.pvppage.x3.land .pvpact.punch,.pvppage.x3.land .pvpact.kick{background:linear-gradient(180deg,rgba(22,27,38,.62),rgba(10,13,20,.7))}
.x3 .pvpq{font-family:var(--f-ui);font-weight:300;color:#fff}
.pvppage.x3.land .pvpq{background:linear-gradient(180deg,rgba(10,13,20,.9),rgba(4,6,10,.94));border:1px solid var(--hair2)}
.x3 .pvpuntimed,.x3 .pvpshot-l{font-family:var(--f-data);font-weight:300;letter-spacing:var(--tk1)}

/* the fight's states, re-lit in the room's two colours: a tell is violet, a
   charge is cyan, and only a real danger (the clock, sudden death, a stagger)
   keeps the one warm warning colour */
.x3 .pvpfighter.tell{filter:drop-shadow(0 0 12px rgba(169,146,255,.85)) brightness(1.08)}
.x3 .pvptell{font-family:var(--f-data);font-weight:400;color:#eef2ff;text-shadow:0 0 14px #8f6dff,0 2px 6px #000}
.x3 .pvpdizzy{color:#dfe8ff;text-shadow:0 0 12px rgba(143,230,255,.8)}
.x3 .pvpguardic{filter:grayscale(1) brightness(1.5)}
.x3 .pvpwave{background:rgba(200,215,240,.08);border:none;height:3px}
.x3 .pvpwave i{background:linear-gradient(90deg,#39d8ff,#8f6dff)}
.x3 .pvpwave-l{font-family:var(--f-data);font-weight:300;letter-spacing:var(--tk1);color:var(--ti2)}
.x3 .pvpbotgauge{background:rgba(200,215,240,.08)}
.x3 .pvpbotgauge i{background:#8f6dff}
.x3 .pvpbotgauge.full i{background:linear-gradient(90deg,#8f6dff,#eef2ff)}
.x3 .pvpstage.od{box-shadow:inset 0 0 0 1px rgba(143,230,255,.55),0 0 26px -8px rgba(57,216,255,.55)}
.x3 .pvpstage.comeback{box-shadow:inset 0 0 0 1px rgba(169,146,255,.6),0 0 30px -10px rgba(125,91,255,.6)}
.x3 .pvpstage.sudden{box-shadow:inset 0 0 0 1px rgba(255,125,140,.55),0 0 30px -10px rgba(255,125,140,.45)}
.x3 .pvpstage.staggered{box-shadow:inset 0 0 0 1px rgba(255,125,140,.5),inset 0 0 60px -10px #000}
.x3 .pvpstagger{font-family:var(--f-data);color:var(--warn);text-shadow:0 0 10px rgba(255,125,140,.6),0 2px 4px #000}
/* the decider used to be burnt in with a colour filter over the whole stage,
   which also forces a live 3D canvas through a filter pass every frame */
.x3 .pvpstage.r3{filter:none;border-color:rgba(125,91,255,.3);box-shadow:inset 0 0 60px -10px #000,inset 0 -40px 60px -40px rgba(125,91,255,.4)}
.x3 .pvpstage.finisher.win .pvpfighter.me{filter:drop-shadow(0 0 20px rgba(57,216,255,.8)) brightness(1.1)}
.x3 .pvpstage.finisher.lose .pvpfighter.op{filter:drop-shadow(0 0 20px rgba(125,91,255,.85)) brightness(1.1)}
.x3 .pvpann.fight b{color:#eef2ff;text-shadow:0 0 26px rgba(57,216,255,.7),0 2px 10px #000}
.x3 .pvpann.ko b{color:#eef2ff;text-shadow:0 0 26px rgba(125,91,255,.8),0 2px 10px #000}
.x3 .pvpann.perfect b,.x3 .pvpann.win b{color:#bff2ff;text-shadow:0 0 26px rgba(57,216,255,.8),0 2px 10px #000}
.x3 .pvpann.lose b{color:var(--ti2)}
.x3 .pvpko b{text-shadow:0 0 30px rgba(57,216,255,.6),0 3px 10px #000}
.x3 .pvpcombo b{text-shadow:0 0 18px rgba(57,216,255,.55),0 2px 6px #000}
.x3 .pvpcombo i{text-shadow:0 1px 3px #000}
.x3 .pvpact.ult{background:linear-gradient(180deg,rgba(40,48,64,.8),rgba(12,15,22,.86));border:1px solid rgba(223,232,255,.55);color:#fff;box-shadow:0 0 18px -6px rgba(223,232,255,.6)}
.x3 .pvpskbtn.ult.on{border-color:rgba(223,232,255,.6);box-shadow:0 0 0 1px rgba(223,232,255,.2)}
.x3 .pvpskbtn b{font-family:var(--f-ui);font-weight:400}
.x3 .pvpskbtn i{font-family:var(--f-data);font-weight:300;color:var(--ti3)}
/* the pad's icons are emoji; drained to titanium they read as engraved
   glyphs instead of stickers, and the key's hairline carries the colour */
.x3 .pvpact>b,.x3 .pvpdir.grd>span:first-child{filter:grayscale(1) brightness(1.6) contrast(.9);font-weight:400}
.x3 .pvpact>i{font-family:var(--f-data);font-style:normal;font-weight:400;letter-spacing:var(--tk1);color:var(--ti2)}
.x3 .pvpgmtr{background:rgba(200,215,240,.1)}
.x3 .pvpgmtr i{background:var(--cy)}
.x3 .pvpdir.grd.on{border-color:rgba(57,216,255,.7);box-shadow:inset 0 0 14px -4px rgba(57,216,255,.6)}
.x3 .pvpdir.grd.spent{border-color:rgba(255,125,140,.45);color:var(--warn)}
.x3 .pvpdir.grd.spent .pvpgmtr i{background:var(--warn)}
.x3 .pvpultq-card{background:linear-gradient(180deg,rgba(14,18,27,.94),rgba(6,8,13,.96));border:1px solid rgba(169,146,255,.55);box-shadow:0 0 40px -12px rgba(125,91,255,.6),0 20px 50px -20px #000}
.x3 .pvpultq-card>b{font-family:var(--f-data);font-weight:400;letter-spacing:var(--tk2);color:#c9bcff}
.x3 .pvpultq-opts button{border:1px solid rgba(169,146,255,.4);background:rgba(125,91,255,.08);color:var(--ti1);font-family:var(--f-ui)}
.x3 .pvpobjstrip{background:rgba(5,7,11,.8);border:1px solid var(--hair2)}
.x3 .pvpobjstrip b{font-family:var(--f-data);font-weight:400;letter-spacing:var(--tk2);color:var(--cy2)}
.x3 .pvpobj.on span,.x3 .pvpobj.on em,.x3 .pvptrial.on span,.x3 .pvpghostbar em{color:var(--cy2)}
.x3 .pvptrial.on{border-color:rgba(57,216,255,.35);background:rgba(57,216,255,.05)}
.x3 .pvpkey{background:linear-gradient(180deg,rgba(28,34,46,.85),rgba(12,15,22,.9));border:1px solid var(--hair2);color:var(--ti1)}
.x3 .pvpkey.right,.x3 .pvpkey.blk.right{background:linear-gradient(180deg,rgba(57,216,255,.5),rgba(20,90,120,.6));color:#fff;box-shadow:0 0 0 1px rgba(143,230,255,.8),0 0 18px -4px rgba(57,216,255,.8)}
.x3 .pvpopt{font-family:var(--f-ui);font-weight:400}
.x3 .pvpbig{background:linear-gradient(180deg,rgba(28,34,46,.8),rgba(12,15,22,.86));border:1px solid rgba(57,216,255,.5);color:var(--ti1);font-family:var(--f-ui);font-weight:400;letter-spacing:var(--tk1)}
.x3 .pvpres.win{border-color:rgba(57,216,255,.4);box-shadow:inset 0 1px 0 var(--glhi),0 0 0 1px rgba(57,216,255,.15)}
.x3 .pvpres-rounds span.on{color:var(--cy2);text-shadow:0 0 12px rgba(57,216,255,.5)}

/* ══════════ the pet sanctuary ══════════ */
.petpage.x3{background:#05070b;color:var(--ti1);font-family:var(--f-ui)}
.petpage.pet3{scrollbar-color:var(--hair2) transparent}
.petpage.hatch.x3{background:radial-gradient(70% 40% at 14% 12%,rgba(57,216,255,.05),transparent 70%),radial-gradient(70% 40% at 88% 18%,rgba(125,91,255,.06),transparent 70%),linear-gradient(180deg,#06080d,#040507 60%)}
.sp3-fixed{display:none}
.x3 .pet-top{background:linear-gradient(180deg,rgba(4,6,10,.9),rgba(4,6,10,.55));border-bottom:1px solid var(--hair);
  -webkit-backdrop-filter:blur(12px) saturate(1.2);backdrop-filter:blur(12px) saturate(1.2)}
.x3 .pet-top>b{font-family:var(--f-ui);font-weight:300;font-size:15px;letter-spacing:var(--tk1)}
.x3 .pet-back{width:34px;height:34px;border-radius:50%;background:var(--gl2);border:1px solid var(--hair2);color:var(--ti1);font-weight:300}
.x3 .pet-coins{font-family:var(--f-data);font-weight:300;color:var(--ti2)}
/* the room: a window onto the sanctuary, not a card */
.pet-room.pr3{height:clamp(330px,54vh,480px);margin:0;border:none;border-radius:0;background:#030407;overflow:hidden}
.pr3 .pr-floor{display:none}
.pr3 .pr-pet{z-index:2;left:50%;bottom:13%;height:64%;width:auto;aspect-ratio:144/156;transform:translateX(-50%);
  filter:drop-shadow(0 18px 18px rgba(0,0,0,.55));touch-action:pan-y;cursor:grab;outline:none;-webkit-tap-highlight-color:transparent;user-select:none}
.pr3 .pr-pet.turning{cursor:grabbing}
.pr3 .pr-pet:active{transform:translateX(-50%)}
.pr3 .pr-pet:focus-visible{outline:1px solid var(--cy);outline-offset:8px;border-radius:14px}
.pr3 .pr-pet.sad{filter:saturate(.55) drop-shadow(0 16px 18px rgba(0,0,0,.6))}
.pr3 .pr-pet>svg{display:block;width:100%;height:100%;-webkit-box-reflect:below -4px linear-gradient(transparent 89%,rgba(255,255,255,.12))}
/* the plinth is real now: the drawing's own floor shadow steps aside */
.pr3 .pr-pet .pa-floor{display:none}
.pr3 .pr-name{position:absolute;left:18px;top:16px;z-index:3;max-width:60%;font-family:var(--f-ui);font-weight:200;font-size:30px;line-height:1.05;color:var(--ti1);text-wrap:balance}
.pr3 .pr-hud{position:absolute;left:18px;top:56px;z-index:3;display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:0;margin:0}
.pr3 .pr-hud::before{content:"";display:block;width:40px;height:1px;margin:2px 0 5px;background:linear-gradient(90deg,var(--cy),transparent)}
.pr3 .pr-hud span{background:none;border:none;padding:0;border-radius:0;font-family:var(--f-data);font-weight:400;font-size:10px;letter-spacing:var(--tk2);color:var(--ti2)}
.pr3 .pr-hud .pi-type{color:var(--cy2)!important}
.pr3 .pr-hud .pi-happy{color:var(--ti1)}
.pr3 .pr-hud .pi-happy.low{background:none;color:var(--warn)!important}
.pr3 .pr-deg{position:absolute;right:18px;bottom:12px;z-index:3;font-family:var(--f-data);font-weight:300;font-size:10px;letter-spacing:var(--tk2);color:var(--ti3);font-variant-numeric:tabular-nums}
.pr3 .pr-deg::before{content:"";display:inline-block;width:26px;height:1px;margin-right:8px;vertical-align:middle;background:var(--hair3)}
/* what you bought for it, projected into the room as a hologram */
.pr3 .pet-scene{z-index:1;height:52%;bottom:9%;opacity:.62;mix-blend-mode:screen;filter:saturate(.35) brightness(1.3) drop-shadow(0 0 6px rgba(57,216,255,.45))}
.pr3 .pr-mess{background:rgba(13,17,25,.6);border:1px solid var(--hair2);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);z-index:4}
.pr3 .pr-hint{top:auto;bottom:4px;background:rgba(5,7,11,.72);border:1px solid var(--hair2);color:var(--ti2);font-family:var(--f-ui);font-weight:300}
.pr3 .pr-fx{z-index:4}
/* the panels below the room */
.pet3 .pet-bond,.pet3 .pet-tray,.pet3 .pet-shop,.pet3 .pet-arena,.pet3 .pet-exped,.pet3 .pet-shopfur,.pet3 .pet-practice,.pet3 .pet-fork,
.x3 .pet-confirm{background:linear-gradient(180deg,rgba(18,23,33,.66),rgba(10,13,20,.72));border:1px solid var(--hair);color:var(--ti1);
  box-shadow:inset 0 1px 0 var(--glhi),0 18px 40px -26px rgba(0,0,0,.9);-webkit-backdrop-filter:blur(14px) saturate(1.15);backdrop-filter:blur(14px) saturate(1.15)}
.pet3 .pet-shopfur,.pet3 .pet-exped,.pet3 .pet-practice,.pet3 .pet-fork{margin:10px 13px}
.pet3 .pet-bond{border-radius:16px}
.pet3 .pb-row b,.pet3 .pt-hdr b,.pet3 .pet-arena b,.pet3 .pet-shopfur>b,.pet3 .pet-exped>b,.pet3 .pet-fork>b{font-family:var(--f-ui);font-weight:400;letter-spacing:var(--tk1);color:var(--ti1)}
.pet3 .pb-row span,.pet3 .pb-sub{font-family:var(--f-data);font-weight:300;color:var(--ti2)}
.pet3 .pb-bar,.pet3 .ps-bar{height:3px;border:none;background:rgba(200,215,240,.1)}
.pet3 .pb-bar i{background:linear-gradient(90deg,#39d8ff,#a992ff)}
.pet3 .ps-bar i{background:linear-gradient(90deg,#1b9fd6,#39d8ff 60%,#a992ff)!important}
.pet3 .ps-row.low .ps-bar i{background:var(--warn)!important}
.pet3 .pet-stats{padding:4px 18px 2px;gap:9px}
.pet3 .ps-nm{font-family:var(--f-ui);font-weight:300;color:var(--ti2)}
.pet3 .ps-row.low .ps-nm{color:var(--warn);font-weight:400}
.pet3 .ps-n{font-family:var(--f-data);font-weight:300;color:var(--ti1)}
.pet3 .pet-acts{padding:4px 13px 14px}
.pet3 .pet-act{position:relative;overflow:hidden;background:linear-gradient(180deg,rgba(22,27,38,.7),rgba(10,13,20,.78));border:1px solid var(--hair2);border-radius:14px;
  box-shadow:inset 0 1px 0 var(--glhi);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.pet3 .pet-act::before{content:"";position:absolute;left:22%;right:22%;top:0;height:1px;background:color-mix(in srgb,var(--ac,#39d8ff) 55%,#aeb8c8)}
.pet3 .pet-act:hover{background:linear-gradient(180deg,rgba(30,36,50,.74),rgba(12,15,23,.8))}
.pet3 .pet-act span{filter:saturate(.35) brightness(1.1)}
.pet3 .pet-act b{font-family:var(--f-ui);font-weight:400}
.pet3 .pet-act u{font-family:var(--f-data);color:var(--ti3)}
.pet3 .pet-why{color:var(--ti3);font-family:var(--f-ui);font-weight:300}
.pet3 .pt-food{background:rgba(16,20,28,.6);border:1px solid var(--hair)}
.pet3 .pt-food.fav{border-color:rgba(216,199,159,.45);background:rgba(216,199,159,.06)}
.pet3 .pt-food em{background:rgba(216,199,159,.9);color:#1d1810}
.pet3 .pt-food b{font-family:var(--f-ui);font-weight:400}
.pet3 .pt-food i,.pet3 .pt-food u{font-family:var(--f-data)}
.pet3 .pt-hdr button{background:var(--gl2);border:1px solid var(--hair2);color:var(--ti1)}
.pet3 .pet-arena{background:linear-gradient(180deg,rgba(18,23,33,.66),rgba(10,13,20,.72))}
.pet3 .pet-arena span{color:var(--ti2);font-weight:300}
.pet3 .pet-arena.off{border-color:rgba(255,125,140,.35)}
.pet3 .pet-arena.off span{color:var(--warn)}
.pet3 .pet-stable{padding:4px 13px 2px}
.pet3 .pet-stall{background:linear-gradient(180deg,rgba(18,23,33,.62),rgba(9,12,19,.7));border:1px solid var(--hair)}
.pet3 .pet-stall b{font-family:var(--f-ui);font-weight:400}
.pet3 .pet-stall i{font-family:var(--f-data)}
.pet3 .pet-stall.on{border-color:rgba(57,216,255,.5);box-shadow:inset 0 0 0 1px rgba(57,216,255,.2)}
.pet3 .pet-stall.on i{color:var(--cy2)}
.pet3 .pet-fur{background:rgba(13,17,25,.6);border:1px solid var(--hair);color:var(--ti1)}
.pet3 .pet-fur b{font-family:var(--f-ui);font-weight:400}
.pet3 .pet-fur i{font-family:var(--f-data);color:var(--ti3)}
.pet3 .pet-fur.own{background:rgba(57,216,255,.06);border-color:rgba(57,216,255,.3)}
.pet3 .pet-exped>i{font-family:var(--f-data);color:var(--cy2)}
.pet3 .pet-exped.done{border-color:rgba(57,216,255,.35)}
.pet3 .pet-exped button{background:rgba(13,17,25,.7);border:1px solid var(--hair2);color:var(--ti1);font-family:var(--f-ui);font-weight:400}
.pet3 .pet-exped-row button b{font-weight:400}
.pet3 .pet-exped-row button i{font-family:var(--f-data);color:var(--ti3)}
.pet3 .pet-practice{color:var(--ti2);font-family:var(--f-ui);font-weight:300}
.pet3 .pet-practice.good{border-color:rgba(57,216,255,.3);color:var(--cy2)}
.pet3 .pet-fork>b{color:var(--ti1)}
.pet3 .pet-fork-opt{background:rgba(13,17,25,.7);border:1px solid rgba(125,91,255,.35);color:var(--ti1)}
.pet3 .pet-fork-opt i{font-family:var(--f-data);color:var(--ti2)}
.x3 .pet-note{background:rgba(9,12,18,.9);border:1px solid var(--hair2);color:var(--ti1);font-family:var(--f-ui);font-weight:300;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.x3 .pet-evo{background:rgba(3,4,7,.86)}
.x3 .pet-evo-in b{font-family:var(--f-ui);font-weight:200;letter-spacing:var(--tk1)}
.x3 .pet-evo-in i{font-family:var(--f-data);color:var(--cy2)}
.x3 .pet-evo-in button{background:transparent;border:1px solid var(--hair3);color:var(--ti1);font-family:var(--f-ui)}
.x3 .pet-evo-art svg{filter:drop-shadow(0 0 26px rgba(57,216,255,.45))}
/* the hatchery */
.x3 .pet-intro{color:var(--ti2);font-weight:300}
.x3 .pet-look{background:var(--gl);border:1px solid var(--hair2);color:var(--ti2);font-family:var(--f-ui);font-weight:400}
.x3 .pet-look.on{border-color:rgba(57,216,255,.55);color:var(--ti1);background:rgba(57,216,255,.08)}
.x3 .pet-look em{font-family:var(--f-data)}
.x3 .pet-card{background:linear-gradient(180deg,rgba(18,23,33,.62),rgba(9,12,19,.7));border:1px solid var(--hair);color:var(--ti1)}
.x3 .pet-card:hover{border-color:var(--hair3)}
.x3 .pet-card.on{border-color:rgba(57,216,255,.6);box-shadow:inset 0 0 0 1px rgba(57,216,255,.25),0 10px 26px -18px rgba(57,216,255,.6)}
.x3 .pet-card>b{font-family:var(--f-ui);font-weight:400}
.x3 .pc-code{font-family:var(--f-data)}
.x3 .pcf-go{background:transparent;border:1px solid rgba(57,216,255,.6);color:var(--ti1);font-family:var(--f-ui);font-weight:400;letter-spacing:var(--tk1)}
.x3 .pcf-name{background:rgba(9,12,18,.8);border:1px solid var(--hair2);color:var(--ti1)}
.x3 .pcf-tags span{background:rgba(200,215,240,.06);border:1px solid var(--hair);color:var(--ti2)}

/* ══════════ the shop · the inspection stage · the character card · the locker ══════════ */
.setov.setov-shop,.setov.setov-ob{background:rgba(2,3,6,.82);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.setcard.shop-full{background:
  radial-gradient(90% 40% at 12% -6%,rgba(57,216,255,.06),transparent 70%),
  radial-gradient(90% 40% at 96% 0%,rgba(125,91,255,.07),transparent 70%),
  linear-gradient(180deg,#07090d,#040507 70%)!important;
  border:1px solid var(--hair2)!important;color:var(--ti1);font-family:var(--f-ui);
  box-shadow:0 40px 90px -30px #000,0 0 0 1px rgba(0,0,0,.6)!important}
.setcard.shop-full .sethdr{background:rgba(4,6,10,.82);border-bottom:1px solid var(--hair);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:var(--ti1)}
.setcard.shop-full .shop-hdr-t{font-family:var(--f-ui);font-weight:300;letter-spacing:var(--tk1);color:var(--ti1);text-shadow:none}
.setcard.shop-full .coinpill,.stgpage .coinpill{background:rgba(216,199,159,.06);border:1px solid rgba(216,199,159,.28);color:#e9dcbd;box-shadow:none;font-family:var(--f-data);font-weight:400}
.setcard.shop-full .coinpill.gempill{background:rgba(169,146,255,.07);border-color:rgba(169,146,255,.35);color:#d3c8ff}
.setcard.shop-full .cbtn{background:transparent;border:1px solid var(--hair2);color:var(--ti2);font-family:var(--f-ui);letter-spacing:var(--tk1)}
.setcard.shop-full .cbtn:hover{border-color:var(--hair3);color:var(--ti1)}
.setcard.shop-full .shopintro{background:rgba(13,17,25,.6);border:1px solid var(--hair2);color:var(--ti2);font-weight:300}
.setcard.shop-full .shop-tabs{background:transparent;border-bottom:1px solid var(--hair)}
.setcard.shop-full .shop-tab{background:rgba(13,17,25,.55);border:1px solid var(--hair);color:var(--ti2);font-family:var(--f-ui);font-weight:400;-webkit-backdrop-filter:none;backdrop-filter:none}
.setcard.shop-full .shop-tab-ic,.setcard.shop-full .shop-subtab>span:first-child{filter:grayscale(1) brightness(1.45)}
.setcard.shop-full .shop-tab:hover{border-color:var(--hair3)}
.setcard.shop-full .shop-tab.on{background:rgba(57,216,255,.07);border-color:rgba(57,216,255,.5);color:var(--ti1);box-shadow:inset 0 -1px 0 var(--cy)}
.setcard.shop-full .shop-tab.gem.on{background:rgba(125,91,255,.08);border-color:rgba(169,146,255,.5);box-shadow:inset 0 -1px 0 var(--vi2)}
.setcard.shop-full .shop-tab-n,.setcard.shop-full .shop-tab.on .shop-tab-n{font-family:var(--f-data);color:var(--ti3);background:transparent}
.setcard.shop-full .shopitem-cls{background:transparent!important;border:1px solid var(--hair2)!important;color:var(--ti2)!important;box-shadow:none!important}
.setcard.shop-full .shop-subtabs{background:transparent;border-bottom:1px solid var(--hair)}
.setcard.shop-full .shop-subtab,.setcard.shop-full .shop-allbtn{background:transparent;border:1px solid var(--hair);color:var(--ti2);font-family:var(--f-ui)}
.setcard.shop-full .shop-subtab.on{border-color:var(--hair3);color:var(--ti1);background:rgba(200,215,240,.06);box-shadow:none}
.setcard.shop-full .shop-body,.setcard.shop-full .setbody{background:transparent}
.setcard.shop-full .shop-summary{font-family:var(--f-data);font-weight:300;color:var(--ti3);border-bottom-color:var(--hair)}
/* the cards: smoked glass, one hairline in the piece's rarity, the piece
   standing on a small lit plinth. On a pointer device the card tips toward
   the cursor and a soft glare crosses the glass with it. */
.setcard.shop-full .shopitem,.stgpage .stgitem{--rc:var(--r-common);position:relative;overflow:hidden;isolation:isolate;
  background:linear-gradient(180deg,rgba(18,23,33,.72),rgba(8,10,16,.88));border:1px solid var(--hair);color:var(--ti1);border-radius:14px;
  box-shadow:inset 0 1px 0 var(--glhi),0 16px 30px -22px #000;
  transform:perspective(700px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  transition:transform .4s cubic-bezier(.2,.8,.2,1),border-color .25s ease,box-shadow .25s ease}
.setcard.shop-full .shopitem::before,.stgpage .stgitem::before{content:"";position:absolute;left:16%;right:16%;top:0;height:1px;z-index:1;
  background:linear-gradient(90deg,transparent,var(--rc),transparent);opacity:.95}
.setcard.shop-full .shopitem::after{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;opacity:0;transition:opacity .35s ease;
  background:radial-gradient(180px 130px at var(--gx,50%) var(--gy,0%),rgba(223,232,255,.11),transparent 70%)}
.setcard.shop-full .shopitem.tilt::after{opacity:1}
.setcard.shop-full .shopitem.tilt{transition:transform .12s linear,border-color .25s ease}
.setcard.shop-full .shopitem>*{position:relative;z-index:1}
.setcard.shop-full .shopitem.rare,.stgpage .stgitem.rare{--rc:var(--r-rare)}
.setcard.shop-full .shopitem.epic,.stgpage .stgitem.epic{--rc:var(--r-epic)}
.setcard.shop-full .shopitem.legendary,.stgpage .stgitem.legendary{--rc:var(--r-legendary)}
.setcard.shop-full .shopitem.mythic,.stgpage .stgitem.mythic{--rc:var(--r-mythic);background:linear-gradient(180deg,rgba(24,27,42,.8),rgba(9,10,18,.9))}
.setcard.shop-full .shopitem.mythic::before,.stgpage .stgitem.mythic::before{background:linear-gradient(90deg,transparent,var(--cy),var(--vi2),transparent)}
.setcard.shop-full .shopitem:hover,.stgpage .stgitem:hover{border-color:var(--hair3)}
.setcard.shop-full .shopitem:active{transform:perspective(700px) scale(.985)}
.setcard.shop-full .shopitem.equipped,.stgpage .stgitem.on{border-color:rgba(57,216,255,.5);box-shadow:inset 0 1px 0 var(--glhi),0 0 0 1px rgba(57,216,255,.16)}
.setcard.shop-full .shopitem-nm,.stgpage .stgitem-nm{font-family:var(--f-ui);font-weight:400;color:var(--ti1)}
.setcard.shop-full .shopitem-desc{color:var(--ti3);font-weight:300}
.setcard.shop-full .shopitem-rare,.stgpage .stgitem-r{font-family:var(--f-data);font-weight:400;font-size:8.5px;letter-spacing:var(--tk2);text-transform:uppercase;color:var(--rc)!important;text-shadow:none}
.setcard.shop-full .shopitem-art,.stgpage .stgitem-art,.setcard.shop-full .petitem-art,.setcard.shop-full .mdlitem-head{position:relative;isolation:isolate}
.setcard.shop-full .shopitem-art::after,.stgpage .stgitem-art::after,.setcard.shop-full .petitem-art::after{content:"";position:absolute;left:14%;right:14%;bottom:-3px;height:9px;border-radius:50%;z-index:-1;
  background:radial-gradient(ellipse at 50% 50%,rgba(223,232,255,.16),rgba(223,232,255,0) 70%)}
.setcard.shop-full .shopitem-art svg,.stgpage .stgitem-art svg{filter:drop-shadow(0 6px 6px rgba(0,0,0,.6))}
.setcard.shop-full .petitem-art svg,.setcard.shop-full .petitem-art .spr{filter:drop-shadow(0 8px 8px rgba(0,0,0,.55))}
.setcard.shop-full .shopitem-tag{margin-top:2px;padding:2px 9px;border-radius:999px;font-family:var(--f-data);font-weight:400;font-size:10px;color:#e9dcbd;background:transparent;border:1px solid rgba(216,199,159,.28)}
.setcard.shop-full .shopitem-tag.gem{color:#d3c8ff;border-color:rgba(169,146,255,.35)}
.setcard.shop-full .shopitem.equipped .shopitem-tag{color:var(--cy2);border-color:rgba(57,216,255,.45)}
.setcard.shop-full .shopitem-up{background:transparent;border:1px solid rgba(57,216,255,.4);color:var(--cy2);font-family:var(--f-data)}
.setcard.shop-full .shopitem-up.poor{background:transparent;border-color:var(--hair);color:var(--ti3)}
.setcard.shop-full .shopitem-up.max{background:transparent;border-color:rgba(216,199,159,.4);color:#e9dcbd}
.setcard.shop-full .shopitem-new{background:rgba(5,7,11,.8);border:1px solid rgba(57,216,255,.7);color:var(--cy2);box-shadow:none;font-family:var(--f-data)}
.setcard.shop-full .shopitem-lv{background:rgba(200,215,240,.1);color:var(--ti1);font-family:var(--f-data)}
.setcard.shop-full .shopitem-lv.max{background:rgba(216,199,159,.16);color:#e9dcbd}
.setcard.shop-full .shopitem.upgraded{box-shadow:inset 0 1px 0 var(--glhi),0 16px 30px -22px #000}
.setcard.shop-full .shopitem-sp,.setcard.shop-full .petitem-bonus,.setcard.shop-full .shopitem-cls{color:var(--ti2);font-weight:300}
.setcard.shop-full .petitem-type{color:var(--cy2)}
.setcard.shop-full .petitem.equipped{border-color:rgba(57,216,255,.5);box-shadow:inset 0 1px 0 var(--glhi),0 0 0 1px rgba(57,216,255,.16)}
.setcard.shop-full .stattrack,.charcard .stattrack{background:rgba(200,215,240,.08)}
.charcard .statval,.setcard.shop-full .statval,.stgpage .statval{color:var(--ti1);text-shadow:none;font-family:var(--f-data)}
/* the four combat stats as four steps of the room's own ramp, cyan to violet */
:is(.setcard.shop-full,.charcard,.ob3,.x3) .stattrack{height:3px;border-radius:0;background:rgba(200,215,240,.08)}
:is(.setcard.shop-full,.charcard,.ob3,.x3) .statrow:nth-child(1) .stattrack i{background:#39d8ff!important}
:is(.setcard.shop-full,.charcard,.ob3,.x3) .statrow:nth-child(2) .stattrack i{background:#8fc4ff!important}
:is(.setcard.shop-full,.charcard,.ob3,.x3) .statrow:nth-child(3) .stattrack i{background:#8f8cff!important}
:is(.setcard.shop-full,.charcard,.ob3,.x3) .statrow:nth-child(4) .stattrack i{background:#b39cff!important}
:is(.setcard.shop-full,.charcard,.ob3,.x3) .statrow:nth-child(n+5) .stattrack i{background:#dfe8ff!important}
.charcard .statlbl,.setcard.shop-full .statlbl{color:var(--ti3)}
@media (hover:none){.setcard.shop-full .shopitem{transform:none}}
@media (prefers-reduced-motion:reduce){.setcard.shop-full .shopitem,.stgpage .stgitem{transition:none;transform:none!important}}

/* the detail sheets: chassis, pet, gear */
.setcard.mdv.ob3{background:linear-gradient(180deg,#07090d,#040507)!important;border:1px solid var(--hair2)!important;color:var(--ti1);font-family:var(--f-ui);
  box-shadow:0 40px 90px -30px #000!important}
.ob3 .mdv-hdr{border-bottom:1px solid var(--hair)}
.ob3 .mdv-ttl{font-family:var(--f-ui);font-weight:300;font-size:17px;color:var(--ti1);letter-spacing:.01em}
.ob3 .mdv-ttl b{font-family:var(--f-data);font-weight:400;font-size:9.5px;letter-spacing:var(--tk2);color:var(--cy2)}
.ob3 .mdv-ttl b.gdv-r{color:var(--rc,var(--ti2))}
.gdv-r.r-common{--rc:var(--r-common)}.gdv-r.r-rare{--rc:var(--r-rare)}.gdv-r.r-epic{--rc:var(--r-epic)}.gdv-r.r-legendary{--rc:var(--r-legendary)}.gdv-r.r-mythic{--rc:var(--r-mythic)}
.gdv-ic{display:block;width:30px;height:30px;flex:none}
.gdv-ic svg{display:block;width:100%;height:100%;filter:drop-shadow(0 3px 4px rgba(0,0,0,.6))}
.ob3 .mdv-cls{background:rgba(13,17,25,.6);border:1px solid var(--hair2);color:var(--ti1);font-family:var(--f-ui);font-weight:400}
.ob3 .mdv-sub{color:var(--ti2);font-weight:300}
.ob3 .mdv-sec{border-top:1px solid var(--hair)}
.ob3 .mdv-sec-h{font-family:var(--f-data);font-weight:400;font-size:10px;letter-spacing:var(--tk2);text-transform:uppercase;color:var(--ti2)}
.ob3 .mdv-sec-h b{font-family:var(--f-data);font-size:15px;font-weight:300;letter-spacing:0;color:var(--ti1)}
.ob3 .mdv-pro{background:transparent;border:1px solid rgba(57,216,255,.4);color:var(--cy2);font-family:var(--f-ui);font-weight:400}
.ob3 .mdv-con{background:transparent;border:1px solid rgba(169,146,255,.35);color:#c9bcff;font-family:var(--f-ui);font-weight:400}
.ob3 .mdv-fair{color:var(--ti3);font-weight:300}
.ob3 .mdv-skill{border-top:1px solid var(--hair)}
.ob3 .mdv-skill-n{font-family:var(--f-ui);font-weight:400;color:var(--ti1)}
.ob3 .mdv-skill-n i{background:rgba(200,215,240,.08);color:var(--ti2);font-family:var(--f-data)}
.ob3 .mdv-skill.t-active .mdv-skill-n i{background:rgba(57,216,255,.1);color:var(--cy2)}
.ob3 .mdv-skill.t-ultimate .mdv-skill-n i{background:rgba(125,91,255,.14);color:#c9bcff}
.ob3 .mdv-skill-d{color:var(--ti2);font-weight:300}
.ob3 .mdv-foot{border-top:1px solid var(--hair)}
.ob3 .mdv-buy{background:linear-gradient(180deg,rgba(28,34,46,.85),rgba(12,15,22,.9));border:1px solid rgba(57,216,255,.55);color:var(--ti1);font-family:var(--f-ui);font-weight:400;letter-spacing:var(--tk1);box-shadow:inset 0 1px 0 var(--glhi)}
.ob3 .mdv-buy:hover{border-color:var(--cy);filter:none}
.ob3 .mdv-buy.poor{background:transparent;border:1px solid var(--hair);color:var(--ti3);box-shadow:none}
.ob3 .mdv-buy.on{background:rgba(57,216,255,.06);border:1px solid rgba(57,216,255,.35);color:var(--cy2);box-shadow:none}
.ob3 .cs-turn{background:rgba(5,7,11,.72);border:1px solid var(--hair2);box-shadow:none}
.ob3 .cs-turn-b{background:rgba(13,17,25,.8);border:1px solid var(--hair2);color:var(--ti1)}
.ob3 .cs-turn-deg{font-family:var(--f-data);color:var(--ti2)}
.pdv-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px solid var(--hair)}
.pdv-row i{font-style:normal;font-family:var(--f-data);font-size:10px;letter-spacing:var(--tk2);color:var(--ti3)}
.pdv-row b{font-family:var(--f-ui);font-weight:400;font-size:13px;color:var(--ti1);text-align:right}
.gdv-delta{display:flex;align-items:center;gap:12px;font-family:var(--f-data);font-size:11px;color:var(--ti2)}
.gdv-delta b{font-weight:400;color:var(--ti1);font-size:14px}
.gdv-delta b.up{color:var(--cy2)}
.gdv-delta b.down{color:#c9bcff}
.gdv-delta i{flex:1;height:1px;background:linear-gradient(90deg,var(--hair3),transparent)}
/* the stage itself */
.shopstage,.mdv-stage.shopstage{position:relative;height:clamp(300px,46vh,420px);border-radius:14px;overflow:hidden;background:#030407;border:1px solid var(--hair);display:block}
.shopstage>.sp3{position:absolute;inset:0;z-index:0;border-radius:inherit}
.shopstage::after{content:"";position:absolute;left:0;right:0;bottom:0;height:14%;z-index:1;pointer-events:none;background:linear-gradient(rgba(3,4,7,0),#030407)}
.shopstage-fig{position:absolute;z-index:2;left:50%;bottom:14%;transform:translateX(-50%);touch-action:pan-y;cursor:grab;outline:none;user-select:none;-webkit-tap-highlight-color:transparent}
.shopstage-fig.turning{cursor:grabbing}
.shopstage-fig:focus-visible{outline:1px solid var(--cy);outline-offset:8px;border-radius:14px}
.shop-pet .shopstage-fig{height:60%;aspect-ratio:144/156}
.shop-bot .shopstage-fig{height:76%;aspect-ratio:160/416}
/* direct child only: the robot carries its gear as nested SVGs, and a rule
   that reaches them blows a crown up to the size of the whole figure */
.shopstage-fig>svg{display:block;width:100%;height:100%;filter:drop-shadow(0 16px 16px rgba(0,0,0,.55));-webkit-box-reflect:below -4px linear-gradient(transparent 88%,rgba(255,255,255,.12))}
.shopstage-fig .pa-floor,.shopstage-fig .ca-base{display:none}
.mdv-stage.shopstage>svg{display:none}
.shopstage-deg{position:absolute;right:14px;bottom:10px;z-index:3;font-family:var(--f-data);font-size:10px;letter-spacing:var(--tk2);color:var(--ti3);font-variant-numeric:tabular-nums}
.shopstage-hint{position:absolute;left:14px;bottom:10px;z-index:3;font-family:var(--f-ui);font-weight:300;font-size:10.5px;color:var(--ti3)}

/* ── the character card (profile) and the item locker: the same materials, drawn in CSS ── */
.charcard{background:radial-gradient(110% 50% at 0% 0%,rgba(57,216,255,.06),transparent 60%),radial-gradient(100% 50% at 100% 0%,rgba(125,91,255,.07),transparent 60%),linear-gradient(180deg,#07090d,#040507)!important;
  border:1px solid var(--hair2);color:var(--ti1);box-shadow:0 20px 44px -26px #000}
.charcard .charcard-hdr{color:var(--ti1);text-shadow:none;font-family:var(--f-ui);font-weight:300;letter-spacing:var(--tk1)}
.charcard .char-modelpill{background:rgba(13,17,25,.6);border:1px solid var(--hair2);color:var(--ti1)}
.charcard .char-modelpill b{color:var(--cy2)}
.charcard .charstage{background:radial-gradient(60% 34% at 50% 88%,rgba(223,232,255,.08),transparent 72%),radial-gradient(70% 50% at 50% 10%,color-mix(in srgb,var(--keyA) 10%,transparent),transparent 70%),linear-gradient(180deg,#06080c,#030407);
  border:1px solid var(--hair);box-shadow:inset 0 0 40px -12px #000}
.charcard .cs-grid{opacity:.35}
.charcard .cs-av svg.ca{filter:drop-shadow(0 12px 14px rgba(0,0,0,.6))}
.charcard .cs-hud-tag{color:var(--cy2);text-shadow:none;font-family:var(--f-data)}
.charcard .cs-hud-pwr{color:var(--ti2);font-family:var(--f-data)}
.charcard .cs-turn{background:rgba(5,7,11,.72);border:1px solid var(--hair2);box-shadow:none}
.charcard .cs-turn-b{background:rgba(13,17,25,.8);border-color:var(--hair2);color:var(--ti1)}
.charcard .cs-turn-deg{color:var(--ti2);font-family:var(--f-data)}
.charcard .cs-turn-hint{background:rgba(5,7,11,.88);color:var(--ti1);border-color:var(--hair2)}
.charcard .charstage.rar-rare,.charcard .charstage.rar-epic,.charcard .charstage.rar-legendary{box-shadow:inset 0 0 40px -12px #000,0 0 0 1px color-mix(in srgb,var(--keyA) 30%,transparent)}
.charcard .battlecard{background:rgba(13,17,25,.6);border:1px solid var(--hair)}
.charcard .battlecard-h{color:var(--ti1);font-family:var(--f-ui);font-weight:400}
.charcard .battlecard-t{color:var(--ti1);text-shadow:none;font-family:var(--f-data)}
.charcard .statrow,.charcard .statrow span{color:var(--ti2)}
.charcard .battlecard-sp{border-top-color:var(--hair);color:var(--ti1)}
.charcard .battlecard-sp b{color:var(--ti3)}
.charcard .battlecard-skills,.charcard .mdv-skill{border-top-color:var(--hair)}
.charcard .mdv-skill-n{color:var(--ti1)}
.charcard .mdv-skill-n i{background:rgba(200,215,240,.08);color:var(--ti2)}
.charcard .mdv-skill.t-active .mdv-skill-n i{background:rgba(57,216,255,.1);color:var(--cy2)}
.charcard .mdv-skill.t-ultimate .mdv-skill-n i{background:rgba(125,91,255,.14);color:#c9bcff}
.charcard .mdv-skill-d{color:var(--ti2)}
.charcard .battlecard-soon.as-btn{background:transparent;border:1px solid rgba(57,216,255,.45);color:var(--ti1)}
.charcard .char-slot{background:rgba(13,17,25,.6);border:1px solid var(--hair)}
.charcard .char-slot-nm{color:var(--ti1)}
.charcard .char-slot-rare{color:var(--cy2);text-shadow:none;font-family:var(--f-data)}
.charcard .char-actions .songbtn.ghost{background:transparent;border:1px solid var(--hair3);color:var(--ti1)}
.stgpage{margin-top:8px;border-radius:18px;color:var(--ti1);background:radial-gradient(110% 40% at 0% 0%,rgba(57,216,255,.05),transparent 60%),linear-gradient(180deg,#07090d,#040507);border:1px solid var(--hair2)}
.stgpage .stghdr{background:rgba(4,6,10,.88);border-bottom-color:var(--hair);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-radius:18px 18px 0 0}
.stgpage .stgttl{color:var(--ti1);text-shadow:none;font-family:var(--f-ui);font-weight:300}
.stgpage .stgback{background:rgba(13,17,25,.7);border-color:var(--hair2);color:var(--ti1)}
.stgpage .stgstat{background:rgba(13,17,25,.6);border-color:var(--hair)}
.stgpage .stgstat b{color:var(--ti1);font-family:var(--f-data);font-weight:400}
.stgpage .stgstat span,.stgpage .stgsec-n{color:var(--ti3)}
.stgpage .stgsec-t{color:var(--ti1)}
.stgpage .stgempty{border-color:var(--hair2);color:var(--ti3)}
.stgpage .stgempty:hover{border-color:rgba(57,216,255,.5);color:var(--ti1)}
.stgpage .stgitem-on{background:var(--cy);box-shadow:0 0 8px -2px var(--cy)}
.stgpage .stgshop{background:transparent;border-color:rgba(57,216,255,.45);color:var(--ti1)}

/* ── results ── */
.x3 .pvpres{background:linear-gradient(180deg,rgba(18,23,33,.66),rgba(10,13,20,.72));border:1px solid var(--hair);box-shadow:inset 0 1px 0 var(--glhi)}
.x3 .pvpres-score{font-family:var(--f-ui);font-weight:200;letter-spacing:.02em;color:var(--ti1)}
.x3 .pvpres-sub,.x3 .pvpres-line{font-family:var(--f-ui);font-weight:300;color:var(--ti2)}
.x3 .pvpres-rew span{font-family:var(--f-data);font-weight:300}
.x3 .pvpghost{background:transparent;border:1px solid var(--hair3);color:var(--ti1);font-family:var(--f-ui);font-weight:400;border-radius:999px}
.x3 .pvpres-stage{background:radial-gradient(60% 40% at 50% 92%,rgba(223,232,255,.08),transparent 70%)}
`,X=(t,n,e)=>{t/=255,n/=255,e/=255;const o=Math.max(t,n,e),r=Math.min(t,n,e),i=(o+r)/2;if(o===r)return[0,0,i];const a=o-r,s=i>.5?a/(2-o-r):a/(o+r);return[(o===t?(n-e)/a+(n<e?6:0):o===n?(e-t)/a+2:(t-n)/a+4)*60,s,i]},T=(t,n,e)=>{const o=a=>(a+t/30)%12,r=n*Math.min(e,1-e),i=a=>Math.round(255*(e-r*Math.max(-1,Math.min(o(a)-3,9-o(a),1))));return[i(0),i(8),i(4)]};function f(t,n,e,o){let[r,i,a]=X(t,n,e);i<.4||a<.2?(a=1-a,r=40,i=Math.min(i,.12),a>.9&&(a=.9+(a-.9)*.9)):(r=15,i=Math.min(i,.62),a=a>.5?.42+(a-.5)*.3:Math.max(a,.36));const[s,p,l]=T(r,i,a);return o==null?`rgb(${s},${p},${l})`:`rgba(${s},${p},${l},${o})`}function U(t){return t.replace(/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b|rgba?\(([^)]+)\)/gi,(n,e,o)=>{if(e){e.length===3&&(e=e.split("").map(a=>a+a).join(""));const i=a=>parseInt(e.slice(a,a+2),16);return f(i(0),i(2),i(4),e.length===8?+(i(6)/255).toFixed(3):null)}const r=o.split(/[ ,/]+/).filter(Boolean).map(Number);return f(r[0],r[1],r[2],r.length>3?r[3]:null)})}const A=/color|background|border|shadow|fill|stroke|outline|--/;function h(t){let n="",e=0;for(;e<t.length;){const o=t.indexOf("{",e);if(o<0)break;const r=t.slice(e,o).replace(/\/\*[\s\S]*?\*\//g,"").trim();if(r.startsWith("@media")||r.startsWith("@supports")){let s=1,p=o+1;for(;p<t.length&&s;)t[p]==="{"?s++:t[p]==="}"&&s--,p++;const l=h(t.slice(o+1,p-1));l&&(n+=`${r}{${l}}
`),e=p;continue}const i=t.indexOf("}",o);if(r.startsWith("@")){e=i+1;continue}const a=t.slice(o+1,i).split(";").map(s=>s.trim()).filter(s=>{const p=s.split(":")[0]||"";return p&&A.test(p)&&/#|rgb/.test(s)}).map(U);if(a.length){const s=r.split(",").map(p=>(p=p.trim(),p.startsWith("html")?p.replace(/^html/,'html:not([data-theme="dark"])'):'html:not([data-theme="dark"]) '+p)).join(",");n+=`${s}{${a.join(";")}}
`}e=i+1}return n}const S=j+c+h(c),q=""+new URL("prompt-thai-500-C18pDUoL.woff2",import.meta.url).href,P=""+new URL("prompt-latin-500-CxzxEHZc.woff2",import.meta.url).href,Y=""+new URL("ibmplexmono-latin-500-DSY6xOcd.woff2",import.meta.url).href,x="U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",C="U+02D7, U+0303, U+0331, U+0E01-0E5B, U+200C-200D, U+25CC",g=(t,n,e,o)=>`@font-face{font-family:"${t}";font-style:normal;font-weight:${n};font-display:swap;src:url(${e}) format("woff2");unicode-range:${o}}`,E=[g("Prompt",500,q,C),g("Prompt",500,P,x),g("IBM Plex Mono",500,Y,x)].join(`
`),B=E+`
/* ══════════ foundation ══════════ */
:root{--muted:#6e6a60;
  --f-app:"Prompt","Noto Sans Thai","Sukhumvit Set","Thonburi","Leelawadee UI",system-ui,-apple-system,"Segoe UI",Roboto,"PingFang SC","Hiragino Sans GB","Noto Sans SC","Microsoft YaHei",sans-serif;
  --f-num:"IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,"Prompt","Noto Sans Thai",monospace}
/* ja / ko / ru (owner 2026-11-11): Japanese kanji and Korean hangul get their own system faces first, so a kanji is not drawn in its Simplified-Chinese form
   and the Prompt face (Thai + Latin only) does not stand in front of Cyrillic. The document language comes from <html lang>. */
:root:lang(ja){--f-app:"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic UI","Yu Gothic","Noto Sans JP","Meiryo",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
:root:lang(ko){--f-app:"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR","Nanum Gothic",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
:root:lang(ru){--f-app:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}
/* hi / es / fr / ar (owner 2026-11-13). Spanish, French and German are Latin script with accents / umlauts (all inside the Prompt face's Latin range), so they keep the default stack.
   Hindi gets a Devanagari-capable stack first (Prompt has no Devanagari glyphs, so it would only ever supply the Latin letters) and a generous line-height: a
   matra above the line or a conjunct below it is clipped by any box with overflow:hidden and a tight line-height. Arabic is written right to left (see the RTL block at
   the end of app-css.ts) and needs a Naskh / Arabic-capable face and the tallest line-height, for the marks above and below the letters. */
:root:lang(hi){--f-app:"Noto Sans Devanagari","Nirmala UI","Mukta",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
:root:lang(ar){--f-app:"Noto Naskh Arabic","Noto Sans Arabic","Segoe UI",Tahoma,system-ui,-apple-system,sans-serif}
:root:lang(hi) .tg{line-height:1.55}
:root:lang(ar) .tg{line-height:1.7}
.tg{
  --clay:#d97757;--clay-d:#c4623f;--clay-ink:#a8502f;
  /* buttons: a shade richer than the brand terracotta so a white label on them can be read */
  --clay-btn:linear-gradient(180deg,#c9653f,#b4532f);
  --clay-t1:rgba(217,119,87,.08);--clay-t2:rgba(217,119,87,.14);--clay-ln:rgba(217,119,87,.34);
  --sh1:0 1px 1px rgba(40,30,20,.04),0 1px 3px rgba(40,30,20,.05);
  --sh2:0 1px 2px rgba(40,30,20,.05),0 10px 28px -16px rgba(60,40,20,.28);
  --sh3:0 2px 4px rgba(40,30,20,.05),0 22px 44px -22px rgba(60,40,20,.38);
  --lit:inset 0 1px 0 rgba(255,255,255,.75);
  font-family:var(--f-app);font-synthesis-weight:none;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;
  font-feature-settings:"kern" 1;
}
html[data-theme="dark"] .tg{
  --clay-ink:#e8957a;
  --clay-t1:rgba(217,119,87,.1);--clay-t2:rgba(217,119,87,.18);--clay-ln:rgba(217,119,87,.42);
  --sh1:0 1px 2px rgba(0,0,0,.45);
  --sh2:0 1px 2px rgba(0,0,0,.4),0 12px 30px -16px rgba(0,0,0,.75);
  --sh3:0 2px 6px rgba(0,0,0,.45),0 24px 48px -22px rgba(0,0,0,.85);
  --lit:inset 0 1px 0 rgba(255,255,255,.05);
}
.tg input,.tg textarea,.tg select{font-family:var(--f-app)}
/* Thai and Chinese are set solid; letter-spacing is for Latin */
html:is([lang="th"],[lang^="zh"],[lang="hi"],[lang="ar"]) .tg *{letter-spacing:normal!important}   /* hi / ar: spacing the letters pulls Devanagari matras off their consonant and breaks the joins of Arabic letters, as it does Thai vowels */
.tg ::selection{background:rgba(217,119,87,.24)}
.tg ::-webkit-scrollbar-thumb{background:var(--bd5);border-radius:3px}
.tg *{scrollbar-color:var(--bd5) transparent}
/* the neon flicker on the wordmark, and the pulsing rings, are the old skin */
.tg .flicker{animation:none}

/* ══════════ the header ══════════ */
.tg .hdr{background:var(--bg);border-bottom:1px solid var(--bd2);padding:8px 14px;padding-top:calc(8px + env(safe-area-inset-top,0px));gap:10px}
.tg .logo{gap:8px}
.tg .hamb{width:38px;height:38px;padding:0 10px;gap:4px;border-radius:12px}
.tg .hamb span{height:1.75px;background:var(--text);border-radius:2px}
.tg .hamb span:nth-child(2){width:72%}
.tg .hamb:hover{background:var(--card2)}
.tg .hamb:active{background:var(--bd1)}
.tg .hdr .lbox{height:30px;min-width:0;padding:0 9px;border:1.5px solid var(--clay);border-radius:8px;color:var(--clay);
  font-family:var(--f-app);font-weight:500;font-size:12.5px;letter-spacing:.16em!important;text-indent:.16em}
.tg .hdr-r{gap:8px}
.tg .guestloginpill{height:36px;box-sizing:border-box;gap:7px;padding:0 15px 0 6px;border-radius:999px;
  background:var(--clay-btn);color:#fff;font-family:var(--f-app);font-size:13px;font-weight:500;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 1px 2px rgba(120,50,20,.2),0 6px 14px -8px rgba(185,83,47,.75);transition:transform .15s,box-shadow .15s}
.tg .guestloginpill:active{transform:translateY(1px)}
.tg .guestloginpill .oauthico{width:24px;height:24px;font-size:12.5px;font-weight:500;font-family:var(--f-app);box-shadow:0 1px 2px rgba(0,0,0,.15)}
.tg .guestloginpill-timer{font-family:var(--f-num);font-size:11.5px;opacity:.85}
.tg .hdrgo,.tg .shopbtn,.tg .flagbtn,.tg .metropill{height:36px;box-sizing:border-box;border:1px solid var(--bd4);background:var(--card);box-shadow:var(--sh1);transition:border-color .15s,background .15s,transform .15s}
.tg .hdrgo{width:36px;border-radius:50%;color:var(--clay)}
.tg .hdrgo:hover,.tg .shopbtn:hover,.tg .flagbtn:hover{border-color:var(--clay-ln);background:var(--card);box-shadow:var(--sh1)}
.tg .shopbtn{border-radius:999px;padding:0 12px;color:var(--text);font-family:var(--f-app);font-weight:500}
.tg .shopbtn-coins{font-family:var(--f-num);font-size:12px;font-weight:500;font-variant-numeric:tabular-nums}
.tg .flagbtn{border-radius:999px;padding:0 10px 0 11px;gap:6px}
.tg .flagbtn .caret{font-size:7px;color:var(--muted);font-family:var(--f-app)}
.tg .flagmenu{top:calc(100% + 8px);border:1px solid var(--bd2);border-radius:14px;box-shadow:var(--sh3);padding:6px;min-width:150px;background:var(--card)}
.tg .flagitem{border-radius:10px;padding:9px 11px;gap:10px;font-family:var(--f-app)}
.tg .flagitem .fn{font-size:13.5px;letter-spacing:0;color:var(--text2)}
.tg .flagitem:hover{background:var(--card2)}
.tg .flagitem.active{background:var(--clay-t1)}
.tg .flagitem.active .fn{color:var(--clay-ink);font-weight:500}

/* ══════════ the trial banner ══════════
   It still says what it said and the button still does what it did; it
   just stops shouting on every screen. The last five days keep the loud one. */
.tg .trial-banner{padding:8px 14px 8px 16px;background:linear-gradient(90deg,#f6e4da,#f8ebe3 70%,#f6e4da);color:#8c4127;border-bottom:1px solid rgba(217,119,87,.22)}
.tg .trial-banner-txt{font-family:var(--f-app);font-size:13px;font-weight:500}
.tg .trial-banner-btn{border:0;border-radius:999px;padding:0 14px;height:30px;background:var(--clay-btn);color:#fff;
  font-family:var(--f-app);font-size:12.5px;font-weight:500;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 4px 12px -6px rgba(185,83,47,.8)}
.tg .trial-banner.urgent{background:linear-gradient(90deg,#b45309,#d97757);color:#fff;border-bottom:0}
.tg .trial-banner.urgent .trial-banner-btn{background:#fff;color:#a8502f;box-shadow:0 4px 12px -6px rgba(0,0,0,.35)}
html[data-theme="dark"] .tg .trial-banner:not(.urgent){background:linear-gradient(90deg,#2a1a13,#24170f 70%,#2a1a13);color:#f0b49d;border-bottom-color:rgba(217,119,87,.28)}

/* ══════════ the menu ══════════ */
.tg .drawer-scrim{background:rgba(20,20,19,.36);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}
.tg .drawer{background:var(--bg);border-right:1px solid var(--bd2);box-shadow:24px 0 60px -30px rgba(20,20,19,.5);padding-left:12px;padding-right:12px}
.tg .drawer-brand{gap:12px;padding:6px 6px 16px;margin-bottom:10px;border-bottom:1px solid var(--bd2)}
.tg .drawer-brand .lbox{width:40px;height:40px;border-radius:12px;font-family:var(--f-app);font-weight:500;font-size:14px;letter-spacing:.08em!important;background:var(--card);box-shadow:var(--sh1)}
.tg .drawer-brand .lname{font-family:var(--f-app);font-weight:500;font-size:15px;color:var(--text);text-shadow:none;letter-spacing:.06em!important}
.tg .drawer-brand .lsub{font-family:var(--f-num);font-size:10.5px;letter-spacing:.04em!important;color:var(--muted)}
.tg .draweritem{gap:12px;padding:9px 10px;border-radius:14px;margin-bottom:2px;font-family:var(--f-app);font-size:15px;font-weight:500;color:var(--text2);transition:background .15s}
.tg .draweritem:hover{background:var(--card2)}
.tg .draweritem.on{background:var(--card);box-shadow:var(--sh1),inset 0 0 0 1px var(--bd2)}
.tg .draweritem.on .drawerlabel{color:var(--text)}
.tg .drawericon{width:34px;height:34px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:17px;
  background:var(--card2);box-shadow:inset 0 0 0 1px var(--bd2)}
.tg .draweritem.on .drawericon{background:var(--clay-t1);box-shadow:inset 0 0 0 1px var(--clay-ln)}
.tg .drawerdot{width:6px;height:6px;box-shadow:none}
.tg .drawer-foot{border-top:1px solid var(--bd2);padding-top:8px}
.tg .draweritem.sub{font-size:14px;font-weight:400;color:var(--muted);padding:7px 10px}
.tg .draweritem.sub .drawericon{width:30px;height:30px;font-size:15px;background:transparent;box-shadow:none;color:var(--muted)}

/* ══════════ the learning path ══════════ */
.tg .pathpage{padding:14px 0 36px}
/* the group's colour moves from a glowing bar into the well its icon sits in */


/* ══════════ buttons ══════════
   One primary: a terracotta pill lit from above. One secondary: paper with a
   hairline. A button that cannot be pressed yet still reads — it says why. */
.tg .songbtn.go,.tg .warmup-banner-btn,.tg .cert-dl-btn,.tg .permprimer-btn,.tg .snd,.tg .billtog.on,.tg .dh-chest,
.tg .practicebtn:not(:disabled){
  background:var(--clay-btn);color:#fff;border:0;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 1px 2px rgba(120,50,20,.2),0 6px 14px -8px rgba(185,83,47,.75)}
.tg .songbtn{min-height:44px;border-radius:14px;font-family:var(--f-app);font-size:14px;font-weight:500;letter-spacing:0}
.tg .songbtn.go:hover,.tg .warmup-banner-btn:hover,.tg .cert-dl-btn:hover,.tg .permprimer-btn:hover{filter:brightness(1.04)}
.tg .songbtn.ghost,.tg .cert-share-btn,.tg .permprimer-btn2{background:var(--card);border:1px solid var(--bd4);color:var(--text2);box-shadow:var(--sh1)}
.tg .songbtn:active,.tg .warmup-banner-btn:active,.tg .cert-dl-btn:active,.tg .permprimer-btn:active{transform:translateY(1px)}

/* ══════════ how a page opens ══════════ */
.tg .pathhero{padding:18px 16px 8px;margin-bottom:6px;border-bottom:0}
.tg .pathhero-glow,.tg .profhero-glow{display:none}
.tg .pathbadge{font-family:var(--f-num);font-size:10.5px;font-weight:500;letter-spacing:.16em;color:var(--clay-ink);background:var(--clay-t1);border:0;padding:5px 12px;margin-bottom:12px}
.tg .songpage .pathbadge{color:var(--clay-ink);border:0}
.tg .pathh1{font-family:var(--f-app);font-size:24px;font-weight:500;letter-spacing:0;line-height:1.3;text-shadow:none;margin-bottom:8px}
.tg .pathguide{font-family:var(--f-app);font-size:13.5px;line-height:1.6;color:var(--muted);background:none;border:0;padding:0 10px;max-width:34em}
.tg .v12hero{padding:18px 16px 14px}
.tg .v12title{font-family:var(--f-app);font-size:22px;font-weight:500;letter-spacing:0;line-height:1.35;color:var(--text)}
.tg .v12sub{font-family:var(--f-app);font-size:13.5px;line-height:1.6;color:var(--muted);margin:6px auto 0;max-width:34em}
.tg .pageback,.tg .studioback,.tg .admstu-back,.tg .senseiback{display:inline-flex;align-items:center;gap:6px;height:34px;box-sizing:border-box;
  padding:0 14px 0 11px;border-radius:999px;border:1px solid var(--bd4);background:var(--card);color:var(--text2);box-shadow:var(--sh1);
  font-family:var(--f-app);font-size:13px;font-weight:500;letter-spacing:0;cursor:pointer;transition:border-color .15s,transform .15s}
.tg .pageback{margin:12px 2px 0 14px}
.tg .pageback.inline{margin:0;flex-shrink:0}
.tg .pageback:hover,.tg .studioback:hover,.tg .admstu-back:hover,.tg .senseiback:hover{border-color:var(--bd5)}
.tg .pageback:active,.tg .studioback:active,.tg .admstu-back:active,.tg .senseiback:active{transform:scale(.97);background:var(--card)}

/* ══════════ cards and rows ══════════ */
.tg .v12card{background:var(--card);border:1px solid var(--bd2);border-radius:18px;padding:16px;box-shadow:var(--sh1)}
.tg .songgrid{gap:10px;padding:4px 14px}
.tg .songcard{gap:14px;padding:12px 14px;border-radius:18px;background:var(--card);border:1px solid var(--bd2);border-left:1px solid var(--bd2);box-shadow:var(--sh1);
  transition:transform .2s cubic-bezier(.2,.7,.2,1),box-shadow .2s,border-color .2s}
.tg .songcard:hover{border-color:var(--bd4);box-shadow:var(--sh3);transform:translateY(-1px)}
.tg .songcard:active{transform:scale(.99)}
.tg .songcard-ic{width:46px;height:46px;flex:none;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:23px;filter:none;
  background:var(--card2);background:color-mix(in srgb,var(--sc,#d97757) 10%,var(--card))}
.tg .songcard-nm{font-family:var(--f-app);font-size:15.5px;font-weight:500;letter-spacing:0;line-height:1.35}
.tg .songcard-meta{font-family:var(--f-app);font-size:12.5px;line-height:1.45;margin-top:2px;gap:8px}
.tg .songcard-go{font-size:11px;color:var(--muted)}
.tg .songcard-pb{font-family:var(--f-num);font-size:11px;font-weight:500;letter-spacing:0;color:var(--clay-ink)}
.tg .songcard-badge{font-family:var(--f-app);font-size:10.5px;font-weight:500;letter-spacing:0;border-radius:999px;padding:2px 8px}
.tg .songcard.locked{opacity:.62;filter:saturate(.5)}
.tg .tdstep{gap:14px;padding:12px 14px;margin-bottom:10px;border-radius:18px;background:var(--card);border:1px solid var(--bd2);box-shadow:var(--sh1)}
.tg .tdstep.done{background:var(--card);border-color:var(--clay-ln)}
.tg .tdico{width:44px;height:44px;flex:none;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:21px;background:var(--card2)}
.tg .tdtag{font-family:var(--f-app);font-size:12px;letter-spacing:0;line-height:1.4;color:var(--muted)}
.tg .tdlbl{font-family:var(--f-app);font-size:15px;font-weight:500;line-height:1.4}
.tg .tdgo{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:34px;box-sizing:border-box;padding:0 14px;border-radius:999px;border:0;
  background:var(--clay-t1);color:var(--clay-ink);box-shadow:inset 0 0 0 1px var(--clay-ln);font-family:var(--f-app);font-size:12.5px;font-weight:500;letter-spacing:0}
.tg .tdgo.done{background:var(--clay-t1);color:var(--clay-ink);border:0}
.tg .tdbar{height:6px;border-radius:999px;background:var(--card2);border:0;box-shadow:inset 0 0 0 1px var(--bd1)}
.tg .tdfill{border-radius:999px;background:linear-gradient(90deg,#e08a6c,#d97757)}
.tg .instile{background:var(--card);border:1px solid var(--bd2);border-radius:14px;padding:12px 6px;box-shadow:var(--sh1)}
.tg .instile b{font-family:var(--f-num);font-size:18px;font-weight:500;color:var(--text)}
.tg .instile span{font-family:var(--f-app);font-size:11px;font-weight:400;line-height:1.3;color:var(--muted)}
.tg .insbar{border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,#e08a6c,#d97757)}
.tg .dashcard{background:var(--card);border:1px solid var(--bd2);border-radius:16px;padding:12px 14px;box-shadow:var(--sh1)}
.tg .dashcard-v{font-family:var(--f-num);font-size:22px;font-weight:500}
.tg .dashcard-l{font-family:var(--f-app);font-size:12px}
.tg .dashcard-d{font-family:var(--f-num);font-size:11px;font-weight:500}
.tg .certrow{padding:12px 14px;border-radius:16px;border:1px solid var(--bd2);background:var(--card);box-shadow:var(--sh1)}
.tg .certrow.earned{border-color:var(--clay-ln);background:var(--card)}
.tg .profsec-h{font-family:var(--f-app);font-size:16px;font-weight:500;letter-spacing:0;gap:10px}
.tg .profsec-h::before{display:none}
.tg .cert-banner{margin:12px 14px 0;padding:16px;gap:10px 14px;border-radius:20px;border:1px solid var(--clay-ln);
  background:linear-gradient(135deg,#fbeee7,#fdf7f3);box-shadow:var(--sh1);animation:none}
.tg .cert-banner.locked{background:var(--card);border-color:var(--bd2);opacity:1}
.tg .cert-ic{width:52px;height:52px;flex:none;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:26px;background:var(--card)}
.tg .cert-banner.locked .cert-ic{background:var(--card2);filter:grayscale(1);opacity:.7}
.tg .cert-title{font-family:var(--f-app);font-size:16px;font-weight:500;line-height:1.35}
.tg .cert-sub{font-family:var(--f-app);font-size:12.5px;letter-spacing:0;line-height:1.45;margin-top:3px;color:var(--clay-ink)}
.tg .cert-banner.locked .cert-sub{color:var(--muted)}
.tg .cert-dl-btn,.tg .cert-share-btn{font-family:var(--f-app);font-weight:500;border-radius:999px;padding:9px 16px}
html[data-theme="dark"] .tg .cert-banner:not(.locked){background:linear-gradient(135deg,#2a1a13,#211510)}

/* ══════════ the studio ══════════ */
.tg .warmup-banner{flex-wrap:wrap;gap:12px 14px;margin:12px 14px 0;padding:16px;border-radius:20px;border:1px solid rgba(217,119,87,.22);
  background:linear-gradient(135deg,#fbeee7,#fdf6f1 60%,#fbf1ea);box-shadow:var(--sh1)}
html[data-theme="dark"] .tg .warmup-banner{background:linear-gradient(135deg,#2a1a13,#211510);border-color:rgba(217,119,87,.3)}
.tg .warmup-banner-ic{width:48px;height:48px;flex:none;border-radius:15px;display:flex;align-items:center;justify-content:center;font-size:24px;background:var(--card);box-shadow:var(--sh1)}
/* the words get the room; the buttons drop under them when the line is short */
.tg .warmup-banner-body{flex:1 1 200px}
.tg .warmup-banner-btn{margin-left:auto}
.tg .warmup-banner-title{font-family:var(--f-app);font-size:16px;font-weight:500;line-height:1.35}
.tg .warmup-banner-sub{font-size:12.5px;line-height:1.45;margin-top:2px}
.tg .warmup-banner-btn{font-family:var(--f-app);font-size:13px;font-weight:500;border-radius:999px;padding:9px 16px}
.tg .warmup-banner-skip{font-family:var(--f-app);font-size:12.5px;color:var(--muted);padding:6px}
.tg .event-set-btn{width:calc(100% - 28px);min-height:46px;margin:10px 14px 0;padding:0 14px;border:1px solid var(--bd2);border-radius:16px;background:var(--card);
  color:var(--text2);box-shadow:var(--sh1);font-family:var(--f-app);font-size:13.5px;font-weight:500}
.tg .event-set-btn:hover{border-color:var(--bd4);color:var(--text)}
.tg .studio-max-hdr{padding:22px 16px 8px;margin-top:14px;border-top:1px solid var(--bd2);font-family:var(--f-app);font-size:13.5px;font-weight:500;color:var(--text2)}
/* Max, the top plan, in ink and champagne rather than one more terracotta chip */
.tg .studio-max-badge{font-family:var(--f-app);font-size:10.5px;font-weight:500;letter-spacing:.04em;border-radius:999px;padding:3px 9px;background:linear-gradient(180deg,#2e2924,#141413);color:#efd9ad}
.tg .studio-max-unlock{font-family:var(--f-app);font-size:12.5px;font-weight:500;border:0;border-radius:999px;padding:5px 12px;background:var(--clay-t1);color:var(--clay-ink);box-shadow:inset 0 0 0 1px var(--clay-ln)}
.tg .studio-max-card.active{background:var(--clay-t1)}

/* ══════════ the teacher: piano, then the conversation ══════════ */
.tg .senseiback{margin:10px 12px 0}
.tg .dailyrec{gap:10px;margin:10px 12px 0;padding:10px 14px;border-radius:16px;border:1px solid var(--bd2);background:var(--card);box-shadow:var(--sh1)}
.tg .dailyrec-lbl{font-family:var(--f-app);font-size:11px;font-weight:500;letter-spacing:0;color:var(--clay-ink);background:var(--clay-t1);padding:3px 9px;border-radius:999px}
.tg .dailyrec-txt{font-family:var(--f-app);font-size:14px;font-weight:500}
.tg .dailyrec-go{color:var(--muted);font-weight:400}
.tg .pw{background:var(--card2);border-bottom:1px solid var(--bd2);padding:12px 10px 6px}
.tg .plbl{font-family:var(--f-app);font-size:12px;font-weight:500;letter-spacing:0;color:var(--text2)}
.tg .octbtn{width:30px;height:30px;border-radius:10px;border:1px solid var(--bd4);background:var(--card);box-shadow:var(--sh1)}
.tg .octlbl{font-family:var(--f-num);font-size:11px;color:var(--text2)}
.tg .replaybtn{height:30px;padding:0 12px;border-radius:999px;border:1px solid var(--clay-ln);background:var(--clay-t1);color:var(--clay-ink);font-family:var(--f-app);font-size:12px;font-weight:500;letter-spacing:0}
.tg .replaybtn:hover{box-shadow:none;background:var(--clay-t2);border-color:var(--clay-ln)}
/* the keys: ivory and ebony under a soft light, not white slabs in a blackout */
/* :where keeps this below .pk.w.lit and the skin lit colours */
:where(.tg) .pk.w{border-color:#d9d3c7;border-radius:0 0 7px 7px;background:linear-gradient(180deg,#fff 70%,#f6f3ec);box-shadow:0 2px 3px rgba(40,30,20,.16),inset 0 -3px 0 #ece7dc}
:where(.tg) .pk.b{border-radius:0 0 5px 5px;border-color:#0f0e0c;background:linear-gradient(180deg,#2c2925,#141312 88%,#24211d);box-shadow:0 3px 6px rgba(20,15,10,.45),inset 0 -2px 0 rgba(255,255,255,.06)}
.tg .kn{font-family:var(--f-num);font-size:8px;color:#a39e93}
.tg .recbtn{min-height:34px;padding:0 16px;border-radius:999px;border:1px solid var(--bd4);background:var(--card);box-shadow:var(--sh1);font-family:var(--f-app);font-size:12.5px;font-weight:500}
.tg .handbtn{border-radius:16px;border:1px solid var(--bd2);background:var(--card);color:var(--text2);box-shadow:var(--sh1);font-family:var(--f-app);font-size:13px;font-weight:500;letter-spacing:0}
.tg .handbtn:hover{color:var(--text2);border-color:var(--bd4)}
.tg .handbtn.on{color:var(--clay-ink);border-color:var(--clay-ln);background:var(--clay-t1);box-shadow:none}
.tg .handbtn.on .handsvg{color:var(--clay);filter:none}
.tg .practicebtn{min-height:46px;border-radius:16px;font-family:var(--f-app);font-size:14px;font-weight:500;letter-spacing:0}
.tg .practicebtn:disabled{opacity:1;background:var(--card2);color:var(--muted);border:0;box-shadow:inset 0 0 0 1px var(--bd2)}
.tg .chdr,.tg .mhdr{background:var(--bg);border-bottom:1px solid var(--bd2)}
.tg .ailbl,.tg .mlbl{font-family:var(--f-app);font-size:12.5px;font-weight:500;letter-spacing:.02em;color:var(--text2)}
.tg .ailbl .dot,.tg .mlbl .dot{width:7px;height:7px;background:#3fa877;box-shadow:0 0 0 3px rgba(63,168,119,.16);animation:none}
.tg .ebtn,.tg .cbtn{min-height:30px;box-sizing:border-box;padding:0 12px;border-radius:999px;border:1px solid var(--bd4);background:var(--card);color:var(--text2);
  font-family:var(--f-app);font-size:12px;font-weight:500;letter-spacing:0;box-shadow:none}
.tg .ebtn:hover,.tg .cbtn:hover{border-color:var(--bd5);background:var(--card);box-shadow:none}
.tg .vmback{width:34px;height:34px;border-radius:50%;border:1px solid var(--bd4);background:var(--card)}
.tg .mpw{background:var(--card2);border-bottom:1px solid var(--bd2)}
.tg .msgs,.tg .mmsgs{padding:14px;gap:12px}
.tg .bbl{font-size:14.5px;line-height:1.7;padding:11px 15px}
.tg .msg.a .bbl{background:var(--card);border:1px solid var(--bd2);border-radius:6px 18px 18px 18px;color:var(--text);box-shadow:var(--sh1)}
.tg .msg.u .bbl{background:#f6e5da;border:0;border-radius:18px 6px 18px 18px;color:var(--text)}
html[data-theme="dark"] .tg .msg.u .bbl{background:rgba(217,119,87,.2);color:#f6e5da}
.tg .atag{font-family:var(--f-app);font-size:11px;font-weight:500;letter-spacing:.02em;color:var(--clay-ink);margin-bottom:4px}
.tg .chatstarters{gap:8px;padding:10px 12px;background:var(--bg);border-top:1px solid var(--bd2)}
.tg .chatstarters-hint{font-family:var(--f-app);font-size:12px;letter-spacing:0;color:var(--muted)}
.tg .starterchip{padding:7px 13px 7px 9px;border-radius:999px;background:var(--card);border:1px solid var(--bd2);box-shadow:var(--sh1)}
.tg .starterchip-tx{font-family:var(--f-app);font-size:12.5px;font-weight:400;color:var(--text2)}
.tg .iw,.tg .miw{background:var(--bg);border-top:1px solid var(--bd2)}
/* 16px: under that, iOS zooms the whole page when the field is tapped */
.tg .tin{background:var(--card);border:1px solid var(--bd4);border-radius:18px;padding:11px 15px;font-size:16px;color:var(--text)}
.tg .tin:focus{border-color:var(--clay);box-shadow:0 0 0 3px var(--clay-t2)}
.tg .snd{width:46px;height:46px;border-radius:50%;font-size:16px}
.tg .snd:hover{transform:none;filter:brightness(1.04)}
.tg .snd:disabled{opacity:1;background:var(--card2);color:var(--muted);box-shadow:inset 0 0 0 1px var(--bd2)}
.tg .hint{font-family:var(--f-num);font-size:10px;letter-spacing:.04em;color:var(--muted)}

/* ══════════ the profile ══════════ */
.tg .dailyhub{gap:12px;margin:12px 12px 6px;padding:14px;border-radius:20px;border:1px solid var(--bd2);background:var(--card);box-shadow:var(--sh1)}
.tg .dailyhub.atrisk{border-color:var(--clay-ln);box-shadow:var(--sh1),0 0 0 3px var(--clay-t1)}
.tg .dh-flame{animation:none}
.tg .dh-streaknum{font-family:var(--f-num);font-size:24px;font-weight:500;color:var(--clay-ink);margin-top:0}
.tg .dh-streaklbl{font-family:var(--f-app);font-size:11px;letter-spacing:0}
.tg .dh-goal-top{font-family:var(--f-app);font-size:13px;font-weight:500}
.tg .dh-goal-top b{font-family:var(--f-num);font-size:12px;font-weight:500;color:var(--clay-ink)}
.tg .dh-goalbar{height:6px;border-radius:999px;background:var(--card2);box-shadow:inset 0 0 0 1px var(--bd1)}
.tg .dh-goalbar div{border-radius:999px;background:linear-gradient(90deg,#e08a6c,#d97757)}
.tg .dh-buyfreeze{font-family:var(--f-app);font-size:11.5px;font-weight:500;border-radius:999px;padding:4px 10px;background:var(--card2);border:1px solid var(--bd2)}
.tg .dh-freeze{font-family:var(--f-app);font-size:11.5px;font-weight:500;color:var(--clay-ink)}
.tg .dh-chest{min-width:66px;border-radius:16px}
.tg .dh-chest span{font-family:var(--f-app);font-size:10.5px;font-weight:500;letter-spacing:0}
.tg .tigatipbar{border-radius:16px;background:var(--card);border:1px solid var(--bd2);box-shadow:var(--sh1);color:var(--text2)}
.tg .tigatipbadge,.tg .tigahub-chip{background:#141413;color:#faf9f5;border:0;font-family:var(--f-app);font-weight:500;letter-spacing:.02em}
html[data-theme="dark"] .tg .tigatipbadge,html[data-theme="dark"] .tg .tigahub-chip{background:#faf9f5;color:#141413}
.tg .profhero{padding:24px 16px 18px;border-bottom:0}
.tg .profava{font-family:var(--f-app);font-weight:500;font-size:30px}
.tg .profname{font-family:var(--f-app);font-size:20px;font-weight:500;text-shadow:none}
.tg .profrankbadge{font-family:var(--f-app);font-size:12.5px;font-weight:500;letter-spacing:0;background:var(--card);box-shadow:var(--sh1)}
.tg .exprow,.tg .expnext{font-family:var(--f-num);font-size:11px;letter-spacing:0}
.tg .expbar{height:8px;border-radius:999px;background:var(--card2);border:0;box-shadow:inset 0 0 0 1px var(--bd1)}
.tg .expfill{border-radius:999px;box-shadow:none;background:linear-gradient(90deg,#e08a6c,#d97757)}
.tg .profpvp{animation:none;box-shadow:0 14px 30px -16px rgba(185,83,47,.8),inset 0 1px 0 rgba(255,255,255,.28)}
.tg .profpvp-b b{font-family:var(--f-app);font-weight:500;letter-spacing:0;text-shadow:none}
.tg .skilltrack{border-radius:20px;border:1px solid var(--bd2);box-shadow:var(--sh1)}
.tg .skt-ttl b{font-family:var(--f-app);font-size:12px;font-weight:500;letter-spacing:0}
.tg .skt-ttl i{font-family:var(--f-app);font-weight:500}
.tg .skt-rank,.tg .skt-sub,.tg .skt-chip-r{font-family:var(--f-num);letter-spacing:0}
.tg .skt-chip-nm{font-family:var(--f-app);font-size:11px;font-weight:500}
.tg .petpod{border-radius:18px;border-color:var(--bd2);box-shadow:var(--sh2)}
.tg .petpod b{font-family:var(--f-app);font-weight:500}

/* ══════════ sheets ══════════
   Settings, plans, welcome and every other sheet in the cream app stood on
   the old violet-and-cyan panel while the rows inside had already moved to
   cream: dark labels on a near-black card. The panel follows its rows now.
   The game rooms' own sheets keep the obsidian they were designed in. */
.tg .setov:not(.setov-ob):not(.setov-shop){background:rgba(20,20,19,.42);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.tg .setcard:not(.ob3):not(.shop-full){background:var(--card);border:1px solid var(--bd2);border-radius:24px;
  box-shadow:0 30px 80px -30px rgba(20,20,19,.5),0 2px 6px rgba(20,20,19,.06)}
.tg .setcard:not(.ob3):not(.shop-full) .sethdr{padding:14px 16px;background:var(--card);border-bottom:1px solid var(--bd2);color:var(--text);
  font-family:var(--f-app);font-size:16px;font-weight:500;letter-spacing:0;text-shadow:none}
.tg .setcard:not(.ob3):not(.shop-full) .setbody{color:var(--text2)}
.tg .setdiv{background:var(--bd2)}
/* the sign-in panel re-asserted its dark colours under .setcard "where the
   surface is always dark" — in light mode it is paper now, so it gets its
   light set back */
html:not([data-theme="dark"]) .tg .setcard:not(.ob3):not(.shop-full) .au{
  --auT:#141413;--auM:#5f5c54;--auS:#ffffff;--auB:#14141326;--auCk:#ffffff;--auAcc:#a8441f;
  --auErrT:#96122f;--auErrBg:#c9184a14;--auErrBd:#c9184a4d;
  --auOkT:#0a6b42;--auOkBg:#0a6b4214;--auOkBd:#0a6b4247;
  --auWarnT:#7a4a08;--auWarnH:#8a4f00;--auWarnBg:#ffb2362e;--auWarnBd:#b57a1a66}
.tg .au-title{font-family:var(--f-app);font-weight:500}
.tg .au-segb,.tg .au-g,.tg .au-in,.tg .au-cta,.tg .au-link,.tg .au-escb{font-family:var(--f-app)}
.tg .au-segb{font-weight:500}
.tg .au-segb.on,.tg .au-cta{background:var(--clay-btn);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 6px 14px -8px rgba(185,83,47,.75)}
.tg .au-cta{font-weight:500}
.tg .au-in{font-size:16px}

.tg .billtoggle{background:var(--card2);box-shadow:inset 0 0 0 1px var(--bd2)}
.tg .billtog{font-family:var(--f-app);font-weight:500}
.tg .billsave{font-family:var(--f-num);font-weight:500}
.tg .prtier{border-radius:18px;border:1px solid var(--bd2);background:var(--card);box-shadow:var(--sh1)}
.tg .prtier.hot,.tg .prtier.max,.tg .prtier.maxfam{border-color:var(--clay);box-shadow:0 0 0 1px var(--clay),var(--sh2);background:var(--card)}
.tg .prtier-nm{font-family:var(--f-app);font-size:16px;font-weight:500}
.tg .prtier-price{font-family:var(--f-app);font-size:22px;font-weight:500;color:var(--clay-ink)}
.tg .prtier.max .prtier-price,.tg .prtier.maxfam .prtier-price{color:var(--clay-ink)}
.tg .prtier-price small{font-size:11.5px;font-weight:400}
.tg .prfeat li{font-family:var(--f-app);font-size:13.5px;line-height:1.55}
.tg .pr-sub,.tg .pr-note{font-family:var(--f-app)}
.tg .pr-school{border:1px solid var(--bd4);border-radius:14px;background:var(--card);font-family:var(--f-app);font-weight:500;box-shadow:var(--sh1)}
.tg .permprimer-overlay{background:rgba(20,20,19,.42);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.tg .permprimer-card{border-radius:24px;box-shadow:0 30px 80px -30px rgba(20,20,19,.5)}
.tg .permprimer-title{font-family:var(--f-app);font-size:18px;font-weight:500}
.tg .permprimer-body{font-size:13.5px;line-height:1.6}
.tg .permprimer-btn,.tg .permprimer-btn2{font-family:var(--f-app);font-weight:500;border-radius:14px}

/* ══════════ playing along: the moment before the first note ══════════
   The set-up used to sit under a navy scrim that turned the cream stage
   grey. It is frosted paper now: the lane shows through, the choices read. */
.tg .songhdr{border-bottom:1px solid var(--bd2);background:var(--bg)}
.tg .songhtitle{font-family:var(--f-app);font-size:16px;font-weight:500}
.tg .songhtitle small{color:var(--clay);letter-spacing:0}
.tg .songready{gap:14px;background:rgba(250,249,245,.8);-webkit-backdrop-filter:blur(12px) saturate(1.1);backdrop-filter:blur(12px) saturate(1.1)}
html[data-theme="dark"] .tg .songready{background:rgba(13,13,12,.78)}
.tg .songready-info{font-family:var(--f-app);font-size:16px;font-weight:500;color:var(--text)}
.tg .songtempo{gap:8px;flex-wrap:wrap;justify-content:center}
.tg .songtempobtn{min-height:36px;box-sizing:border-box;padding:0 15px;border-radius:999px;border:1px solid var(--bd4);background:var(--card);color:var(--text2);
  font-family:var(--f-num);font-size:12.5px;font-weight:500;box-shadow:var(--sh1)}
.tg .songtempobtn.on{border-color:var(--clay);color:var(--clay-ink);background:var(--clay-t1);box-shadow:inset 0 0 0 1px var(--clay)}
.tg .songhandlbl{font-family:var(--f-app);font-size:13px;color:var(--muted);margin-bottom:8px;text-align:center}
.tg .songhands{display:flex;gap:8px;justify-content:center;width:100%;max-width:380px;margin:0 auto}
.tg .songhandbtn{flex:1;min-height:46px;padding:8px 10px;border-radius:14px;border:1px solid var(--bd4);background:var(--card);color:var(--text2);
  font-family:var(--f-app);font-size:14px;font-weight:500;white-space:nowrap;cursor:pointer;box-shadow:var(--sh1);transition:border-color .15s,background .15s}
.tg .songhandbtn.on{border-color:var(--clay);background:var(--clay-t1);color:var(--clay-ink);box-shadow:inset 0 0 0 1px var(--clay)}
.tg .songready-btns{gap:10px}
.tg .songready-btns .songbtn{min-width:132px;border-radius:999px}
.tg .songsrc,.tg .songsrcbar{font-family:var(--f-app);font-size:12px;color:var(--muted)}

/* ══════════ the teacher's own pop-ups ══════════ */
.tg .atpopup{background:rgba(20,20,19,.42);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.tg .atpopup-card{border:1px solid var(--bd2);border-radius:24px;padding:18px 18px 16px;box-shadow:0 30px 80px -30px rgba(20,20,19,.5),0 2px 6px rgba(20,20,19,.06)}
.tg .atpopup-tt{font-family:var(--f-app);font-size:13.5px;font-weight:500;letter-spacing:0;color:var(--clay-ink)}
.tg .atpopup-x{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px}
.tg .atpopup-x:hover{background:var(--card2)}
.tg .atpopup-weak{font-family:var(--f-app);font-size:16px;font-weight:500;line-height:1.6}
.tg .atpopup-steps{font-family:var(--f-app);gap:8px}
.tg .atpopup-step{border-radius:14px;border:1px solid var(--bd2);background:var(--card);box-shadow:var(--sh1);font-family:var(--f-app);padding:11px 14px}
.tg .atpopup-step:active{background:var(--card2)}
.tg .atpopup-step-go{color:var(--clay-ink);font-weight:500}
.tg .atpopup-ok{min-height:48px;border-radius:14px;background:var(--clay-btn);font-family:var(--f-app);font-size:14.5px;font-weight:500;letter-spacing:0;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 6px 14px -8px rgba(185,83,47,.75)}

/* ══════════ the challenge violet ══════════
   Violet marks the challenge features (the ear-gym ladder, "test yourself").
   It stays — at a depth that small text can be read in, on either theme. */
.tg{--vio:#7447e0;--vio-ink:#6a43d6;--vio-t:rgba(124,78,228,.08);--vio-ln:rgba(124,78,228,.3)}
html[data-theme="dark"] .tg{--vio-ink:#b9a4ff;--vio-t:rgba(167,139,250,.12);--vio-ln:rgba(167,139,250,.36)}
.tg .tdgo.vio,.tg .songbtn.go.vio{background:linear-gradient(180deg,#8a5cf0,#7447e0);color:#fff;border:0;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 1px 2px rgba(60,30,120,.2),0 6px 14px -8px rgba(100,60,200,.75)}

/* ══════════ small things ══════════ */
/* white on the brand terracotta is 3:1 — the small badges and "on" states
   that carry white text stand on the richer shade */
.tg .settoggle.on,.tg .setlangbtn.on{background:var(--clay-btn);color:#fff;border-color:transparent}
.tg .settoggle,.tg .setlangbtn,.tg .setbtn{font-family:var(--f-app);font-weight:500}
.tg .billsave{background:var(--clay-t1);color:var(--clay-ink);font-size:10.5px}
.tg .billtog.on .billsave{background:rgba(255,255,255,.22);color:#fff}
.tg .skt-chip-r,.tg .skt-rank,.tg .skt-ttl i{color:var(--cc);color:color-mix(in srgb,var(--cc) 62%,#000)}
html[data-theme="dark"] .tg .skt-chip-r,html[data-theme="dark"] .tg .skt-rank,html[data-theme="dark"] .tg .skt-ttl i{color:color-mix(in srgb,var(--cc) 70%,#fff)}
.tg .profrankbadge{color:color-mix(in srgb,var(--lv-c,#d97757) 72%,#000)}
html[data-theme="dark"] .tg .profrankbadge{color:color-mix(in srgb,var(--lv-c,#d97757) 72%,#fff)}
.tg .expnum{color:var(--clay-ink)}
.tg .admstu-row-sub{color:var(--muted)}

.tg .replaybtn{white-space:nowrap}

/* owner's call: square-cornered cards, the square logo, the orange menu icon */
.tg .hdr .lbox,.tg .drawer-brand .lbox{border-radius:5px}
/* the header wordmark in a true square box */
.tg .hdr .lbox{width:44px;height:44px;min-width:44px;padding:0;box-sizing:border-box;font-size:11.5px;letter-spacing:0!important;text-indent:0}
.tg .hamb span{height:2.5px;background:#d97757}
.tg .hamb span:nth-child(2){width:100%}

/* the learning path: small, tight cards, as the previous version had them */
.tg .pcard{padding:10px 11px 9px}
.tg .pcardlevel{font-size:11px;margin-bottom:4px}
.tg .pcardicon{font-size:24px;margin-bottom:5px}
.tg .pcardtitle{font-size:13px;margin-bottom:2px;line-height:1.3}
.tg .pcardsub{font-size:11px;line-height:1.4;margin-bottom:7px}
.tg .pgrouphdr{margin-bottom:6px}

/* ══════════ a reading width on wide screens ══════════ */
@media (min-width:900px){
  /* two columns stay two (a tapped card opens its panel under its own row of
     two), so the column narrows to keep the cards in proportion */
  .tg .profscroll{padding-left:max(0px,calc((100% - 780px)/2));padding-right:max(0px,calc((100% - 780px)/2))}
  /* the conversation keeps the same measure; the piano above it stays wide */
  .tg .msgs,.tg .chatstarters,.tg .iw,.tg .chdr{padding-left:max(14px,calc((100% - 780px)/2));padding-right:max(14px,calc((100% - 780px)/2))}
  .tg .dailyrec{max-width:756px;margin-left:auto;margin-right:auto}
  .tg .pw .plblrow{max-width:1100px;margin-left:auto;margin-right:auto}
  .tg .pw .handsel,.tg .pw .practicebtn{max-width:760px;margin-left:auto;margin-right:auto}
}
@media (prefers-reduced-motion:reduce){.tg .pcard{transition:none}}

/* PvP knowledge-break card in light mode: the app's cream card, clay button */
html:not([data-theme="dark"]) .pvpstandby{background:rgba(40,30,20,.35)}
html:not([data-theme="dark"]) .pvpstandby-card{background:#fffdf9;border-color:#ecdcd0;box-shadow:0 26px 60px -22px rgba(60,40,20,.45)}
html:not([data-theme="dark"]) .pvpstandby-ic{filter:none}
html:not([data-theme="dark"]) .pvpstandby-card em{color:#a8502f}
html:not([data-theme="dark"]) .pvpstandby-card b{color:#2b2622;text-shadow:none}
/* the super's question: the dark card's pale ink vanished on the light card */
html:not([data-theme="dark"]) .pvpultq-card p{color:var(--clay-ink,#a8502f);text-shadow:none}
html:not([data-theme="dark"]) .pvpstandby-card p{color:#5c554d}
html:not([data-theme="dark"]) .pvpstandby-n{color:#7a7168;background:#f4efe7;border-color:#e6ddd1}
html:not([data-theme="dark"]) .pvpstandby-go{background:#efe9e1;color:#9a9087;border-color:#e2d8cc}
html:not([data-theme="dark"]) .pvpstandby-go::before{background:linear-gradient(90deg,#f0c2ae,#e8a488)}
html:not([data-theme="dark"]) .pvpstandby-go.on{color:#fff;border-color:#c4623f;background:linear-gradient(180deg,#e08563,#c4623f);box-shadow:0 10px 26px -12px #c4623f}
html:not([data-theme="dark"]) .pvpstandby-card i{color:#8a8178}

/* fight controls in light mode: solid colour tiles, full-colour icons */
html:not([data-theme="dark"]) .pvpact>b,html:not([data-theme="dark"]) .pvpdir>span:first-child,html:not([data-theme="dark"]) .pvpskbtn>b,html:not([data-theme="dark"]) .pvpopt>b{filter:drop-shadow(0 1px 1px rgba(0,0,0,.18))!important}
html:not([data-theme="dark"]) .pvpact>i,html:not([data-theme="dark"]) .pvpact i{color:#fff!important;opacity:1;font-weight:600}
html:not([data-theme="dark"]) .pvpact.fire{background:linear-gradient(160deg,#f08a5d,#d9603b)!important;border-color:transparent!important;color:#fff!important;box-shadow:0 8px 18px -10px #d9603b,inset 0 1px 0 rgba(255,255,255,.35)!important}
html:not([data-theme="dark"]) .pvpact.jump{background:linear-gradient(160deg,#3cc68a,#1f9a66)!important;border-color:transparent!important;color:#fff!important;box-shadow:0 8px 18px -10px #1f9a66,inset 0 1px 0 rgba(255,255,255,.35)!important}
html:not([data-theme="dark"]) .pvpact.punch{background:linear-gradient(160deg,#e2865f,#c4623f)!important;border-color:transparent!important;color:#fff!important;box-shadow:0 8px 18px -10px #c4623f,inset 0 1px 0 rgba(255,255,255,.35)!important}
html:not([data-theme="dark"]) .pvpact.kick{background:linear-gradient(160deg,#e0b43a,#c08a17)!important;border-color:transparent!important;color:#fff!important;box-shadow:0 8px 18px -10px #c08a17,inset 0 1px 0 rgba(255,255,255,.35)!important}
html:not([data-theme="dark"]) .pvpact.rocket{background:linear-gradient(160deg,#5a9be0,#3673c2)!important;border-color:transparent!important;color:#fff!important;box-shadow:0 8px 18px -10px #3673c2,inset 0 1px 0 rgba(255,255,255,.35)!important}
html:not([data-theme="dark"]) .pvpact.petcmd{background:linear-gradient(160deg,#b77be0,#8a4fc2)!important;border-color:transparent!important;color:#fff!important;box-shadow:0 8px 18px -10px #8a4fc2,inset 0 1px 0 rgba(255,255,255,.35)!important}
html:not([data-theme="dark"]) .pvpskbtn,html:not([data-theme="dark"]) .pvpopt{background:linear-gradient(160deg,#8b7ae6,#6a55c9)!important;border-color:transparent!important;box-shadow:0 8px 18px -10px #6a55c9!important}
html:not([data-theme="dark"]) .pvpskbtn *,html:not([data-theme="dark"]) .pvpopt *{color:#fff!important}
html:not([data-theme="dark"]) .pvpdir{background:linear-gradient(160deg,#fff7f1,#f6e3d7)!important;border-color:#e9b99f!important;box-shadow:0 6px 14px -10px rgba(160,80,40,.55)!important}
html:not([data-theme="dark"]) .pvpdir *{color:#a8502f!important}

/* the floating get-the-app button sits on the fight pads: hide it mid-fight */
body:has(.pvppage.fight) .apkpill{display:none!important}

/* lite fight (touch / low-end): keep the look, drop the per-frame repaint */
.pvppage.fight.lite .pvpfighter svg *,.pvppage.fight.lite .pvppet3 svg *,.pvppage.fight.lite .pvpwall{animation:none!important}
.pvppage.fight.lite .pvpfighter,.pvppage.fight.lite .pvpfighter *{filter:none!important;-webkit-box-reflect:none!important}
.pvppage.fight.lite .pvpfighter{will-change:transform}
.pvppage.fight.lite *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}

/* PvP quiz keyboard in light mode: a real white/black keyboard, blue answer light */
html:not([data-theme="dark"]) .x3 .pvpkey{background:linear-gradient(180deg,#fff 78%,#f1eee8)!important;border:1px solid #cfc9bf!important;color:#6b6259!important;box-shadow:inset 0 -3px 0 #e6e1d8,0 2px 3px rgba(40,30,20,.14)!important;backdrop-filter:none!important}
html:not([data-theme="dark"]) .x3 .pvpkey.blk{background:linear-gradient(180deg,#2c2925,#121110 88%,#24211d)!important;border-color:#0c0b0a!important;color:#e9e4dc!important;box-shadow:0 3px 6px rgba(20,15,10,.45)!important}
html:not([data-theme="dark"]) .x3 .pvpkey:active{background:linear-gradient(180deg,#eef4ff,#dde8fb)!important}
html:not([data-theme="dark"]) .x3 .pvpkey.blk:active{background:linear-gradient(180deg,#3a3630,#1a1917)!important}
html:not([data-theme="dark"]) .x3 .pvpkey.right,html:not([data-theme="dark"]) .x3 .pvpkey.blk.right{background:linear-gradient(180deg,#5cc8ff,#1f8fe0)!important;border-color:#1a7cc4!important;color:#fff!important;box-shadow:0 0 0 2px rgba(92,200,255,.55),0 0 20px rgba(31,143,224,.55)!important}

/* the fight room in light mode stands in a painted dusk arena instead of on
   blank white; one static image, painted once, so it costs nothing per frame */
html:not([data-theme="dark"]) .pvppage.fight .pvpstage{background:#f3c9a8 url("./img/arena-dusk.svg") center bottom / cover no-repeat!important}
html:not([data-theme="dark"]) .pvppage.fight .pvpstage>.sp3{background:transparent!important}
html:not([data-theme="dark"]) .pvppage.fight .pvpstage>.sp3 *{background:transparent!important}

/* portrait fight: skills stacked above the arrows */
.pvppad-lcol{display:flex;flex-direction:column;gap:9px;min-width:0;flex:1;max-width:210px}
.pvppad-lcol .pvpskills{margin:0;padding:0;max-width:none}
.pvppad-lcol .pvpskbtns{grid-template-columns:1fr;gap:7px}
.pvppad-lcol .pvpskbtn{flex-direction:row;justify-content:center;gap:8px;padding:9px 8px}
.pvppad-lcol .pvpskbtn-ic{width:22px;height:22px}
.pvppad-lcol .pvpskbtn i{display:none}
.pvppage.land .pvppad-lcol{display:contents}

/* portrait skills: two square tiles side by side, each its own colour */
.pvppad-lcol .pvpskbtns{grid-template-columns:repeat(2,76px)!important;gap:9px}
.pvppad-lcol .pvpskbtn{width:76px;height:76px;aspect-ratio:1;flex-direction:column!important;gap:4px!important;padding:6px!important;border-radius:16px}
.pvppad-lcol .pvpskbtn b{font-size:10.5px;line-height:1.15}
html:not([data-theme="dark"]) .pvppad-lcol .pvpskbtn{background:linear-gradient(160deg,#ff7eb3,#e0457f)!important;box-shadow:0 8px 18px -10px #e0457f!important}
html:not([data-theme="dark"]) .pvppad-lcol .pvpskbtn.ult{background:linear-gradient(160deg,#8b7ae6,#5b45c2)!important;box-shadow:0 8px 18px -10px #5b45c2!important}

/* landscape full screen: the answer keyboard rides up to the fighters' waist
   line instead of sitting on the bottom edge */
:fullscreen .pvppage.fight.land .pvpkeys{top:57%;bottom:auto}
.pvppage.fight.land:fullscreen .pvpkeys{top:57%;bottom:auto}
:-webkit-full-screen .pvppage.fight.land .pvpkeys{top:57%;bottom:auto}

/* fighters/pet are eased by a frame loop in pvp-arena; keep them on their own layers */
.pvppage.fight .pvpfighter,.pvppage.fight .pvppet3{will-change:transform}

/* header PVP shortcut: styled as .hdrgo (white round, clay line icon) */
.tg .hdr .hdr-pvp{margin-left:8px}

/* portrait: lift the skills + arrows column 5% of the screen */
.pvppage.fight:not(.land) .pvppad-lcol{transform:translateY(-5vh)}

/* ── fight motion that reads as weight, not keyframes ──
   Lunges and knock-backs tween with a slight overshoot (a body that carries
   momentum and settles), and each fighter breathes and shifts its weight in
   idle. All of it is transform on wrapper layers, so it runs on the
   compositor and never repaints the robot's SVG. */
.pvppage.fight .pvpfighter-in{transition:transform .26s cubic-bezier(.22,1.25,.36,1)}
.pvppage.fight .pvpfighter.knock .pvpfighter-in{transition-duration:.16s}
.pvppage.fight .pvpfbody{transform-origin:50% 100%;animation:pvpBreath 2.6s ease-in-out infinite;will-change:transform}
.pvppage.fight .pvpfighter.op .pvpfbody{animation-duration:2.9s;animation-delay:-1.1s}
.pvppage.fight .pvpfighter.lunge .pvpfbody,.pvppage.fight .pvpfighter.knock .pvpfbody{animation-play-state:paused}
@keyframes pvpBreath{0%,100%{transform:translateY(0) rotate(0) scaleY(1)}
  30%{transform:translateY(-1.2%) rotate(-.6deg) scaleY(1.012)}
  60%{transform:translateY(-.4%) rotate(.5deg) scaleY(1.004)}}
@media (prefers-reduced-motion:reduce){.pvppage.fight .pvpfbody{animation:none}.pvppage.fight .pvpfighter-in{transition:none}}
.pvpbody.pvpbody-top{padding-bottom:0}
.pvpbody.pvpbody-top .pvpsec-h:first-child{margin-top:4px}

/* the pathway's upgrade call-to-action: royal violet with a gold hairline and
   a slow sheen, so it reads a notch more luxurious than any other button */
.tg .pgupgrade{position:relative;overflow:hidden;flex-shrink:0;margin-left:auto;margin-right:8px;display:inline-flex;align-items:center;gap:7px;
  padding:9px 16px;border-radius:999px;cursor:pointer;white-space:nowrap;
  font-family:var(--f-app);font-weight:600;font-size:13px;letter-spacing:.02em;color:#fff;
  border:1px solid rgba(255,214,140,.75);
  background:linear-gradient(135deg,#9a6bff 0%,#6d3fe0 45%,#4a23a8 100%);
  box-shadow:0 10px 22px -10px #5b2fd0,inset 0 1px 0 rgba(255,255,255,.4),inset 0 -2px 0 rgba(30,10,80,.35);
  text-shadow:0 1px 1px rgba(30,10,80,.45);animation:pgUpGlow 2.8s ease-in-out infinite}
.tg .pgupgrade::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:45%;pointer-events:none;
  background:linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-20deg);
  animation:pgUpSheen 3.4s ease-in-out infinite}
.tg .pgmentor{flex-shrink:0;margin-left:auto;margin-right:0;display:inline-flex;align-items:center;gap:5px;padding:6px 12px;border-radius:999px;border:0;background:linear-gradient(135deg,#7c3aed,#9333ea);color:#fff;font-family:var(--f-app);font-size:12.5px;font-weight:800;letter-spacing:.2px;box-shadow:0 4px 14px -3px rgba(124,58,237,.65);cursor:pointer;touch-action:manipulation;white-space:nowrap}
.tg .pgmentor:active{transform:scale(.95)}
.tg .pgmentor+.pgupgrade{margin-left:0}
.tg .pgupgrade-crown{filter:drop-shadow(0 1px 1px rgba(60,20,0,.4))}
.tg .pgupgrade:active{transform:scale(.95)}
@keyframes pgUpGlow{0%,100%{box-shadow:0 10px 22px -10px #5b2fd0,inset 0 1px 0 rgba(255,255,255,.4),inset 0 -2px 0 rgba(30,10,80,.35),0 0 0 0 rgba(124,77,255,.45)}
  50%{box-shadow:0 10px 22px -10px #5b2fd0,inset 0 1px 0 rgba(255,255,255,.4),inset 0 -2px 0 rgba(30,10,80,.35),0 0 0 7px rgba(124,77,255,0)}}
@keyframes pgUpSheen{0%,55%{left:-60%}85%,100%{left:130%}}
@media (prefers-reduced-motion:reduce){.tg .pgupgrade,.tg .pgupgrade::after{animation:none}}
@media (max-width:380px){.tg .pgupgrade{padding:8px 12px;font-size:12px}}

/* notification event invite */
.notifevt{position:relative;text-align:center;padding-top:26px!important}
.notifevt .atpopup-x{position:absolute;top:10px;right:12px}
.notifevt-ic{font-size:46px;line-height:1;animation:notifRing 1.6s ease-in-out infinite;transform-origin:50% 10%}
@keyframes notifRing{0%,60%,100%{transform:rotate(0)}10%{transform:rotate(14deg)}20%{transform:rotate(-12deg)}30%{transform:rotate(8deg)}40%{transform:rotate(-5deg)}}
.notifevt-tag{display:inline-block;margin:10px 0 4px;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.06em;color:#fff;background:linear-gradient(135deg,#9a6bff,#5b2fd0)}
.notifevt-h{font-family:var(--f-app);font-weight:700;font-size:19px;color:var(--text,#2b2622);margin:4px 0 12px;text-wrap:balance}
.notifevt-rw{display:flex;gap:10px;justify-content:center;margin-bottom:12px}
.notifevt-rw span{flex:1;max-width:150px;display:flex;flex-direction:column;gap:2px;padding:10px 6px;border-radius:14px;background:linear-gradient(160deg,#fff7e6,#ffe9c2);border:1px solid #f2d39a}
.notifevt-rw b{font-family:var(--f-num);font-size:18px;color:#8a5a00}
.notifevt-rw i{font-style:normal;font-size:12px;color:#8a6a3a}
.notifevt-p{font-size:13px;line-height:1.5;color:var(--muted,#6b6259);margin-bottom:14px;text-wrap:balance}
.notifevt-go{width:100%;padding:13px;border:0;border-radius:14px;cursor:pointer;font-family:var(--f-app);font-weight:700;font-size:15px;color:#fff;
  background:linear-gradient(135deg,#e2865f,#c4623f);box-shadow:0 10px 22px -10px #c4623f}
.notifevt-toast{position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:3000;padding:12px 18px;border-radius:14px;font-weight:700;color:#fff;
  background:linear-gradient(135deg,#9a6bff,#5b2fd0);box-shadow:0 12px 28px -12px #5b2fd0;white-space:nowrap}
.setrow.notifglow{border-radius:12px;box-shadow:0 0 0 2px #d97757,0 0 18px rgba(217,119,87,.55);animation:notifGlowP 1.2s ease-in-out infinite}
@keyframes notifGlowP{50%{box-shadow:0 0 0 2px #d97757,0 0 4px rgba(217,119,87,.2)}}
.atpopup.notifevt-wrap{z-index:2600!important}

/* ── strikes with weight ──
   A strike was a static offset; now the body moves like a blow: a small
   pull-back, a drive forward with the torso leaning in, a slight overshoot,
   a settle — and a hit is a recoil with a twist and a bounce. Transform-only
   keyframes on the wrapper (compositor). Limbs snap out fast, ease back. */
.pvppage.fight .ca-limb{transition:transform .11s cubic-bezier(.2,.9,.25,1.15)!important}
.pvppage.fight .pvpfighter.me.lunge .pvpfighter-in{animation:pvpLungeMe .42s cubic-bezier(.3,.7,.3,1) both}
.pvppage.fight .pvpfighter.op.lunge .pvpfighter-in{animation:pvpLungeOp .42s cubic-bezier(.3,.7,.3,1) both}
.pvppage.fight .pvpfighter.me.knock .pvpfighter-in{animation:pvpKnockMe .38s cubic-bezier(.2,.8,.3,1) both}
.pvppage.fight .pvpfighter.op.knock .pvpfighter-in{animation:pvpKnockOp .38s cubic-bezier(.2,.8,.3,1) both}
@keyframes pvpLungeMe{0%{transform:none}14%{transform:translateX(-5%) rotate(2.5deg) scale(.98,1.02)}
  42%{transform:translateX(42%) rotate(-5deg) scale(1.06,.97)}62%{transform:translateX(36%) rotate(-3deg) scale(1.03)}100%{transform:translateX(30%) rotate(-1.5deg)}}
@keyframes pvpLungeOp{0%{transform:none}14%{transform:translateX(5%) rotate(-2.5deg) scale(.98,1.02)}
  42%{transform:translateX(-42%) rotate(5deg) scale(1.06,.97)}62%{transform:translateX(-36%) rotate(3deg) scale(1.03)}100%{transform:translateX(-30%) rotate(1.5deg)}}
@keyframes pvpKnockMe{0%{transform:none}22%{transform:translateX(-14%) rotate(-8deg) scale(.97,1.02)}
  48%{transform:translateX(-9%) rotate(-4deg)}72%{transform:translateX(-11%) rotate(-5deg)}100%{transform:translateX(-8%) rotate(-3deg)}}
@keyframes pvpKnockOp{0%{transform:none}22%{transform:translateX(14%) rotate(8deg) scale(.97,1.02)}
  48%{transform:translateX(9%) rotate(4deg)}72%{transform:translateX(11%) rotate(5deg)}100%{transform:translateX(8%) rotate(3deg)}}
@media (prefers-reduced-motion:reduce){.pvppage.fight .pvpfighter-in{animation:none!important}}
`,O=`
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
`,I=`
/* ══════════ AX-1 · the tab bar ══════════
   The last child of the full-height column: pages are flex:1, so they end above it. */
/* owner 2026-10-09: the Arena and Me tabs replace the two header shortcuts (PvP, profile robot) */
.ux2 .hdr .hdrgo{display:none}
.ux2 .tabbar{flex-shrink:0;margin-top:auto;position:relative;z-index:25;display:flex;align-items:stretch;justify-content:space-around;
  padding:5px 8px calc(5px + env(safe-area-inset-bottom,0px));
  background:var(--card);border-top:1px solid var(--bd2);box-shadow:0 -12px 30px -24px rgba(20,20,19,.5)}
.ux2 .tab{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
  padding:3px 0 1px;border:0;background:transparent;color:var(--muted);font-family:var(--f-app);cursor:pointer;
  -webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:color .2s}
.ux2 .tab-ic{display:flex;align-items:center;justify-content:center;width:min(56px,100%);height:30px;border-radius:15px;
  transition:background .24s ease,transform .32s cubic-bezier(.3,1.6,.5,1)}
.ux2 .tab.on{color:var(--clay-ink)}
.ux2 .tab.on .tab-ic{background:var(--clay-t2)}
.ux2 .tab:active .tab-ic{transform:scale(.9)}
.ux2 .tab-lb{font-size:11px;line-height:1.2;font-weight:500;letter-spacing:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media (max-width:380px){.ux2 .tab-lb{font-size:10px;letter-spacing:-.2px}.ux2 .tabbar{padding-left:2px;padding-right:2px}}
.ux2 .tab:focus-visible{outline:none}
.ux2 .tab:focus-visible .tab-ic{box-shadow:0 0 0 2px var(--clay)}
/* the on-screen keyboard owns the bottom of the screen while a text field has focus */
.kbd .ux2 .tabbar{display:none}
/* what floats at the bottom of the screen steps up over the bar */
.ux2 .apkpill{bottom:calc(74px + env(safe-area-inset-bottom,0px))}
.ux2 .installbanner{bottom:calc(72px + env(safe-area-inset-bottom,0px))}
.ux2 .mascot{bottom:calc(96px + env(safe-area-inset-bottom,0px))}

/* ══════════ AX-3 · one icon language ══════════
   Lucide line icons (ux-icons.tsx) take the place of the emoji that name a place, a mode or a lesson. They draw in currentColor,
   so each one wears the colour of the slot it sits in. */
.ux2 .uxi{display:block;flex:none;pointer-events:none}
.ux2 .uxi.uxi-inl{display:inline-block;vertical-align:-4px}
.ux2 .songcard-ic{color:color-mix(in srgb,var(--sc,var(--clay)) 70%,var(--text))}
.ux2 .songcard-go{display:flex;align-items:center;color:var(--muted)}
.ux2 .drawericon{font-size:0}
.ux2 .drawericon svg.uxi{display:block}
.ux2 .pgicon{display:flex;align-items:center;color:var(--gc,var(--clay-ink))}
.ux2 .pcardicon{display:flex;align-items:center;height:28px;line-height:0;color:var(--ac,var(--clay-ink))}
.ux2 .ptrail-node{color:var(--gc,var(--clay-ink))}
@media (max-width:359px){.ux2 .tab-ic{width:46px}}
@media (min-width:700px){.ux2 .tabbar{justify-content:center;gap:14px}.ux2 .tab{flex:0 0 118px}}
@media (prefers-reduced-motion:reduce){.ux2 .tab,.ux2 .tab-ic{transition:none}}

/* ══════════ AX-2 · motion and touch ══════════
   Pages arrive (a short rise and fade), cards settle in a quick stagger, a press gives under the finger and springs back, and a
   sheet slides up. Only transform and opacity move. A touch screen has no hover, so the hover lift is switched off there — a
   card must not stay raised after a tap. */
@keyframes uxEnter{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes uxSheet{from{opacity:0;transform:translateY(28px) scale(.985)}to{opacity:1;transform:none}}
.ux2 .pathpage,.ux2 .profscroll,.ux2 .pvppage,.ux2 .petpage{animation:uxEnter .34s cubic-bezier(.2,.8,.2,1) both}
.ux2 .pgrid>.pcard:nth-child(-n+8),.ux2 .songgrid>.songcard:nth-child(-n+8){animation:uxEnter .38s cubic-bezier(.2,.8,.2,1) both}
.ux2 .pgrid>.pcard:nth-child(2),.ux2 .songgrid>.songcard:nth-child(2){animation-delay:.04s}
.ux2 .pgrid>.pcard:nth-child(3),.ux2 .songgrid>.songcard:nth-child(3){animation-delay:.08s}
.ux2 .pgrid>.pcard:nth-child(4),.ux2 .songgrid>.songcard:nth-child(4){animation-delay:.12s}
.ux2 .pgrid>.pcard:nth-child(5),.ux2 .songgrid>.songcard:nth-child(5){animation-delay:.16s}
.ux2 .pgrid>.pcard:nth-child(6),.ux2 .songgrid>.songcard:nth-child(6){animation-delay:.2s}
.ux2 .pgrid>.pcard:nth-child(7),.ux2 .songgrid>.songcard:nth-child(7){animation-delay:.24s}
.ux2 .pgrid>.pcard:nth-child(8),.ux2 .songgrid>.songcard:nth-child(8){animation-delay:.28s}
/* the press: quick down, springy back */
.ux2 .pcard,.ux2 .songcard,.ux2 .studiocard,.ux2 .draweritem,.ux2 .songbtn,.ux2 .settoggle,.ux2 .setlangbtn{
  transition:transform .32s cubic-bezier(.3,1.5,.5,1),box-shadow .2s,background-color .2s,border-color .2s,color .2s;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.ux2 .pcard:active,.ux2 .songcard:active,.ux2 .studiocard:active,.ux2 .draweritem:active,.ux2 .songbtn:active,.ux2 .settoggle:active,.ux2 .setlangbtn:active{
  transform:scale(.97);transition-duration:.08s}
/* sheets rise instead of popping */
.ux2 .modal-box,.ux2 .setcard:not(.shop-full),.ux2 .keypanel{animation:uxSheet .32s cubic-bezier(.2,.9,.25,1) both}
@media (hover:none){
  .tg.ux2 .songcard:hover,.tg.ux2 .pcard:hover,.tg.ux2 .studiocard:hover,.tg.ux2 .draweritem:hover,.tg.ux2 .hamb:hover,
  .tg.ux2 .hdrgo:hover,.tg.ux2 .shopbtn:hover,.tg.ux2 .flagbtn:hover{transform:none;box-shadow:none}
}
@media (prefers-reduced-motion:reduce){
  .ux2 .pathpage,.ux2 .profscroll,.ux2 .pvppage,.ux2 .petpage,.ux2 .pgrid>.pcard,.ux2 .songgrid>.songcard,
  .ux2 .modal-box,.ux2 .setcard,.ux2 .keypanel{animation:none}
  .ux2 .pcard,.ux2 .songcard,.ux2 .studiocard,.ux2 .draweritem,.ux2 .songbtn,.ux2 .settoggle,.ux2 .setlangbtn{transition:none}
  .ux2 .pcard:active,.ux2 .songcard:active,.ux2 .studiocard:active,.ux2 .draweritem:active,.ux2 .songbtn:active{transform:none}
}

/* ══════════ AX-4 · large titles and native controls ══════════ */
.ux2 .pathhero{text-align:left;align-items:flex-start}
.ux2 .pathhero .pathh1{font-size:32px;font-weight:500;letter-spacing:0;line-height:1.15;text-align:left}
.ux2 .pathhero:has(.pathh1) .pathbadge{display:none}
.ux2 .uxtitle{padding:6px 4px 2px}
.ux2 .uxtitle h1{margin:0;font-size:32px;font-weight:500;line-height:1.15;letter-spacing:0;color:var(--text)}
.ux2 .uxtitle p{margin:6px 0 0;font-size:14px;line-height:1.45;color:var(--muted)}
/* language buttons read as one segmented control */
.ux2 .setlangs{gap:0;padding:3px;border-radius:12px;background:var(--clay-t1);border:1px solid var(--bd2)}
.ux2 .setlangbtn{border:0;background:transparent;border-radius:9px}
.ux2 .setlangbtn.on{background:var(--card);color:var(--clay-ink);box-shadow:0 1px 3px rgba(20,20,19,.18)}

/* iOS-style switch: the same on/off button, drawn as a track and a knob (its words stay in the DOM for screen readers) */
.ux2 .settoggle{position:relative;width:52px;min-width:52px;height:31px;padding:0;border:0;border-radius:16px;font-size:0;color:transparent;
  background:var(--bd2);transition:background .22s ease}
.ux2 .settoggle::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;
  box-shadow:0 2px 5px rgba(20,20,19,.3);transition:transform .28s cubic-bezier(.3,1.4,.5,1)}
.ux2 .settoggle.on{background:var(--clay-btn,var(--clay))}
.ux2 .settoggle.on::after{transform:translateX(21px)}
@media (prefers-reduced-motion:reduce){.ux2 .settoggle,.ux2 .settoggle::after{transition:none}}
`,D=`
/* ── Light/dark mode variables — light is the CSS baseline (:root) so a first-time visit
   paints light immediately with no flash-of-dark before React mounts and sets the attribute;
   html[data-theme="dark"] is the opt-in override for anyone who picks Dark in Settings.
   Light mode's neutrals (bg/card/text/borders) follow Anthropic's own brand palette —
   #faf9f5 warm cream, #141413 near-black text, #e8e6dc/#b0aea5 warm grays — with this
   app's own pink (#d97757, unchanged, not a variable) staying the one accent color. ── */
:root{
  /* Declaring the scheme is what stops an in-app WebView (Messenger, LINE) in
     dark mode from ALGORITHMICALLY DARKENING the page — inverting colours it
     picked itself — and it is what makes native form controls, scrollbars and
     the canvas behind the page match the theme we actually painted. The app's
     theme is a user choice (Settings), never the OS's, so each block states
     the scheme it really is rather than offering "light dark". */
  color-scheme: light;
  --bg: #faf9f5;
  --card: #ffffff;
  --card2: #f5f4f0;
  --card3: #efeee6;
  --grad1: #eae8de;
  --text: #141413;
  --text2: #4a463f;
  --muted: #7d7a70;
  --bd1: #14141312;
  --bd2: #14141314;
  --bd3: #14141310;
  --bd4: #1414131f;
  --bd5: #14141322;
  --bd6: #1414130d;
}
html[data-theme="dark"]{
  color-scheme: dark;
  --bg: #0d0d0c;
  --card: #171615;
  --card2: #1e1c1a;
  --card3: #262320;
  --grad1: #2e2b27;
  --text: #faf9f5;
  --text2: #c9c6bd;
  --muted: #928f86;
  --bd1: #ffffff12;
  --bd2: #ffffff14;
  --bd3: #ffffff10;
  --bd4: #ffffff1f;
  --bd5: #ffffff22;
  --bd6: #ffffff0d;
}
/* index.html has a static (pre-JS-paint) copy of the light --bg value on these same
   three selectors, purely so first paint isn't a flash of white before this stylesheet
   loads — this rule is what actually keeps the root background in sync with the toggle
   afterward (it wins the cascade: this <style> tag is injected, so it's later in the DOM
   than the one already in <head>, and both rules have equal specificity). */
html, body, #root{background:var(--bg)}

/* Mobile viewport height: 100vh is the LARGE viewport (behind the browser's
   URL bar) on phones, so an app shell sized with it is taller than the visible
   screen — the bottom bar gets pushed off / pages feel "too long". 100dvh is
   the dynamic viewport height (shrinks/grows with the URL bar); the vh line
   stays first as the fallback for browsers without dvh (all modern ones have
   it: iOS 15.4+, Chrome 108+, Android WebView 108+). */
.tg{font-family:var(--f-app);background:var(--bg);color:var(--text2);height:100vh;height:100dvh;display:flex;flex-direction:column;overflow:hidden;position:relative}
.tg>*{position:relative;z-index:1}

/* ── Mobile safe-area overrides (kept near the top of the file so the
   viewport-height + notch/home-indicator handling lives in one place).
   These are ADDITIVE declarations — none of the base rules below define
   padding-top/padding-bottom for these selectors, so nothing is duplicated.
   The .tg prefix raises specificity above the base rules defined later in
   the file (which would otherwise win by source order); every overlay/dialog
   below renders inside the .tg app root, so the prefix always matches. */
.tg .practicehdr,.tg .songhdr{padding-top:calc(12px + env(safe-area-inset-top,0px))}
.tg .modal-ov,.tg .setov{padding-top:calc(18px + env(safe-area-inset-top,0px));padding-bottom:calc(18px + env(safe-area-inset-bottom,0px))}
.tg .chestov{padding-top:calc(20px + env(safe-area-inset-top,0px));padding-bottom:calc(20px + env(safe-area-inset-bottom,0px))}
.tg .permprimer-overlay{padding-top:calc(24px + env(safe-area-inset-top,0px));padding-bottom:calc(24px + env(safe-area-inset-bottom,0px))}
.tg .modal-box,.tg .setcard{max-height:calc(100dvh - 40px)}
/* keyboard-only focus ring (WCAG 2.4.7) — visible outline without affecting mouse users */
.tg :focus-visible{outline:2px solid #d97757;outline-offset:2px;border-radius:6px}
.tg button:focus-visible,.tg textarea:focus-visible{outline:2px solid #d97757;outline-offset:2px}
.scan{position:fixed;inset:0;pointer-events:none;z-index:9999}
.hdr{display:flex;align-items:center;justify-content:space-between;padding:10px 16px;padding-top:calc(10px + env(safe-area-inset-top,0px));background:var(--card);border-bottom:1px solid #d9775733;flex-shrink:0;position:relative;z-index:30}
.logo{display:flex;align-items:center;gap:10px}
/* hamburger + side drawer nav (minimal modern) */
.hamb{display:flex;flex-direction:column;justify-content:center;gap:4px;width:36px;height:36px;border:none;background:transparent;cursor:pointer;padding:7px;border-radius:10px;flex-shrink:0}
.hamb span{display:block;height:2.5px;width:100%;background:#d97757;border-radius:2px}
.hamb:active{background:var(--bd1)}
.drawer-scrim{position:fixed;inset:0;z-index:1450;background:rgba(4,4,12,.62);backdrop-filter:blur(3px);animation:fadein .2s}
.drawer{position:fixed;top:0;left:0;bottom:0;width:82%;max-width:300px;z-index:1460;background:var(--card);border-right:1px solid #d9775733;box-shadow:8px 0 44px -10px #000;transform:translateX(-105%);transition:transform .26s cubic-bezier(.4,0,.2,1);display:flex;flex-direction:column;padding:calc(18px + env(safe-area-inset-top,0px)) 14px calc(18px + env(safe-area-inset-bottom,0px));overflow-y:auto}
.drawer.open{transform:translateX(0)}
.drawer-brand{display:flex;align-items:center;gap:10px;padding:4px 8px 16px;border-bottom:1px solid var(--bd1);margin-bottom:12px}
.drawer-brand .lbox{width:38px;height:38px;display:flex;align-items:center;justify-content:center;border-radius:11px;border:1.5px solid #d97757;color:#d97757;font-family:var(--f-app);font-weight:900;font-size:15px}
.draweritem{display:flex;align-items:center;gap:14px;width:100%;padding:14px;border:none;background:transparent;border-radius:14px;cursor:pointer;color:var(--text2);font-family:var(--f-app);font-size:16px;font-weight:600;text-align:left;position:relative;margin-bottom:4px}
.draweritem:active{transform:scale(.98)}
.draweritem.on{background:var(--bd1)}
.draweritem.on .drawerlabel{color:#d97757}
.drawericon{font-size:22px;width:28px;text-align:center;color:var(--nav-c,#d97757);flex-shrink:0}
/* drawn glyphs (the android on the profile row) centre in the same 28px slot */
.drawericon svg{display:inline-block;vertical-align:-4px}
.drawerlabel{flex:1}
.drawerdot{width:8px;height:8px;border-radius:50%;background:var(--nav-c,#d97757);box-shadow:0 0 10px var(--nav-c,#d97757)}
.drawer-foot{margin-top:auto;border-top:1px solid var(--bd1);padding-top:10px}
.draweritem.sub{font-size:14px;color:var(--muted);padding:11px 14px;margin-bottom:0}
.draweritem.sub .drawericon{font-size:18px;color:var(--muted)}
.lbox{width:auto;min-width:38px;height:38px;padding:0 3px;white-space:nowrap;border:1.5px solid #d97757;border-radius:5px;display:flex;align-items:center;justify-content:center;font-family:var(--f-app);font-size:12px;color:#d97757;font-weight:900}
.lname{font-family:var(--f-app);font-size:14px;font-weight:700;color:#d97757;text-shadow:0 0 8px #d97757;letter-spacing:2px}
.lsub{font-size:8px;color:var(--muted);letter-spacing:3px;font-family:var(--f-num)}
.hdr-r{display:flex;align-items:center;gap:8px}
.dot{width:8px;height:8px;border-radius:50%;background:#d97757;box-shadow:0 0 8px #d97757;animation:blink 1.5s infinite}
/* flag dropdown */
.flagwrap{position:relative}
.flagbtn{display:flex;align-items:center;gap:4px;background:none;border:1px solid #d9775744;border-radius:5px;padding:4px 8px;cursor:pointer;font-size:16px;line-height:1;transition:all .2s}
.flagbtn:hover{border-color:#d97757;box-shadow:0 0 8px #d9775744;background:rgba(217,119,87,.08)}
.flagbtn .caret{font-size:8px;color:#d97757;font-family:var(--f-num)}
.flagmenu{position:absolute;top:calc(100% + 6px);right:0;background:var(--card);border:1px solid #d9775755;border-radius:6px;box-shadow:0 4px 20px rgba(217,119,87,.2);overflow:hidden;z-index:50;min-width:120px;animation:dropdown .18s ease-out}
.flagitem{display:flex;align-items:center;gap:8px;padding:9px 12px;cursor:pointer;font-size:15px;transition:all .15s;border:none;background:none;width:100%;color:var(--text2);font-family:var(--f-app)}
.flagitem .fn{font-size:12px;letter-spacing:.5px}
.flagitem:hover{background:rgba(217,119,87,.1)}
.flagitem.active{background:rgba(148,60,100,.18)}
.flagitem.active .fn{color:#d97757}
/* piano */
.pw{background:var(--card3);border-bottom:1px solid #d9775733;padding:10px 8px 4px;flex-shrink:0}
.plbl{font-family:var(--f-app);font-size:8px;color:var(--muted);letter-spacing:3px;text-align:center;margin-bottom:7px}
.kr{display:flex;position:relative;width:100%;max-width:1100px;margin:0 auto;gap:1px;padding:0 4px 20px}
.pk{cursor:pointer;border-radius:0 0 4px 4px;transition:all .08s;position:relative;user-select:none}
.pk.w{flex:1 1 0;min-width:0;height:78px;background:#fff;border:1px solid #d4cfc5;z-index:1;box-shadow:0 4px 8px rgba(0,0,0,.5)}
.pk.b{position:absolute;top:0;height:48px;background:#060d1a;border:1px solid #001015;z-index:2;box-shadow:0 4px 12px rgba(0,0,0,.9)}
.pk.w.lit{background:#d97757;box-shadow:0 0 16px #d97757,0 0 40px #d9775766}
.pk.b.lit{background:#d97757;box-shadow:0 0 14px #d97757,0 0 30px #d9775766}
.pk.w:active{transform:translateY(2px)}
.pk.b:active{transform:translateY(1px)}
.pk.flash{animation:keypop .32s ease-out}
.pk.w.pressed{transform:translateY(2px);filter:brightness(.94)}
.pk.b.pressed{transform:translateY(1px);filter:brightness(1.3)}
.kr-sm .pk.w{height:66px}
.kr-sm .pk.b{height:42px}
@keyframes keypop{0%{filter:brightness(1.9) saturate(1.3);box-shadow:0 0 18px 4px #d97757cc,0 0 36px 6px #d9775766}100%{filter:brightness(1)}}
.kn{position:absolute;bottom:3px;left:50%;transform:translateX(-50%);font-size:7px;color:var(--muted);font-family:var(--f-num);pointer-events:none}
/* finger number badge under keys */
.finger{position:absolute;bottom:-19px;left:50%;transform:translateX(-50%);width:16px;height:16px;border-radius:50%;background:#ff5252;color:#fff;font-size:10px;font-weight:700;font-family:var(--f-app);display:flex;align-items:center;justify-content:center;box-shadow:0 0 8px #ff525299;animation:fingerpop .2s ease-out;z-index:5}
.fingerrow{height:20px;display:flex;justify-content:center;align-items:center;margin-top:2px}
.fingerhint{font-family:var(--f-num);font-size:8px;color:#ff525299;letter-spacing:1px}
/* piano label row + replay button */
.plblrow{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;padding:0 2px}
.plblrow .plbl{margin-bottom:0}
.replaybtn{display:flex;align-items:center;gap:5px;background: rgba(217,119,87,.16);border:1px solid #d9775755;border-radius:14px;padding:4px 12px;cursor:pointer;color:#d97757;font-family:var(--f-app);font-size:9px;letter-spacing:1px;transition:all .2s}
.replaybtn:hover{border-color:#d97757;box-shadow:0 0 12px -3px #d97757;background: rgba(217,119,87,.26)}
.replaybtn:active{transform:scale(.93)}
.replayicon{font-size:13px;font-weight:700;display:inline-block}
.replaybtn:hover .replayicon{animation:spin .6s ease}
@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
/* broken-vs-block chord voicing toggle — shown whenever the loaded demo is a
   chord (triad/7th/tension/slash/block/pad-chord topics all share this) */
.chordstylerow{display:flex;gap:6px;margin:0 2px 8px;padding:3px;background:var(--card);border:1px solid var(--bd3);border-radius:12px}
.chordstylebtn{flex:1;background:none;border:none;border-radius:9px;padding:7px 6px;cursor:pointer;color:#a88b9b;font-family:var(--f-app);font-size:11.5px;font-weight:700;transition:all .2s}
.chordstylebtn.on{background: rgba(217,119,87,.22);color:#d97757;box-shadow:0 0 12px -4px #d97757}
/* hand selector */
/* persistent fingering chart */
.fchart{margin-top:10px;padding:9px 10px;background:var(--card2);border:1px solid var(--bd3);border-radius:11px}
.fchart-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.fchart-title{font-family:var(--f-app);font-size:9px;font-weight:700;color:var(--muted);letter-spacing:1.5px}
.fchart-key{font-family:var(--f-num);font-size:9px;color:#d97757;letter-spacing:.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:60%}
.fchart-row::-webkit-scrollbar{height:3px}
.fchart-row::-webkit-scrollbar-thumb{background:var(--grad1);border-radius:2px}
.fchart-finger{width:24px;height:24px;border-radius:7px;display:flex;align-items:center;justify-content:center;font-family:var(--f-app);font-size:12px;font-weight:900;color:#fff;box-shadow:0 0 8px -2px currentColor}
.fchart-note{font-family:var(--f-num);font-size:10px;color:var(--muted);line-height:1}
.handsel{display:flex;gap:10px;margin-top:14px;padding:0 2px}
.handbtn{flex:1;display:flex;align-items:center;justify-content:center;gap:9px;padding:11px 9px;background: rgba(255,255,255,.02);border:1px solid var(--bd1);border-radius:13px;cursor:pointer;color:var(--muted);font-family:var(--f-app);font-size:12px;font-weight:700;letter-spacing:1.5px;transition:all .25s cubic-bezier(.4,0,.2,1);position:relative;overflow:hidden}
.handbtn::before{content:'';position:absolute;inset:0;opacity:0;transition:opacity .25s}
.handsvg{width:24px;height:24px;flex-shrink:0;transition:transform .25s,filter .25s;color:var(--muted)}
.handsvg.flip{transform:scaleX(-1)}
.handlbl{position:relative;z-index:1}
.handbtn:hover{color:var(--muted);border-color:#ffffff20}
.handbtn:hover .handsvg{transform:scale(1.12);color:var(--muted)}
.handbtn:hover .handsvg.flip{transform:scaleX(-1) scale(1.12)}
.handbtn.on{color:#d97757;border-color:#d9775777;background: rgba(217,119,87,.1);box-shadow:0 0 22px -8px #d97757,inset 0 0 18px -12px #d97757}
.handbtn.on::before{opacity:.12}
.handbtn.on .handsvg{color:#d97757;filter:drop-shadow(0 0 6px #d97757)}
.handbtn:active{transform:scale(.96)}
/* chat */
.cw{display:flex;flex-direction:column;flex:1;min-height:0}
.chdr{display:flex;align-items:center;justify-content:space-between;padding:8px 14px;background:var(--card3);border-bottom:1px solid #d9775733;flex-shrink:0}
.ailbl{font-family:var(--f-app);font-size:10px;color:#d97757;letter-spacing:1.5px;display:flex;align-items:center;gap:7px}
.ebtn{background:none;border:1px solid #d9775744;border-radius:4px;padding:4px 12px;cursor:pointer;font-size:10px;color:#d97757;font-family:var(--f-app);letter-spacing:1px;transition:all .2s}
.ebtn:hover{border-color:#d97757;box-shadow:0 0 8px #d9775744;background:rgba(217,119,87,.08)}
.msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:#d97757 var(--card3)}
.msgs::-webkit-scrollbar{width:3px}
.msgs::-webkit-scrollbar-thumb{background:#d97757;border-radius:2px}
.msg{max-width:88%;animation:fadein .3s ease-out}
.msg.u{align-self:flex-end}
.msg.a{align-self:flex-start}
.bbl{padding:10px 14px;border-radius:8px;font-size:13px;line-height:1.7}
.msg.u .bbl{background: rgba(217,119,87,.15);border:1px solid #d97757;border-radius:8px 2px 8px 8px;color:var(--text2)}
.msg.a .bbl{background:var(--card3);border:1px solid #d9775722;border-radius:2px 8px 8px 8px;color:var(--text2)}
.atag{font-family:var(--f-app);font-size:8px;color:#d97757;letter-spacing:1px;margin-bottom:5px}
.mact{display:flex;gap:6px;margin-top:7px;align-items:center;flex-wrap:wrap}
/* ── the question back (plan 19 §5-C) ──
   The tutor's check, as three tappable options. Sized for a thumb (44px tall
   minimum) and given a real pressed state, because tapping it IS the whole
   interaction — it has to feel like a game button, not a web link. Colours are
   the app's clay tokens, not a new palette: right/wrong read instantly, and the
   marked option stays marked while the rest fade back. */
.askbox{margin-top:9px;padding:10px 12px;border-radius:12px;background:var(--card3,#faf7f2);border:1px solid #d9775733}
.askq{font-size:12.5px;font-weight:700;color:var(--text);margin-bottom:8px;line-height:1.4}
.askopts{display:flex;flex-wrap:wrap;gap:6px}
.askopt{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid #d9775766;background:var(--card,#fff);color:var(--text);font-family:var(--f-app);font-size:13px;font-weight:600;cursor:pointer;transition:all .18s;-webkit-tap-highlight-color:transparent}
.askopt:hover:not(:disabled){border-color:#d97757;background:rgba(217,119,87,.08)}
.askopt:active:not(:disabled){transform:scale(.96)}
.askopt:disabled{cursor:default;opacity:.55}
.askopt.ok{border-color:#16a34a;background:rgba(22,163,74,.12);color:#15803d;opacity:1;font-weight:700}
.askopt.ok b{font-size:13px}
.askopt.no{border-color:#dc2626;background:rgba(220,38,38,.1);color:#b91c1c;opacity:1}
.askverdict{margin-top:8px;font-size:12px;font-weight:800;letter-spacing:.2px}
.askverdict.ok{color:#15803d}
.askverdict.no{color:#b91c1c}
.askagain{margin-top:6px;background:none;border:1px dashed #d9775788;border-radius:20px;padding:5px 12px;cursor:pointer;font-size:11px;font-family:var(--f-app);color:var(--clay-ink,#d97757)}
.askmark{display:flex;gap:6px;margin-top:9px;padding-top:8px;border-top:1px dashed #d9775722}
.markbtn{display:inline-flex;align-items:center;gap:5px;min-height:38px;padding:6px 13px;border-radius:20px;border:1px solid #d9775744;background:none;font-family:var(--f-app);font-size:11.5px;font-weight:700;cursor:pointer;transition:all .18s;color:var(--text2)}
.markbtn:hover{border-color:#d97757;background:rgba(217,119,87,.08)}
.markbtn.yes{color:#15803d}
.markbtn.no{color:var(--muted,#8a8172)}
@media(prefers-reduced-motion:reduce){.askopt,.markbtn{transition:none}.askopt:active:not(:disabled){transform:none}}
/* ── the next action (plan 19 §5-D) — one button, same shape as ▶ PLAY ── */
.actbtn{display:inline-flex;align-items:center;gap:5px;min-height:38px;background:none;border:1px solid #d9775766;border-radius:20px;padding:6px 14px;cursor:pointer;font-size:11.5px;font-family:var(--f-app);font-weight:700;letter-spacing:.3px;color:#d97757;transition:all .2s}
.actbtn:hover{border-color:#d97757;background:rgba(217,119,87,.1);box-shadow:0 0 10px -3px #d97757}
.actbtn:active{transform:scale(.96)}
/* ── progress strip under the input (plan 19 §5-A) — read-only, no states ── */
.chatprog{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:6px 14px;background:var(--card3,#faf7f2);border-top:1px solid #d9775722;font-size:10.5px;font-weight:700;color:var(--muted,#8a8172);letter-spacing:.2px}
.cp-exp{color:#d97757;font-family:var(--f-num)}
.retrybtn{display:inline-flex;align-items:center;gap:6px;background:rgba(217,119,87,.08);border:1px dashed #d9775788;border-radius:20px;padding:6px 16px;cursor:pointer;font-size:11px;font-family:var(--f-app);letter-spacing:.8px;color:#d97757;transition:all .22s}
.retrybtn:hover{border-style:solid;border-color:#d97757;background:rgba(217,119,87,.15);box-shadow:0 0 14px -4px #d97757}
.retrybtn:active{transform:scale(.95)}
.slowhint{margin-top:8px;font-size:11px;color:var(--muted,#8a8172);opacity:.85;animation:slowpulse 1.6s ease-in-out infinite}
@keyframes slowpulse{0%,100%{opacity:.55}50%{opacity:.95}}
/* the read-aloud button at the bottom-right end of a chat bubble (BubbleSpeak in chat-ui.tsx) */
.bblf{display:flex;justify-content:flex-end;align-items:center;gap:8px;margin:1px -7px -7px 0;min-height:30px}
.bspk{position:relative;display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border-radius:50%;border:1px solid transparent;background:transparent;color:#d97757;cursor:pointer;opacity:.82;transition:opacity .18s,background .18s,border-color .18s,transform .12s}
.bspk::before{content:"";position:absolute;inset:-7px}
.bspk:hover{opacity:1;background:rgba(217,119,87,.14)}
.bspk:active{transform:scale(.9)}
.bspk:focus-visible{outline:2px solid #d97757;outline-offset:1px;opacity:1}
.bspk.on{opacity:1;background:rgba(217,119,87,.18);border-color:#d9775788}
.bspk.lock{color:var(--muted);opacity:.9}
.bspk-lock{position:absolute;right:0;bottom:0;width:12px;height:12px;border-radius:50%;background:var(--card);border:1px solid #d9775799;color:#d97757;display:flex;align-items:center;justify-content:center}
.bspk-bars{display:flex;align-items:flex-end;gap:2px;height:14px}
.bspk-bars i{display:block;width:2.5px;height:4px;border-radius:2px;background:currentColor;animation:wave 1s ease-in-out infinite}
.bspk-bars i:nth-child(2){animation-delay:.2s}
.bspk-bars i:nth-child(3){animation-delay:.4s}
.bspk-spin{display:block;width:15px;height:15px;border-radius:50%;border:2px solid #d9775744;border-top-color:#d97757;animation:bspkspin .8s linear infinite}
@keyframes wave{0%,100%{height:4px}50%{height:13px}}
@keyframes bspkspin{to{transform:rotate(360deg)}}
.bspk-note{font-family:var(--f-num);font-size:10px;line-height:1.3;color:var(--muted);text-align:right}
@media(prefers-reduced-motion:reduce){.bspk-bars i{animation:none;height:9px}.bspk-spin{animation-duration:2.6s}}
@keyframes spkpulse{0%,100%{opacity:1}50%{opacity:.5}}
.playbtn{display:flex;align-items:center;gap:5px;background:none;border:1px solid #d9775766;border-radius:4px;padding:4px 11px;cursor:pointer;font-size:10px;font-family:var(--f-app);letter-spacing:.8px;transition:all .2s;color:#d97757}
.playbtn:hover{border-color:#d97757;box-shadow:0 0 8px #d9775744;background:rgba(217,119,87,.08)}
.nlbl{font-family:var(--f-num);font-size:9px;color:var(--muted)}
.typing{display:flex;gap:5px;align-items:center;padding:10px 14px}
.tdd{width:7px;height:7px;border-radius:50%;background:#d97757;animation:bounce 1.2s infinite}
.tdd:nth-child(2){animation-delay:.2s}.tdd:nth-child(3){animation-delay:.4s}
/* The Play Along doors sitting in the lesson grid. Deliberately the same card
   as a lesson — same size, same corners, same grid cell — because they belong
   to the same journey and a different shape would read as an advert dropped in
   among the lessons. The accent is what separates them: a warmer fill and a ▶
   where a lesson says →. */
.pcard.pcard-play{background:linear-gradient(160deg,var(--ac)14,var(--ac)06)}
.pcard.pcard-play .pcardicon{filter:saturate(1.1)}

/* The wait while a code-split page fetches itself. Same dots as the chat's
   typing indicator, centred and holding roughly the page's height so the
   layout does not jump when the real page lands. */
.lazybits{display:flex;gap:6px;align-items:center;justify-content:center;min-height:110px;width:100%}
/* Knowledge Quest conversation starters — a compact, horizontally-scrolling
   row of tappable case-study picks, sitting between the message list and the
   input so it reads as "try one of these next" rather than a permanent
   fixture. Re-themed with the same purple identity as Boss Challenge/pboss:
   both are TIGA's "go deeper, optional" tracks, distinct from the orange
   core-lesson flow. */
.chatstarters{display:flex;gap:7px;align-items:center;overflow-x:auto;padding:8px 12px;background:var(--card3);border-top:1px solid #d9775722;scrollbar-width:none}
.chatstarters::-webkit-scrollbar{display:none}
.chatstarters-hint{font-family:var(--f-num);font-size:9px;color:#a78bfa;letter-spacing:.5px;flex-shrink:0}
.starterchip{display:flex;align-items:center;gap:5px;flex-shrink:0;background:rgba(167,139,250,.1);border:1px solid #a78bfa44;border-radius:20px;padding:6px 12px 6px 8px;cursor:pointer;max-width:220px}
.starterchip-ic{font-size:14px;flex-shrink:0}
.starterchip-tx{font-family:var(--f-app);font-size:11.5px;font-weight:600;color:#c4b5fd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* the tutor's answers: a little bold and bullets (see RichText in chat-ui.tsx) */
.rt>div{min-height:1em}
.rt .rt-gap{height:6px;min-height:0}
.rt-li{display:flex;gap:7px;margin:2px 0;align-items:flex-start}
.rt-dot{flex-shrink:0;color:#d97757;font-weight:700}
.rt-num{min-width:1.2em}
.rt strong{font-weight:700;color:var(--text)}
.morebtn{display:inline-flex;align-items:center;gap:5px;background:none;border:1px dashed #d9775788;border-radius:20px;padding:5px 12px;cursor:pointer;font-size:11px;font-family:var(--f-app);color:var(--text2);letter-spacing:.3px}
.morebtn:hover{border-style:solid;border-color:#d97757;background:rgba(217,119,87,.1)}
.morebtn:active{transform:scale(.96)}
/* free AI messages left today, under the chat box */
.qnote{font-family:var(--f-num);font-size:10px;color:var(--muted);text-align:center;margin-top:6px}
.qnote.out{color:#d97757;font-weight:700}
/* the full-screen chat before the first question: next step + questions to tap */
.mstarters{display:flex;flex-direction:column;align-items:center;gap:10px;padding:6px 2px 4px}
.mrec{display:flex;align-items:center;gap:10px;width:100%;max-width:420px;background:rgba(217,119,87,.1);border:1px solid #d9775788;border-radius:14px;padding:12px 14px;cursor:pointer;text-align:left}
.mrec:active{transform:scale(.985)}
.mrec-ic{font-size:22px;flex-shrink:0}
.mrec-tx{flex:1;min-width:0;font-family:var(--f-app);font-size:13px;font-weight:700;color:var(--text);line-height:1.3}
.mrec-go{font-size:16px;color:#d97757;flex-shrink:0}
.mstarters-hint{font-family:var(--f-num);font-size:10px;color:#a78bfa;letter-spacing:.5px}
.mstarters-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.mstarters-row .starterchip{max-width:100%}
.mstarters-row .starterchip-tx{white-space:normal;text-align:left;overflow:visible}
.iw{padding:10px 12px;padding-bottom:calc(10px + env(safe-area-inset-bottom,0px));background:var(--card3);border-top:1px solid #d9775733;flex-shrink:0}
.ir{display:flex;gap:8px;align-items:flex-end}
.tin{flex:1;background:var(--card3);border:1px solid #d9775733;border-radius:6px;padding:10px 14px;color:var(--text2);font-family:var(--f-app);font-size:14px;resize:none;min-height:44px;max-height:110px;outline:none;transition:border-color .2s}
.tin:focus{border-color:#d97757;box-shadow:0 0 0 1px rgba(217,119,87,.15)}
.tin::placeholder{color:var(--muted)}
.snd{width:44px;height:44px;border:none;border-radius:6px;background: #d97757;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:18px;transition:all .2s;flex-shrink:0;color:#fff}
.snd:hover{transform:scale(1.06);box-shadow:0 0 18px #d97757}
.snd:disabled{opacity:.35;cursor:not-allowed;transform:none}
.hint{font-size:9px;color:var(--muted);text-align:center;margin-top:5px;font-family:var(--f-num)}
/* A full-screen panel, not a scrim — it must follow the theme. It used to hardcode
   a near-black, which left the expanded chat dark while the app was in light mode. */
.mov{display:none;position:fixed;inset:0;background:var(--bg);z-index:1000;flex-direction:column}
.mov.open{display:flex}
.mhdr{display:flex;align-items:center;justify-content:space-between;padding:10px 16px;padding-top:calc(10px + env(safe-area-inset-top,0px));border-bottom:1px solid #d9775733;background:var(--card3);flex-shrink:0}
.mhdr-l{display:flex;align-items:center;gap:10px;min-width:0}
.mlbl{font-family:var(--f-app);font-size:10px;color:#d97757;letter-spacing:1.5px;display:flex;align-items:center;gap:7px}
.cbtn{background:none;border:1px solid #ff5252;border-radius:4px;padding:5px 14px;cursor:pointer;color:#ff5252;font-family:var(--f-app);font-size:10px;letter-spacing:1px;transition:all .2s}
.cbtn:hover{background:rgba(255,82,82,.1);box-shadow:0 0 10px #ff5252}
.mpw{padding:8px 8px 14px;background:var(--card3);border-bottom:1px solid #d9775733;flex-shrink:0}
.mmsgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:#d97757 var(--card3)}
.mmsgs::-webkit-scrollbar{width:3px}
.mmsgs::-webkit-scrollbar-thumb{background:#d97757;border-radius:2px}
.miw{padding:10px 12px;padding-bottom:calc(10px + env(safe-area-inset-bottom,0px));background:var(--card3);border-top:1px solid #d9775733;flex-shrink:0}
@keyframes pulse{0%,100%{box-shadow:0 0 10px #d97757,0 0 25px #d9775744}50%{box-shadow:0 0 20px #d97757,0 0 50px #d9775766}}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes bounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-8px)}}
@keyframes fadein{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes dropdown{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}
@keyframes pop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.18)}100%{transform:scale(1);opacity:1}}
@keyframes fingerpop{from{opacity:0;transform:translateX(-50%) scale(.4)}to{opacity:1;transform:translateX(-50%) scale(1)}}
@keyframes flicker{0%,94%,97%,100%{opacity:1}95%,98%{opacity:.5}}
.flicker{animation:flicker 6s infinite}
/* ── nav bar ── */
.navbar{display:flex;gap:8px;padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));background:var(--card2);border-top:1px solid #d9775722;flex-shrink:0;position:relative}
.navbar::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background: #d9775766}
.navbtn{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;padding:11px 8px;background:rgba(255,255,255,.02);border:1px solid var(--bd6);border-radius:12px;cursor:pointer;color:var(--muted);font-family:var(--f-app);font-size:10px;font-weight:700;letter-spacing:1px;transition:all .25s cubic-bezier(.4,0,.2,1);position:relative;overflow:hidden}
.navbtn .nicon{font-size:16px;line-height:1;transition:transform .25s}
.navbtn .nlabel{position:relative;z-index:1}
.navbtn::before{content:'';position:absolute;inset:0;opacity:0;transition:opacity .25s}
.navbtn:hover{color:var(--muted);border-color:#ffffff1a}
.navbtn:hover .nicon{transform:scale(1.12)}
.navbtn.on{color:#d97757;border-color:var(--nav-c,#d97757);background:rgba(217,119,87,.06);box-shadow:0 0 18px -6px var(--nav-c,#d97757),inset 0 0 16px -10px var(--nav-c,#d97757)}
.navbtn.on::before{opacity:1}
.navbtn.on .nicon{transform:scale(1.1);filter:drop-shadow(0 0 5px var(--nav-c,#d97757))}
.navbtn:active{transform:scale(.95)}
/* ── vertical video lessons feed (TikTok-style, one video per screen) ── */
.vidwrap{flex:1;display:flex;flex-direction:column;min-height:0;background:#000}
.vidcatbar{display:flex;gap:8px;padding:10px 14px;padding-top:calc(10px + env(safe-area-inset-top,0px));overflow-x:auto;scrollbar-width:none;background:#000;flex-shrink:0;-webkit-overflow-scrolling:touch}
.vidcatbar::-webkit-scrollbar{display:none}
.vidwrap{position:relative}.vidspk{position:absolute;right:12px;top:76px;z-index:26;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.45);backdrop-filter:blur(6px);font-size:19px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;color:#fff}.vidlangtabs{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:31;display:flex;gap:6px}.vidlangtabs button{border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.45);backdrop-filter:blur(6px);color:#fff;font:700 13px inherit;padding:8px 11px;white-space:nowrap;border-radius:999px;cursor:pointer}.vidlangtabs button.on{background:#fff;color:#111}.vidcatbar{padding-right:60px;padding-top:calc(58px + env(safe-area-inset-top,0px))}.vidflag{position:absolute;top:calc(14px + env(safe-area-inset-top,0px));right:12px;z-index:30}.vidflag-b{width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.45);backdrop-filter:blur(6px);font-size:20px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}.vidflag-m{position:absolute;right:0;top:44px;background:rgba(20,20,24,.92);border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:6px;display:flex;flex-direction:column;gap:2px;min-width:130px}.vidflag-m button{background:none;border:0;color:#fff;font:600 14px inherit;text-align:left;padding:9px 12px;border-radius:10px;cursor:pointer;display:flex;gap:8px;align-items:center}.vidflag-m button.on{background:rgba(255,255,255,.16)}
.vidcat{flex:0 0 auto;padding:6px 14px;border-radius:20px;border:1.5px solid rgba(255,255,255,.25);background:transparent;color:rgba(255,255,255,.7);font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s,color .15s}
.vidcat.on{background:#fff;border-color:#fff;color:#000}
/* The videos page hides the app header for a truly full-screen feed, so the
   slides would otherwise start under the notch / end under the home indicator
   on iOS (viewport-fit=cover) and Android edge-to-edge — the in-iframe player
   controls (mute/CC/settings) then sit under the status bar and can't be
   tapped. Each slide carries its own safe-area padding (border-box, so the
   slide still fills the viewport exactly and scroll-snap stays pixel-tight):
   the black slide background shows through the padding as the notch / home-
   indicator band, and the video plays only inside the safe area. */
.vidfeed{flex:1;overflow-y:auto;scroll-snap-type:y mandatory;background:#000;scrollbar-width:none}
.vidfeed::-webkit-scrollbar{display:none}
.vidslide{height:100%;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);scroll-snap-align:start;scroll-snap-stop:always;position:relative;display:flex;align-items:center;justify-content:center;background:#000}
.vidplayer{width:100%;height:100%;object-fit:cover;background:#000;border:none}
@media (min-aspect-ratio:3/4){video.vidplayer{object-fit:contain}}
.vidplaceholder{width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:48px;opacity:.25}
.vidopen{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;cursor:pointer;padding:32px;text-align:center;background:linear-gradient(135deg,#1a1a2e,#16213e)}
.vidopen-ic{font-size:64px}
.vidopen-t{font-size:17px;font-weight:700;color:#fff;max-width:300px}
.vidopen-h{font-size:13px;color:rgba(255,255,255,.55)}
.vidmute{position:absolute;right:12px;top:calc(14px + env(safe-area-inset-top,0px));z-index:6;background:rgba(18,8,14,.55);border:1px solid #ffffff2a;border-radius:50%;width:42px;height:42px;font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent}
.vidpause{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:64px;color:#ffffffd6;pointer-events:none;text-shadow:0 2px 18px #000}
.vidbar{position:absolute;left:0;right:0;bottom:env(safe-area-inset-bottom,0px);height:3px;background:var(--bd5);z-index:7}
.vidbar span{display:block;height:100%;width:0;background: #d97757}
/* ── TikTok chrome: top fade, right action rail (like / ask / save), floating hearts ── */
/* the watch reward, shown as it accrues — a coin you cannot see coming is a
   coin nobody knows they are earning */
.vidcoin{position:absolute;left:50%;transform:translateX(-50%);bottom:96px;z-index:6;pointer-events:none;
  min-width:132px;padding:6px 14px;border-radius:999px;overflow:hidden;
  background:rgba(6,10,20,.78);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);
  border:1px solid #ffffff2e;box-shadow:0 8px 22px -10px #000}
.vidcoin i{position:absolute;inset:0;right:auto;display:block;background:linear-gradient(90deg,#d97757,#ffd24d);opacity:.42;transition:width 1s linear}
.vidcoin b{position:relative;display:block;text-align:center;font-family:var(--f-num);font-size:11.5px;letter-spacing:.06em;color:#fff;text-shadow:0 1px 3px #000}
.vidcoin.done{font-family:var(--f-num);font-size:11.5px;letter-spacing:.06em;color:#ffd24d;text-align:center;
  border-color:#ffd24d66;box-shadow:0 0 18px -4px #ffd24d55}
.vidtopfade{position:absolute;top:0;left:0;right:0;height:calc(64px + env(safe-area-inset-top,0px));background:linear-gradient(rgba(0,0,0,.42),transparent);pointer-events:none;z-index:3}
/* the app header hides on the video feed — this translucent ☰ keeps navigation reachable */
.vidfab{position:fixed;top:calc(64px + env(safe-area-inset-top,0px));left:10px;z-index:60;width:42px;height:42px;border-radius:50%;background:rgba(18,8,14,.55);border:1px solid #ffffff2a;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;cursor:pointer;-webkit-tap-highlight-color:transparent;backdrop-filter:blur(4px)}
.vidfab span{display:block;width:17px;height:2px;background:#fff;border-radius:2px}
.vidfab:active{transform:scale(.92)}
.vidrail{position:absolute;right:8px;bottom:38%;display:flex;flex-direction:column;align-items:center;gap:15px;z-index:8}
.vidact{background:none;border:none;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent}
.vidact-ic{font-size:29px;filter:grayscale(1) brightness(1.9);text-shadow:0 1px 6px rgba(0,0,0,.55);transition:transform .12s;line-height:1}
.vidact:active .vidact-ic{transform:scale(.85)}
.vidact.on .vidact-ic,.vidact.fav .vidact-ic{filter:none;animation:heartpop .32s ease-out}
.vidact-n{font-family:var(--f-app);font-size:11.5px;font-weight:700;color:#fff;text-shadow:0 1px 4px #000;min-height:13px}
/* the subtitle picker: opens to the LEFT of the rail so it never leaves the
   screen on a phone, and sits above the player chrome */
.vidsub-wrap{position:relative;display:flex;flex-direction:column;align-items:center}
.vidsub-menu{position:absolute;right:52px;bottom:-6px;min-width:150px;background:rgba(14,20,34,.96);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:6px;z-index:12;box-shadow:0 18px 44px -14px #000;backdrop-filter:blur(8px)}
.vidsub-head{font-family:var(--f-app);font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8fa3bd;padding:4px 10px 6px}
.vidsub-opt{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;background:none;border:none;color:#e8eefc;font-family:var(--f-app);font-size:15px;font-weight:600;padding:9px 10px;border-radius:9px;cursor:pointer;text-align:left}
.vidsub-opt:active{background:rgba(255,255,255,.09)}
.vidsub-opt.on{background:rgba(0,240,255,.14);color:#7fe8ff}
.vidsub-opt b{color:#7fe8ff;font-size:14px}
@keyframes heartpop{0%{transform:scale(.55)}55%{transform:scale(1.35)}100%{transform:scale(1)}}
.vidheart{position:absolute;font-size:74px;pointer-events:none;z-index:9;animation:heartfloat .82s ease-out forwards}
@keyframes heartfloat{0%{opacity:0;transform:scale(.4)}18%{opacity:1;transform:scale(1.15)}100%{opacity:0;transform:translateY(-110px) scale(1.35)}}
/* ── pathway page (hero + grid) ── */
.pathpage{flex:1;overflow-y:auto;padding:0 0 24px;scrollbar-width:thin;scrollbar-color:#d97757 var(--card3)}
.pathpage::-webkit-scrollbar{width:4px}
.pathpage::-webkit-scrollbar-thumb{background:#d97757;border-radius:2px}
/* the one inline offer at the top of the Pathway page until a first song is finished (not a popup: the owner shut the first-run welcome card, two popups before the first key were a churn risk) */
.songmore{height:2px;width:100%;pointer-events:none}
/* (the .pfirstsong / .pfs-* rules for the removed "Play your first song"
   banner were deleted with it — 2026-10-04) */
.pathhero{position:relative;text-align:center;padding:10px 16px 0;margin-bottom:4px;overflow:hidden;border-bottom:1px solid #d977571f}
.pathhero-glow{position:absolute;top:-60%;left:50%;transform:translateX(-50%);width:280px;height:280px;pointer-events:none}
.pathbadge{position:relative;display:inline-block;font-family:var(--f-num);font-size:8px;letter-spacing:3px;color:#d97757;border:1px solid #d9775744;border-radius:20px;padding:4px 15px;margin-bottom:12px;background:rgba(217,119,87,.05)}
/* The hero keyboard that replaced the .pathbadge title (see PathwayPage).
   .kr sizes itself to its container, so the only job here is to give it a
   sensible width and keep it clear of the glow behind it.

   Width steps up with the screen instead of staying phone-sized everywhere:
   the 430px cap was chosen for a phone, and on an iPad it left a small
   keyboard floating in a sea of empty hero — on the Pathway page, which is
   the page a new visitor lands on, that reads as decoration rather than
   instrument. Phone stays exactly as it was; tablet gets 560px, desktop
   680px, and the key heights grow with each step so the keys stay
   finger-sized rather than stretching into long flat slabs. */
.pathpiano{position:relative;max-width:430px;margin:2px auto 0;padding:0 2px}
.pathpiano .kr{touch-action:none}
/* Heights pair with the octave counts set in PathwayPage (2 / 4 / 6): more
   keys on the same width means each key is narrower, so the row grows a
   little taller per step to keep a finger-sized landing strip.
   On tablet-and-up the row drops its phone cap and runs FULL WIDTH — the
   hero's own 16px side padding is the only margin — so an iPad shows all
   four octaves edge to edge instead of a capped strip in the middle. */
@media (min-width:600px){
  .pathpiano{max-width:100%}
  .pathpiano .pk.w{height:88px}
  .pathpiano .pk.b{height:55px}
}
@media (min-width:1024px){
  .pathpiano{max-width:100%}
  .pathpiano .pk.w{height:96px}
  .pathpiano .pk.b{height:60px}
}
/* ── "this is playable" ──
   The hero keyboard was being read as a picture: on 13 Sep it was on screen for
   105 people and two of them touched it. The cue sits ON the keys rather than
   under them, so it adds no height and the orange rule stays tight beneath the
   keyboard, and it is pointer-events:none so it can never eat the very tap it
   is asking for. Both cues vanish the moment a note is played. */
.pathpiano{position:relative}
.pathpiano:not(.played)::after{
  content:attr(data-hint);
  position:absolute;left:50%;top:24%;transform:translateX(-50%);
  padding:5px 13px;border-radius:999px;
  background:#d97757;color:#fff;
  font-family:var(--f-app);font-size:12.5px;font-weight:700;letter-spacing:.2px;
  white-space:nowrap;pointer-events:none;z-index:3;
  box-shadow:0 5px 16px -5px rgba(0,0,0,.5);
  animation:pianopoke 1.7s ease-in-out infinite;
}
@keyframes pianopoke{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(-5px)}}
.pathpiano:not(.played) .kr{animation:pianobreathe 2.6s ease-in-out infinite}
@keyframes pianobreathe{0%,100%{filter:none}50%{filter:brightness(1.07)}}
@media (prefers-reduced-motion:reduce){
  .pathpiano:not(.played)::after,.pathpiano:not(.played) .kr{animation:none}
}
.pathh1{position:relative;font-family:var(--f-app);font-size:19px;font-weight:900;color:var(--text);text-shadow:0 0 16px #d9775777;letter-spacing:1px;margin-bottom:13px}
.pathguide{position:relative;font-size:12px;color:var(--text2);line-height:1.65;background: rgba(217,119,87,.07);border:1px solid #d9775722;border-radius:10px;padding:11px 14px;font-family:var(--f-app);max-width:430px;margin:0 auto}
.pgroup{padding:0 14px;margin-bottom:10px}
/* world-map re-skin: each topic group reads as an "island" zone, connected to
   the next by a short trail — same cards/grid/unlock logic underneath, purely
   presentational (see PathwayPage) */
.pgroup.pisland{position:relative;border-radius:18px;padding-top:8px;padding-bottom:10px;border:1px dashed var(--gc,#d97757)}
.pgroup.pisland::before{content:'';position:absolute;inset:0;background:var(--gc,#d97757);opacity:.06;border-radius:17px;pointer-events:none;z-index:0}
.pgroup.pisland>*{position:relative;z-index:1}
.ptrail{display:flex;flex-direction:column;align-items:center;height:16px}
.ptrail-line{width:3px;flex:1;border-radius:2px;opacity:.55}
.ptrail-node{width:26px;height:26px;border-radius:50%;background:var(--card2);border:2px solid var(--bd4);display:flex;align-items:center;justify-content:center;font-size:13px;margin-top:-3px;box-shadow:0 2px 8px -2px #000;flex-shrink:0}
.pgrouphdr{display:flex;align-items:center;gap:11px;margin-bottom:8px;flex-wrap:wrap;row-gap:8px}   /* wraps in every language (2026-11-21): Thai and English collapsed the text to nothing at 360-430 px beside the mentor and upgrade pills, the first thing a guest sees on the Pathway */
.pgbar{width:4px;height:34px;border-radius:3px;flex-shrink:0;box-shadow:0 0 10px currentColor}
.pgicon{font-size:21px;line-height:1;flex-shrink:0}
.pginfo{flex:1;min-width:7.5em}
/* Japanese, Korean and Chinese may break a line between any two characters, so without a floor the header text collapses to one character wide beside the mentor and upgrade pills (Chinese did: "从这里开始" ran down the screen one character per line, 2026-11-16) */
:root:lang(zh) .pginfo,:root:lang(ja) .pginfo,:root:lang(ko) .pginfo,:root:lang(ru) .pginfo,:root:lang(hi) .pginfo,:root:lang(es) .pginfo,:root:lang(fr) .pginfo,:root:lang(ar) .pginfo,:root:lang(de) .pginfo{min-width:7.5em}
/* the Russian pill labels are long too (and Spanish / French / German run 15-30 % longer than English, Hindi is wider): the header wraps instead of pushing the pills over the text */
:root:lang(zh) .pgrouphdr,:root:lang(ja) .pgrouphdr,:root:lang(ko) .pgrouphdr,:root:lang(ru) .pgrouphdr,:root:lang(hi) .pgrouphdr,:root:lang(es) .pgrouphdr,:root:lang(fr) .pgrouphdr,:root:lang(ar) .pgrouphdr,:root:lang(de) .pgrouphdr{flex-wrap:wrap;row-gap:8px}
:root:lang(zh) .hdr button,:root:lang(ja) .hdr button,:root:lang(ko) .hdr button,:root:lang(ru) .hdr button,:root:lang(hi) .hdr button,:root:lang(es) .hdr button,:root:lang(fr) .hdr button,:root:lang(ar) .hdr button,:root:lang(de) .hdr button{white-space:nowrap}
:root:lang(zh) .pgmentor,:root:lang(zh) .pgupgrade,:root:lang(ja) .pgmentor,:root:lang(ko) .pgmentor,:root:lang(ru) .pgmentor,:root:lang(ja) .pgupgrade,:root:lang(ko) .pgupgrade,:root:lang(ru) .pgupgrade,:root:lang(hi) .pgmentor,:root:lang(es) .pgmentor,:root:lang(fr) .pgmentor,:root:lang(ar) .pgmentor,:root:lang(de) .pgmentor,:root:lang(hi) .pgupgrade,:root:lang(es) .pgupgrade,:root:lang(fr) .pgupgrade,:root:lang(ar) .pgupgrade,:root:lang(de) .pgupgrade{white-space:nowrap}
/* hi / es / fr / ar (2026-11-13; de joined 2026-11-20), the places where text length decides whether a box holds: a word longer than its box breaks (it never widens the box; break-word does not
   change the min-content width, so flex items do not collapse), the header's right-hand group may shrink, the guest login pill ("Iniciar sesión", "Se connecter") keeps one line
   and gives way before it pushes the flag off a 320 px screen, the tab labels keep one line with an ellipsis (ux2-styles.ts) and Devanagari / Arabic get a taller line box in
   the one-line labels that clip (overflow:hidden), where the cream default of 1.2 cuts matras and marks. */
:root:is(:lang(hi),:lang(es),:lang(fr),:lang(ar),:lang(de)) .tg{overflow-wrap:break-word}
:root:is(:lang(hi),:lang(es),:lang(fr),:lang(ar),:lang(de)) .hdr-r{min-width:0}
:root:is(:lang(hi),:lang(es),:lang(fr),:lang(ar),:lang(de)) .hdr .guestloginpill{white-space:nowrap}
:root:is(:lang(hi),:lang(ar)) :is(.tab-lb,.pglabel,.pgdesc,.pchip,.songfiltbtn,.todaybar-lb,.resumebar-lb,.hwbar-tx,.flagitem .fn,.setlangbtn,.draweritem,.drawerlabel,.kn){line-height:1.6}
:root:is(:lang(hi),:lang(ar)) .tab-lb{padding-block:1px}
.pglabel{font-family:var(--f-app);font-size:13px;font-weight:700;color:var(--text);letter-spacing:2px;line-height:1.2}
.pgdesc{font-size:11px;color:var(--muted);font-family:var(--f-app);margin-top:2px}
.pgstep{font-family:var(--f-num);font-size:9px;color:var(--muted);letter-spacing:1px;flex-shrink:0}
.pgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
/* row-to-row trail inside a group — was previously only between the 4 group
   islands (.ptrail below), leaving every individual stage disconnected */
.pnode-connector{display:flex;align-items:center;justify-content:center;padding:2px 0;margin:-2px 0}
.pnode-connector-line{width:100%;max-width:120px;height:3px;border-radius:2px;background:var(--bd4);opacity:.5}
.pnode-connector-line.half{background:linear-gradient(90deg,var(--nc,#d97757),var(--bd4) 60%);opacity:.85}
.pnode-connector-line.done{background:var(--nc,#d97757);opacity:.9;box-shadow:0 0 8px -2px var(--nc,#d97757)}
/* ── v12 value pages (Today / Ear gym / Reading / Insights / Report) ── */
.v12hero{text-align:center;padding:16px 12px 12px}
.v12title{font-family:var(--f-app);font-size:20px;font-weight:900;color:var(--text);letter-spacing:1px}
.v12sub{font-size:12.5px;color:var(--muted);font-family:var(--f-app);margin-top:5px;line-height:1.5}
.v12card{background:var(--card2);border:1px solid var(--bd1);border-radius:14px;padding:14px 13px;margin:0 0 10px}
.tdstep{display:flex;align-items:center;gap:12px;padding:13px 12px;border-radius:13px;background:var(--card2);border:1px solid var(--bd2);margin-bottom:9px}
.tdstep.done{border-color:#d9775766;background:var(--card3)}
.tdico{font-size:22px;flex-shrink:0}
.tdtag{font-size:9.5px;color:var(--muted);font-family:var(--f-num);letter-spacing:.6px}
.tdlbl{font-size:14px;color:var(--text);font-family:var(--f-app);font-weight:700;line-height:1.3}
.readbest{margin-left:8px;font-size:11px;font-weight:600;color:var(--muted);font-family:var(--f-num)}
.tdgo{flex-shrink:0;padding:9px 16px;border-radius:10px;border:1px solid #d9775766;background:rgba(217,119,87,.1);color:#d97757;font-family:var(--f-app);font-size:10px;font-weight:700;letter-spacing:1px;cursor:pointer}
.tdgo.done{border-color:#d97757;color:#d97757;background:rgba(217,119,87,.08);cursor:default}
.tdbar{height:10px;border-radius:6px;background:var(--card);overflow:hidden;border:1px solid var(--bd1)}
.tdfill{height:100%;background: #d97757;transition:width .4s}
.egopt{padding:12px 8px;border-radius:12px;border:1px solid var(--grad1);background:var(--card2);color:var(--text);font-family:var(--f-app);font-size:13.5px;font-weight:700;cursor:pointer;text-align:center;line-height:1.25}
.egopt.ok{border-color:#d97757;color:#d97757;background:rgba(217,119,87,.1)}
.egopt.bad{border-color:#ff5252;color:#ff5252;background:rgba(255,82,82,.08)}
.insbarwrap{display:flex;align-items:flex-end;gap:4px;height:90px;padding:4px 2px 0}
.insbar{flex:1;background: #d97757;border-radius:4px 4px 0 0;min-height:2px}
.instile{flex:1;background:var(--card2);border:1px solid var(--bd1);border-radius:12px;padding:11px 6px;text-align:center;min-width:0}
.instile b{display:block;font-family:var(--f-app);font-size:16px;color:#d97757;margin-bottom:3px}
.instile span{font-size:9.5px;color:var(--muted);font-family:var(--f-app);font-weight:600;line-height:1.2;display:block}
/* Daily Mentor: the recommendations box opens with a violet tab that says it was made by the AI for this learner — the violet of the
   "Go to Challenging" button (owner, 2026-10-02: people took it for plain text). A label, not a button: no pressed state, no pointer. */
.mentai{margin-bottom:16px;border-radius:14px;overflow:hidden;background:var(--card2);border:1px solid var(--vio-ln,rgba(124,78,228,.32));box-shadow:0 10px 24px -16px rgba(100,60,200,.6)}
.mentai-tab{position:relative;display:flex;align-items:center;gap:11px;padding:11px 14px;color:#fff;overflow:hidden;background:linear-gradient(180deg,#7f52ea,#6a3dd8);box-shadow:inset 0 1px 0 rgba(255,255,255,.25)}
.mentai-tab::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;pointer-events:none;background:linear-gradient(100deg,transparent,rgba(255,255,255,.3),transparent);transform:skewX(-20deg);animation:mentAiSheen 4.6s ease-in-out infinite}
@keyframes mentAiSheen{0%,62%{left:-60%}92%,100%{left:130%}}
.mentai-spark{flex:none;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;background:rgba(255,255,255,.2);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
.mentai-tx{position:relative;flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.mentai-tx b{font-family:var(--f-app);font-size:14.5px;font-weight:800;line-height:1.25;color:#fff;text-shadow:0 1px 1px rgba(30,10,80,.35)}
.mentai-tx i{font-style:normal;font-family:var(--f-app);font-size:11.5px;font-weight:600;line-height:1.3;color:rgba(255,255,255,.88)}
.mentai-chip{position:relative;flex:none;font-family:var(--f-num,var(--f-app));font-size:11px;font-weight:800;letter-spacing:.8px;padding:3px 9px;border-radius:999px;border:1px solid rgba(255,255,255,.55);color:#fff;background:rgba(255,255,255,.12)}
.mentai-body{padding:10px 14px 12px}
@media (prefers-reduced-motion:reduce){.mentai-tab::after{animation:none;display:none}}
.certrow{display:flex;align-items:center;gap:11px;padding:12px;border-radius:13px;border:1px solid var(--bd2);background:var(--card2);margin-bottom:9px}
.certrow.earned{border-color:#d9775766;background:var(--card3)}
.pcard{position:relative;display:flex;flex-direction:column;text-align:left;background:var(--card2);border:1px solid var(--bd1);border-top:2px solid var(--ac,#d97757);border-radius:13px;padding:13px;cursor:pointer;transition:transform .2s,box-shadow .2s,border-color .2s;overflow:hidden;font-family:var(--f-app);color:var(--text2);min-height:130px;width:100%}
.pcardglow{position:absolute;top:-30px;right:-30px;width:90px;height:90px;border-radius:50%;pointer-events:none}
.pcard.done{border-color:#d9775755}
.pcard.tier-bronze{border-color:#cd7f3277}
.pcard.tier-silver{border-color:#c7d0daaa}
.pcard.tier-gold{border-color:#ffd23faa;box-shadow:0 0 18px -8px #ffd23f99}
.pcarddone{position:absolute;top:9px;right:9px;width:22px;height:22px;border-radius:50%;background:#d97757;color:var(--card2);font-size:13px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 0 12px -2px #d97757;z-index:3}
.pcard.tier-bronze .pcarddone{background:#cd7f32;box-shadow:0 0 12px -2px #cd7f32}
.pcard.tier-silver .pcarddone{background:#a9b4c2;box-shadow:0 0 12px -2px #a9b4c2}
.pcard.tier-gold .pcarddone{background:#ffd23f;box-shadow:0 0 12px -2px #ffd23f}
.pcard.current{box-shadow:0 0 0 1px var(--ac,#d97757),0 0 22px -6px var(--ac,#d97757);animation:currentpulse 1.8s ease-in-out infinite}
@keyframes currentpulse{0%,100%{box-shadow:0 0 0 1px var(--ac,#d97757),0 0 18px -8px var(--ac,#d97757)}50%{box-shadow:0 0 0 1px var(--ac,#d97757),0 0 26px -2px var(--ac,#d97757)}}
.pcardhere{position:absolute;top:9px;right:9px;font-family:var(--f-app);font-size:8px;font-weight:800;letter-spacing:.5px;color:var(--card2);background:var(--ac,#d97757);border-radius:6px;padding:3px 6px;z-index:3;animation:flamepulse 1s ease-in-out infinite alternate}
.pcard:hover{border-color:var(--ac,#d97757);transform:translateY(-3px);box-shadow:0 10px 26px -10px var(--ac,#d97757)}
.pcard:hover .pcardglow{opacity:.22}
.pcard:active{transform:translateY(-1px) scale(.98)}
.pcardlevel{font-family:var(--f-app);font-size:12px;font-weight:900;letter-spacing:1px;color:var(--ac,#d97757);opacity:.95;margin-bottom:7px}
.pcardicon{font-size:30px;line-height:1;margin-bottom:9px}
.pcardtitle{font-family:var(--f-app);font-size:11.5px;font-weight:700;letter-spacing:.2px;color:var(--text);margin-bottom:4px;line-height:1.3}
.pcardsub{font-size:10.5px;color:var(--muted);line-height:1.4;flex:1;margin-bottom:10px}
.pcardkeys{display:inline-block;align-self:flex-start;font-family:var(--f-app);font-size:10px;font-weight:700;color:#d97757;background:rgba(217,119,87,.12);border:1px solid #d9775744;border-radius:7px;padding:2px 7px;margin-bottom:8px}
.pathfoot{text-align:center;font-size:10px;color:var(--muted);font-family:var(--f-num);letter-spacing:1px;margin:10px 14px 0;padding-top:14px;line-height:1.6;border-top:1px solid #d977571a}
/* ── inline key picker panel (spans full grid row) ── */
.pcard.active{border-color:var(--ac,#d97757);box-shadow:0 0 24px -8px var(--ac,#d97757);transform:translateY(-2px)}
.keypanel{background:var(--card2);border:1px solid var(--ac,#d97757);border-radius:14px;padding:14px 13px;margin-top:10px;position:relative;overflow:hidden;animation:keyexpand .3s cubic-bezier(.2,.9,.3,1)}
.keypanel::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background: var(--ac,#d97757);opacity:.6}
@keyframes keyexpand{from{opacity:0;transform:translateY(-8px) scaleY(.9)}to{opacity:1;transform:translateY(0) scaleY(1)}}
.keypanel-head{display:flex;align-items:center;gap:9px;margin-bottom:13px;padding-bottom:10px;border-bottom:1px solid var(--bd3)}
.keypanel-icon{font-size:18px;line-height:1}
.keypanel-title{font-family:var(--f-app);font-size:12px;font-weight:700;color:var(--text);letter-spacing:.3px;flex:1;min-width:0}
.keypanel-tag{font-family:var(--f-num);font-size:9px;color:var(--ac,#d97757);letter-spacing:1px;white-space:nowrap}
.keygrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px}
.keybtn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:11px 5px;background:var(--card2);border:1px solid var(--grad1);border-radius:10px;cursor:pointer;transition:all .18s;position:relative;overflow:hidden}
.keybtn::after{content:'';position:absolute;inset:0;background:var(--ac,#d97757);opacity:0;transition:opacity .18s}
.keybtn.black{background:var(--card3);border-color:var(--bd4)}
.keybtn-name{font-family:var(--f-app);font-size:16px;font-weight:900;color:var(--text2);line-height:1;position:relative;z-index:1}
.keybtn.black .keybtn-name{color:#d97757}
.keybtn-sub{font-size:8.5px;font-family:var(--f-app);font-weight:600;color:var(--muted);line-height:1;position:relative;z-index:1}
.keybtn:hover{transform:translateY(-3px);border-color:var(--ac,#d97757);box-shadow:0 8px 18px -8px var(--ac,#d97757)}
.keybtn:hover::after{opacity:.1}
.keybtn:active{transform:translateY(-1px) scale(.95)}
.keypanel-foot{text-align:center;font-size:9.5px;color:var(--muted);font-family:var(--f-num);letter-spacing:.5px;line-height:1.5}
/* ── admin page ── */
.adminpage{flex:1;display:flex;flex-direction:column;min-height:0;background:var(--bg)}
/* Scroll container for admin tabs that render a plain page (TIGA Model Lab /
   Back Office). .adminpage is a column flex with overflow hidden, and the
   chat tab gets its scrolling from .mmsgs - these two tabs had neither, so
   anything below the fold was unreachable on a phone. Same feel as .mmsgs. */
.adminscroll{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:14px;scrollbar-width:thin;scrollbar-color:#d97757 var(--card3)}
.adminscroll::-webkit-scrollbar{width:3px}
.adminbar{display:flex;align-items:center;justify-content:space-between;padding:11px 14px;background:var(--card2);border-bottom:1px solid #ff525244;flex-shrink:0;box-shadow:0 2px 16px rgba(255,82,82,.12)}
.adminbar-l{display:flex;align-items:center;gap:11px}
.adminorb{width:34px;height:34px;border-radius:9px;background: #ff5252;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 0 14px #ff525266;animation:pulse 2.5s infinite}
.adminmeta{min-width:0}
.admintitle{font-family:var(--f-app);font-size:12px;font-weight:900;color:#d97757;letter-spacing:2px;text-shadow:0 0 10px #ff525266}
.adminsub{font-size:10px;color:var(--muted);font-family:var(--f-app);margin-top:1px}
.adminexit{background:none;border:1px solid #ff525255;border-radius:6px;padding:6px 13px;cursor:pointer;color:#d97757;font-family:var(--f-app);font-size:9px;letter-spacing:1px;transition:all .2s}
.adminexit:hover{background:rgba(255,82,82,.14);box-shadow:0 0 10px #ff525255}
.adminbbl{border-color:#ff525233!important;background:var(--card3)!important}
.adminatag{color:#d97757!important}
.admintabs{display:flex;gap:8px;padding:10px 14px 4px;flex-shrink:0;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.admintabs::-webkit-scrollbar{display:none}
.admintab{flex:0 0 auto;padding:9px 12px;border-radius:10px;background:var(--card3);border:1px solid #ff525233;color:var(--muted);font-family:var(--f-app);font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap}
.admintab.on{background: #ff5252;color:#fff;border-color:transparent}
/* ── admin nav: single button → business-category dropdown ── */
.adminnav{position:relative;padding:10px 14px 6px;flex-shrink:0;background:var(--bg)}
.adminnav-btn{display:flex;align-items:center;gap:10px;width:100%;padding:11px 14px;border-radius:12px;background:var(--card3);border:1px solid #ff525233;color:var(--text2);font-family:var(--f-app);font-size:15px;font-weight:700;cursor:pointer;transition:all .2s;-webkit-tap-highlight-color:transparent}
.adminnav-btn:hover{border-color:#ff525266}
.adminnav-btn:active{transform:scale(.99)}
.adminnav-burger{font-size:15px;color:#ff5252}
.adminnav-cur{flex:1;text-align:left;display:flex;align-items:center;gap:8px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.adminnav-caret{font-size:9px;color:#ff5252;font-family:var(--f-num)}
.adminnav-scrim{position:fixed;inset:0;z-index:40;background:transparent}
.adminnav-pop{position:absolute;left:14px;right:14px;top:calc(100% + 6px);z-index:50;background:var(--card);border:1px solid #ff525233;border-radius:14px;box-shadow:0 18px 44px -12px rgba(0,0,0,.35);padding:10px;max-height:72dvh;overflow-y:auto;animation:dropdown .18s ease-out}
.adminnav-group{margin-bottom:10px}
.adminnav-group:last-child{margin-bottom:2px}
.adminnav-gh{font-family:var(--f-app);font-size:9px;font-weight:800;letter-spacing:1.2px;color:#d97757;padding:4px 8px 6px;border-bottom:1px solid var(--bd2);margin-bottom:6px}
.adminnav-items{display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:6px}
.adminnav-item{display:flex;align-items:center;gap:9px;padding:10px 11px;border-radius:10px;background:var(--card3);border:1px solid transparent;color:var(--muted);font-family:var(--f-app);font-size:14px;font-weight:700;cursor:pointer;text-align:left;transition:all .15s}
.adminnav-item:hover{border-color:#ff525255}
.adminnav-item.on{background:rgba(255,82,82,.14);border-color:#ff525255;color:#d97757}
.adminnav-ic{font-size:15px;flex-shrink:0}
.adminnav-lb{flex:1}
.adminnav-dot{width:6px;height:6px;border-radius:50%;background:#ff5252;box-shadow:0 0 8px #ff5252}
.admstu{flex:1;min-height:0;overflow-y:auto;padding:10px 14px 28px}
.admstu-msg,.admstu-empty{color:var(--muted);text-align:center;padding:24px 8px;font-size:14px}
.admstu-err{color:#ff5252;background:rgba(255,82,82,.08);border:1px solid #ff525233;border-radius:10px;padding:10px 12px;margin-bottom:10px;font-size:12.5px}
.admstu-top{display:flex;gap:8px;margin-bottom:8px}
.admstu-search{flex:1;background:var(--card3);border:1px solid #ff525233;border-radius:10px;padding:10px 12px;color:var(--text2);font-family:var(--f-app);font-size:14px}
.admstu-refresh{width:42px;border-radius:10px;background:var(--card3);border:1px solid #ff525233;color:#d97757;font-size:16px;cursor:pointer}
.admstu-count{color:var(--muted);font-size:12px;margin:2px 2px 8px;font-family:var(--f-app);letter-spacing:1px}
.admstu-list{display:flex;flex-direction:column;gap:8px}
.admstu-row{display:flex;align-items:center;gap:11px;text-align:left;background:var(--card3);border:1px solid var(--bd1);border-radius:13px;padding:11px 13px;cursor:pointer}
.admstu-row:hover{border-color:#ff525255}
.admstu-av{width:42px;height:42px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-family:var(--f-app);font-weight:700;font-size:18px;color:#fff;background: #ff5252}
.admstu-av.sm{width:38px;height:38px;font-size:16px}
.admstu-row-body{flex:1;min-width:0}
.admstu-row-nm{color:var(--text2);font-family:var(--f-app);font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.admstu-row-meta{color:var(--muted);font-size:12px;margin-top:2px}
.admstu-row-sub{color:#7c6675;font-size:11px;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.admstu-row-go{color:#d97757;font-size:20px;flex-shrink:0}
.admstu-badge{display:inline-block;background:#ff5252;color:#fff;font-size:9px;font-family:var(--f-app);padding:2px 6px;border-radius:6px;vertical-align:middle;margin-left:6px}
.admstu-back{background:none;border:none;color:#d97757;font-family:var(--f-app);font-size:12px;cursor:pointer;padding:4px 0;margin-bottom:8px}
/* Wraps on narrow phones: without flex-wrap the range picker + checkboxes
   squeezed the title to one character per line (2026-09-18 screenshot). */
.admstu-head{display:flex;align-items:center;gap:13px;margin-bottom:14px;flex-wrap:wrap}
.admstu-head>div:first-child{flex:1 1 100%;min-width:0}
.admstu-title,.admstu-sub{overflow-wrap:anywhere}
.admstu-nm{color:var(--text2);font-family:var(--f-app);font-weight:700;font-size:18px}
.admstu-em{color:var(--muted);font-size:12.5px}
.admstu-lv{color:var(--muted);font-size:11.5px;margin-top:2px}
.admstu-sec{color:#d97757;font-family:var(--f-app);font-size:10px;letter-spacing:1px;margin:16px 0 8px}
.admstu-bars{display:flex;align-items:flex-end;gap:5px;height:88px;padding:4px 2px;background:var(--card3);border-radius:12px}
.admstu-bar{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:3px}
.admstu-bar-fill{width:100%;border-radius:4px 4px 0 0;min-height:4px}
.admstu-bar-lbl{font-size:9px;color:var(--muted);font-family:var(--f-num)}
.admmg{background:var(--card3);border:1px solid #ff525233;border-radius:13px;padding:13px;margin-bottom:14px}
.admmg-h{font-family:var(--f-app);font-size:11px;letter-spacing:1px;color:#d97757;margin-bottom:6px}
.admmg-cur{color:var(--muted);font-size:12.5px;margin-bottom:9px}
.admmg-row{display:flex;align-items:center;gap:8px}
.admsum{background:var(--card3);border:1px solid #d9775733;border-radius:13px;padding:11px 13px}
.admsum-row{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #ffffff0d;font-size:12.5px}
.admsum-row:last-of-type{border-bottom:none}
.admsum-ic{width:22px;text-align:center;flex-shrink:0;font-size:15px}
.admsum-name{flex:1;min-width:0;color:var(--text2);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.admsum-m{color:#d97757;font-weight:700;white-space:nowrap;font-size:12px}
.admsum-def{flex-shrink:0;font-size:10px;opacity:.55;border:1px solid #ffffff22;border-radius:8px;padding:1px 6px}
.admmg-sel{flex:1;background:var(--card3);border:1px solid var(--bd4);border-radius:9px;padding:9px 10px;color:var(--text2);font-size:14px}
.admmg-days{width:64px;background:var(--card3);border:1px solid var(--bd4);border-radius:9px;padding:9px;color:var(--text2);font-size:14px;text-align:center}
.admmg-d{color:var(--muted);font-size:13px}
.admmg-row2{display:flex;gap:8px;margin-top:8px}
.admmg-row2 .songbtn{flex:1;padding:10px}
.schoolhdr{display:flex;align-items:center;gap:10px;margin-bottom:2px}
.schoolseat{font-size:12px;color:var(--muted);margin:4px 0 8px}
.schoolcode{background:var(--card3);border:1px solid #ff525233;border-radius:10px;padding:14px 12px;font-family:var(--f-num);font-size:22px;letter-spacing:3px;text-align:center;color:#d97757}
.schoolrole-badge{display:inline-block;background:#d97757;color:#fff;font-size:9px;font-family:var(--f-app);padding:2px 6px;border-radius:6px;vertical-align:middle;margin-left:6px}
/* This is the full-screen stop: the ban screen, the crash screen, the language
   picker and — the one that matters most — the sign-up gate. Its content is
   routinely TALLER than a phone viewport (the gate measures ~1390px: warning
   box, four fields, PDPA consent, CTA), and it used to be unscrollable: a flex
   item's default min-height:auto refused to let it shrink, and .tg's
   overflow:hidden then simply cut off whatever did not fit. On a 640px in-app
   browser viewport that put the sign-up button 74px BELOW the bottom of the
   screen with no way to reach it — the visitor could not sign up at all.
   min-height:0 lets it shrink, overflow-y:auto lets it scroll, and the auto
   margins keep it optically centred while it still fits. */
.banscreen{flex:1;min-height:0;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;text-align:center;padding:30px;gap:12px;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
/* The e-mail sign-up card inside the gate. 90vh is the LARGE viewport on a
   phone — taller than what is actually on screen once a browser toolbar is
   showing — so the card could stand taller than .tg and have its own top and
   bottom clipped away, its inner scrollbar unable to reach them. dvh is the
   visible height; the vh line stays first as the fallback. */
.gatecard{max-height:90vh;max-height:90dvh}
.banscreen>:first-child{margin-top:auto}
.banscreen>:last-child{margin-bottom:auto}
.adminchips{display:flex;flex-wrap:wrap;gap:7px;padding:10px 14px 4px;flex-shrink:0}
.adminchip{background:rgba(255,82,82,.08);border:1px solid #ff525233;border-radius:16px;padding:7px 13px;cursor:pointer;color:var(--text2);font-family:var(--f-app);font-size:11.5px;font-weight:600;transition:all .2s;text-align:left}
.adminchip:hover{border-color:#ff5252;background:rgba(255,82,82,.16);box-shadow:0 0 10px #ff525233;transform:translateY(-1px)}
.adminchip:active{transform:translateY(0) scale(.97)}
.adminmiw{background:var(--card3);border-top:1px solid #ff525233}
.admintools{display:flex;gap:8px;padding:8px 14px 0;flex-shrink:0}
.webtoggle{display:flex;align-items:center;gap:7px;background:rgba(255,255,255,.03);border:1px solid var(--bd2);border-radius:18px;padding:7px 14px;cursor:pointer;color:#9a7a8b;font-family:var(--f-app);font-size:9px;font-weight:700;letter-spacing:1px;transition:all .22s}
.webtoggle .webdot{width:7px;height:7px;border-radius:50%;background:#445;transition:all .22s}
.webtoggle:hover{border-color:var(--bd5);color:var(--muted)}
.webtoggle.on{color:#d97757;border-color:#d9775766;background:rgba(217,119,87,.08);box-shadow:0 0 12px -4px #d97757}
.webtoggle.on .webdot{background:#d97757;box-shadow:0 0 8px #d97757;animation:blink 1.2s infinite}
.attachbtn{width:44px;height:44px;border:1px solid #ff525244;border-radius:12px;background: rgba(255,82,82,.12);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:20px;color:#d97757;flex-shrink:0;transition:all .22s;font-weight:300}
.attachbtn:hover{border-color:#ff5252;background:rgba(255,82,82,.14);box-shadow:0 0 10px -3px #ff5252}
.attachbtn:active{transform:scale(.93)}
.adminpreview{display:flex;align-items:center;gap:10px;margin:8px 14px 0;padding:8px 10px;background:rgba(255,82,82,.06);border:1px solid #ff525233;border-radius:10px;flex-shrink:0}
.adminpreview img{width:44px;height:44px;object-fit:cover;border-radius:6px;border:1px solid #ff525255}
.adminpreviewname{flex:1;font-size:11px;color:var(--text);font-family:var(--f-num);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.adminpreviewx{width:26px;height:26px;border-radius:50%;border:1px solid #ff525255;background:none;color:#d97757;cursor:pointer;font-size:11px;flex-shrink:0;transition:all .2s}
.adminpreviewx:hover{background:rgba(255,82,82,.2)}
.adminimg{max-width:100%;border-radius:8px;margin-bottom:8px;border:1px solid #ffffff1a;display:block}
/* ── lock screen ── */
.lockwrap{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:30px 20px;gap:16px}
.lockicon{font-size:46px;filter:drop-shadow(0 0 14px #ff525288);animation:pulse 2.5s infinite}
/* Alarm red reads at 3.1:1 on the light theme's cream, and its glow only ever
   made sense over a dark one — so light mode gets a deeper red and no glow.
   .welcome is for the screens that are not alarms at all (the sign-up gate,
   the language picker): an invitation to join should not be painted in the
   same colour as "account suspended". */
.locktitle{font-family:var(--f-app);font-size:14px;color:#b3161b;letter-spacing:2px}
html[data-theme="dark"] .locktitle{color:#ff5252;text-shadow:0 0 10px #ff525266}
.locktitle.welcome{color:#a8441f;text-shadow:none}
html[data-theme="dark"] .locktitle.welcome{color:#f0a184;text-shadow:0 0 10px #d9775755}
.locksub{font-size:11px;color:var(--text2);font-family:var(--f-num);text-align:center;line-height:1.6;max-width:280px}
.lockinput{background:var(--card3);border:1px solid #ff525255;border-radius:8px;padding:12px 16px;color:var(--text);font-family:var(--f-num);font-size:15px;text-align:center;letter-spacing:3px;outline:none;width:200px;transition:all .2s}
.lockinput:focus{border-color:#ff5252;box-shadow:0 0 14px #ff525244}
.lockbtn{background: #ff5252;border:none;border-radius:8px;padding:11px 28px;cursor:pointer;color:#fff;font-family:var(--f-app);font-size:11px;letter-spacing:2px;transition:all .2s}

/* Fingerprint unlock on the admin lock screen (see LockScreen / biometric-lock.ts).
   It is the primary control when this device has enrolled, so it gets the size
   and the outline; the passcode drops to a quiet text link underneath. */
.biobtn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;max-width:280px;margin:4px auto 0;padding:15px 18px;border-radius:14px;border:2px solid #d97757;background:rgba(217,119,87,.08);color:#d97757;font-family:var(--f-app);font-size:16px;font-weight:700;letter-spacing:.4px;cursor:pointer;transition:background .15s,transform .1s}
.biobtn:hover{background:rgba(217,119,87,.15)}
.biobtn:active{transform:scale(.985)}
.biobtn:disabled{opacity:.6;cursor:default}
.biobtn-ic{font-size:21px;line-height:1}
.lockalt{display:block;margin:12px auto 0;background:none;border:none;color:var(--text2);font-family:var(--f-app);font-size:13.5px;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:6px 10px}
.lockalt:hover{color:#d97757}
.biohint{max-width:300px;margin:2px auto 12px;padding:9px 13px;border-radius:11px;background:rgba(217,119,87,.09);border:1px solid #d9775733;color:var(--text2);font-family:var(--f-app);font-size:12.5px;line-height:1.5}.lockbtn:active{transform:scale(.95)}
.lockerr{color:#ff5252;font-size:11px;font-family:var(--f-num);min-height:14px;animation:shake .3s}
@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
/* ── membership / login ── */
.loginhero{display:flex;flex-direction:column;align-items:center;gap:8px;padding:20px 22px 2px;text-align:center;flex-shrink:0}
.login-features{display:flex;gap:8px;padding:10px 14px 4px;overflow-x:auto;scrollbar-width:none;flex-shrink:0;width:100%;box-sizing:border-box}
.login-features::-webkit-scrollbar{display:none}
.login-feat{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:3px;background:var(--card2);border:1px solid var(--bd2);border-radius:12px;padding:9px 12px;min-width:76px}
.login-feat-ic{font-size:20px;line-height:1}
.login-feat-t{font-size:9.5px;font-weight:700;color:var(--text);text-align:center;line-height:1.3;font-family:var(--f-app);letter-spacing:.3px}
.login-feat-s{font-size:8.5px;color:var(--muted);text-align:center;font-family:var(--f-num)}
.loginpiano{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:4px 0}
.loginpiano-hint{font-family:var(--f-num);font-size:10px;color:var(--muted);letter-spacing:1px;text-align:center;min-height:14px}
.memberwrap{display:flex;flex-direction:column;align-items:center;gap:13px;padding:30px 22px;width:100%;max-width:340px;text-align:center}
.loginwrap{flex-shrink:0;margin:0 auto;padding-bottom:calc(24px + env(safe-area-inset-bottom,0px))}
.oauthbtn{display:flex;align-items:center;justify-content:center;gap:11px;width:100%;padding:13px 16px;border-radius:12px;border:none;cursor:pointer;font-family:var(--f-app);font-size:15px;font-weight:600;transition:all .2s}
.oauthbtn:active{transform:scale(.97)}
.oauthbtn .oauthico{display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;font-family:var(--f-app);font-weight:900;font-size:13px}
.oauthbtn.google{background:#fff;color:#222}.oauthbtn.google .oauthico{background:#fff;color:#4285F4;border:1px solid #ddd}
.oauthbtn.google:hover{box-shadow:0 0 16px -4px #ffffff99}
.oauthbtn.facebook{background:#1877F2;color:#fff}.oauthbtn.facebook .oauthico{background:#fff;color:#1877F2}
.oauthbtn.facebook:hover{box-shadow:0 0 16px -4px #1877F2}
.memberfoot{font-family:var(--f-num);font-size:9px;color:var(--muted);letter-spacing:2px;margin-top:6px}
.memberinput{width:100%;background:var(--card3);border:1px solid #d9775744;border-radius:10px;padding:12px 14px;color:var(--text2);font-family:var(--f-app);font-size:14px;outline:none;transition:border-color .2s;box-sizing:border-box}
.memberinput:focus{border-color:#d97757;box-shadow:0 0 0 1px rgba(217,119,87,.15)}
.memberinput::placeholder{color:var(--muted)}
.memberlink{background:none;border:none;color:var(--muted);font-family:var(--f-app);font-size:12px;cursor:pointer;text-decoration:underline;margin-top:2px}
.memberlink:hover{color:#d97757}
.logoutbtn{background:none;border:1px solid #ff525244;border-radius:6px;width:30px;height:28px;cursor:pointer;color:#d97757;font-size:14px;display:flex;align-items:center;justify-content:center;transition:all .2s}
.logoutbtn:hover{background:rgba(255,82,82,.12);box-shadow:0 0 8px -2px #ff5252}
/* ── profile / gamification page ── */
.profpage{flex:1;overflow-y:auto;padding:0 0 24px;scrollbar-width:thin;scrollbar-color:#d97757 var(--card3)}
.profscroll{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;scrollbar-width:thin;scrollbar-color:#d97757 var(--card3)}
.profscroll .profpage{flex:none;overflow:visible}
.profdash{padding-top:10px}
.profpage::-webkit-scrollbar{width:4px}
.profpage::-webkit-scrollbar-thumb{background:#d97757;border-radius:2px}
.profhero{position:relative;text-align:center;padding:26px 16px 22px;overflow:hidden;border-bottom:1px solid #d977571f}
.profhero-glow{position:absolute;top:-70%;left:50%;transform:translateX(-50%);width:300px;height:300px;pointer-events:none}
/* the ring and purchased frame both extend beyond the avatar's own edge, so they
   have to sit outside .profava's overflow:hidden (needed to clip the photo into
   a circle) — .profava-wrap is the unclipped positioning context for both. */
.profava-wrap{position:relative;width:92px;height:92px;margin:0 auto 13px}
.profava{position:absolute;inset:0;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:var(--f-app);font-size:31px;font-weight:900;color:#fff;background: #d97757;box-shadow:0 0 28px -4px var(--lv-c,#d97757);overflow:hidden}
.profava img{width:100%;height:100%;object-fit:cover}
.profava-ring{position:absolute;inset:-5px;border-radius:50%;border:2px solid var(--lv-c,#d97757);opacity:.55}
.profava-frame{position:absolute;inset:-10px;border-radius:50%;pointer-events:none}
body[data-frame="fr-bronze"] .profava-frame{border:3px solid #cd7f32;box-shadow:0 0 10px -2px #cd7f32}
body[data-frame="fr-silver"] .profava-frame{border:3px solid #d7d7de;box-shadow:0 0 14px -2px #d7d7de}
body[data-frame="fr-gold"] .profava-frame{border:3px solid #ffd23f;box-shadow:0 0 18px -2px #ffd23f,0 0 30px -8px #ffd23f}
body[data-frame="fr-diamond"] .profava-frame{border:3px solid #8ad4ff;box-shadow:0 0 20px -2px #8ad4ff,0 0 34px -6px #a855f7;animation:diamondshine 2.4s ease-in-out infinite}
@keyframes diamondshine{0%,100%{box-shadow:0 0 20px -2px #8ad4ff,0 0 34px -6px #a855f7}50%{box-shadow:0 0 26px -2px #a855f7,0 0 40px -6px #8ad4ff}}
.profname{font-family:var(--f-app);font-size:16px;font-weight:700;color:var(--text);text-shadow:0 0 12px #d9775766;margin-bottom:8px}
.profrankbadge{display:inline-flex;align-items:center;gap:7px;font-family:var(--f-app);font-size:12px;font-weight:700;letter-spacing:1px;color:var(--lv-c,#d97757);border:1px solid var(--lv-c,#d97757);border-radius:20px;padding:5px 14px;background:rgba(217,119,87,.06)}
.expwrap{max-width:430px;margin:18px auto 0;padding:0 6px}
.exprow{display:flex;justify-content:space-between;align-items:baseline;font-family:var(--f-num);font-size:10px;color:var(--muted);margin-bottom:6px}
.expnum{color:var(--lv-c,#d97757);font-weight:700;font-size:12px}
.expbar{height:14px;border-radius:8px;background:var(--card3);border:1px solid var(--bd2);overflow:hidden;position:relative}
.expfill{height:100%;border-radius:8px;background: #d97757;box-shadow:0 0 12px -2px #d97757;transition:width .9s cubic-bezier(.2,.9,.3,1)}
.expnext{text-align:center;font-family:var(--f-num);font-size:9.5px;color:var(--muted);margin-top:8px;letter-spacing:.5px}
.profstats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:18px 14px 4px;max-width:460px;margin:0 auto}
.statcard{background:var(--card2);border:1px solid var(--bd1);border-radius:13px;padding:15px 6px;text-align:center}
.statval{font-family:var(--f-app);font-size:23px;font-weight:900;color:var(--text);line-height:1}
.statval .em{font-size:15px}
.statlbl{font-size:9.5px;color:var(--muted);font-family:var(--f-num);letter-spacing:.5px;margin-top:7px}
.profsec{padding:16px 14px 0;max-width:480px;margin:0 auto}
.profsec-h{font-family:var(--f-app);font-size:12px;font-weight:700;color:var(--text);letter-spacing:2px;margin-bottom:12px;display:flex;align-items:center;gap:9px}
.profsec-h::before{content:'';width:4px;height:18px;border-radius:3px;background:#d97757;box-shadow:0 0 10px #d97757}
.rankrow{display:flex;align-items:center;gap:11px;padding:9px 11px;border-radius:11px;margin-bottom:7px;background:var(--card3);border:1px solid var(--bd6);transition:all .2s}
.rankrow.cur{border-color:var(--lv-c,#d97757);background:rgba(217,119,87,.07);box-shadow:0 0 18px -8px var(--lv-c,#d97757)}
.rankrow.done{opacity:.6}
.rankrow.locked{opacity:.42}
.rankicon{font-size:20px;width:30px;text-align:center;flex-shrink:0}
.rankmeta{flex:1;min-width:0}
.rankname{font-family:var(--f-app);font-size:11.5px;font-weight:700;color:var(--text2)}
.rankexp{font-family:var(--f-num);font-size:9px;color:var(--muted);margin-top:2px}
.ranktick{font-size:14px;flex-shrink:0;color:var(--lv-c,#d97757)}
.contactcard{background:var(--card2);border:1px solid var(--bd1);border-radius:13px;padding:4px 14px}
.contactrow{display:flex;align-items:center;gap:11px;padding:11px 0;border-bottom:1px solid #ffffff0a;font-size:13px}
.contactrow:last-child{border-bottom:none}
.contactico{font-size:15px;width:22px;text-align:center;flex-shrink:0}
.contactval{color:var(--text2);font-family:var(--f-app);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.contactval.empty{color:var(--muted)}
.profsignout{display:block;width:calc(100% - 28px);max-width:452px;margin:20px auto 0;padding:13px;border-radius:12px;border:1px solid #ff525244;background:rgba(255,82,82,.08);color:#d97757;font-family:var(--f-app);font-size:11px;letter-spacing:2px;cursor:pointer;transition:all .2s}
.profsignout:hover{background:rgba(255,82,82,.16);box-shadow:0 0 14px -4px #ff5252}
.profsignout:active{transform:scale(.98)}
/* exp toast */
.exptoast{position:fixed;top:calc(64px + env(safe-area-inset-top,0px));left:50%;z-index:1200;display:flex;align-items:center;gap:8px;background: #d97757;color:#04121a;font-family:var(--f-app);font-size:14px;font-weight:900;letter-spacing:1px;padding:9px 18px;border-radius:22px;box-shadow:0 8px 26px -6px #d97757,inset 0 0 0 1px var(--bd5);animation:exppop 2.2s ease-out forwards;pointer-events:none}
/* one-time "add to home screen" banner, shown after the first real win */
.installbanner{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:1300;display:flex;align-items:center;gap:10px;background:var(--card);border:1px solid #d9775755;border-radius:16px;padding:11px 12px;box-shadow:0 10px 30px -8px #000,0 0 20px -8px #d9775766;animation:installin .3s ease-out}
@keyframes installin{from{transform:translateY(16px);opacity:0}to{transform:translateY(0);opacity:1}}
.installbanner-ic{font-size:26px;flex-shrink:0}
.installbanner-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.installbanner-tx b{font-size:13px;color:var(--text2);font-family:var(--f-app);font-weight:700;line-height:1.25}
.installbanner-tx span{font-size:11px;color:var(--muted);line-height:1.2}
.installbanner-go{flex-shrink:0;background: #d97757;color:#fff;border:none;border-radius:11px;padding:9px 14px;font-family:var(--f-app);font-size:11px;font-weight:700;letter-spacing:.5px;cursor:pointer;white-space:nowrap}
.installbanner-x{flex-shrink:0;background:none;border:none;color:var(--muted);font-size:20px;line-height:1;cursor:pointer;padding:4px 2px}
/* persistent bottom-left "get the app" pill — stays reachable after the
   one-time banner above is dismissed. Bottom-right is the mascot, top-left
   is the nav hamburger, so bottom-left is the open corner. */
.apkpill{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:950;width:50px;height:50px;border-radius:50%;border:none;background:linear-gradient(135deg,#d97757,#a855f7);box-shadow:0 8px 24px -6px #d9775766,0 0 0 1px #ffffff22 inset;display:flex;align-items:center;justify-content:center;cursor:pointer;animation:apkpillpop .4s cubic-bezier(.34,1.56,.64,1),apkpillpulse 2.8s ease-in-out 1s infinite;-webkit-tap-highlight-color:transparent}
.apkpill-ic{font-size:22px;filter:drop-shadow(0 1px 2px #0006)}
@keyframes apkpillpop{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes apkpillpulse{0%,100%{box-shadow:0 8px 24px -6px #d9775766,0 0 0 1px #ffffff22 inset}50%{box-shadow:0 8px 28px -4px #d97757aa,0 0 0 1px #ffffff22 inset,0 0 0 7px #d9775722}}
.apkpopov{position:fixed;inset:0;z-index:1300;background:rgba(9,4,8,.62);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:18px 16px;animation:fadein .2s}
.apkpop{position:relative;width:min(280px,calc(100vw - 24px));background:var(--card);border:1px solid #d9775755;border-radius:20px;padding:20px 18px 16px;box-shadow:0 20px 50px -12px #000,0 0 30px -10px #d9775755;display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;animation:installin .3s ease-out}
.apkpop-x{position:absolute;top:10px;right:12px;background:none;border:none;color:var(--muted);font-size:20px;line-height:1;cursor:pointer;padding:4px}
.apkpop-icon{width:56px;height:56px;border-radius:16px;box-shadow:0 4px 14px -4px #000;margin-bottom:6px}
.apkpop-title{font-family:var(--f-app);font-size:15px;font-weight:800;color:var(--text)}
.apkpop-sub{font-size:12px;color:#d97757;font-weight:700;margin-bottom:8px}
.apkpop-feats{display:flex;flex-direction:column;gap:5px;align-items:flex-start;width:100%;margin-bottom:12px;padding:10px 12px;background:var(--card2);border-radius:12px}
.apkpop-feats span{font-size:12px;color:var(--text2)}
.apkpop-go{display:block;width:100%;background:linear-gradient(135deg,#d97757,#c96444);color:#fff;border:none;border-radius:12px;padding:12px;font-family:var(--f-app);font-size:12px;font-weight:800;letter-spacing:.6px;cursor:pointer;box-shadow:0 6px 18px -6px #d97757aa}
.apkpop-note{font-size:10.5px;color:var(--muted);margin-top:9px;line-height:1.3}
.apkpop2{width:min(360px,calc(100vw - 24px))}
.apkpop-plats{display:flex;gap:8px;width:100%;align-items:stretch}
.apkpop-plat{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;background:var(--card2);border-radius:14px;padding:12px 8px}
.apkpop-plat-ic{font-size:24px}
.apkpop-plat-t{font-family:var(--f-app);font-size:13px;font-weight:700;color:var(--text)}
.apkpop-plat-s{font-size:10px;color:#d97757;font-weight:700;margin-bottom:2px}
.apkpop-plat .apkpop-feats{background:transparent;padding:0;margin-bottom:8px;gap:3px;align-items:center}
.apkpop-plat .apkpop-feats span{font-size:10px;text-align:center}
.apkpop-plat .apkpop-go{font-size:10.5px;padding:9px 6px}
.apkpop-plat .apkpop-go:disabled{opacity:.5;cursor:default;box-shadow:none}
.apkpop-plat .apkpop-note{font-size:9px;margin-top:6px}
.iosinstall{position:relative;width:min(340px,calc(100vw - 24px));background:var(--card);border:1px solid var(--bd2);border-radius:20px;padding:22px 18px 18px;box-shadow:0 20px 50px -12px #000;text-align:center;animation:installin .3s ease-out}
.iosinstall-warn{background:#f59e0b1f;border:1px solid #f59e0b55;color:#f59e0b;font-size:11.5px;line-height:1.4;padding:8px 10px;border-radius:10px;margin:12px 0 4px;text-align:left}
.iosinstall-steps{display:flex;flex-direction:column;gap:12px;margin:16px 0;text-align:left}
.iosinstall-step{display:flex;gap:10px;align-items:flex-start}
.iosinstall-stepic{font-size:18px;flex-shrink:0;width:26px;text-align:center;line-height:1.3}
.iosinstall-step>div{display:flex;flex-direction:column;gap:2px}
.iosinstall-step b{font-family:var(--f-app);font-size:13.5px;font-weight:700;color:var(--text)}
.iosinstall-step span{font-size:11.5px;color:var(--muted);line-height:1.35}
.iosinstall-benefits{background:var(--card2);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:6px;margin-bottom:16px;text-align:left}
.iosinstall-benefits b{font-family:var(--f-app);font-size:12.5px;font-weight:700;color:var(--text);margin-bottom:2px}
.iosinstall-benefits span{font-size:11.5px;color:var(--text2)}
@keyframes exppop{0%{opacity:0;transform:translateX(-50%) translateY(-14px) scale(.7)}14%{opacity:1;transform:translateX(-50%) translateY(0) scale(1.06)}26%{transform:translateX(-50%) translateY(0) scale(1)}78%{opacity:1;transform:translateX(-50%) translateY(0) scale(1)}100%{opacity:0;transform:translateX(-50%) translateY(-10px) scale(.96)}}
/* level-up overlay */
.lvup{position:fixed;inset:0;z-index:1300;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(10,5,9,.82);backdrop-filter:blur(4px);animation:fadein .3s;pointer-events:none}
.lvup-burst{font-size:74px;animation:lvbounce .7s cubic-bezier(.2,1.4,.4,1);position:relative;z-index:2}
.lvup-rays{position:absolute;width:480px;height:480px;background:conic-gradient(from 0deg,var(--bd5) 0 8deg,transparent 8deg 30deg);border-radius:50%;animation:rayspin 6s linear infinite;pointer-events:none}
@keyframes rayspin{to{transform:rotate(360deg)}}
.lvup .confetti{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.lvup .confetti i{position:absolute;top:-12px;width:9px;height:14px;border-radius:2px;opacity:.95;animation:conffall 1.8s linear forwards}
@keyframes conffall{0%{transform:translateY(-20px) rotate(0)}100%{transform:translateY(105vh) rotate(540deg)}}
.lvup-title{font-family:var(--f-app);font-size:25px;font-weight:900;color:#fff;letter-spacing:3px;text-shadow:0 0 22px #d97757;margin-top:6px;animation:lvbounce .7s .08s both cubic-bezier(.2,1.4,.4,1)}
.lvup-rank{font-family:var(--f-app);font-size:14px;font-weight:700;color:#d97757;letter-spacing:2px;margin-top:12px;border:1px solid #d9775766;border-radius:20px;padding:6px 18px;background:rgba(217,119,87,.08);animation:lvbounce .7s .16s both cubic-bezier(.2,1.4,.4,1)}
@keyframes lvbounce{0%{opacity:0;transform:scale(.3)}100%{opacity:1;transform:scale(1)}}
/* ── practice mode (listen + check) ── */
.practicebtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:10px;padding:12px;border-radius:13px;border:1px solid #d9775766;background: rgba(217,119,87,.12);color:#d97757;font-family:var(--f-app);font-size:12px;font-weight:700;letter-spacing:1.5px;cursor:pointer;transition:all .2s}
.practicebtn.ready{animation:pulse 1.6s ease-in-out 3}
.practicebtn:hover{border-color:#d97757;box-shadow:0 0 16px -4px #d97757;transform:translateY(-1px)}
.practicebtn:active{transform:scale(.98)}
.practicebtn:disabled{opacity:.4;cursor:not-allowed;transform:none;box-shadow:none}
.practiceov{position:fixed;inset:0;z-index:1100;display:flex;flex-direction:column;background:var(--bg);animation:fadein .25s}
.practicehdr{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #d9775733;background:var(--card2);flex-shrink:0;position:relative;z-index:1}
.practicehtitle{font-family:var(--f-app);font-size:12px;color:#d97757;letter-spacing:1.5px;display:flex;flex-direction:column;gap:3px}
.practicehtitle{min-width:0}
.ai-practice-tab{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;padding:4px 12px 4px 5px;border:1px solid #d79aff;border-radius:10px 10px 10px 3px;background:linear-gradient(110deg,#260947,#6516ae 75%,#7612c8);color:white;font:750 clamp(12px,3.5vw,15px)/1.25 var(--f-app);letter-spacing:.2px;box-shadow:0 0 12px #aa30ff66,inset 0 0 9px #bd49ff77;text-shadow:0 0 6px #e6a5ff}
.ai-practice-tab b{background:#f1dcff;color:#510c92;border-radius:6px 6px 6px 2px;padding:2px 5px;box-shadow:0 0 7px #ebacff;font-weight:900}
.practicehtitle small{font-family:var(--f-num);font-size:9px;color:var(--muted);letter-spacing:.5px;text-transform:none}
.practicechordstyle{margin:10px 14px 0;flex-shrink:0}
.practicebody{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:13px;position:relative;z-index:1}
.practicesrc{text-align:center;font-family:var(--f-num);font-size:11px;letter-spacing:.5px;padding:8px;border-radius:9px;background:rgba(217,119,87,.06);border:1px solid #d9775722;color:var(--text2)}
.practicesrc.err{background:rgba(255,82,82,.08);border-color:#ff525233;color:#ff5252}
.practicenow{display:flex;align-items:center;justify-content:center;gap:30px;padding:4px 0}
.practicenow-box{text-align:center}
.practicenow.solo .practicenow-note.target{font-size:56px}
.practicenow-lbl{font-family:var(--f-num);font-size:9px;color:var(--muted);letter-spacing:1px;margin-bottom:5px}
.practicenow-note{font-family:var(--f-app);font-size:36px;font-weight:900;line-height:1}
.practicenow-note.target{color:#d97757;text-shadow:0 0 18px #d9775777}
.practicenow-note.heard{color:var(--muted)}
.practicenow-note.heard.doubt{color:var(--muted);font-size:30px;opacity:.7}
/* ══════ KID MODE — the whole app, not only the practice screen (owner 2026-10-09). .kid on the root; set by Settings (kid toggle) or by a profile aged 9 or under.
   Fewer words, bigger things to touch, the grown-up detail out of sight. Nothing is removed from the app: leaving the mode brings it all back. ══════ */
.tg.kid .pcardsub,.tg.kid .pcardlevel,.tg.kid .pgsub,.tg.kid .songcard-meta .songcard-lv,.tg.kid .songcard-og,
.tg.kid .missbar,.tg.kid .chatstarters-hint,.tg.kid .iw .hint,.tg.kid .practicetip-more,.tg.kid .todaybar-tag,
.tg.kid .atpopup-sub,.tg.kid .studio-max-hdr,.tg.kid .songsec-sub,.tg.kid .uxtitle p{display:none}
.tg.kid .pcardtitle{font-size:20px;line-height:1.2}
.tg.kid .pcardicon{transform:scale(1.3);transform-origin:left center;margin-bottom:6px}
.tg.kid .songcard-nm{font-size:17px;line-height:1.25;white-space:normal}
.tg.kid .songcard{min-height:64px}
.tg.kid button,.tg.kid .tab{min-height:48px}
.tg.kid .tab-lb{font-size:13px}
.tg.kid .dailyrec-txt{font-size:17px}
.tg.kid .practicebtn,.tg.kid .recbtn,.tg.kid .handbtn{font-size:17px;min-height:54px}
.tg.kid .starterchip,.tg.kid .starterch{font-size:16px;padding:12px 14px}
.tg.kid .msg .bbl{font-size:17px;line-height:1.6}
.tg.kid .songsec-nm{font-size:22px}
.handtoggle{min-height:48px}
.handtoggle .handswap{opacity:.55;font-size:15px;margin-left:2px}
.practiceov{height:100dvh}
.practicebody{padding-bottom:calc(14px + env(safe-area-inset-bottom,0px));min-height:0}
@media (max-height:640px){.practicenow.solo .practicenow-note.target{font-size:34px}.practicebody{gap:8px;padding:8px 12px}.practicebody .piano{transform-origin:top center}.practicenow-note{font-size:34px}.fhand{width:96px;height:57px}.practicetip{display:none}}
@media (max-height:600px){.practicesrc{display:none}.fhand{display:none}.practicenow-sol{display:none}.practicefoot{padding-top:8px;padding-bottom:calc(8px + env(safe-area-inset-bottom,0px))}.practicehdr{padding:8px 14px}}
/* owner 2026-10-09: card text on the Pathway page 10% smaller */
.pcardlevel{font-size:10.8px}
.pcardtitle{font-size:10.35px}
.pcardsub{font-size:9.45px}
.pcardkeys{font-size:9px}
.tg.kid .pcardtitle{font-size:18px}
.sensei-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;-webkit-overflow-scrolling:touch}
.sensei-scroll>*{flex-shrink:0}
.lbox.lmark{width:38px;min-width:38px;height:38px;padding:0;box-sizing:border-box;border:1.5px solid #d9775755;border-radius:20px;background:var(--card);color:#d97757}
.tg .hdr .lbox.lmark{width:auto;min-width:0;height:44px;padding:0 14px 0 11px;gap:6px;border:1.5px solid #d9775755;border-radius:999px;background:var(--card);color:var(--clay,#d97757)}
@media (max-width:390px){.tg .hdr .lbox.lmark{padding:0 10px 0 8px;gap:4px}.tg .hdr .lbox.lmark svg{width:19px;height:19px}.lmark-tx{font-size:11.5px;letter-spacing:.1em}}
.lmark-tx{font-family:var(--f-app);font-weight:800;font-size:13px;letter-spacing:.16em;line-height:1;color:var(--clay,#d97757);margin-right:-.16em}
.lbox.lmark svg{display:block}
.lmark-tx{letter-spacing:.07em;margin-right:-.07em;white-space:nowrap}
@media (max-width:480px){.tg .hdr .lbox.lmark svg{display:none}.tg .hdr .lbox.lmark{padding:0 10px}.lmark-tx{font-size:11px;letter-spacing:.05em}}
@media (max-width:390px){.hdr .hdr-r,.hdr .logo{gap:5px}.guestloginpill{padding-left:8px!important;padding-right:10px!important;font-size:12px!important}.tg .hdr .lbox.lmark{padding:0 9px 0 7px}}
@media (max-width:370px){.guestloginpill-timer,.guestloginpill .oauthico{display:none}.hdr .hdrgo{width:35px!important;height:38px!important}.tg .hdr .lbox.lmark svg{width:17px;height:17px}.tg .hdr .lbox.lmark{height:38px}.tg .hdr .hamb{width:34px}.lmark-tx{font-size:10.5px}.hdr .flagbtn{padding-left:8px!important;padding-right:6px!important;min-width:0!important}.hdr .hdr-r{gap:4px}.hdr{padding-left:8px!important;padding-right:8px!important}}
@media (max-height:660px){.tg.kid .practicebody{gap:5px;padding-top:6px;padding-bottom:6px}.tg.kid .practicechips{gap:4px}}
.nowcard{display:flex;flex-direction:column;gap:6px;align-items:stretch;text-align:left;margin:10px 14px 4px;padding:14px 16px;border-radius:18px;background:var(--card);border:1.5px solid #d9775766;box-shadow:0 6px 22px -14px #d97757}
.nowcard-tag{font-family:var(--f-app);font-size:10px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#d97757}
.nowcard-t{font-family:var(--f-app);font-size:17px;font-weight:700;line-height:1.25;color:var(--text)}
.nowcard-s{font-size:12px;color:var(--muted);line-height:1.35}
.nowcard-go{margin-top:6px;width:100%;min-height:52px;font-size:16px}
.nowcard-sub{background:none;border:none;color:#d97757;font-family:var(--f-app);font-size:13px;font-weight:700;padding:8px 0 0;cursor:pointer;text-align:center}
.nowcard-rec{cursor:pointer}
.sv-more{margin:8px 0 0}
.sv-more>summary{cursor:pointer;list-style:none;font-size:12px;font-weight:700;color:var(--clay-ink,#b45a3a);padding:6px 2px}
.sv-more>summary::-webkit-details-marker{display:none}
.sv-more>summary::before{content:"▾ "}
.fchart-hand{display:flex;flex-direction:column;align-items:center}
.fchart-hand .fchart-head{align-self:stretch}
.fchart-notes{font-size:11px;color:var(--muted);letter-spacing:.04em;text-align:center}
/* plan 28 · C4: touch targets of at least 44px on the two practice pages (kid mode raises them to 54px above) */
.practicefoot button,.handtoggle,.nowcard-go,.recbtn,.octbtn,.replaybtn,.practicebtn{min-height:44px}
.presultnext{display:block;margin:6px auto 0;min-height:48px;padding:0 20px}
.presultstars-rhythm{font-size:.7em;margin-top:-2px}
.presultstars-lbl{font-family:var(--f-app);font-size:11px;letter-spacing:.08em;color:var(--muted);margin-right:8px;vertical-align:middle}
/* owner 2026-10-10: a smaller Now card, so the piano, fingers and hand toggle all fit on the first screen */
.nowcard{gap:2px;margin:6px 12px 2px;padding:9px 12px;border-radius:14px}
.nowcard-t{font-size:15px}
.nowcard-s{font-size:11px;line-height:1.3}
.nowcard-act{display:flex;align-items:center;gap:8px;margin-top:6px}
.nowcard-go{margin-top:0;flex:1 1 auto;min-height:44px;font-size:15px}
.nowcard-sub{flex:0 1 auto;padding:0 4px;font-size:12px;line-height:1.2;text-align:left;max-width:48%;white-space:nowrap}
.fchart-hand{flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:2px 10px;padding:6px 12px}
.fchart-hand .fchart-head{flex:1 0 100%}
.fchart-hand .fhand{width:100px;height:88px;margin:0}
.fchart-notes{flex:1 1 0;text-align:right;font-size:11px}
.sensei-scroll .handsel{margin-top:6px!important}
.sensei-scroll .pw{padding-top:4px}
.sensei-scroll .senseiback{margin-top:4px;margin-bottom:0}
.sensei-scroll .recbar{margin-top:6px}
.sensei-scroll .pw .piano{margin-bottom:0}
.sensei-scroll .fchart{margin-top:2px}
/* plan 27 · P1 — the practice screen for a six-year-old */
.practicechips.named-notes{gap:4px}
.practicechips.named-notes .pchip{min-width:26px;padding:4px 5px;font-size:12px}
.practicechips.named-notes .pchip.cur{background:#153653;color:#fff;border-color:#53daff;animation:none}
.pk.lit .guide-name{position:absolute;bottom:4px;left:50%;transform:translateX(-50%);color:#fff;background:#10253e;border-radius:4px;font:700 11px/16px sans-serif;min-width:16px;text-align:center;pointer-events:none;white-space:nowrap;z-index:3}
.practicechips.pdots{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px}
.practicechips.pdots .pchip{min-width:0;width:16px;height:16px;padding:0;font-size:0;border-radius:50%}
.practicechips.pdots .pchip.cur{width:auto;height:auto;min-width:34px;padding:5px 10px;font-size:13px;border-radius:12px;animation:none;box-shadow:0 0 0 3px rgba(217,119,87,.28)}
.practicechips.pdots .pchip.done{background:#34c759;border-color:#34c759}
.practicechips.pdots .pchip--retry{background:#ffa502;border-color:#ffa502}
.practicehelp{margin:6px auto 0;max-width:340px;text-align:center;padding:8px 12px;border-radius:12px;background:rgba(217,119,87,.14);border:1px solid #d9775766;color:var(--text);font-family:var(--f-app);font-size:14px;font-weight:700}
.presultmsg{text-align:center;font-family:var(--f-app);font-size:15px;font-weight:700;color:var(--text);margin:4px 8px 8px;line-height:1.4}
.presultmsg.kid{font-size:19px}
.fhand{display:block;margin:6px auto 0}
.fhand-f{fill:url(#fhandMetal);stroke:var(--muted);stroke-opacity:.6;stroke-width:1.4}
.fhand-f.on{fill:#d97757;stroke:#b4522f}
.fhand-fg.on{filter:drop-shadow(0 0 5px #d97757aa)}
.fhand-j{fill:var(--muted);fill-opacity:.7}
.fhand-j.on{fill:#fff6}
.fhand-core{fill:#d97757;filter:drop-shadow(0 0 4px #d97757)}
.fhand-line{stroke:var(--muted);stroke-opacity:.5;stroke-width:1.2;stroke-linecap:round}
.fhand-wrist{fill:var(--card3);stroke:var(--muted);stroke-opacity:.6;stroke-width:1.3}
.fhand-bolt{fill:var(--muted);fill-opacity:.8}
.fhand-palm{fill:url(#fhandMetal);stroke:var(--muted);stroke-opacity:.65;stroke-width:1.6}
.fhand-n{font-family:var(--f-app);font-size:13px;font-weight:900;fill:#fff}
.presultstars{display:flex;justify-content:center;gap:8px;font-size:44px;line-height:1;margin:6px 0 10px}
.presultstars span{color:var(--bd2)}
.presultstars span.on{color:#f5b301;text-shadow:0 0 14px #f5b30188;animation:uxEnter .5s both}
.dailyrec-txt.big{white-space:normal;overflow:visible}
.practicebtn-sub{display:block;font-size:12px;font-weight:600;opacity:.8;margin-top:2px}
.practicenow-sol{margin-top:4px;font-family:var(--f-app);font-size:20px;font-weight:700;color:var(--clay-ink,#a8512f);text-align:center}
.practicetip-more{display:block;margin-top:6px;font-size:12px;color:var(--muted)}
.practicetip-more summary{cursor:pointer;list-style:none;display:inline-block;padding:2px 10px;border-radius:12px;border:1px solid var(--bd2)}
.practicetip-more summary::-webkit-details-marker{display:none}
.practicenow-note.heard.ok{color:#d97757;text-shadow:0 0 16px #d9775788}
.practicenow-note.heard.bad{color:#ff5252;text-shadow:0 0 16px #ff525288;animation:shake .3s}
.practicechips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.pchip{font-family:var(--f-app);font-size:11px;font-weight:700;padding:6px 9px;border-radius:8px;border:1px solid var(--bd2);background:var(--card3);color:var(--muted);min-width:30px;text-align:center}
.pchip.done{background:rgba(217,119,87,.16);border-color:#d97757;color:#d97757}
.pchip.cur{border-color:#d97757;color:#d97757;box-shadow:0 0 12px -3px #d97757;animation:blink 1.2s infinite}
.practicebar{height:12px;border-radius:7px;background:var(--card3);border:1px solid var(--bd2);overflow:hidden}
.practicefill{height:100%;background: #d97757;box-shadow:0 0 10px -2px #d97757;transition:width .25s}
.practicestats{display:flex;justify-content:space-around;font-family:var(--f-num);font-size:11px;color:var(--text2)}
.practicestats b{font-family:var(--f-app);color:var(--text);font-size:15px}
.practicecombo{font-size:14px}
.practicetip{text-align:center;font-family:var(--f-num);font-size:9px;color:var(--muted);line-height:1.6}
.practicefoot{display:flex;gap:10px;padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid #d9775733;background:var(--card2);flex-shrink:0;position:relative;z-index:1}
/* in-overlay Practice Mode result screen — same dark/Orbitron language as the
   live drill above it, not the light profile-page card style */
.presultwrap{align-items:stretch;text-align:center}
.presulthead{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 0 4px;animation:pop .35s ease}
.presulttitle{font-family:var(--f-app);font-size:22px;font-weight:900;color:#d97757;text-shadow:0 0 18px #d9775777}
.presultsub{font-family:var(--f-num);font-size:12px;color:var(--muted)}
.presultbest{margin-top:4px;font-family:var(--f-app);font-size:12px;font-weight:700;color:#ffd23f;text-shadow:0 0 12px #ffd23f99;animation:sightstreakpop .4s ease}
.presultstats{display:flex;gap:12px;justify-content:center}
.presultstat{flex:1;max-width:150px;background:var(--card2);border:1px solid var(--bd2);border-radius:12px;padding:12px 8px}
.presultstat-v{font-family:var(--f-app);font-size:24px;font-weight:900;color:#d97757}
.presultstat-l{font-family:var(--f-num);font-size:9px;color:var(--muted);letter-spacing:1px;margin-top:2px}
.presultstat-d{font-family:var(--f-num);font-size:9px;color:var(--text2);margin-top:4px}
.presultbars{display:flex;flex-direction:column;gap:8px;text-align:left}
.presultbar-row{display:flex;align-items:center;gap:8px}
.presultbar-lbl{flex:0 0 auto;width:110px;font-family:var(--f-num);font-size:10px;color:var(--text2)}
.presultbar{flex:1;height:8px}
.presultbar-pct{flex:0 0 auto;width:36px;text-align:right;font-family:var(--f-app);font-size:11px;color:var(--text)}
.presultai{background:var(--card2);border:1px solid var(--bd2);border-radius:12px;padding:12px 14px;text-align:left}
.presultai-h{font-family:var(--f-num);font-size:10px;color:#d97757;letter-spacing:1px;margin-bottom:6px}
.presultai-loading{color:var(--muted);animation:blink 1.2s infinite}
/* conversion funnel (owner-approved 2026-09-19): urgent trial banner, closing-popup item list, practice-result keep-going pill */
.trial-banner.urgent{background:linear-gradient(90deg,#b45309,#d97757)}
.convpop-items{background:var(--card2);border:1px solid var(--bd2);border-radius:12px;padding:10px 12px;margin-top:10px;font-size:13px;line-height:1.9;white-space:pre-wrap}
/* Day-7 consequence line ("if you don't pay you are left on Free"). Warm-tinted
   and bold so it reads as the cost of doing nothing, not as another perk — the
   perk list directly below it is the neutral card it refers to. */
.convpop-loss{background:linear-gradient(135deg,#d9775722,#8b5cf618);border:1px solid #d9775766;border-radius:12px;padding:10px 12px;margin-top:10px;font-size:13.5px;line-height:1.7;font-weight:600;color:var(--text);white-space:pre-wrap}
.presultkeep{width:100%;margin-top:10px;padding:11px 12px;border:1px solid #d9775755;background:linear-gradient(135deg,#d9775722,#8b5cf622);border-radius:12px;color:var(--text);font-size:13px;font-weight:600;cursor:pointer}
/* game-feature education (owner plan 2026-09-19) */
@keyframes chestpulse{0%,100%{transform:scale(1);box-shadow:0 0 0 0 #d9775766}50%{transform:scale(1.04);box-shadow:0 0 0 8px #d9775700}}
.dh-chest.chestpulse{animation:chestpulse 1.6s ease-in-out infinite}
.pvpres-practice{width:100%;margin-top:10px;padding:12px;border:1px solid #d9775755;background:linear-gradient(135deg,#d9775722,#8b5cf622);border-radius:12px;color:var(--text);font-size:13px;font-weight:600;cursor:pointer}
.shopintro{display:flex;align-items:center;gap:8px;width:100%;margin-bottom:10px;padding:9px 12px;border:1px solid #d9775755;background:linear-gradient(135deg,#d9775722,#8b5cf622);border-radius:12px;font-size:12.5px;color:var(--text);cursor:pointer;text-align:left}
.shopintro-x{margin-left:auto;opacity:.6;font-size:16px}
.edupop{border-color:#8b5cf677;box-shadow:0 -10px 34px -10px #000,0 0 26px -10px #8b5cf666}
.presultai-tx{font-size:13px;line-height:1.6;color:var(--text);white-space:pre-wrap}
/* TIGA Practice Coach (Phase 2) — tempo/recap/exercise card on the practice
   result screen; sibling of .presultai, blue accent = "coach" vs orange AI. */
.pcoach-tempo{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,#8ad4ff 12%,var(--card2));font-size:13.5px}
.pcoach-tempo b{font-size:16px;color:var(--text)}
.pcoach-why{font-size:11.5px;color:var(--muted)}
.pcoach-btn{margin-left:auto;padding:6px 12px;border:none;border-radius:8px;background:#8ad4ff22;color:var(--text);font-size:12.5px;font-weight:700;cursor:pointer}
.pcoach-recap{margin:6px 0;display:flex;flex-direction:column;gap:2px}
.pcoach-hw{margin-top:6px;padding:7px 10px;border-radius:8px;background:color-mix(in srgb,#ffd23f 12%,var(--card2));font-size:12.5px;color:var(--text)}
.pcoach-ex{margin-top:8px;padding:9px 10px;border-radius:10px;border:1px solid var(--bd2);background:color-mix(in srgb,#8ad4ff 7%,var(--card2))}
.pcoach-ex-t{font-size:13px;color:var(--text);margin-bottom:3px}
.pcoach-steps{margin:5px 0 4px;padding-left:20px;font-size:12.5px;line-height:1.55;color:var(--text2)}
.pcoach-check{font-size:12px;color:var(--ok,#3f9d63)}
/* Self-report micro-poll (Phase 4, spec §17) */
.psr-opts{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.psr-btn{padding:7px 12px;border-radius:999px;border:1px solid var(--bd3);background:var(--card2);color:var(--text);font-size:12.5px;font-weight:600;cursor:pointer}
.psr-btn.on{border-color:#d97757;background:color-mix(in srgb,#d97757 16%,var(--card2));font-weight:800}
/* Pathway-stage-unlock celebration — bigger/louder than the plain "new
   personal best" line above, since crossing a whole stage is a bigger deal
   than one drill's record. Reuses the level-up card's bounce entrance. */
.punlock{display:flex;flex-direction:column;align-items:center;gap:2px;padding:16px 12px;margin-bottom:4px;border-radius:14px;background:linear-gradient(180deg,rgba(255,210,63,.16),rgba(217,119,87,.08));border:1px solid #ffd23f55;animation:lvbounce .5s cubic-bezier(.34,1.56,.64,1)}
.punlock-ic{font-size:44px;line-height:1;filter:drop-shadow(0 0 14px #ffd23f88);animation:chestwiggle 1.4s ease-in-out infinite}
.punlock-tt{font-family:var(--f-app);font-size:16px;font-weight:900;color:#ffd23f;text-shadow:0 0 14px #ffd23f77;margin-top:4px}
.punlock-sub{font-family:var(--f-num);font-size:12px;color:var(--text2)}
/* Boss Challenge clear — same shape as punlock, royal purple instead of gold so
   a combined-group capstone reads as a distinct, bigger moment at a glance */
.punlock.pboss{background:linear-gradient(180deg,rgba(167,139,250,.2),rgba(139,92,246,.08));border-color:#a78bfa66}
.punlock.pboss .punlock-ic{filter:drop-shadow(0 0 14px #a78bfa99)}
.punlock.pboss .punlock-tt{color:#c4b5fd;text-shadow:0 0 14px #a78bfa77}
/* Memory Streak tier-up — same shape again, ocean blue so it reads as its
   own distinct "you kept your review streak alive" moment, never confused
   with a stage unlock (gold) or a boss clear (purple) */
.punlock.pmemory{background:linear-gradient(180deg,rgba(0,212,255,.2),rgba(0,119,182,.08));border-color:#00d4ff66}
.punlock.pmemory .punlock-ic{filter:drop-shadow(0 0 14px #00d4ff99)}
.punlock.pmemory .punlock-tt{color:#7dd3ec;text-shadow:0 0 14px #00d4ff77}
.practicefoot button{flex:1;padding:12px;border-radius:11px;font-family:var(--f-app);font-size:11px;letter-spacing:1.5px;cursor:pointer;transition:all .2s;border:1px solid}
.practicerestart{border-color:#d9775755!important;background:rgba(217,119,87,.08);color:#d97757}
.practiceexit{border-color:#ff525255!important;background:rgba(255,82,82,.08);color:#d97757}
/* ── daily quest + achievements ── */
.questcard{background: var(--card2);border:1px solid #d9775744;border-radius:13px;padding:14px}
.questcard.done{background: var(--card3);border-color:#d9775755}
.questrow{display:flex;align-items:center;justify-content:space-between;margin-bottom:9px;gap:8px}
.questname{font-family:var(--f-app);font-size:13px;font-weight:600;color:var(--text2);display:flex;align-items:center;gap:7px}
.questrew{font-family:var(--f-app);font-size:11px;font-weight:700;color:#d97757;white-space:nowrap}
.questcard.done .questrew{color:#d97757}
.questbar{height:12px;border-radius:7px;background:var(--card3);border:1px solid var(--bd2);overflow:hidden}
.questfill{height:100%;border-radius:7px;background: #d97757;transition:width .5s}
.questcard.done .questfill{background: #d97757}
.questcount{text-align:right;font-family:var(--f-num);font-size:10px;color:var(--text2);margin-top:6px}
.badgegrid{display:grid;grid-template-columns:repeat(4,1fr);gap:9px}
.badge{display:flex;flex-direction:column;align-items:center;gap:5px;padding:11px 4px;border-radius:12px;background:var(--card2);border:1px solid var(--bd3);text-align:center}
.badge.got{border-color:#d9775755;background: rgba(217,119,87,.12);box-shadow:0 0 14px -7px #d97757}
.badge-ic{font-size:23px;line-height:1.1;filter:grayscale(1) opacity(.38)}
.badge.got .badge-ic{filter:none}
.badge-nm{font-family:var(--f-app);font-size:9px;font-weight:600;line-height:1.2;color:var(--muted)}
.badge.got .badge-nm{color:#d97757}
.lvup{pointer-events:all}
.lvup-share{margin-top:20px;font-family:var(--f-app);font-size:14px;font-weight:700;background:rgba(217,119,87,.2);color:#d97757;border:1px solid rgba(217,119,87,.5);border-radius:20px;padding:9px 22px;cursor:pointer;animation:lvbounce .7s .28s both cubic-bezier(.2,1.4,.4,1)}
.lvup-share:hover{background:rgba(217,119,87,.35)}
/* badge unlock overlay (reuses .lvup container) */
.lvup-badge .lvup-burst{filter:drop-shadow(0 0 18px #d97757)}
.lvup-badge .lvup-title{color:#d97757;text-shadow:0 0 22px #d97757}
.lvup-badge .lvup-rank{color:#d97757;border-color:#d9775766;background:rgba(217,119,87,.1)}
/* the same celebration while something is being played or answered (owner, 2026-12-12): one small line at the very top,
   above the song / practice / game layers. It takes no input at all (a tap goes to the key under it), pauses nothing, and
   its own animation has faded it out by the time the state clears it (CELEBRATE_MS = exppop's 2.2 s). */
.lvup{cursor:pointer}
.lvmini{position:fixed;top:calc(6px + env(safe-area-inset-top,0px));left:50%;z-index:1300;display:flex;align-items:center;gap:7px;max-width:calc(100vw - 24px);box-sizing:border-box;white-space:nowrap;overflow:hidden;background:#1c1b19;color:#fff;border:1px solid #d97757;font-family:var(--f-app);font-size:13px;font-weight:800;line-height:1.25;letter-spacing:.3px;padding:5px 13px;border-radius:18px;box-shadow:0 6px 20px -6px #d97757;animation:exppop 2.2s ease-out forwards;pointer-events:none}
.lvmini *{pointer-events:none}
.lvmini span{flex:0 0 auto}
.lvmini b{color:#f0a184;font-weight:800;min-width:0;overflow:hidden;text-overflow:ellipsis}
/* ── play-along (falling notes) ── */
.songpage .pathbadge{color:#d97757;border-color:#d9775744}
.songgrid{display:flex;flex-direction:column;gap:11px;padding:4px 14px}
.songcard{display:flex;align-items:center;gap:13px;padding:14px;border-radius:15px;background:var(--card2);border:1px solid var(--bd1);border-left:3px solid var(--sc,#d97757);cursor:pointer;text-align:left;transition:all .2s;font-family:inherit}
.songcard:hover{border-color:var(--sc,#d97757);box-shadow:0 0 22px -10px var(--sc,#d97757);transform:translateY(-2px)}
.songcard:active{transform:scale(.99)}
.songcard-ic{font-size:26px;filter:drop-shadow(0 0 8px var(--sc,#d97757))}
.songcard-body{flex:1;min-width:0}
.songcard-nm{font-family:var(--f-app);font-size:16px;font-weight:700;color:var(--text)}
.songcard-meta{display:flex;gap:11px;align-items:center;margin-top:3px;font-family:var(--f-num);font-size:11px;color:var(--muted)}
.songdiff{color:#d97757;letter-spacing:1px}
.songcard-pb{margin-left:auto;font-family:var(--f-app);font-size:9px;font-weight:700;color:#d97757;opacity:.85;letter-spacing:.5px;white-space:nowrap}
.songcard-go{font-size:15px;color:var(--sc,#d97757)}
.songov{position:fixed;inset:0;z-index:1100;display:flex;flex-direction:column;background:var(--bg);animation:fadein .25s}
.songhdr{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid var(--bd3);flex-shrink:0}
.songhtitle{font-family:var(--f-app);font-size:14px;font-weight:700;color:var(--text);display:flex;align-items:center;gap:9px}
.songhtitle small{color:#d97757;font-size:12px;letter-spacing:1px}
.vmhdrbtns{display:flex;align-items:center;gap:8px}
.vmhdleft{display:flex;align-items:center;gap:10px;min-width:0}
.vmback{background:none;border:1px solid var(--bd3);border-radius:6px;width:32px;height:32px;flex-shrink:0;cursor:pointer;color:var(--text);font-size:17px;line-height:1;display:flex;align-items:center;justify-content:center;transition:all .2s;padding:0}
.vmback:hover{background:var(--bd2);border-color:var(--accent);box-shadow:0 0 8px rgba(217,119,87,.25)}
.songhud{display:flex;justify-content:space-around;gap:8px;padding:9px 14px;font-family:var(--f-app);font-size:12px;color:var(--text2);flex-shrink:0}
.songhud b{font-family:var(--f-app);color:var(--text);font-size:15px}
.songhud .hot b{color:#d97757;text-shadow:0 0 10px #ff5252}
.songprog{height:5px;background:var(--card3);flex-shrink:0}
.songprog>div{height:100%;background: #d97757;transition:width .15s}
.songstaffwrap{flex-shrink:0;padding:4px 0;background:#000}
.pastaff{width:100%;height:101px;display:block;position:relative;overflow:hidden}
/* the still furniture, and the music sliding over it on its own layer (PlayAlongStaff) */
.pastaff-bg{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.pastaff-clip{position:absolute;top:0;height:100%;overflow:hidden}
.pastaff-move{position:absolute;top:0;height:100%;will-change:transform}
.pastaff-move>svg{display:block;width:100%;height:100%}
/* two-hand mode draws a real grand staff (treble + bass), so the strip needs
   room for both — .songstage is flex:1 and gives the height back automatically */
.songstaffwrap.grand .pastaff{height:150px}
.pastaff-cur{animation:pastaffpulse 1s ease-in-out infinite}
@keyframes pastaffpulse{0%,100%{opacity:1}50%{opacity:.5}}
/* Landscape rotation prompt — shown on mobile portrait during Play Along */
.orientation-prompt{position:fixed;inset:0;z-index:1200;background:rgba(0,0,0,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:#fff;font-family:var(--f-app);text-align:center;padding:24px;animation:fadein .3s}
.orientation-prompt .op-icon{font-size:56px;animation:rotate-hint 2s ease-in-out infinite}
.orientation-prompt .op-title{font-size:18px;font-weight:700;color:#d97757}
.orientation-prompt .op-sub{font-size:13px;color:rgba(255,255,255,.7);font-family:var(--f-app);max-width:280px;line-height:1.5}
.orientation-prompt .op-skip{margin-top:8px;padding:8px 20px;border:1px solid rgba(255,255,255,.3);border-radius:8px;background:transparent;color:rgba(255,255,255,.6);font-size:12px;cursor:pointer;font-family:var(--f-app)}
.orientation-prompt .op-skip:hover{color:#fff;border-color:rgba(255,255,255,.6)}
@keyframes rotate-hint{0%,100%{transform:rotate(0deg)}25%{transform:rotate(90deg)}50%{transform:rotate(90deg)}75%{transform:rotate(0deg)}}
/* Landscape layout adjustments for Play Along — hide prompt, optimize space */
@media (orientation:landscape) and (max-height:500px){
  .songov .songhdr{padding:4px 12px}
  .songov .songhtitle{font-size:12px}
  .songov .songstaffwrap{padding:0}
  .songov .pastaff{height:64px}
  .songov .songhud{padding:4px 10px;font-size:11px}
  .songov .songhud b{font-size:13px}
  .songov .songprog{height:3px}
}
.songstage{position:relative;flex:1;min-height:0;overflow:hidden}
.songcanvas{width:100%;height:100%;display:block}
.songcount{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:var(--f-app);font-size:90px;font-weight:900;color:#fff;text-shadow:0 0 40px #d97757;animation:popcount .9s ease-out;pointer-events:none}
.songjudge{position:absolute;left:0;right:0;top:38%;text-align:center;font-family:var(--f-app);font-size:34px;font-weight:900;pointer-events:none;animation:judgepop .65s ease-out forwards;text-shadow:0 0 24px currentColor}
.songjudge.perfect{color:#d97757}
.songjudge.good{color:#d97757}
.songjudge.miss{color:#ff5252;font-size:26px}
@keyframes judgepop{0%{transform:scale(.5) translateY(10px);opacity:0}25%{transform:scale(1.15) translateY(0);opacity:1}70%{transform:scale(1) translateY(0);opacity:1}100%{transform:scale(.9) translateY(-22px);opacity:0}}
.songnewbest{font-family:var(--f-app);font-size:14px;font-weight:800;color:#d97757;text-shadow:0 0 16px #d9775788;animation:popcount .6s ease-out}
/* game juice: shake, GO!, particle bursts, combo meter, full-combo banner */
.songstage.shake{animation:stageshake .38s cubic-bezier(.36,.07,.19,.97)}
@keyframes stageshake{10%{transform:translate(-2px,1px)}20%{transform:translate(3px,-2px)}30%{transform:translate(-4px,2px)}40%{transform:translate(4px,1px)}50%{transform:translate(-3px,-1px)}60%{transform:translate(3px,2px)}70%{transform:translate(-2px,-2px)}80%{transform:translate(2px,1px)}100%{transform:translate(0,0)}}
.songgo{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:var(--f-app);font-size:64px;font-weight:900;color:#d97757;text-shadow:0 0 40px #d97757;pointer-events:none;animation:goflash .7s ease-out forwards}
@keyframes goflash{0%{transform:scale(.4);opacity:0}30%{transform:scale(1.1);opacity:1}70%{transform:scale(1);opacity:1}100%{transform:scale(1.4);opacity:0}}
.burst{position:absolute;left:50%;top:42%;width:0;height:0;pointer-events:none;z-index:5}
.burst i{position:absolute;left:0;top:0;width:9px;height:9px;border-radius:50%;background:#d97757;box-shadow:0 0 8px currentColor;color:#d97757;transform:rotate(var(--a)) translateY(0);animation:burstfly .72s ease-out forwards}
.burst.combo i{width:11px;height:11px;background:#d97757;color:#d97757}
@keyframes burstfly{0%{opacity:1;transform:rotate(var(--a)) translateY(0) scale(1)}100%{opacity:0;transform:rotate(var(--a)) translateY(calc(var(--d) * -1)) scale(.3)}}
.combostat b{transition:color .2s}
.combostat .comboflame{display:inline-block;margin-left:2px;animation:flamepulse .6s ease-in-out infinite alternate}
.combostat.t1 b{color:#ffb8d0}.combostat.t2 b{color:#ff94e0}.combostat.t3 b{color:#ff76d8}.combostat.t4 b{color:#ff3d6e;text-shadow:0 0 12px #ff3d6e}
.combostat.t2 .comboflame{transform:scale(1.15)}.combostat.t3 .comboflame{transform:scale(1.35)}.combostat.t4 .comboflame{transform:scale(1.6)}
@keyframes flamepulse{from{filter:brightness(1)}to{filter:brightness(1.5)}}
.songfc{font-family:var(--f-app);font-size:18px;font-weight:900;letter-spacing:2px;color:#d97757;text-shadow:0 0 20px #d97757;animation:popcount .7s ease-out}
.songfc.ap{color:#d97757;text-shadow:0 0 22px #d9775766}
.ghoststat{font-family:var(--f-app);font-size:11px;font-weight:700}
.ghoststat.ahead{color:#d97757}
.ghoststat.behind{color:#ff5252}
/* Setlist / Concert mode — purple identity, same family as Boss Challenge and
   the Knowledge Quest starters: TiGA's "optional, go-further" mode color. */
.setlistpos{font-family:var(--f-app);font-size:11px;font-weight:700;color:#c4b5fd}
.setlistpos.ready{font-size:13px;background:rgba(167,139,250,.14);border:1px solid #a78bfa44;border-radius:20px;padding:5px 14px;margin-bottom:8px}
@keyframes popcount{from{transform:scale(1.6);opacity:0}30%{opacity:1}to{transform:scale(1);opacity:.9}}
/* page transitions */
.pw,.pathpage,.profpage{animation:pagein .28s ease-out}
@keyframes pagein{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
/* coins pill + daily chest + mascot */
.coinpill{display:flex;align-items:center;gap:3px;font-family:var(--f-app);font-size:11px;font-weight:700;color:#d97757;background:var(--grad1);border:1px solid #d977573d;border-radius:20px;padding:4px 9px}
.probadge{font-family:var(--f-app);font-size:10px;font-weight:800;color:var(--card2);background: #d97757;border-radius:20px;padding:4px 9px;letter-spacing:.5px;white-space:nowrap}
.probadge.fam{background: #d97757}
.probadge.max{background: #d97757;color:#fff}
.probadge.maxfam{background: #d97757;color:#fff}
.probadge.trial{background:transparent;color:#d97757;border:1.5px solid #d97757}
/* height is explicit rather than left to line-height, because an emoji's
   natural line-height varies a lot by platform (Android in particular renders
   🛍️/🪙 noticeably taller than desktop Chromium does) - .hdrgo next to it is a
   fixed 38px square, and only a fixed height here can guarantee they match on
   every device instead of just the one this was checked on. */
.shopbtn{display:flex;align-items:center;gap:4px;height:38px;box-sizing:border-box;background:none;border:1.5px solid #d9775755;border-radius:20px;padding:0 10px;cursor:pointer;font-size:12px;font-weight:700;color:#d97757;transition:all .2s;white-space:nowrap}
.shopbtn:hover{border-color:#d97757;background:rgba(217,119,87,.1);box-shadow:0 0 10px rgba(217,119,87,.2)}
.shopbtn-ic{font-size:14px}
.shopbtn-coins{font-family:var(--f-app);font-size:10px;letter-spacing:.3px}
.charcard{background:#ffffff;border:1.5px solid #00f0ff44;border-radius:14px;margin:12px 14px;padding:16px;box-shadow:0 0 12px rgba(0,240,255,.12),0 2px 8px rgba(0,0,0,.06)}
.charcard-hdr{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;font-family:var(--f-app);font-size:13px;font-weight:700;color:#1a1a2e}
/* the two ways out of the character card, side by side */
.char-actions{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:9px}
.char-actions .songbtn{font-size:11.5px;padding:8px 6px;display:inline-flex;align-items:center;justify-content:center;gap:5px}
.stgbtn svg{flex-shrink:0}
/* ── Item Storage ──
   Its own page, not a modal: this is where a collection is looked over, and a
   collection deserves room. Same grid language as the shop so the two read as
   two views of one catalogue — but here everything on screen is already yours,
   and tapping puts it on the character. */
/* the width is set, not left to the content: the page sits in the column
   flex of .tg with auto side margins, so it is only as wide as what is in it —
   and once thumbnails became images with no width of their own (sprite.tsx),
   that stopped being the whole screen */
.stgpage{max-width:560px;width:calc(100% - 24px);margin:0 auto;padding:10px 12px 90px}
.stghdr{display:flex;align-items:center;gap:9px;padding:6px 2px 12px;position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--bd1)}
.stgback{width:32px;height:32px;flex-shrink:0;border-radius:9px;border:1px solid var(--bd1);background:var(--card2);color:var(--text);font-size:16px;cursor:pointer}
.stgback:hover{border-color:#d97757}
.stgttl{display:inline-flex;align-items:center;gap:6px;margin-right:auto;font-family:var(--f-app);font-size:13px;font-weight:700;color:#d97757}
.stgstats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:12px 0 4px}
.stgstat{display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 4px;border-radius:11px;background:var(--card2);border:1px solid var(--bd1)}
.stgstat b{font-family:var(--f-app);font-size:14px;color:var(--text);line-height:1.1}
.stgstat span{font-size:8.5px;color:var(--muted);text-align:center;line-height:1.15}
.stgstat.rar-rare b{color:#3aa8ff}.stgstat.rar-epic b{color:#aa00ff}.stgstat.rar-legendary b{color:#ffb300}
.stgsec{margin-top:16px}
.stgsec-h{display:flex;align-items:center;gap:7px;padding-bottom:7px}
.stgsec-ic{font-size:15px}
.stgsec-t{font-family:var(--f-app);font-size:14px;font-weight:700;color:var(--text);margin-right:auto}
.stgsec-n{font-family:var(--f-app);font-size:10px;font-weight:700;color:var(--muted);font-variant-numeric:tabular-nums}
.stgempty{display:block;width:100%;padding:14px 10px;border-radius:12px;border:1px dashed var(--bd1);background:none;color:var(--muted);font-size:11px;cursor:pointer}
.stgempty:hover{border-color:#d97757;color:#d97757}
.stggrid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
.stgitem{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:11px 5px 9px;border-radius:12px;border:1px solid var(--bd1);background:var(--card2);cursor:pointer;transition:border-color .18s,transform .18s,box-shadow .18s}
.stgitem:hover{transform:translateY(-1px);border-color:#d97757}
.stgitem.on{border-color:#00c2d6;box-shadow:0 0 0 1px #00c2d64d,0 4px 14px -8px #00c2d6}
.stgitem-ic{font-size:30px;line-height:1}
.stgitem-head{display:block;width:100%;aspect-ratio:1/1.05}
.stgitem-head svg{display:block;width:100%;height:100%}
.stgitem-nm{font-family:var(--f-app);font-size:11px;font-weight:600;color:var(--text);text-align:center;line-height:1.15}
.stgitem-r{font-size:8px;font-weight:700;letter-spacing:.4px;color:var(--muted);text-transform:uppercase}
.stgitem.rare .stgitem-r{color:#3aa8ff}.stgitem.epic .stgitem-r{color:#aa00ff}.stgitem.legendary .stgitem-r{color:#ffb300}
.stgitem-on{position:absolute;top:4px;right:5px;padding:1px 5px;border-radius:20px;background:#00c2d6;color:#04121b;font-size:7.5px;font-weight:700;white-space:nowrap}
.stgshop{display:block;width:100%;margin-top:22px;padding:12px;border-radius:12px;border:1px solid var(--bd1);background:var(--card2);color:var(--text);font-family:var(--f-app);font-size:13px;font-weight:700;cursor:pointer}
.stgshop:hover{border-color:#d97757;color:#d97757}
@media (max-width:380px){.stggrid{grid-template-columns:repeat(2,1fr)}.stgstats{grid-template-columns:repeat(2,1fr)}}
/* ── chassis detail ──
   The product page for a thirty-thousand-coin purchase: it turns, it says what
   it is good at and what it is not, it lists what its skills actually do, and
   only then does it offer to take the money. */

/* ── skill track ── the per-class SP bars under the account EXP bar, and the
   door to the arena. Scoped light like the rest of the profile hero. */
/* ── the gem rack ── mythic gear is the one tier coins cannot reach, so it is
   marked everywhere it appears rather than blending into the coin shelves */
.gempill{background:#a86bff14!important;border-color:#a86bff55!important;color:#7b46c9!important}
.shop-tab.gem{border-color:#a86bff55;background:linear-gradient(160deg,#f7f2ff,#efe6ff)}
.shop-tab.gem.on{border-color:#a86bff;box-shadow:0 0 0 1px #a86bff55}
.shopitem-tag.gem{color:#7b46c9}
.shop-full .shopitem.mythic,.shopitem.mythic{border-color:#a86bff;background:linear-gradient(160deg,#faf7ff,#f1e9ff);box-shadow:0 0 0 1px #a86bff33,0 8px 22px -14px #a86bff}
.shop-full .shopitem.mythic .shopitem-rare,.shopitem.mythic .shopitem-rare{color:#7b46c9;font-weight:700}
.stgitem.mythic,.rar-mythic{color:#7b46c9}
.skilltrack{width:100%;max-width:520px;margin:14px auto 0;padding:12px 13px 13px;border-radius:16px;background:var(--card);border:1px solid var(--bd1);box-shadow:0 6px 22px -18px rgba(20,30,60,.5)}
.skt-hdr{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.skt-ic{display:block;width:22px;height:22px;flex:none}
.skt-ic svg{display:block;width:100%;height:100%}
.skt-ttl{display:flex;align-items:baseline;gap:7px;margin-right:auto;min-width:0}
.skt-ttl b{font-family:var(--f-app);font-size:10px;font-weight:800;letter-spacing:1px;color:var(--muted)}
.skt-ttl i{font-family:var(--f-app);font-style:normal;font-size:14px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.skt-rank{font-family:var(--f-num);font-size:10px;letter-spacing:.5px;padding:2px 8px;border-radius:20px;white-space:nowrap;background:color-mix(in srgb,var(--cc) 12%,transparent);border:1px solid color-mix(in srgb,var(--cc) 38%,transparent);color:var(--cc)}
.skt-bar{height:9px;border-radius:20px;background:var(--card2);border:1px solid var(--bd1);overflow:hidden}
.skt-fill{height:100%;border-radius:20px;transition:width .5s cubic-bezier(.4,0,.2,1)}
.skt-sub{margin-top:5px;font-family:var(--f-num);font-size:10px;color:var(--muted);text-align:center}
.skt-all{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:5px;margin-top:10px}
.skt-chip{display:flex;align-items:center;gap:4px;padding:4px 6px;border-radius:9px;background:var(--card2);border:1px solid var(--bd1);min-width:0}
.skt-chip.on{background:color-mix(in srgb,var(--cc) 9%,transparent);border-color:color-mix(in srgb,var(--cc) 40%,transparent)}
.skt-chip-ic{display:block;width:15px;height:15px;flex:none}
.skt-chip-ic svg{display:block;width:100%;height:100%}
.skt-chip-nm{font-family:var(--f-app);font-size:9.5px;font-weight:700;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;min-width:0}
.skt-chip-bar{display:none}
.skt-chip-r{font-family:var(--f-num);font-size:9.5px;color:var(--cc);flex:none}
/* The one card on the profile asking the player to go DO something, so it
   gets the loudest treatment on the page: a wider, brighter gradient, a lit
   icon badge instead of a bare glyph, and a slow breathing glow rather than a
   static shadow - the eye should land here before it lands on a stat bar.
   Named .profpvp rather than .pvpbanner: that name was already taken by the
   in-fight "banner" element ArenaFight flashes text through (see .pvpbanner
   further down, position:absolute) - same class name, equal specificity, and
   the later rule in the cascade silently made THIS card absolutely
   positioned too, stacking it on top of the EXP row instead of below it. */
.profpvp{display:flex;align-items:center;gap:13px;width:100%;max-width:520px;margin:14px auto 0;padding:16px 17px;
  border:none;border-radius:18px;background:linear-gradient(135deg,#ff9a66,#e2502f);color:#fff;text-align:left;cursor:pointer;
  box-shadow:0 12px 30px -10px #d9775799,0 0 0 1px #ffffff26 inset;animation:profpvpGlow 2.6s ease-in-out infinite}
.profpvp:hover{filter:brightness(1.07)}
.profpvp:active{transform:scale(.98)}
.profpvp-ic{font-size:24px;line-height:1;flex:none;width:46px;height:46px;display:flex;align-items:center;justify-content:center;
  background:#ffffff2a;border-radius:50%;box-shadow:inset 0 0 0 1px #ffffff40}
.profpvp-b{display:flex;flex-direction:column;gap:2px;margin-right:auto;min-width:0}
.profpvp-b b{font-family:var(--f-app);font-size:16.5px;font-weight:800;letter-spacing:.2px;text-shadow:0 1px 8px rgba(0,0,0,.18)}
.profpvp-b i{font-style:normal;font-size:11px;line-height:1.4;opacity:.95}
.profpvp-go{font-size:21px;font-weight:700;flex:none;opacity:.95}
@keyframes profpvpGlow{0%,100%{box-shadow:0 12px 30px -10px #d9775799,0 0 0 1px #ffffff26 inset}
  50%{box-shadow:0 14px 36px -6px #ff7a4fcc,0 0 0 1px #ffffff40 inset}}
@media (prefers-reduced-motion:reduce){.profpvp{animation:none}}

/* ── PvP arena ── */
.pvppage{flex:1;min-height:0;overflow-y:auto;background:var(--bg);padding-bottom:26px;scrollbar-width:thin;scrollbar-color:#d97757 var(--card3)}
.pvphdr{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:9px;padding:11px 13px;background:var(--card);border-bottom:1px solid var(--bd1)}
.pvphdr-t{font-family:var(--f-app);font-size:16px;font-weight:700;color:var(--text);margin-right:auto}
.pvpscore{font-family:var(--f-num);font-size:14px;color:#d97757}
.pvparena{font-family:var(--f-num);font-size:10px;letter-spacing:.06em;color:var(--muted);padding:2px 8px;border-radius:20px;background:var(--card2);border:1px solid var(--bd1);white-space:nowrap}
/* ── full screen ──
   Sits at the end of the header row, which is where the browser's own chrome
   is stealing the space it buys back. Sized like the back button so the row
   still reads as one strip of controls. */
.pvpfs{width:32px;height:32px;flex-shrink:0;margin-left:2px;border-radius:9px;
  border:1px solid var(--bd1);background:var(--card2);color:var(--text);
  font-size:15px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center}
.pvpfs:hover{border-color:#d97757}
.pvpfs.on{border-color:#d97757;color:#d97757;background:rgba(217,119,87,.12)}
.pvppage.land .pvpfs{background:rgba(255,255,255,.14);border-color:#ffffff2e;color:#e8eefc}
.pvppage.land .pvparena{background:rgba(255,255,255,.14);border-color:#ffffff2e;color:#dce6fb}
.pvpbody{max-width:520px;margin:0 auto;padding:13px 13px 0}
.pvpme{display:flex;gap:11px;padding:12px;border-radius:15px;background:var(--card);border:1px solid var(--bd1)}
/* the lobby preview is a slice of the arena, not a white product shot: the
   frame is lit by signage now, and neon on white reads as a smudge */
.pvpme-stage{position:relative;width:96px;flex:none;height:190px;border-radius:11px;background:radial-gradient(ellipse 90% 60% at 50% 30%,rgba(255,43,214,.22),transparent 70%),radial-gradient(ellipse 80% 40% at 50% 100%,rgba(63,216,255,.28),transparent 70%),linear-gradient(180deg,#140a2e,#07051a);border:1px solid rgba(120,90,255,.45);box-shadow:inset 0 0 18px rgba(63,216,255,.18);display:flex;align-items:center;justify-content:center;overflow:hidden}
.pvpme-stage::before{content:"";position:absolute;left:0;right:0;bottom:0;height:34%;background:linear-gradient(transparent 0 0),repeating-linear-gradient(90deg,rgba(63,216,255,.16) 0 1px,transparent 1px 12px),repeating-linear-gradient(0deg,rgba(63,216,255,.16) 0 1px,transparent 1px 10px);-webkit-mask-image:linear-gradient(transparent,#000);mask-image:linear-gradient(transparent,#000);pointer-events:none}
.pvpme-stage svg.ca{position:relative}
.pvpme-stage svg.ca{display:block;height:178px;width:auto}
.pvpme-b{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.pvpme-nm{font-family:var(--f-app);font-size:16px;font-weight:700;color:var(--text)}
.pvpme-rank{font-family:var(--f-num);font-size:10px;color:var(--cc)}
.pvpme-sk{display:flex;flex-direction:column;gap:6px}
.pvpme-gear{display:flex;flex-direction:column;gap:2px;margin-top:8px;padding-top:8px;border-top:1px dashed var(--bd1)}
.pvpme-gear span{font-size:9.5px;color:var(--muted);font-family:var(--f-num)}
/* the command list, printed the way an arcade cabinet prints it */
.pvpmoves{display:flex;flex-direction:column;gap:3px;margin-top:8px;padding-top:8px;border-top:1px dashed var(--bd1)}
.pvpmoves b{font-family:var(--f-app);font-size:9.5px;font-weight:800;letter-spacing:.05em;color:var(--text);margin-bottom:2px}
.pvpmoves span{display:flex;align-items:center;gap:5px;font-size:9.5px;color:var(--muted);font-family:var(--f-num)}
.pvpmoves em{font-style:normal;padding:1px 5px;border-radius:5px;background:color-mix(in srgb,#7fd7ff 16%,transparent);border:1px solid #7fd7ff44;color:#3d86c6;letter-spacing:1px}
.pvpmoves i{font-style:normal;margin-left:auto;color:var(--text2, var(--text));opacity:.85}
.pvpsk{display:flex;gap:7px;align-items:flex-start}
.pvpsk.lock{opacity:.5}
.pvpsk-ic{display:block;width:22px;height:22px;flex:none;margin-top:1px}
.pvpsk-ic svg{display:block;width:100%;height:100%}
.pvpsk-b{display:flex;flex-direction:column;min-width:0}
.pvpsk-b b{font-family:var(--f-app);font-size:11.5px;font-weight:700;color:var(--text)}
.pvpsk-b b i{font-style:normal;font-size:8px;padding:1px 5px;border-radius:20px;background:#14141310;color:var(--muted);margin-left:4px}
.pvpsk-b span{font-size:10px;line-height:1.35;color:var(--muted)}
/* a flex row so a section head can carry a counter and a toggle on the right
   without either of them needing to be positioned */
.pvprpg-bar{position:relative;height:22px;border-radius:11px;background:var(--bd1);overflow:hidden}
.pvprpg-bar i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#d97757,#f0a07c);border-radius:11px}
.pvprpg-bar.sk i{background:linear-gradient(90deg,#6c47ff,#9d84ff)}
.pvprpg-bar em{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:11.5px;font-weight:700;color:var(--text)}
.pvprpg-free{margin:8px 2px;font-size:13px;color:var(--muted);display:flex;align-items:center;gap:8px}.pvprpg-free b{color:var(--text);font-size:15px}
.pvprpg-reset{margin-left:auto;min-height:36px;padding:0 12px;border-radius:18px;border:1.5px solid var(--bd2);background:transparent;color:var(--muted);font-size:12.5px;font-weight:700;cursor:pointer}
.pvprpg-row{display:flex;align-items:center;gap:8px;padding:4px 0}
.pvprpg-k{flex:1;display:flex;flex-direction:column;min-width:0}.pvprpg-k b{font-size:14px;color:var(--text)}.pvprpg-k i{font-style:normal;font-size:11.5px;color:var(--muted)}
.pvprpg-row button{width:44px;height:44px;border-radius:22px;border:1.5px solid var(--bd2);background:var(--card);color:var(--text);font-size:20px;font-weight:700;cursor:pointer}
.pvprpg-row button:disabled{opacity:.35;cursor:default}
.pvprpg-v{min-width:52px;text-align:center;font-weight:800;font-size:16px;color:var(--text)}.pvprpg-v small{font-weight:600;font-size:11px;color:var(--muted)}
.pvpadv{pointer-events:auto;position:absolute;left:12px;bottom:9%;z-index:3;display:grid;grid-template-columns:auto 1fr;column-gap:8px;align-items:center;min-height:56px;padding:6px 14px 6px 10px;border-radius:18px;border:1.5px solid #3ddc97;background:linear-gradient(135deg,#0b3a3a,#14624f);color:#e8fffa;cursor:pointer;box-shadow:0 10px 24px -12px #14624f,0 0 18px -6px #3ddc97;text-align:left}
.pvpadv.online{bottom:calc(9% + 66px);border-color:#7aa8ff;background:linear-gradient(135deg,#10224a,#243f8f);box-shadow:0 10px 24px -12px #243f8f,0 0 18px -6px #7aa8ff}
.pvpadv.alien{bottom:calc(9% + 132px);border-color:#ff8a3a;background:linear-gradient(135deg,#3a1408,#8a3410);box-shadow:0 10px 24px -12px #8a3410,0 0 18px -6px #ff8a3a}
.pvpadv span{grid-row:1/3;font-size:26px}.pvpadv b{font-size:14px;font-weight:900;letter-spacing:.6px}.pvpadv i{font-style:normal;font-size:10.5px;opacity:.85}
.pvpgo{display:flex;flex-direction:column;align-items:center;gap:2px;width:100%;min-height:64px;justify-content:center;border:0;border-radius:18px;background:linear-gradient(180deg,#d97757,#b4532f);color:#fff;font-family:var(--f-app);cursor:pointer;box-shadow:0 10px 24px -12px #b4532f}
.pvpgo b{font-size:20px;font-weight:800}.pvpgo span{font-size:12.5px;font-weight:600;opacity:.9}
.pvpgo:active{transform:scale(.99)}
.pvplvl{padding:10px 4px 2px}.pvplvl input{width:100%;min-height:36px;accent-color:#d97757}
.pvplvl-t{display:flex;justify-content:space-between;font-size:11.5px;color:var(--muted)}.pvplvl-t b{color:var(--text)}
.pvplvl-r{margin-top:4px;text-align:center;font-size:12px;color:var(--muted)}
.pvptabs{display:flex;gap:6px;margin:12px 0 4px}
.pvptab{flex:1;min-height:44px;border-radius:22px;border:1.5px solid var(--bd2);background:transparent;color:var(--muted);font-family:var(--f-app);font-size:14px;font-weight:700;cursor:pointer;position:relative}
.pvptab.on{border-color:#d97757;color:#d97757;background:#d977571a}
.pvptab-dot{font-style:normal;margin-left:6px;background:#d97757;color:#fff;border-radius:9px;padding:1px 6px;font-size:11px}
.pvptiers.pvptiers-rows{grid-template-columns:1fr}
.pvpsec-h{display:flex;align-items:center;margin:16px 2px 8px;font-family:var(--f-app);font-size:13px;font-weight:700;color:var(--text)}
/* Two columns rather than three: ten cards at three-across leaves an orphan
   card alone on its own row, and the longer labels ("Fairly Hard Mode") need
   the extra width three columns don't leave them. */
.pvptiers{display:grid;grid-template-columns:repeat(2,1fr);gap:7px}
.pvploadouts{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
.pvploadout{position:relative;display:flex;flex-direction:column;gap:2px;padding:10px 8px;border-radius:12px;border:1px dashed var(--bd1);background:var(--card);cursor:pointer;text-align:center}
.pvploadout:not(.empty){border-style:solid;border-color:color-mix(in srgb,var(--cc,#d97757) 45%,transparent)}
.pvploadout b{font-family:var(--f-app);font-size:12px;font-weight:700;color:var(--text)}
.pvploadout i{font-style:normal;font-size:9px;color:var(--muted)}
.pvploadout.empty b{font-size:18px;color:var(--muted)}
.pvploadout-x{position:absolute;top:3px;right:5px;font-size:10px;color:var(--muted);padding:2px}
.pvpcolorways{display:flex;gap:7px;overflow-x:auto;padding-bottom:2px}
.pvpcw{flex:none;width:84px;display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 6px;border-radius:12px;border:1px solid var(--bd1);background:var(--card);cursor:pointer}
.pvpcw.on{border-color:var(--g);box-shadow:0 0 0 1px var(--g)55}
.pvpcw.lock{opacity:.55}
.pvpcw-sw{width:24px;height:24px;border-radius:50%;background:linear-gradient(135deg,var(--g),var(--a));box-shadow:0 0 10px -2px var(--g)}
.pvpcw b{font-family:var(--f-app);font-size:10.5px;font-weight:700;color:var(--text);white-space:nowrap}
.pvpcw i{font-style:normal;font-size:8.5px;color:var(--muted);white-space:nowrap}
.pvptier{display:flex;flex-direction:column;gap:3px;padding:11px 7px;border-radius:13px;border:1px solid var(--bd1);background:var(--card);cursor:pointer;text-align:center}
.pvptier:active{transform:scale(.97)}
.pvptier b{font-family:var(--f-app);font-size:13px;color:var(--text)}
.pvptier i{font-style:normal;font-size:9.5px;color:var(--muted)}
.pvptier span{font-family:var(--f-num);font-size:8px;letter-spacing:-.2px;color:#d97757;white-space:nowrap}
/* A cool-to-hot ramp across all ten, so the ladder reads at a glance before
   anyone reads a single word of the label: green is safe, red is not. */
.pvptier.t-novice{border-color:#6fe0a055}
.pvptier.t-rookie{border-color:#3ddc8455}
.pvptier.t-cadet{border-color:#3ddcc055}
.pvptier.t-veteran{border-color:#3d86c655}
.pvptier.t-ranger{border-color:#7c7fe055}
.pvptier.t-ace{border-color:#d9775777;box-shadow:0 0 0 1px #d9775722}
.pvptier.t-elite{border-color:#e0935a77;box-shadow:0 0 0 1px #e0935a22}
.pvptier.t-warlord{border-color:#e2685f88;box-shadow:0 0 0 1px #e2685f2e}
.pvptier.t-overlord{border-color:#e0435a99;box-shadow:0 0 0 1px #e0435a3a}
.pvptier.t-legend{border-color:#ff2d55aa;box-shadow:0 0 10px -2px #ff2d5555,0 0 0 1px #ff2d5540}
.pvptier.t-gauntlet{border-color:#aa00ff88;box-shadow:0 0 0 1px #aa00ff2e;background:linear-gradient(160deg,var(--card),color-mix(in srgb,#aa00ff 8%,var(--card)))}
.pvptier.t-weeklyboss{border-color:#ffd23f99;box-shadow:0 0 10px -3px #ffd23f66,0 0 0 1px #ffd23f3a;background:linear-gradient(160deg,var(--card),color-mix(in srgb,#ffd23f 10%,var(--card)))}
.pvptier.t-rival{border-color:#ff4d6a88;box-shadow:0 0 0 1px #ff4d6a2e;background:linear-gradient(160deg,var(--card),color-mix(in srgb,#ff4d6a 8%,var(--card)))}
.pvptier.t-practice{border-color:#3ddc8488;box-shadow:0 0 0 1px #3ddc842e;background:linear-gradient(160deg,var(--card),color-mix(in srgb,#3ddc84 8%,var(--card)))}
/* rank + daily target strip, sitting right under the header */
.pvprank{display:flex;align-items:center;gap:9px;padding:8px 12px;margin-bottom:11px;border-radius:13px;background:var(--card);border:1px solid var(--bd1);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--cc) 30%,transparent)}
.pvprank-ic{font-size:16px;line-height:1}
.pvprank-b{display:flex;flex-direction:column;gap:3px;min-width:76px}
.pvprank-b b{font-family:var(--f-app);font-size:12px;font-weight:700;color:var(--cc)}
.pvprank-bar{width:76px;height:4px;border-radius:20px;background:var(--card2);overflow:hidden}
.pvprank-bar i{display:block;height:100%;background:var(--cc)}
.pvprank-daily{margin-left:auto;font-family:var(--f-num);font-size:9.5px;color:var(--muted);white-space:nowrap}
.pvpshare{width:100%;margin-top:8px}
.pvpnote{font-size:10.5px;line-height:1.5;color:var(--muted);background:var(--card2);border:1px solid var(--bd1);border-radius:11px;padding:9px 11px;margin-bottom:9px}
.pvpempty{font-size:11.5px;color:var(--muted);text-align:center;padding:16px 10px;background:var(--card2);border:1px dashed var(--bd1);border-radius:12px}
.pvpfriends{display:flex;flex-direction:column;gap:6px}
.pvpfriend{display:flex;align-items:center;gap:9px;padding:8px 11px;border-radius:12px;border:1px solid var(--bd1);background:var(--card);cursor:pointer;text-align:left}
.pvpfriend:active{transform:scale(.99)}
.pvpfriend-av{display:block;width:34px;height:34px;flex:none;border-radius:9px;background:var(--card2);overflow:hidden}
.pvpfriend-av svg{display:block;width:100%;height:100%}
.pvpfriend-nm{flex:1;min-width:0;font-family:var(--f-app);font-size:13px;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pvpfriend-go{font-family:var(--f-num);font-size:10px;color:#d97757;flex:none}

/* A night arena. This used to be a pale room, and every laser, fireball and
   ember drawn additively on top of near-white simply vanished — white plus
   anything is still white. Fight scenes are dark for the same reason film sets
   are: so the light in them has somewhere to show. */
.pvpstage{position:relative;max-width:520px;margin:10px auto 0;height:300px;border-radius:16px;overflow:hidden;border:1px solid #ffffff1a;background:radial-gradient(130% 90% at 50% 4%,#20304e 0%,#131b30 42%,#080b16 100%);box-shadow:inset 0 0 60px -10px #000;perspective:620px;perspective-origin:50% 34%}
/* ── the floor ──
   The stage drew a horizon and put two flat cut-outs in front of it, so the
   fighters read as stickers on a backdrop. A real tilted plane under them —
   with the grid receding on it — is what gives the shot a ground, and it is
   the thing the shadows can then land on. */
.pvpstage::after{content:"";position:absolute;left:-30%;right:-30%;bottom:-4%;height:62%;pointer-events:none;z-index:1;
  background:
    repeating-linear-gradient(90deg,rgba(140,190,255,.16) 0 1px,transparent 1px 46px),
    repeating-linear-gradient(0deg,rgba(140,190,255,.13) 0 1px,transparent 1px 40px),
    linear-gradient(180deg,rgba(120,170,255,.10),rgba(10,16,30,.55));
  transform:rotateX(66deg);transform-origin:50% 100%;
  -webkit-mask-image:linear-gradient(180deg,transparent,#000 24%,#000);mask-image:linear-gradient(180deg,transparent,#000 24%,#000)}
/* a vignette, so the eye goes to the middle where the fighting is */
.pvpstage::before{content:"";position:absolute;inset:0;z-index:5;pointer-events:none;background:radial-gradient(80% 70% at 50% 52%,rgba(0,0,0,0) 40%,rgba(0,0,0,.45) 100%)}
.pvpstage.sh1{animation:pvpsh1 .32s ease-out}
.pvpstage.sh2{animation:pvpsh2 .38s ease-out}
.pvpstage.sh3{animation:pvpsh3 .5s ease-out}
@keyframes pvpsh1{0%,100%{transform:translate(0,0)}25%{transform:translate(-3px,2px)}60%{transform:translate(2px,-1px)}}
@keyframes pvpsh2{0%,100%{transform:translate(0,0)}20%{transform:translate(-7px,4px)}45%{transform:translate(6px,-3px)}75%{transform:translate(-3px,1px)}}
@keyframes pvpsh3{0%,100%{transform:translate(0,0)}12%{transform:translate(-12px,7px)}32%{transform:translate(11px,-6px)}55%{transform:translate(-8px,4px)}80%{transform:translate(5px,-2px)}}
/* over the fighters, not behind them: a bolt leaving a hand starts ON the
   robot, and a canvas underneath means the first third of every shot is
   hidden by the machine that fired it */
/* the backdrop sits UNDER the fighters; the effects stay over them */
.pvpbg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}
.pvpfx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4}
.pvphps{position:absolute;left:0;right:0;top:0;z-index:6;display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:start;padding:9px 11px;background:linear-gradient(180deg,rgba(6,9,18,.82),rgba(6,9,18,0))}
.pvphpcol{display:flex;flex-direction:column;gap:3px;min-width:0}
.pvphp{height:9px;border-radius:20px;background:#00000059;border:1px solid #ffffff26;overflow:hidden;box-shadow:inset 0 1px 3px #0009}
.pvphp{position:relative}
.pvphp i{display:block;height:100%;background:linear-gradient(90deg,#3ddc84,#2fa87a);transition:width .35s cubic-bezier(.4,0,.2,1);position:relative;z-index:2}
.pvphp.op i{background:linear-gradient(90deg,#e0563f,#ff7a3c)}
/* the arcade "chip" bar: the damage you just took, still draining behind the
   real one, so a big hit reads as a big hit */
.pvphp u{position:absolute;inset:0 auto 0 0;display:block;height:100%;z-index:1;background:linear-gradient(90deg,#ffd23f,#ff9a3c);opacity:.75}
/* round wins, one pip per round taken */
.pvppips{display:inline-flex;gap:3px;vertical-align:middle;margin:0 5px}
.pvppips b{width:7px;height:7px;border-radius:50%;background:#ffffff2e;border:1px solid #ffffff4d;display:block}
.pvppips b.on{background:#ffd23f;border-color:#ffd23f;box-shadow:0 0 7px #ffd23f}
.pvphp-n{font-family:var(--f-num);font-size:9.5px;color:#c3d2ea;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 3px #000}
.pvphp-n.op{text-align:right}
/* the round clock, where a cabinet always puts it: dead centre, between the
   two bars, and it goes red when it is nearly out */
.pvpvs{display:flex;flex-direction:column;align-items:center;gap:1px;font-family:var(--f-app);color:#e6eefc;padding-top:1px;text-shadow:0 1px 4px #000}
.pvpvs b{font-size:20px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}
.pvpvs b.low{color:#ff4d6a;text-shadow:0 0 12px #ff2d55,0 1px 4px #000;animation:pvpclockLow .5s ease-in-out infinite alternate}
.pvpvs i{font-style:normal;font-size:8.5px;letter-spacing:.08em;opacity:.75}
@keyframes pvpclockLow{from{transform:scale(1)}to{transform:scale(1.14)}}
/* the fighters stand ON the floor grid, so they are anchored to its baseline */
/* ── why the fighter is two elements ──
   Walking used to be driven by the CSS left property, which forces LAYOUT:
   every 60ms
   tick asked the browser to re-lay-out a subtree holding about a thousand SVG
   paths, twice, which is most of where the stutter on a cheap phone came from.
   The outer element now only translates — a compositor-only operation that
   never touches layout — and carries no transition, so a step is instant.
   Everything that squashes, lunges, recoils or poses lives on the inner
   element, which does have a transition and can animate freely without ever
   fighting the walk for the same property. */
/* layout containment only: paint containment clips to this box, and a sword
   held out in front of the robot reaches well past it */
.pvpfighter{position:absolute;bottom:var(--pvpfloor,6px);width:44%;height:210px;z-index:3;
  will-change:transform;contain:layout}
.pvpfighter-in{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;
  transition:transform .22s cubic-bezier(.34,1.4,.5,1)}
/* ONE drop-shadow, not two: each one rasterises the entire path subtree, and
   the second (a faint blue bloom) was costing a full extra pass for something
   almost nobody could see. */
.pvpfighter svg.ca{display:block;height:206px;width:auto;filter:drop-shadow(0 12px 11px rgba(0,0,0,.62))}
/* the contact shadow, lying ON the floor plane rather than under the sprite:
   an ellipse squashed to the same rake as the grid is what stops a figure
   floating a centimetre above the stage */
.pvpfighter::before{content:"";position:absolute;bottom:-10px;left:50%;width:120px;height:26px;transform:translateX(-50%);border-radius:50%;
  background:radial-gradient(ellipse at 50% 50%,rgba(0,4,12,.62),rgba(0,4,12,0) 70%);pointer-events:none;z-index:-1}
/* ── D4: the limbs travel ──
   The body already lunged on a transition, but the ARMS teleported: a pose
   change swapped the rotate() on each limb group in one frame, so a punch
   arrived without ever having been thrown. The transform on an SVG element is a
   real CSS property, so transitioning it tweens the swing — short enough that
   a jab still reads as fast, long enough that the eye sees it travel. */
.ca-limb{transition:transform .085s cubic-bezier(.3,.9,.4,1)}
@media (prefers-reduced-motion:reduce){.ca-limb{transition:none}}
/* ── D5: the room lights the fighters ──
   A rim from each side, screened over the stage so it only brightens what is
   already there — the edge a figure catches from the arena's own lamps, which
   is what stops both robots reading as stickers on a photograph. */
.pvpstage::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:6;mix-blend-mode:screen;
  background:linear-gradient(100deg,rgba(126,196,255,.16) 0%,rgba(126,196,255,0) 26%,rgba(255,150,110,0) 74%,rgba(255,150,110,.16) 100%)}
.pvpfighter.op{filter:brightness(.94) saturate(.96)}
.pvpfighter.me{left:6%}
.pvpfighter.op{right:6%}
.pvpfighter.me.lunge .pvpfighter-in{transform:translateX(38%) scale(1.06)}
.pvpfighter.op.lunge .pvpfighter-in{transform:translateX(-38%) scale(1.06)}
.pvpfighter.me.knock .pvpfighter-in{transform:translateX(-9%) rotate(-4deg)}
.pvpfighter.op.knock .pvpfighter-in{transform:translateX(9%) rotate(4deg)}
.pvpflash{position:absolute;left:50%;top:14%;transform:translateX(-50%);font-family:var(--f-app);font-size:17px;font-weight:800;pointer-events:none;animation:pvpfl .9s ease-out forwards;white-space:nowrap;text-shadow:0 0 14px currentColor,0 2px 5px #000;z-index:7}
.pvpflash.dmg{color:#ff7a5f}
.pvpflash.heal{color:#5ce8a8}
.pvpflash.crit{color:#ffbe6a}
.pvpflash.block,.pvpflash.miss{color:#7ec4ff;font-size:12px}
.pvpflash.buff{color:#c9a6ff;font-size:11px}
@keyframes pvpfl{0%{opacity:0;transform:translate(-50%,10px)}20%{opacity:1}100%{opacity:0;transform:translate(-50%,-30px)}}
@media (prefers-reduced-motion:reduce){.pvpstage.sh1,.pvpstage.sh2,.pvpstage.sh3{animation:none}.pvpfighter-in{transition:none}.pvpfighter.me.lunge .pvpfighter-in,.pvpfighter.op.lunge .pvpfighter-in,.pvpfighter.me.knock .pvpfighter-in,.pvpfighter.op.knock .pvpfighter-in{transform:none}}
.pvpuntimed{max-width:520px;margin:12px auto 0;padding:0 15px;text-align:center;font-family:var(--f-num);font-size:9.5px;letter-spacing:.3px;color:var(--muted)}
.pvpq{max-width:520px;margin:8px auto 0;padding:0 15px;font-family:var(--f-app);font-size:16px;font-weight:700;line-height:1.4;color:var(--text);text-align:center;text-wrap:balance}
/* ── the shot clock ──
   Four seconds, drawn as a bar that empties rather than a number that counts,
   because a bar is readable out of the corner of an eye that is still on the
   fight. It turns red on the last second and a half. */
/* The draining bar and its digits are gone with the shot clock. What is left
   is the line that says speed is still WORTH something, which was always the
   fun part — the countdown was only the threat. */
.pvpshot-l{max-width:520px;margin:12px auto 0;padding:0 15px;text-align:center;
  font-family:var(--f-num);font-size:9.5px;letter-spacing:.3px;color:#d97757}

/* ── the standby beat ──────────────────────────────────────────────────────
   Deliberately IN THE WAY. It covers the arena so that a finger still
   hammering the attack pad lands here and nowhere else, and its own button
   fills up before it will take a press — you can watch it arm, so the wait
   reads as part of the game rather than as lag. */
.pvpstandby{position:fixed;inset:0;z-index:1480;display:flex;align-items:center;justify-content:center;
  padding:20px;background:rgba(4,8,16,.72);backdrop-filter:blur(3px);animation:pvpsbIn .18s ease}
@keyframes pvpsbIn{from{opacity:0}to{opacity:1}}
.pvpstandby-card{width:100%;max-width:330px;padding:22px 22px 18px;border-radius:20px;text-align:center;
  display:flex;flex-direction:column;align-items:center;gap:7px;
  background:linear-gradient(180deg,#141c2e,#0c1220);border:1px solid #ffffff1f;
  box-shadow:0 26px 60px -22px #000,inset 0 1px 0 #ffffff14;animation:pvpsbPop .26s cubic-bezier(.34,1.5,.5,1)}
@keyframes pvpsbPop{from{transform:translateY(14px) scale(.96);opacity:0}to{transform:none;opacity:1}}
.pvpstandby-ic{font-size:34px;line-height:1;filter:drop-shadow(0 4px 10px #0009)}
.pvpstandby-card em{font-style:normal;font-family:var(--f-num);font-size:9.5px;
  letter-spacing:2.2px;color:#7fe8ff;text-transform:uppercase}
.pvpstandby-card b{font-family:var(--f-app);font-size:21px;font-weight:800;color:#fff;letter-spacing:.5px;
  text-shadow:0 0 18px #7fe8ff55}
.pvpstandby-card p{margin:0;font-family:var(--f-app);font-size:13.5px;line-height:1.45;color:#c3cede;text-wrap:balance}
.pvpstandby-n{font-family:var(--f-num);font-size:10px;letter-spacing:1.4px;color:#8d9bb0;
  padding:3px 11px;border-radius:20px;background:#ffffff0d;border:1px solid #ffffff14}
/* the button arms itself: a sweep fills left to right, and only then does it
   light up and start accepting presses */
.pvpstandby-go{position:relative;overflow:hidden;width:100%;margin-top:5px;padding:14px 18px;border-radius:14px;
  border:1px solid #ffffff1f;background:#1b2436;color:#7e8b9e;cursor:not-allowed;
  font-family:var(--f-app);font-size:14.5px;font-weight:800;letter-spacing:1px}
.pvpstandby-go::before{content:"";position:absolute;left:0;top:0;bottom:0;width:100%;z-index:0;
  background:linear-gradient(90deg,#1f6f8f,#2a8fb0);transform-origin:0 50%;transform:scaleX(0);
  animation:pvpsbArm var(--arm,900ms) linear forwards}
@keyframes pvpsbArm{to{transform:scaleX(1)}}
.pvpstandby-go > *{position:relative;z-index:1}
.pvpstandby-go.on{cursor:pointer;color:#04121a;border-color:#7fe8ff66;
  background:linear-gradient(180deg,#8ff0ff,#3ddc84);box-shadow:0 10px 26px -12px #3ddc84}
.pvpstandby-go.on::before{display:none}
.pvpstandby-go.on:active{transform:translateY(1px)}
.pvpstandby-card i{font-style:normal;font-size:10.5px;line-height:1.5;color:#8d9bb0;text-wrap:balance}
@media (prefers-reduced-motion:reduce){
  .pvpstandby,.pvpstandby-card{animation:none}
  .pvpstandby-go::before{animation:none;transform:scaleX(1);opacity:.35}
}
/* the super's answers arm too — the finger that pressed the ultimate is
   already moving, and this is the one question that decides a whole move */
.pvpultq-opts.arming button{opacity:.45;cursor:not-allowed}

/* ── the keyboard the answer is played on ──
   One octave, laid out the way a piano is: the black keys sit ON the white
   ones, offset into the gaps, because a keyboard that is really twelve equal
   buttons teaches the wrong shape. Sized for thumbs — the white keys are the
   full tap target and the black keys overlay their top two thirds. */
.pvpkeys{position:relative;display:flex;width:calc(100% - 26px);max-width:494px;margin:12px auto 0;height:104px;
  touch-action:manipulation;user-select:none}
.pvpkey{position:relative;flex:1;display:flex;align-items:flex-end;justify-content:center;padding-bottom:9px;
  border:1px solid var(--bd1);border-right-width:0;background:linear-gradient(180deg,#ffffff,#eef1f6);
  color:#1b2230;font-family:var(--f-app);font-size:15px;font-weight:700;cursor:pointer;
  -webkit-tap-highlight-color:transparent}
.pvpkey:first-child{border-radius:5px 0 0 9px}
.pvpkey:last-of-type{border-radius:0 5px 9px 0;border-right-width:1px}
.pvpkey:active{background:linear-gradient(180deg,#e6ecf6,#d3dced)}
/* the black keys leave the flow and straddle the seam between their neighbours */
.pvpkey.blk{position:absolute;top:0;width:8.2%;height:64%;z-index:2;flex:0 0 auto;padding-bottom:6px;
  border:1px solid #05080f;border-radius:0 0 6px 6px;background:linear-gradient(180deg,#2a3346,#0d1220);
  color:#dbe4f2;font-size:8.5px;line-height:1.05;box-shadow:0 3px 6px -2px rgba(0,0,0,.6)}
.pvpkey.blk:active{background:linear-gradient(180deg,#1b2334,#05080f)}
.pvpkey.blk span{display:flex;flex-direction:column;align-items:center}
.pvpkey.blk em{font-style:normal}
/* five black keys, placed against the seven white ones behind them */
/* each one straddles the seam between the two white keys it sits between:
   a seventh of the width per white key, less half a black key */
.pvpkey.blk:nth-child(2){left:10.19%}
.pvpkey.blk:nth-child(4){left:24.47%}
.pvpkey.blk:nth-child(7){left:53.04%}
.pvpkey.blk:nth-child(9){left:67.33%}
.pvpkey.blk:nth-child(11){left:81.61%}
.pvpkey.culled{opacity:.32;cursor:default}
.pvpkey.right{background:linear-gradient(180deg,#3ddc84,#2bb46a);color:#05130b;
  box-shadow:0 0 0 2px #3ddc84,0 0 18px -4px #3ddc84}
.pvpkey.blk.right{background:linear-gradient(180deg,#3ddc84,#1e8a52);color:#05130b}
@media (max-width:380px){.pvpkeys{height:92px}.pvpkey{font-size:13px}}

/* ── the super's question ──
   Laid over the held frame, not in place of it: the whole idea is that the
   punch is already in the air while this is being answered. */
.pvpultq{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:18px;
  background:rgba(6,9,18,.72);backdrop-filter:blur(3px);animation:pvpultqin .16s ease}
@keyframes pvpultqin{from{opacity:0}to{opacity:1}}
.pvpultq-card{width:100%;max-width:400px;border-radius:18px;padding:15px 15px 14px;text-align:center;
  background:linear-gradient(180deg,#141d33,#0a0f1d);border:1.5px solid #ffd23f;
  box-shadow:0 0 40px -8px #ffd23f,0 20px 50px -20px #000}
.pvpultq-card>b{display:block;font-family:var(--f-app);font-size:12px;font-weight:900;letter-spacing:.08em;color:#ffd23f}
.pvpultq-card p{margin:0 0 11px;font-family:var(--f-app);font-size:15.5px;font-weight:700;line-height:1.35;color:#eaf1ff;text-wrap:balance}
.pvpultq-opts{display:grid;grid-template-columns:1fr 1fr;gap:7px}
.pvpultq-opts button{padding:12px 6px;border-radius:11px;border:1px solid #ffd23f55;background:#ffd23f12;
  font-family:var(--f-app);font-size:15px;font-weight:700;color:#ffe9a8;cursor:pointer}
.pvpultq-opts button:active{background:#ffd23f2e;transform:scale(.97)}

/* ══════════ the upgrade rail on a shop card ══════════
   A second, quieter action on a card whose main job is still buy-or-equip:
   the level badge sits top-left where the "NEW" flag sits top-right, and the
   upgrade strip is pinned under the price so the two money decisions read as
   a pair rather than competing. */
.shopitem-lv{position:absolute;top:5px;left:5px;z-index:2;padding:1px 6px;border-radius:7px;
  font-family:var(--f-app);font-size:9.5px;font-weight:800;letter-spacing:.03em;
  background:#3ddc84;color:#05130b}
.shopitem-lv.max{background:linear-gradient(90deg,#ffd23f,#ff9a3c);color:#2a1500}
.shopitem-up{display:block;margin-top:4px;padding:3px 6px;border-radius:8px;cursor:pointer;
  font-family:var(--f-num);font-size:9.5px;letter-spacing:.2px;
  background:#3ddc8418;border:1px solid #3ddc8455;color:#1c7a4a}
.shopitem-up:active{transform:scale(.96)}
.shopitem-up.poor{background:var(--card2);border-color:var(--bd1);color:var(--muted);cursor:default}
.shopitem-up.max{background:linear-gradient(90deg,#ffd23f22,#ff9a3c22);border-color:#ffd23f66;color:#9a6b00;cursor:default}
/* an upgraded piece is worth spotting in a grid of forty */
.shopitem.upgraded{box-shadow:0 0 0 1px #3ddc8455,0 2px 10px -6px #3ddc84}

/* ══════════ the gear you paid for, worn in the fight ══════════
   Overlays inside .pvpfighter-in, sized and placed against the 206px-tall
   chassis SVG rather than against the stage, so they stay put when the
   fighter walks. Each one is pointer-transparent and aria-hidden: they are
   decoration on top of a figure that is already announced. */
/* shrink-wraps the chassis so everything worn can be placed as a fraction of
   the BODY rather than of the much wider fighter box around it */
/* NOT .pvpbody — that name was already taken by the lobby page's own body
   wrapper thirty rules up, and reusing it turned the whole PvP landing page
   into a bottom-aligned flex ROW: every card in one line running off the
   side of the screen, with the height of the stage as a blank gap above it. */
.pvpfbody{position:relative;height:100%;display:flex;align-items:flex-end;justify-content:center}
.pvpfbody > svg{display:block;height:206px;width:auto;position:relative;z-index:1}
.pvpgear{position:absolute;pointer-events:none;z-index:4;display:block;
  filter:drop-shadow(0 2px 3px rgba(0,0,0,.55))}
.pvpgear svg{display:block;width:100%;height:100%}
/* the weapon rides the leading hand, just outside the silhouette the way a
   held object sits, and swings when the body lunges */
/* Measured against the live fighter: the chassis box is 94px wide and the two
   bodies close to touching when someone is cornered, so a weapon pushed right
   out to the hand (right:-50%) spent half the round hidden behind the
   opponent. It rides the near flank instead — grip at the hip, blade sweeping
   up past the shoulder — which reads as held from this camera and never
   depends on how far apart the fighters happen to be standing. */
.pvpgear.wpn{width:64px;height:64px;right:-8%;bottom:36%;transform:rotate(-16deg);
  transition:transform .16s ease;transform-origin:50% 70%}
/* ── the weapon is the receipt ──
   Rarity is a SIZE before it is a colour: the thing in the hand physically
   grows with what it cost, so a legendary reads at a glance across a phone
   screen rather than needing the player to squint at a glow. */
.pvpgear.wpn.r-epic{width:71px;height:71px}
.pvpgear.wpn.r-legendary{width:79px;height:79px}
.pvpgear.wpn.r-mythic{width:87px;height:87px}
.pvpfighter.op .pvpgear.wpn{right:auto;left:-8%;transform:rotate(16deg) scaleX(-1)}
.pvpfighter.me.lunge .pvpgear.wpn{transform:rotate(-56deg) translate(5px,-7px)}
.pvpfighter.op.lunge .pvpgear.wpn{transform:rotate(56deg) scaleX(-1) translate(5px,-7px)}
/* ── both of these are display:none until they have something to say ──
   An invisible box is not free: it still lands in the layer tree and still
   composites every frame, and this is a fight running at 4x throttle on the
   cheapest phone we support. The glow only exists on kit that glows, and the
   swing arc only exists while the body is actually lunging. */
.pvpgear.wpn::before{content:"";position:absolute;inset:-30%;border-radius:50%;z-index:-1;
  background:radial-gradient(circle,var(--wglow,#7fe8ff) 0%,transparent 62%);display:none}
.pvpgear.wpn.r-epic::before{display:block;opacity:.3}
.pvpgear.wpn.r-legendary::before{display:block;opacity:.44;animation:pvpaurapulse 1.7s ease-in-out infinite}
.pvpgear.wpn.r-mythic::before{display:block;opacity:.56;animation:pvpaurapulse 1.15s ease-in-out infinite}
/* the swing: an arc the blade leaves behind, so the weapon is what you see
   land the hit rather than an ornament that happens to be nearby */
.pvpwpn-trail{position:absolute;inset:-16% -42% -16% -8%;border-radius:50%;pointer-events:none;
  border:3px solid transparent;border-top-color:var(--wglow,#7fe8ff);opacity:0;display:none}
.pvpfighter.lunge .pvpwpn-trail{display:block;animation:pvpwpnswing .26s ease-out}
@keyframes pvpwpnswing{0%{opacity:0;transform:rotate(-42deg) scale(.82)}
  34%{opacity:.95}100%{opacity:0;transform:rotate(46deg) scale(1.2)}}
/* every level you hammered into it, on the weapon, during the fight */
.pvpwpn-lv{position:absolute;right:-3px;bottom:-1px;z-index:2;
  font:800 10px/1 system-ui,sans-serif;color:#12161f;letter-spacing:.2px;
  background:linear-gradient(#ffe89a,#ffb15c);border-radius:6px;padding:2px 4px;
  box-shadow:0 1px 3px rgba(0,0,0,.55)}
.pvpgear.wpn.maxed .pvpwpn-lv{background:linear-gradient(#ffffff,#ffd23f);
  box-shadow:0 0 9px #ffd23f,0 1px 3px rgba(0,0,0,.55)}
.pvpfighter.op .pvpwpn-lv{right:auto;left:-3px;transform:scaleX(-1)}
.pvpgear.hat{width:38px;height:38px;left:50%;top:-4%;margin-left:-19px;z-index:5}
/* measured: the wrapper runs ~14px wider than the chassis on each side (the
   chassis SVG's drop-shadow inflates its own box), so -14% put this a clear
   21px off the body. 10% lands it on the hip where a belt module belongs. */
.pvpgear.acc{width:24px;height:24px;left:10%;bottom:42%;opacity:.95}
.pvpfighter.op .pvpgear.acc{left:auto;right:10%}
@media (max-width:360px){
  .pvpgear.wpn{width:54px;height:54px}
  .pvpgear.wpn.r-epic{width:60px;height:60px}
  .pvpgear.wpn.r-legendary{width:67px;height:67px}
  .pvpgear.wpn.r-mythic{width:73px;height:73px}
  .pvpgear.hat{width:32px;height:32px;margin-left:-16px}
  .pvpgear.acc{width:20px;height:20px}
  .pvpwpn-lv{font-size:9px;padding:1px 3px}
}

/* ── rarity has to be visible before the first punch ──
   The aura sits BEHIND the chassis and its tier is the best piece worn, so a
   player who saved up for one legendary sees it immediately. Common gets
   nothing at all on purpose: if every kit glows then no kit glows. */
.pvpaura{position:absolute;left:50%;bottom:0;width:150px;height:150px;margin-left:-75px;
  border-radius:50%;z-index:0;pointer-events:none}
.pvpaura.r-common{display:none}
.pvpaura.r-rare{background:radial-gradient(circle,rgba(92,225,255,.30),rgba(92,225,255,0) 68%)}
.pvpaura.r-epic{background:radial-gradient(circle,rgba(185,140,255,.38),rgba(185,140,255,0) 70%);
  animation:pvpaurapulse 2.4s ease-in-out infinite}
.pvpaura.r-legendary{background:radial-gradient(circle,rgba(255,210,63,.46),rgba(255,154,60,.14) 46%,rgba(255,210,63,0) 72%);
  animation:pvpaurapulse 1.7s ease-in-out infinite}
.pvpaura.r-mythic{background:radial-gradient(circle,rgba(255,45,85,.5),rgba(170,0,255,.24) 42%,rgba(0,240,255,.12) 60%,rgba(255,45,85,0) 74%);
  animation:pvpaurapulse 1.15s ease-in-out infinite}
@keyframes pvpaurapulse{0%,100%{opacity:.62;transform:scale(.96)}50%{opacity:1;transform:scale(1.06)}}
@media (prefers-reduced-motion:reduce){.pvpaura{animation:none!important}}

/* the weapon itself carries its rarity too, so the thing in the hand reads as
   expensive even when the aura is behind the body */
.pvpgear.wpn.r-epic{filter:drop-shadow(0 3px 5px rgba(0,0,0,.55)) drop-shadow(0 0 7px #b98cff)}
.pvpgear.wpn.r-legendary{filter:drop-shadow(0 3px 5px rgba(0,0,0,.55)) drop-shadow(0 0 9px #ffd23f)}
.pvpgear.wpn.r-mythic{filter:drop-shadow(0 3px 5px rgba(0,0,0,.55)) drop-shadow(0 0 11px #ff2d55) drop-shadow(0 0 18px #aa00ff)}
/* fully upgraded: a slow shimmer, so five levels of investment are visible */
.pvpgear.wpn.maxed::after{content:"";position:absolute;inset:-4px;border-radius:50%;
  background:radial-gradient(circle,rgba(255,255,255,.4),rgba(255,255,255,0) 62%);
  animation:pvpgearmax 1.4s ease-in-out infinite}
@keyframes pvpgearmax{0%,100%{opacity:.15}50%{opacity:.55}}
@media (prefers-reduced-motion:reduce){.pvpgear.wpn.maxed::after{animation:none}}

/* ── the menagerie shelf ──
   A pet card is taller than a gear card because the thing being sold is the
   animal itself, not an icon standing in for it: the art gets room, and the
   element and the arena bonus sit under the name because those are the two
   facts somebody actually chooses on. */
/* ── the stable rail ──
   Only appears once there is more than one pet to choose between, so a
   single-pet player never meets a chooser with one thing in it. */
.pet-stable{display:flex;gap:8px;overflow-x:auto;padding:0 13px 2px;margin:10px auto 0;max-width:520px;
  scrollbar-width:none}
.pet-stable::-webkit-scrollbar{display:none}
.pet-stall{flex:0 0 84px;display:flex;flex-direction:column;align-items:center;gap:1px;cursor:pointer;
  padding:7px 5px 6px;border-radius:14px;border:1px solid var(--bd4);background:var(--card);color:var(--text)}
.pet-stall .ps-art{display:block;width:100%;aspect-ratio:1/1.05;
  filter:drop-shadow(0 4px 8px color-mix(in srgb,var(--sc,#8ab) 38%,transparent))}
.pet-stall b{font-family:var(--f-app);font-size:11.5px;font-weight:700;line-height:1.1;
  max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pet-stall i{font-style:normal;font-family:var(--f-num);font-size:8.5px;color:var(--muted)}
.pet-stall.on{border-color:#3ddc84aa;box-shadow:0 0 0 1px #3ddc8455 inset}
.pet-stall.on i{color:#3ddc84}

.petitem{gap:3px}
.petitem-art{display:block;width:100%;aspect-ratio:1/1.06;margin-bottom:2px;
  filter:drop-shadow(0 5px 10px rgba(11,21,38,.28))}
.petitem-type{font-family:var(--f-num);font-size:9px;letter-spacing:.6px;
  color:var(--tc,#8ab);text-transform:uppercase}
.petitem-bonus{font-family:var(--f-app);font-size:10.5px;font-weight:700;color:var(--muted)}
.petitem.equipped{border-color:#3ddc84aa;box-shadow:0 0 0 1px #3ddc8455 inset,0 10px 24px -16px #3ddc84}

/* ══════════ seasons, trials, objectives, the ghost ══════════ */

/* the season strip: which one, how long is left, and whether placements are
   still running — the three facts that make a ladder feel like it has stakes */
.pvpseason{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;max-width:520px;margin:6px auto 0;padding:7px 12px;
  border-radius:12px;border:1px solid var(--bd1);background:var(--card)}
.pvpseason b{font-family:var(--f-app);font-size:11px;font-weight:800;letter-spacing:.04em;color:var(--text)}
.pvpseason i{font-style:normal;font-family:var(--f-num);font-size:10px;color:var(--muted)}
.pvpseason em{flex:1 0 100%;font-style:normal;font-family:var(--f-num);font-size:9.5px;line-height:1.4;color:var(--muted)}
.pvpseason em.pl{color:#d97757}
.pvpseason-bd{flex:1 0 100%;display:flex;flex-wrap:wrap;gap:4px;margin-top:2px}
.pvpseason-bd u{text-decoration:none;padding:2px 6px;border-radius:6px;border:1px solid var(--cc);color:var(--cc);
  font-family:var(--f-app);font-size:9px;font-weight:800;letter-spacing:.04em}

/* the ghost's travel form */
.pvpghostbar{display:flex;flex-wrap:wrap;gap:6px;max-width:520px;margin:8px auto 0;padding:0 13px}
.pvpghostbar button{flex:1 1 45%;padding:8px 6px;border-radius:11px;border:1px solid var(--bd1);background:var(--card);
  font-family:var(--f-num);font-size:10px;color:var(--muted);cursor:pointer}
.pvpghostbar button:disabled{opacity:.45;cursor:default}
.pvpghostbar em{flex:1 0 100%;font-style:normal;text-align:center;font-family:var(--f-num);font-size:10px;color:#3ddc84}
.pvptier.t-ghost{border-color:#b98cff55}
.pvptier.t-ghost.off{opacity:.55}

/* the trials list: numbered, because the number is how a player refers to one */
.pvpsec-n{margin-left:6px;font-family:var(--f-num);font-size:10px;color:var(--muted);font-weight:400}
.pvpsec-t{margin-left:auto;padding:2px 9px;border-radius:8px;border:1px solid var(--bd1);background:var(--card);
  font-family:var(--f-num);font-size:9.5px;color:var(--muted);cursor:pointer}
.pvptrials{max-width:520px;margin:8px auto 0;padding:0 13px;display:flex;flex-direction:column;gap:4px}
.pvptrial{display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:10px;
  border:1px solid var(--bd1);background:var(--card)}
.pvptrial b{font-family:var(--f-num);font-size:11px;color:var(--muted);font-variant-numeric:tabular-nums}
.pvptrial i{flex:1;font-style:normal;font-size:12.5px;line-height:1.35;color:var(--text)}
.pvptrial span{font-family:var(--f-num);font-size:10px;color:#d97757;white-space:nowrap}
.pvptrial.on{border-color:#3ddc8455;background:#3ddc840f}
.pvptrial.on b,.pvptrial.on i{color:#1c7a4a}
.pvptrial.on span{color:#3ddc84;font-size:13px}

/* the match objectives, at the bell and on the scoreboard */
.pvpobjstrip{position:absolute;left:50%;transform:translateX(-50%);bottom:9px;z-index:8;width:max-content;max-width:92%;
  padding:6px 12px;border-radius:12px;background:rgba(4,8,18,.8);border:1px solid #ffffff26;
  backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);pointer-events:none;
  display:flex;flex-direction:column;gap:2px;animation:pvpbn .4s ease}
.pvpobjstrip b{font-family:var(--f-app);font-size:9px;font-weight:800;letter-spacing:.12em;color:#ffd23f}
.pvpobjstrip i{font-style:normal;font-family:var(--f-num);font-size:10px;color:#cfe0ff}
.pvpobjstrip em{font-style:normal;color:#d9a06a}
.pvpobjres{max-width:520px;margin:10px auto 0;padding:10px 12px;border-radius:13px;border:1px solid var(--bd1);background:var(--card)}
.pvpobjres>b{display:block;margin-bottom:6px;font-family:var(--f-app);font-size:10.5px;font-weight:800;letter-spacing:.05em;color:var(--text)}
.pvpobjres.trial{border-color:#3ddc8455;background:#3ddc840f}
.pvpobj{display:flex;align-items:center;gap:8px;padding:3px 0}
.pvpobj span{width:15px;text-align:center;font-size:12px;color:var(--muted)}
.pvpobj i{flex:1;font-style:normal;font-size:12.5px;color:var(--muted)}
.pvpobj em{font-style:normal;font-family:var(--f-num);font-size:10px;color:var(--muted)}
.pvpobj.on span,.pvpobj.on em{color:#3ddc84}
.pvpobj.on i{color:var(--text)}
.pvpvalorgain{max-width:520px;margin:8px auto 0;padding:7px 12px;border-radius:12px;text-align:center;
  background:linear-gradient(90deg,#d9775722,#ffd23f22);border:1px solid #d9775744;
  font-family:var(--f-app);font-size:12px;font-weight:800;color:#d97757}

/* ══════════ the training lab ══════════
   Practice mode only. Dense on purpose: it is a control panel, not a page,
   and every row of it is data the fight actually runs on. */
.pvplab{max-width:520px;margin:8px auto 0;padding:0 13px}
.pvplab-row{display:flex;flex-wrap:wrap;gap:5px}
.pvplab-b{padding:5px 9px;border-radius:9px;border:1px solid var(--bd1);background:var(--card);
  font-family:var(--f-num);font-size:10px;letter-spacing:.2px;color:var(--muted);cursor:pointer}
.pvplab-b.on{border-color:#3ddc84;background:#3ddc8418;color:#1c7a4a}
.pvplab-b.mv{margin-left:auto;border-color:#d9775766;color:#d97757}
.pvplab-b.mv.on{background:#d9775718;border-color:#d97757}
.pvplab-moves{margin-top:6px;border:1px solid var(--bd1);border-radius:11px;background:var(--card);overflow:hidden}
.pvplab-moves table{width:100%;border-collapse:collapse;font-family:var(--f-num);font-size:10.5px;
  font-variant-numeric:tabular-nums}
.pvplab-moves th{padding:5px 7px;text-align:left;color:var(--muted);font-weight:400;
  border-bottom:1px solid var(--bd1);background:var(--card2);letter-spacing:.3px}
.pvplab-moves td{padding:4px 7px;border-bottom:1px solid var(--bd4);color:var(--text)}
.pvplab-moves tr:last-child td{border-bottom:0}
.pvplab-moves tr.sp td{color:#d97757}
.pvplab-moves i{display:block;padding:5px 7px 6px;font-style:normal;font-family:var(--f-num);
  font-size:9.5px;line-height:1.4;color:var(--muted);border-top:1px solid var(--bd1)}
.pvppage.land .pvplab{position:absolute;left:12px;top:12px;z-index:12;width:min(60%,340px);margin:0;padding:0}
.pvppage.land .pvplab-b{background:rgba(255,255,255,.86);backdrop-filter:blur(3px)}
.pvppage.land .pvplab-moves{background:rgba(255,255,255,.92);backdrop-filter:blur(4px)}

/* the free special a fast answer bought, announced where the thumbs are */
.pvpfreesp{max-width:520px;margin:6px auto 0;padding:4px 10px;border-radius:20px;text-align:center;
  background:linear-gradient(90deg,#ffd23f,#3ddc84);color:#0b1220;
  font-family:var(--f-app);font-size:9.5px;font-weight:800;letter-spacing:.05em;
  animation:pvpfreesp .9s ease-in-out infinite alternate}
@keyframes pvpfreesp{from{opacity:.8}to{opacity:1}}
.pvpopts{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:520px;margin:12px auto 0;padding:0 13px}
.pvpopt{padding:14px 8px;border-radius:13px;border:1px solid var(--bd1);background:var(--card);font-family:var(--f-app);font-size:15px;font-weight:700;color:var(--text);cursor:pointer}
.pvpopt:active{transform:scale(.97)}
.pvpopt.culled{opacity:.25;text-decoration:line-through}
.pvpopt.right{border-color:#2fa87a;background:#2fa87a1a;color:#17805a}
/* ── the action phase ── */
.pvpwave{max-width:520px;margin:12px auto 0;height:7px;border-radius:20px;background:var(--card2);border:1px solid var(--bd1);overflow:hidden}
.pvpwave i{display:block;height:100%;background:linear-gradient(90deg,#ffd23f,#d97757);transition:width .1s linear}
.pvpwave-l{max-width:520px;margin:4px auto 0;text-align:center;font-family:var(--f-num);font-size:9.5px;color:var(--muted)}
/* ── the pad ── left thumb walks, right thumb fights. Same buttons in both
   orientations; only where they sit changes. */
.pvppad{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;max-width:520px;margin:11px auto 0;padding:0 13px}
.pvppad-l{display:flex;gap:7px}
/* five buttons: ranged pair on top, the two melee together underneath where
   the thumb rests, and the rocket across the bottom */
.pvppad-r{display:grid;grid-template-columns:repeat(2,1fr);gap:7px}
.pvppad-r .pvpact.rocket{grid-column:span 2;width:auto}
.pvpdir,.pvpact{display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid var(--bd1);background:var(--card);cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none;color:var(--text)}
.pvpdir{width:52px;height:52px;border-radius:14px;font-size:19px;line-height:1}
.pvpdir:active{transform:scale(.93);background:var(--card2)}
.pvpdir.grd{border-color:#3d86c655;color:#2b6ca8}
.pvpdir.grd.on{background:#3d86c61f;border-color:#3d86c6;box-shadow:0 0 0 2px #3d86c644}
.pvpact{width:62px;height:52px;border-radius:14px;gap:1px}
.pvpact:active{transform:scale(.93);filter:brightness(1.06)}
.pvpact b{font-size:17px;line-height:1}
.pvpact i{font-style:normal;font-family:var(--f-app);font-size:8.5px;font-weight:700;letter-spacing:.4px;opacity:.9}
.pvpact.fire{border-color:#3d86c666;color:#2b6ca8}
.pvpact.punch{background:linear-gradient(135deg,#e2865f,#d05f43);border-color:transparent;color:#fff;box-shadow:0 6px 16px -10px #d97757}
.pvpact.rocket{border-color:#d9775777;color:#b4522f}
.pvpact.jump{border-color:#3ddc8477;color:#1f8a5b}
.pvpact.kick{background:linear-gradient(135deg,#c9a227,#a8791b);border-color:transparent;color:#fff;box-shadow:0 6px 16px -10px #c9a227}
/* Adventure's overdrive. It lives on the pad rather than appearing there
   when it charges: a button that materialises mid-fight shoves every other
   button out from under a thumb already reaching for one. */
.pvpact.ult{background:linear-gradient(135deg,#fff0c2,#ffd23f);border-color:transparent;color:#7a4a06;box-shadow:0 6px 18px -10px #ffd23f;animation:pvpOdPulse 1s ease-in-out infinite}
.pvpact.ult b{color:#7a4a06}
.pvpact.ult.cool{background:var(--card);border-color:var(--bd1);color:var(--muted);box-shadow:none;animation:none;opacity:.55}
.pvpact.ult.cool b{color:var(--muted)}
@keyframes pvpOdPulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.14)}}
.pvpact:disabled,.pvpdir:disabled{cursor:default}
.pvpact.cool,.pvpdir.cool{opacity:.42;filter:saturate(.4)}

/* ── landscape: the arena takes the whole screen and the pad floats on it ── */
.pvppage.land{position:fixed;inset:0;z-index:60;min-height:0;padding:0;background:var(--bg);overflow:hidden}
/* in landscape the header and the quiz sit ON the stage, which is now a night
   arena — so both flip to light-on-dark. In portrait they sit on the page
   below it and keep the page's own colours. */
.pvppage.land .pvphdr{position:absolute;top:0;left:0;right:0;z-index:8;background:linear-gradient(180deg,rgba(6,9,18,.86),rgba(6,9,18,0));border:none;padding:7px 12px}
.pvppage.land .pvphdr-t,.pvppage.land .pvpscore{color:#e8eefc;text-shadow:0 1px 4px #000}
.pvppage.land .pvpback{background:rgba(255,255,255,.14);border-color:#ffffff2e;color:#eef3ff}
.pvppage.land .pvpq{color:#f2f6ff;text-shadow:0 2px 10px #000,0 0 22px #000}
.pvppage.land .pvpuntimed{color:#b8c8e4;text-shadow:0 1px 5px #000}
.pvppage.land .pvpsk{background:rgba(255,255,255,.9)}
.pvppage.land .pvpstage{position:absolute;inset:0;max-width:none;margin:0;height:100%;border-radius:0;border:none}
/* the floor line the fighters stand on. Full screen means the thumb pads own
   the bottom of the stage, so the figures step up off it rather than standing
   behind the buttons. */
.pvppage.land{--pvpfloor:88px}
/* landscape stands the fighters ON the floor plane and clear of the thumb
   pads: at 70% of a 412px-tall phone their legs ran behind the buttons */
.pvppage.land .pvpfighter{height:58%}
.pvppage.land .pvpfighter svg.ca{height:100%}
.pvppage.land .pvpfighter::before{bottom:-7px;width:96px;height:22px}
.pvppage.land .pvphps{padding:30px 14px 0}
/* the wave clock reads under the health bars, not across the fighters — and
   not across the ROUND CLOCK either, which is what 56px did: the timer bar
   landed straight on top of the "R1" label sitting under the countdown. */
.pvppage.land .pvpwave{position:absolute;left:50%;transform:translateX(-50%);top:72px;width:min(46%,300px);max-width:none;margin:0;z-index:8}
.pvppage.land .pvpwave-l{position:absolute;left:50%;transform:translateX(-50%);top:82px;margin:0;z-index:8}
.pvppage.land .pvppad{position:absolute;left:0;right:0;bottom:0;max-width:none;margin:0;padding:0 16px 14px;z-index:9;pointer-events:none}
.pvppage.land .pvppad-l,.pvppage.land .pvppad-r{pointer-events:auto}
.pvppage.land .pvpdir{width:58px;height:58px;background:rgba(255,255,255,.82);backdrop-filter:blur(3px)}
.pvppage.land .pvpact{width:66px;height:56px;background:rgba(255,255,255,.82);backdrop-filter:blur(3px)}
.pvppage.land .pvppad-r{grid-template-columns:repeat(3,1fr)}
.pvppage.land .pvppad-r .pvpact.rocket{grid-column:auto}
.pvppage.land .pvpact.punch{background:linear-gradient(135deg,#e2865fee,#d05f43ee)}
.pvppage.land .pvpact.kick{background:linear-gradient(135deg,#c9a227ee,#a8791bee)}
/* the quiz takes the middle of the screen when it interrupts */
/* ── the question has to WIN against the backdrop ──
   A text-shadow is enough over a flat plate and hopeless over a lit city: at
   full screen the question was sitting on top of ten thousand windows and
   simply disappeared into them. It gets a real panel — dark, blurred and
   bordered — so it reads at a glance no matter what is behind it. */
.pvppage.land .pvpuntimed{position:absolute;left:50%;transform:translateX(-50%);top:29%;z-index:10;margin:0;
  width:max-content;max-width:86%;padding:5px 15px;border-radius:999px;
  background:rgba(4,8,18,.74);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);
  border:1px solid #ffffff24;color:#cfe0ff;text-shadow:none}
.pvppage.land .pvpq{position:absolute;left:50%;transform:translateX(-50%);top:35.5%;z-index:10;margin:0;
  width:max-content;max-width:88%;padding:13px 24px;border-radius:18px;
  background:linear-gradient(180deg,rgba(7,11,24,.93),rgba(3,6,14,.96));
  backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px);
  border:1px solid #ffffff2b;box-shadow:0 16px 40px -14px #000,0 0 0 1px rgba(0,0,0,.55);
  font-size:20px;color:#fff;text-shadow:0 2px 6px #000}
.pvppage.land .pvpopts{position:absolute;left:0;right:0;bottom:14px;z-index:11;margin:0;max-width:none;grid-template-columns:repeat(4,1fr);padding:0 14px}
.pvppage.land .pvpopt{padding:12px 6px;background:rgba(255,255,255,.94)}
/* the shot clock and the keyboard take the same over-the-stage treatment the
   question and the option row already had — a quiz element that stays in the
   portrait flow while everything around it goes absolute lands behind the
   fighters, which is exactly where it cannot be read */
.pvppage.land .pvpshot{position:absolute;left:50%;transform:translateX(-50%);top:24.5%;z-index:11;margin:0;width:min(46%,260px)}
.pvppage.land .pvpshot-l{position:absolute;left:50%;transform:translateX(-50%);top:20.5%;z-index:11;margin:0;
  width:max-content;max-width:86%;padding:3px 12px;border-radius:999px;
  background:rgba(4,8,18,.74);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1px solid #ffffff24}
.pvppage.land .pvpkeys{position:absolute;left:14px;right:14px;bottom:12px;z-index:11;margin:0;width:auto;max-width:none;height:86px}
.pvppage.land .pvpfreesp{position:absolute;left:50%;transform:translateX(-50%);top:15.5%;z-index:11;margin:0;width:max-content;max-width:86%}
/* skills sit between the two thumbs, where nothing else is competing */
.pvppage.land .pvpskills{position:absolute;left:50%;transform:translateX(-50%);bottom:14px;z-index:9;width:min(42%,260px);max-width:none;margin:0;padding:0}
.pvppage.land .pvpskbtns{grid-template-columns:1fr 1fr;gap:6px;margin-top:5px}
.pvppage.land .pvpskbtn{padding:5px 4px;background:rgba(255,255,255,.8)}
.pvppage.land .pvpskbtn-ic{width:19px;height:19px}
.pvppage.land .pvpskbtn b{font-size:9.5px}
.pvppage.land .pvpskbtn i{display:none}
@media (orientation:landscape) and (max-height:520px){
  .pvppage.land .pvpfighter{height:52%}
  .pvppage.land .pvpq{font-size:16px;top:33%;padding:10px 18px}
  .pvppage.land .pvpuntimed{top:26%}
  .pvppage.land .pvpshot{top:22%}
  .pvppage.land .pvpshot-l{top:17.5%}
  .pvppage.land .pvpkeys{height:74px}
}
/* the fighter braces while guarding */
.pvpfighter.guard{filter:drop-shadow(0 0 10px #5ce1ff)}
/* combo counter: it pops on every increment because the key changes */
.pvpcombo{position:absolute;left:50%;top:32%;transform:translateX(-50%);z-index:5;display:flex;flex-direction:column;align-items:center;pointer-events:none;animation:pvpcb .32s cubic-bezier(.34,1.6,.5,1)}
.pvpcombo b{font-family:var(--f-app);font-size:30px;font-weight:800;color:#ffb489;line-height:1;
  text-shadow:0 0 18px #d97757,0 2px 6px #000,0 0 3px #000,2px 0 3px #000,-2px 0 3px #000,0 -2px 3px #000}
.pvpcombo i{font-family:var(--f-app);font-style:normal;font-size:9px;letter-spacing:2px;color:#ffd0b6;text-shadow:0 0 10px #d97757,0 1px 3px #000}
@keyframes pvpcb{0%{transform:translateX(-50%) scale(1.7);opacity:.4}100%{transform:translateX(-50%) scale(1);opacity:1}}
.pvpbanner{position:absolute;left:0;right:0;top:44%;z-index:6;text-align:center;font-family:var(--f-app);font-size:20px;font-weight:800;color:#ffd6a8;text-shadow:0 0 22px #d97757,0 0 6px #ff9a4c,0 2px 8px #000;pointer-events:none;animation:pvpbn .45s cubic-bezier(.34,1.5,.5,1)}
@keyframes pvpbn{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.08);opacity:1}100%{transform:scale(1);opacity:1}}
/* overdrive lights the whole arena */
.pvpstage.od{box-shadow:inset 0 0 0 2px #ffd23f,0 0 24px -6px #ffd23f}
.pvpstage.od::after{content:"";position:absolute;inset:0;z-index:5;pointer-events:none;background:radial-gradient(120% 90% at 50% 50%,rgba(255,210,63,0) 40%,rgba(255,210,63,.28) 100%);animation:pvpod .5s ease-in-out infinite alternate}
@keyframes pvpod{from{opacity:.5}to{opacity:1}}
/* comeback: a slow red pulse at the frame edge says "still in this" without
   covering the fight the way a banner would if it never went away */
.pvpstage.comeback{box-shadow:inset 0 0 0 2px #ff4d6a,0 0 30px -8px #ff4d6a}
.pvpstage.comeback::before{content:"";position:absolute;inset:0;z-index:4;pointer-events:none;background:radial-gradient(120% 90% at 50% 100%,rgba(255,45,85,.22),rgba(255,45,85,0) 62%);animation:pvpcomeback 1.1s ease-in-out infinite}
@keyframes pvpcomeback{0%,100%{opacity:.55}50%{opacity:1}}
/* sudden death: gold hazard striping, because the next hit ends everything */
.pvpstage.sudden{box-shadow:inset 0 0 0 2px #ffd23f,0 0 30px -6px #ff2d55}
.pvpsuddenbar{max-width:520px;margin:12px auto 0;padding:6px 10px;border-radius:20px;text-align:center;
  background:linear-gradient(90deg,#ff2d55,#ffd23f);color:#1a0d06;font-family:var(--f-app);font-size:11px;font-weight:800;letter-spacing:.06em;
  animation:pvpsuddenpulse 1s ease-in-out infinite}
@keyframes pvpsuddenpulse{0%,100%{opacity:.86;transform:scale(1)}50%{opacity:1;transform:scale(1.02)}}
/* the opponent's super gauge, under its health bar — thin, and it burns when
   it is full, because that is the moment the player has to react to */
.pvpbotgauge{height:3px;margin-top:3px;border-radius:2px;background:#ffffff1f;overflow:hidden}
.pvpbotgauge i{display:block;height:100%;border-radius:2px;background:#ff7a3c;transition:width .2s linear}
.pvpbotgauge.full i{background:linear-gradient(90deg,#ff2d55,#ffd23f);animation:pvpbotgfull .45s ease-in-out infinite alternate}
@keyframes pvpbotgfull{from{opacity:.6}to{opacity:1}}

/* ══════════ round two: hitstop, the corner, the guard meter ══════════ */

/* HITSTOP. The frame the blow lands, the whole stage holds: a hard punch of
   brightness and a shove in the direction the hit was travelling, then it is
   gone. It is over in a tenth of a second and it is the single thing players
   feel most. The transition is deliberately absent — a hitstop that eases is
   not a hitstop. */
/* the weekly boss wears its rule on the lobby card, in the warning colour */
.pvpbossrule{display:block;margin:3px 0 1px;font-style:normal;font-family:var(--f-num);
  font-size:9.5px;line-height:1.35;letter-spacing:.2px;color:#d97757}

.pvpstage.hitstop{filter:brightness(1.22) contrast(1.08)}
.pvpstage.hitstop.hs-r{transform:translateX(3px)}
.pvpstage.hitstop.hs-l{transform:translateX(-3px)}
@media (prefers-reduced-motion:reduce){
  .pvpstage.hitstop.hs-r,.pvpstage.hitstop.hs-l{transform:none}
}

/* THE CORNER. The wall the trapped fighter is pinned against lights up on
   their side only, so which of you is in trouble is readable at a glance.
   These are real elements, not pseudo-elements: .pvpstage::after is already
   the floor and ::before is already the vignette, and quietly replacing
   either of them would delete the stage to draw a wall on it. */
.pvpwall{position:absolute;top:0;bottom:0;width:34px;z-index:4;pointer-events:none;opacity:0;transition:opacity .18s ease}
.pvpwall.l{left:0;background:linear-gradient(90deg,rgba(255,45,85,.5),rgba(255,45,85,0))}
.pvpwall.r{right:0;background:linear-gradient(270deg,rgba(255,210,63,.5),rgba(255,210,63,0))}
.pvpstage.cornerme .pvpwall.l,.pvpstage.cornerop .pvpwall.r{opacity:1;animation:pvpcornerpulse .9s ease-in-out infinite}
@keyframes pvpcornerpulse{0%,100%{opacity:.55}50%{opacity:1}}

/* THE STAGGER. Three seconds with the guard gone. The stage runs a red bias
   the whole time so the player knows the window is still open without having
   to watch a number. */
.pvpstage.staggered{box-shadow:inset 0 0 0 2px #ff2d55aa,inset 0 0 60px -10px #000}
.pvpstagger{position:absolute;left:50%;top:-14px;transform:translateX(-50%);z-index:6;
  font-family:var(--f-app);font-size:15px;font-weight:900;color:#ff2d55;
  text-shadow:0 0 10px #ff2d55,0 2px 4px #000;animation:pvpstaggershake .32s linear infinite}
@keyframes pvpstaggershake{0%,100%{transform:translateX(-50%) rotate(-9deg)}50%{transform:translateX(-52%) rotate(9deg)}}

/* THE GUARD METER, worn by the button it belongs to. */
.pvpdir.grd{position:relative;overflow:hidden}
.pvpgmtr{position:absolute;left:6px;right:6px;bottom:5px;height:3px;border-radius:2px;background:#3d86c633;overflow:hidden}
.pvpgmtr i{display:block;height:100%;border-radius:2px;background:#3d86c6;transition:width .18s linear}
.pvpdir.grd.spent{border-color:#ff2d5566;color:#ff2d55;opacity:.72}
.pvpdir.grd.spent .pvpgmtr i{background:#ff2d55}

/* ══════════ the stage knows which round it is ══════════
   Round 1 is the room as designed. Round 2 drops the light and closes the
   walls in. The decider burns — if a match has come this far it should not
   look like the round that opened it. */
.pvpstage.r2{filter:saturate(1.12) brightness(.92);border-color:#ffffff2e}
.pvpstage.r3{filter:saturate(1.3) brightness(.88) hue-rotate(-8deg);border-color:#ff4d6a4d;
  box-shadow:inset 0 0 60px -10px #000,inset 0 -40px 60px -40px #ff2d5566}
/* the decider gets a crowd: a slow warm wash rising off the floor, which is
   the cheapest way to make a room sound louder without a sound */
.pvpstage.r3 .pvpwall{opacity:.4}

/* the finisher hold: the loser desaturates and drops back, the winner gets
   the light — a beat of stillness before the result screen instead of the
   fight just quietly ending */
.pvpstage.finisher .pvpfighter{transition:filter .5s ease,opacity .5s ease}
.pvpstage.finisher .pvpfighter-in{transition:transform .5s ease}
.pvpstage.finisher.win .pvpfighter.op{filter:grayscale(.7) brightness(.55)}
.pvpstage.finisher.win .pvpfighter.me{filter:drop-shadow(0 0 22px #ffd23f) brightness(1.12)}
.pvpstage.finisher.win .pvpfighter.me .pvpfighter-in{transform:scale(1.06)}
.pvpstage.finisher.lose .pvpfighter.me{filter:grayscale(.7) brightness(.55)}
.pvpstage.finisher.lose .pvpfighter.op{filter:drop-shadow(0 0 22px #ff4d6a) brightness(1.12)}
.pvpstage.finisher.lose .pvpfighter.op .pvpfighter-in{transform:scale(1.06)}
/* ── the announcer ──
   Every call the cabinet makes, in the one place the eye is already looking.
   Each kind gets its own colour so ROUND 2 and K.O. never read the same. */
.pvpann{position:absolute;left:0;right:0;top:34%;z-index:9;text-align:center;pointer-events:none;
  display:flex;flex-direction:column;align-items:center;gap:4px;animation:pvpannIn .4s cubic-bezier(.2,1.5,.4,1)}
.pvpann b{font-family:var(--f-app);font-size:38px;font-weight:900;letter-spacing:.04em;line-height:1;
  color:#fff;text-shadow:0 0 26px currentColor,0 3px 10px #000,0 0 4px #000}
.pvpann i{font-family:var(--f-app);font-style:normal;font-size:12.5px;font-weight:700;color:#e9f1ff;text-shadow:0 2px 6px #000}
.pvpann.round b{color:#7fd7ff}
.pvpann.fight b{color:#ffd23f;font-size:46px;animation:pvpannPunch .45s cubic-bezier(.2,1.6,.4,1)}
.pvpann.ko b{color:#ff4d6a;font-size:48px}
.pvpann.perfect b{color:#ffd23f;font-size:44px}
.pvpann.win b{color:#3ddc84}
.pvpann.lose b{color:#8899aa}
@keyframes pvpannIn{0%{transform:scale(1.9);opacity:0}55%{opacity:1}100%{transform:scale(1);opacity:1}}
@keyframes pvpannPunch{0%{transform:scale(2.6) rotate(-6deg);opacity:0}60%{opacity:1}100%{transform:scale(1) rotate(0);opacity:1}}
/* the bot's wind-up, and its guard — both have to be readable at a glance or
   blocking and punishing are guesswork */
.pvpfighter.tell{filter:drop-shadow(0 0 14px #ffd23f) brightness(1.12)}
.pvptell{position:absolute;top:-6px;left:50%;transform:translateX(-50%);z-index:6;
  font-family:var(--f-app);font-size:26px;font-weight:900;color:#ffd23f;
  text-shadow:0 0 14px #ff9a3c,0 2px 6px #000;animation:pvptellPulse .3s ease-in-out infinite alternate}
@keyframes pvptellPulse{from{transform:translateX(-50%) scale(.9)}to{transform:translateX(-50%) scale(1.15)}}
.pvpguardic{position:absolute;top:14%;left:50%;transform:translateX(-50%);z-index:6;font-size:19px;filter:drop-shadow(0 0 8px #5ce1ff)}
.pvpdizzy{position:absolute;top:-4px;left:50%;transform:translateX(-50%);z-index:6;font-size:15px;letter-spacing:2px;color:#ffd23f;
  text-shadow:0 0 12px #ffd23f;animation:pvpdizzySpin 1.1s linear infinite}
@keyframes pvpdizzySpin{from{transform:translateX(-50%) rotate(0)}to{transform:translateX(-50%) rotate(360deg)}}
/* training-mode input read-out */
.pvpinputs{display:flex;justify-content:center;gap:5px;max-width:520px;margin:7px auto 0}
.pvpinputs span{display:grid;place-items:center;width:22px;height:22px;border-radius:7px;
  background:rgba(8,12,22,.72);border:1px solid #ffffff2e;color:#7fd7ff;font-size:11px;
  animation:pvpinIn .16s ease}
@keyframes pvpinIn{from{transform:scale(.6);opacity:0}to{transform:scale(1);opacity:1}}
.pvpko{position:absolute;left:0;right:0;top:38%;z-index:7;text-align:center;pointer-events:none}
.pvpko b{display:inline-block;font-family:var(--f-app);font-size:44px;font-weight:900;letter-spacing:.04em;
  color:#fff;text-shadow:0 0 30px #ffd23f,0 0 10px #ff9a4c,0 3px 10px #000;animation:pvpkoZoom .6s cubic-bezier(.2,1.4,.4,1)}
@keyframes pvpkoZoom{0%{transform:scale(2.6);opacity:0}55%{opacity:1}100%{transform:scale(1);opacity:1}}
/* the one-time guard tutorial: dead centre, dismiss-anywhere, gone for good
   the moment it has been seen once */
.pvptut{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(4,8,16,.55);backdrop-filter:blur(2px);cursor:pointer;animation:pvptutIn .25s ease}
@keyframes pvptutIn{from{opacity:0}to{opacity:1}}
.pvptut-card{max-width:280px;padding:18px 20px;border-radius:16px;background:var(--card);border:1px solid var(--bd1);box-shadow:0 20px 50px -18px #000;text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px}
.pvptut-card .pvptut-ic{font-size:30px;line-height:1}
.pvptut-card b{font-family:var(--f-app);font-size:14.5px;font-weight:700;color:var(--text)}
.pvptut-card i{font-style:normal;font-size:11px;color:var(--muted)}
@media (prefers-reduced-motion:reduce){.pvpcombo,.pvpbanner{animation:none}.pvpstage.od::after{animation:none}.pvpstage.comeback::before{animation:none}.pvpsuddenbar{animation:none}.pvpko b{animation:none}.pvptut{animation:none}}
.pvpskills{max-width:520px;margin:14px auto 0;padding:0 13px}
.pvpgauge{height:7px;border-radius:20px;background:var(--card2);border:1px solid var(--bd1);overflow:hidden}
.pvpgauge i{display:block;height:100%;transition:width .3s}
.pvpskbtns{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.pvpskbtn{display:flex;flex-direction:column;align-items:center;gap:3px;padding:9px 6px;border-radius:13px;border:1px solid var(--bd1);background:var(--card2);cursor:not-allowed;opacity:.6}
.pvpskbtn.on{cursor:pointer;opacity:1;background:var(--card);border-color:color-mix(in srgb,var(--cc) 50%,transparent);box-shadow:0 0 0 1px color-mix(in srgb,var(--cc) 22%,transparent)}
.pvpskbtn.ult.on{border-color:#ffd23f;box-shadow:0 0 0 1px #ffd23f55}
.pvpskbtn-ic{display:block;width:26px;height:26px}
.pvpskbtn-ic svg{display:block;width:100%;height:100%}
.pvpskbtn b{font-family:var(--f-app);font-size:11.5px;font-weight:700;color:var(--text);text-align:center;line-height:1.2}
.pvpskbtn i{font-style:normal;font-size:9px;line-height:1.3;color:var(--muted);text-align:center}
.pvpres{padding:16px 13px;border-radius:16px;background:var(--card);border:1px solid var(--bd1);text-align:center}
.pvpres.win{border-color:#ffd23f88;box-shadow:0 0 0 1px #ffd23f33}
.pvpres-stage{height:210px;display:flex;align-items:center;justify-content:center}
.pvpres-stage svg.ca{display:block;height:206px;width:auto}
.pvpres-score{font-family:var(--f-app);font-size:30px;font-weight:800;color:#d97757}
.pvpres-line{font-family:var(--f-app);font-style:italic;font-size:12.5px;color:var(--muted);margin-top:2px}
/* the round score, read the way a cabinet prints it */
.pvpres-rounds{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:6px}
.pvpres-rounds span{font-family:var(--f-app);font-size:22px;font-weight:900;color:var(--muted);min-width:20px}
.pvpres-rounds span.on{color:#ffd23f;text-shadow:0 0 14px #ffd23f66}
.pvpres-rounds em{font-style:normal;font-family:var(--f-num);font-size:9px;letter-spacing:.12em;color:var(--muted)}
.pvpres-sub{font-size:11px;color:var(--muted);margin-top:4px}
.pvpres-flawless{margin-top:9px;display:inline-block;padding:4px 12px;border-radius:20px;font-family:var(--f-app);font-size:10.5px;font-weight:800;letter-spacing:.03em;
  color:#1a1206;background:linear-gradient(90deg,#ffd23f,#ff9a4c);box-shadow:0 4px 14px -4px #d9775788}
.pvpres-rew{display:flex;justify-content:center;gap:12px;margin-top:10px;font-family:var(--f-num);font-size:12px;color:var(--text)}
.pvpres-rank{margin-top:9px;font-family:var(--f-app);font-size:13px;font-weight:700;color:var(--cc)}
.pvpbig{width:100%;margin-top:11px;padding:13px 10px;border:none;border-radius:13px;background:linear-gradient(135deg,#e2865f,#d05f43);color:#fff;font-family:var(--f-app);font-size:14px;font-weight:700;cursor:pointer}
.pvpres-btns{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px}
.pvpghost{padding:12px 8px;border-radius:12px;border:1px solid var(--bd1);background:var(--card);font-family:var(--f-app);font-size:13px;font-weight:700;color:var(--text);cursor:pointer}
@media (max-width:360px){.pvpstage{height:232px}.pvpfighter{height:168px}.pvpfighter svg.ca{height:166px}.pvpq{font-size:14px}}
.battlecard-soon.as-btn{display:block;width:100%;text-align:left;cursor:pointer;border:1px solid color-mix(in srgb,#d97757 34%,transparent);background:#d9775712;color:#b4522f;border-radius:11px;padding:9px 11px;font-family:inherit;line-height:1.45}
.battlecard-soon.as-btn:hover{background:#d9775720}
.mdv{max-width:440px!important;width:calc(100% - 22px);max-height:93vh!important;display:flex;flex-direction:column;overflow:hidden;background:var(--card)!important;border-color:var(--bd1)!important;box-shadow:0 24px 60px -20px rgba(20,30,60,.45)!important}
.mdv-hdr{display:flex;align-items:center;gap:9px;padding:11px 13px;border-bottom:1px solid var(--bd1);flex-shrink:0}
.mdv-ttl{display:flex;align-items:baseline;gap:7px;margin-right:auto;font-family:var(--f-app);font-size:17px;font-weight:700;color:var(--text)}
.mdv-ttl b{font-family:var(--f-app);font-size:9.5px;font-weight:700;color:#d97757}
.mdv-cls{display:inline-flex;align-items:center;gap:5px;padding:3px 9px 3px 4px;border-radius:20px;background:color-mix(in srgb,var(--cc) 12%,transparent);border:1px solid color-mix(in srgb,var(--cc) 42%,transparent);color:var(--cc);font-family:var(--f-app);font-size:11px;font-weight:700;white-space:nowrap}
.mdv-cls-ic{display:block;width:16px;height:16px;flex:none}
.mdv-cls-ic svg{display:block;width:100%;height:100%}
.mdv-body{flex:1;overflow-y:auto;padding:12px 14px 4px}
.mdv-stage{position:relative;height:clamp(290px,46vh,372px);border-radius:14px;background:linear-gradient(178deg,#ffffff 0%,#f6f8fc 52%,#e9edf4 100%);border:1px solid var(--bd1);display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:inset 0 -26px 32px -28px rgba(20,30,60,.2)}
.mdv-stage>svg{display:block;height:calc(100% - 14px);width:auto;filter:drop-shadow(0 10px 12px rgba(20,30,60,.24))}
.mdv-drag{position:absolute;inset:0;z-index:2;touch-action:pan-y;cursor:grab;outline:none}
.mdv-drag:active{cursor:grabbing}
.mdv-turn{z-index:3}
.mdv-sub{margin:9px 2px 2px;font-size:12px;color:var(--muted)}
.mdv-sec{margin-top:14px;padding-top:12px;border-top:1px solid var(--bd1)}
.mdv-sec-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:9px;font-family:var(--f-app);font-size:12.5px;font-weight:700;color:var(--text)}
.mdv-sec-h b{font-family:var(--f-app);font-size:12px;color:#d97757}
.mdv-pros{display:flex;flex-wrap:wrap;gap:5px;margin-top:10px}
.mdv-pro,.mdv-con{padding:2.5px 9px;border-radius:20px;font-family:var(--f-app);font-size:10.5px;font-weight:700}
.mdv-pro{background:#1f9d6b18;border:1px solid #1f9d6b55;color:#17805a}
.mdv-con{background:#d0554518;border:1px solid #d0554555;color:#b4452f}
.mdv-fair{margin-top:8px;font-size:9.5px;line-height:1.45;color:var(--muted)}
.mdv-skill{display:flex;gap:9px;align-items:flex-start;padding:9px 0;border-top:1px dashed var(--bd1)}
.mdv-skill:first-of-type{border-top:none}
.mdv-skill-ic{display:block;width:32px;height:32px;flex:none;margin-top:1px}
.mdv-skill-ic svg{display:block;width:100%;height:100%}
.mdv-skill-b{display:flex;flex-direction:column;gap:2px;min-width:0}
.mdv-skill-n{font-family:var(--f-app);font-size:12.5px;font-weight:700;color:var(--text);display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.mdv-skill-n i{font-style:normal;padding:1px 6px;border-radius:20px;font-size:8.5px;letter-spacing:.4px;background:#14141310;color:var(--muted)}
.mdv-skill.t-active .mdv-skill-n i{background:#3d86c61f;color:#2b6ca8}
.mdv-skill.t-ultimate .mdv-skill-n i{background:#d9775722;color:#c0603f}
.mdv-skill-d{font-size:11px;line-height:1.45;color:var(--muted)}
.mdv-foot{padding:10px 14px 13px;border-top:1px solid var(--bd1);flex-shrink:0}
.mdv-buy{width:100%;padding:13px 10px;border:none;border-radius:12px;background:linear-gradient(135deg,#e2865f,#d05f43);color:#fff;font-family:var(--f-app);font-size:14px;font-weight:700;letter-spacing:.3px;cursor:pointer;box-shadow:0 6px 20px -8px #d97757}
.mdv-buy:hover{filter:brightness(1.06)}
.mdv-buy.poor{background:var(--card2);color:var(--muted);border:1px solid var(--bd1);box-shadow:none;cursor:not-allowed}
.mdv-buy.on{background:#00a6bd1a;color:#00879b;border:1px solid #00a6bd66;box-shadow:none;cursor:default}
.battlecard-skills{margin-top:9px;padding-top:4px;border-top:1px solid var(--bd1)}
.mdlpick-spn{font-size:11px;color:var(--muted)}
.shopitem-cls{font-family:var(--f-app);font-size:8.5px;font-weight:700;letter-spacing:.3px;padding:1px 7px;border-radius:20px;background:color-mix(in srgb,var(--cc) 14%,transparent);border:1px solid color-mix(in srgb,var(--cc) 40%,transparent);color:var(--cc)}
/* ── combat profile ──
   Four bars, semantic colours, tabular figures. The bars are a comparison tool
   before they are decoration: on the shop shelf they run compact and unlabelled
   so twenty chassis can be read down a column at a glance. */
.statbars{display:flex;flex-direction:column;gap:4px;width:100%}
.statrow{display:flex;align-items:center;gap:7px}
.statlbl{flex:none;width:56px;font-family:var(--f-app);font-size:9.5px;font-weight:700;letter-spacing:.4px;color:var(--muted)}
.stattrack{flex:1;height:7px;border-radius:20px;background:#14141310;overflow:hidden}
.stattrack i{display:block;height:100%;border-radius:20px;transition:width .3s ease}
.statval{flex:none;width:18px;text-align:right;font-family:var(--f-app);font-size:9.5px;color:var(--text);font-variant-numeric:tabular-nums}
.statbars.compact{gap:2.5px;margin:3px 0 1px}
.statbars.compact .stattrack{height:4px}
.battlecard{margin-top:10px;padding:11px 12px 10px;border-radius:12px;background:var(--card2);border:1px solid var(--bd1)}
.battlecard-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-family:var(--f-app);font-size:12px;font-weight:700;color:var(--text)}
.battlecard-t{font-family:var(--f-app);font-size:13px;color:#d97757}
.battlecard-sp{display:flex;align-items:center;gap:7px;margin-top:9px;padding-top:8px;border-top:1px solid var(--bd1);font-size:11px;color:var(--text)}
.battlecard-sp b{font-family:var(--f-app);font-size:9.5px;font-weight:700;letter-spacing:.4px;color:var(--muted)}
.battlecard-soon{margin-top:7px;font-size:10px;line-height:1.45;color:var(--muted)}
.mdlpick-stats{margin-top:4px;padding:10px 2px 0;border-top:1px solid var(--bd1)}
.mdlpick-sp{display:flex;gap:7px;align-items:center;margin-top:9px;font-size:11px;color:var(--text)}
.mdlpick-sp b{font-family:var(--f-app);font-size:9.5px;font-weight:700;letter-spacing:.4px;color:var(--muted)}
.mdlpick-fair{margin-top:6px;font-size:9.5px;line-height:1.4;color:var(--muted)}
.shopitem-sp{font-family:var(--f-app);font-size:9px;font-weight:700;color:#8a86e0;text-align:center;line-height:1.2}
.shop-full .shopitem-sp{color:#7b6fd0}
.shop-full .stattrack{background:#14141312}
/* ── the one-time chassis choice ──
   Light, like the shop it shares a catalogue with: a black grid of cards inside
   a warm off-white app reads as a different product, and the drawn heads have
   plenty of contrast of their own without a dark ground to sit on. */
.mdlpick-ov{align-items:center;justify-content:center}
.mdlpick{max-width:430px!important;width:calc(100% - 24px);max-height:92vh!important;display:flex;flex-direction:column;overflow:hidden;background:var(--card)!important;border-color:var(--bd1)!important;box-shadow:0 24px 60px -20px rgba(20,30,60,.45)!important}
.mdlpick-hdr{padding:14px 16px 10px;border-bottom:1px solid var(--bd1);flex-shrink:0}
.mdlpick-ttl{font-family:var(--f-app);font-size:15px;font-weight:700;color:#d97757}
.mdlpick-sub{margin-top:5px;font-size:11.5px;line-height:1.45;color:var(--muted)}
.mdlpick-body{flex:1;overflow-y:auto;padding:12px 14px}
.mdlpick-stage{height:250px;border-radius:14px;background:linear-gradient(178deg,#ffffff 0%,#f6f8fc 52%,#e9edf4 100%);border:1px solid var(--bd1);display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:inset 0 -24px 30px -26px rgba(20,30,60,.18)}
.mdlpick-stage svg{display:block;height:238px;width:auto;filter:drop-shadow(0 8px 10px rgba(20,30,60,.22))}
.mdlpick-info{display:flex;align-items:baseline;gap:8px;padding:9px 2px 11px;flex-wrap:wrap}
.mdlpick-code{font-family:var(--f-app);font-size:10px;font-weight:700;color:#d97757}
.mdlpick-name{font-family:var(--f-app);font-size:17px;font-weight:700;color:var(--text)}
.mdlpick-cls{font-size:11px;color:var(--muted)}
.mdlpick-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}
.mdlpick-grid .char-model-nm{font-size:8.5px}
.mdlpick-foot{padding:11px 14px 14px;border-top:1px solid var(--bd1);flex-shrink:0}
.mdlpick-go{width:100%;padding:12px 10px;border:none;border-radius:12px;background:linear-gradient(135deg,#e2865f,#d05f43);color:#fff;font-family:var(--f-app);font-size:14px;font-weight:700;letter-spacing:.3px;cursor:pointer;box-shadow:0 6px 20px -8px #d97757}
.mdlpick-go:hover{filter:brightness(1.06)}
/* the tiles: light cards, same language as the shop shelf */
.mdlpick .char-model{background:var(--card2);border-color:var(--bd1)}
.mdlpick .char-model:hover{border-color:#d9775788}
.mdlpick .char-model.on{border-color:#d97757;box-shadow:0 0 0 1px #d9775755,0 4px 14px -6px #d97757;background:linear-gradient(170deg,#d9775714,var(--card2))}
.mdlpick .char-model-code{color:#a8a49a}
.mdlpick .char-model.on .char-model-code{color:#d97757}
.mdlpick .char-model-nm{color:var(--muted)}
.mdlpick .char-model.on .char-model-nm{color:var(--text)}
/* the spend/locked prompts inherit the same daylight */
.mdlask{max-width:340px!important;width:calc(100% - 40px);padding:20px 18px;text-align:center;background:var(--card)!important;border-color:var(--bd1)!important}
.mdlask-ttl{color:#d97757}
.mdlask-txt{color:var(--text)}
.mdlask-head{background:linear-gradient(178deg,#fff,#eef1f7);border-color:var(--bd1)}
.mdlask-no{border-color:var(--bd1);color:var(--muted)}
/* which chassis is running, stated on the character card */
.char-modelpill{display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:20px;font-family:var(--f-app);font-size:11px;font-weight:700;color:#00d3e6;background:#00f0ff14;border:1px solid #00f0ff44}
.char-modelpill b{font-family:var(--f-app);font-size:8.5px;color:#7f93b5}
/* a chassis in the shop sells itself with the head it actually is */
.mdlitem-head{display:block;width:100%;aspect-ratio:1/1.05;margin-bottom:2px}
.mdlitem-head[data-raid]{background:radial-gradient(ellipse at 50% 70%,#00618a,#10102d 63%,#260a31);border-radius:12px;box-shadow:inset 0 1px #00dfff,inset 0 -2px #ff1691;overflow:hidden}
.mdlitem-head svg{display:block;width:100%;height:100%}
.shopitem.mdlitem{padding:8px 5px 10px;display:grid;grid-template-rows:auto 17px 26px 18px auto 25px 16px;align-content:start;justify-items:center;gap:4px}
.shopitem.mdlitem>*{align-self:center;max-width:100%}
.mdlitem .shopitem-nm{line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mdlitem .shopitem-desc,.mdlitem .shopitem-sp{overflow:hidden}
.shopitem-desc{font-size:9px;line-height:1.25;color:#9fb1cc;text-align:center;padding:0 4px}
@media (max-width:380px){.mdlpick-stage{height:214px}.mdlpick-stage svg{height:204px}.mdlpick-grid{gap:3px}}
/* model bay: five chips, each showing the head it actually selects */
.char-models{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin:8px 0 2px}
.char-model{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px 2px 4px;background:linear-gradient(170deg,#101728,#070b14);border:1.5px solid #ffffff1f;border-radius:10px;cursor:pointer;transition:border-color .18s,box-shadow .18s,transform .18s;font-family:var(--f-app);overflow:hidden}
.char-model:hover{border-color:#00ccddaa;transform:translateY(-1px)}
.char-model.on{border-color:#00f0ff;box-shadow:0 0 0 1px #00f0ff55,0 4px 14px -6px #00f0ff,inset 0 0 18px #00f0ff22}
.char-model-thumb{display:block;width:100%;aspect-ratio:1/1.12;pointer-events:none}
.char-model-thumb svg{display:block;width:100%;height:100%}
.char-model-code{font-family:var(--f-app);font-size:7px;font-weight:700;letter-spacing:.08em;color:#6d86ad}
.char-model.on .char-model-code{color:#00f0ff}
.char-model-nm{font-size:9px;font-weight:700;line-height:1.05;color:#9fb1cc;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.char-model.on .char-model-nm{color:#eaf4ff}
.char-layer{font-size:36px;line-height:1;position:relative;z-index:1}

/* ── 3D AAA Character Scene ── */
/* ── the viewport ──
   A daylight studio, not a night club. The app is a warm off-white and a black
   box punched into the middle of a light card reads as a hole in the page, so
   the chamber is lit the way a product shot is: a soft graduated backdrop, a
   pale floor with the grid drawn ON it, a real contact shadow under the feet
   and a bounce card behind. Everything the equipped gear used to tint still
   tints — the key colours just arrive as coloured light on white rather than
   as glow in the dark. */
.charstage{--floor:26px;position:relative;height:372px;margin:2px 0 10px;border-radius:16px;overflow:hidden;background:linear-gradient(178deg,#ffffff 0%,#f7f9fc 46%,#eef1f7 76%,#e4e9f2 100%);border:1px solid #14141314;box-shadow:inset 0 -34px 44px -34px rgba(20,30,60,.16),inset 0 1px 0 #fff,0 8px 26px -16px rgba(20,30,60,.4);isolation:isolate}
/* the two key lights, arriving as coloured bounce off a white cyclorama */
.cs-sky{position:absolute;inset:0;background:radial-gradient(ellipse 66% 62% at 16% 2%,color-mix(in srgb,var(--keyA) 20%,transparent) 0%,transparent 66%),radial-gradient(ellipse 66% 62% at 86% 4%,color-mix(in srgb,var(--keyB) 17%,transparent) 0%,transparent 66%),radial-gradient(ellipse 84% 46% at 50% 104%,color-mix(in srgb,var(--keyA) 13%,transparent) 0%,transparent 72%)}
/* the floor grid, drawn onto the pale floor rather than glowing out of the dark */
.cs-grid{position:absolute;left:-60%;right:-60%;top:calc(100% - var(--floor) - 20px);height:150px;transform:perspective(150px) rotateX(64deg);transform-origin:50% 0%;background-image:linear-gradient(color-mix(in srgb,var(--keyA) 44%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--keyA) 32%,transparent) 1px,transparent 1px);background-size:26px 22px;opacity:.34;-webkit-mask-image:linear-gradient(to bottom,transparent 0%,#000 40%,#000 100%);mask-image:linear-gradient(to bottom,transparent 0%,#000 40%,#000 100%);animation:csGrid 5.5s linear infinite}
@keyframes csGrid{to{background-position:0 22px,0 0}}
/* where the floor meets the backdrop: a soft seam, not a neon strip */
.cs-horizon{position:absolute;left:0;right:0;bottom:calc(var(--floor) + 18px);height:34px;background:linear-gradient(to bottom,transparent,color-mix(in srgb,var(--keyA) 12%,transparent) 60%,transparent);opacity:.9}
/* dust in the light */
.cs-motes{position:absolute;inset:0;pointer-events:none}
.cs-motes i{position:absolute;bottom:-8px;left:calc(6% + var(--i) * 6.6%);width:3px;height:3px;border-radius:50%;background:var(--keyA);box-shadow:0 0 6px 1px color-mix(in srgb,var(--keyA) 45%,transparent);opacity:0;animation:csMote calc(7s + var(--i) * 0.55s) linear infinite;animation-delay:calc(var(--i) * -0.9s)}
.cs-motes i:nth-child(even){background:var(--keyB);box-shadow:0 0 6px 1px color-mix(in srgb,var(--keyB) 45%,transparent);width:2px;height:2px}
@keyframes csMote{0%{transform:translateY(0) translateX(0);opacity:0}12%{opacity:.6}100%{transform:translateY(-286px) translateX(14px);opacity:0}}
/* the 3D scene proper — every layer parallaxes inside ONE preserve-3d space */
.cs-scene{position:absolute;inset:0;perspective:620px;perspective-origin:50% 42%;transform-style:preserve-3d}
/* counter-rotating holo rings around the figure */
.cs-rings{position:absolute;left:50%;bottom:calc(var(--floor) - 26px);width:186px;height:186px;transform:translateX(-50%);transform-style:preserve-3d;pointer-events:none}
.cs-ring{position:absolute;inset:0;border-radius:50%;border:1.5px solid transparent;background:conic-gradient(from 0deg,transparent 0deg,var(--keyA) 40deg,transparent 110deg,transparent 250deg,var(--keyB) 300deg,transparent 350deg) border-box;-webkit-mask:linear-gradient(#000 0 0) padding-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) padding-box,linear-gradient(#000 0 0);mask-composite:exclude;opacity:.6}
.cs-ring1{transform:rotateX(74deg);animation:csSpin 9s linear infinite}
.cs-ring2{inset:24px;transform:rotateX(74deg);animation:csSpin 6.5s linear infinite reverse;opacity:.4}
.cs-ring3{inset:-16px;transform:rotateX(80deg);animation:csSpin 14s linear infinite;opacity:.26}
@keyframes csSpin{to{transform:rotateX(74deg) rotate(360deg)}}
/* lit podium the figure stands on */
.cs-podium{position:absolute;left:50%;bottom:calc(var(--floor) - 28px);width:142px;height:142px;transform:translateX(-50%) rotateX(76deg);transform-style:preserve-3d;pointer-events:none}
.cs-podium-top{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 50% 50%,color-mix(in srgb,var(--keyA) 22%,transparent) 0%,color-mix(in srgb,var(--keyB) 11%,transparent) 48%,transparent 72%);border:1.5px solid color-mix(in srgb,var(--keyA) 45%,transparent);box-shadow:0 0 22px 4px color-mix(in srgb,var(--keyA) 16%,transparent)}
.cs-podium-glow{position:absolute;inset:28px;border-radius:50%;border:1px solid color-mix(in srgb,var(--keyB) 38%,transparent);animation:csPulse 3.2s ease-in-out infinite}
@keyframes csPulse{0%,100%{opacity:.3;transform:scale(.94)}50%{opacity:.7;transform:scale(1.04)}}
/* the shadow the figure actually casts on the floor — the single thing that
   stops a light scene reading as a cut-out pasted on a gradient */
.cs-cast{position:absolute;left:50%;bottom:calc(var(--floor) - 6px);width:118px;height:26px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse at 50% 50%,rgba(22,32,58,.4) 0%,rgba(22,32,58,.16) 46%,transparent 72%);pointer-events:none;z-index:1}
/* Deliberately NOT preserve-3d. Each layer below carries a drop-shadow filter,
   and a filtered element that also has a translateZ inside a preserve-3d parent
   gets rasterised by Chromium as an opaque LAYER BOX — which painted a hard-edged
   panel across the chamber behind the character. Depth here comes from scale,
   stacking order and shadow weight instead; the real 3D is left to the podium and
   rings, which carry no filters and so composite cleanly. */
.cs-figure,.cs-reflect{position:absolute;left:50%;bottom:var(--floor);width:127px;height:330px}
.cs-figure{transform:translateX(-50%);animation:csFloat 4.2s ease-in-out infinite}
@keyframes csFloat{0%,100%{translate:0 0}50%{translate:0 -7px}}
.cs-aura{position:absolute;left:-16px;right:-16px;top:10px;height:318px;border-radius:50%;z-index:1;background:radial-gradient(circle,color-mix(in srgb,var(--keyA) 26%,transparent) 0%,color-mix(in srgb,var(--keyB) 12%,transparent) 44%,transparent 72%);filter:blur(13px);animation:csPulse 3.6s ease-in-out infinite}
/* each equipped layer gets rim light in ITS OWN colour, plus real depth offset */
/* Rim light WITHOUT a filter. A drop-shadow() on a layer holding a colour-emoji
   made Chromium rasterise that layer's whole box as an opaque grey panel across
   the chamber — verified by toggling the filter off and watching the panel go.
   A radial gradient behind the glyph gives the same neon bloom, costs less, and
   composites correctly everywhere. */
.cs-layer{position:absolute;left:50%;display:block;line-height:1;text-align:center;text-shadow:0 4px 8px rgba(20,30,60,.35)}
.cs-layer::before{content:"";position:absolute;left:50%;top:50%;width:165%;height:165%;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,var(--rim) 0%,transparent 62%);opacity:.32;z-index:-1;pointer-events:none}
/* the drawn avatar fills the figure box; equipped emoji ride on top of it */
.cs-av{position:absolute;inset:0;display:block;z-index:5}
.cs-av svg.ca{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 10px 12px rgba(20,30,60,.28))}
.ca-visor{animation:caVisor 3.4s ease-in-out infinite}
@keyframes caVisor{0%,100%{opacity:.86}50%{opacity:1}}
.ca-optic{animation:caVisor 2.2s ease-in-out infinite}
/* a companion drone or a floating halo is MEANT to hover, so it bobs */
.ca-hover{animation:caHover 3.4s ease-in-out infinite}
@keyframes caHover{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
/* the sigil under every frame: its rune band drifts, nothing else moves */
.ca-rune{animation:caRune 9s linear infinite}
@keyframes caRune{to{stroke-dashoffset:-44}}
.ca-eye{animation:caBlink 6.5s ease-in-out infinite;transform-origin:center;transform-box:fill-box}
@keyframes caBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.12)}}
.ca-mouth{animation:caVisor 2.8s ease-in-out infinite}
/* the CyberLife temple LED: calm blue, then the yellow of an android working
   something out. the CSS color property drives it so ring and core follow together. */
.ca-led{color:#3aa8ff;animation:caLed 5.2s ease-in-out infinite}
@keyframes caLed{0%,58%,100%{color:#3aa8ff}68%,88%{color:#ffc83a}}
.ca-led circle:nth-child(3){transform-origin:center;transform-box:fill-box;transform:rotate(-90deg);animation:caSpin2 3.4s linear infinite}
@keyframes caSpin2{from{transform:rotate(-90deg)}to{transform:rotate(270deg)}}
/* the endoskeleton's optics burn steadily rather than pulsing like a UI light */
.ca-vanguard .ca-optic,.ca-reaper .ca-optic{animation:caEmber 3.6s ease-in-out infinite}
@keyframes caEmber{0%,100%{opacity:.88}50%{opacity:1}}
/* PHANTOM's fissure: the alloy keeps closing itself */
.ca-morph{animation:caMorph 4.4s ease-in-out infinite}
@keyframes caMorph{0%,100%{opacity:.85;transform:translateX(0)}50%{opacity:.3;transform:translateX(1.5px)}}
.ca-core{transform-origin:60px 131px;animation:caCore 2.8s ease-in-out infinite}
@keyframes caCore{0%,100%{opacity:.8;transform:scale(.94) rotate(0deg)}50%{opacity:1;transform:scale(1.06) rotate(180deg)}}
/* equipped gear is drawn art now, so it is sized in px rather than by font */
.cs-layer svg{display:block;width:100%;height:100%;filter:drop-shadow(0 3px 5px rgba(20,30,60,.3))}
.cs-hat{top:-13px;width:38px;height:38px;transform:translateX(-50%);z-index:7;transform-origin:50% 92%}
.cs-wpn,.cs-acc{width:38px;height:38px;z-index:9}
/* Mirrored copy on the floor. transform-origin is the point that matters: the
   default centre origin flips the copy back UP over the figure, which reads as a
   glitch rather than a reflection. Pinning the origin to its own bottom edge
   mirrors it downward from the feet, where a floor reflection belongs. */
.cs-reflect{transform:translateX(-50%) scaleY(-1);transform-origin:50% 100%;opacity:.13;filter:blur(2.5px) saturate(.6);pointer-events:none;-webkit-mask-image:linear-gradient(to top,transparent 6%,#000 58%);mask-image:linear-gradient(to top,transparent 6%,#000 58%)}
.cs-reflect .cs-layer{filter:none}
/* sweep + vignette + corner brackets: the HUD frame around the viewport */
.cs-scan{position:absolute;inset:0;pointer-events:none;background:linear-gradient(to bottom,transparent 0%,color-mix(in srgb,var(--keyA) 9%,transparent) 49%,transparent 53%);animation:csScan 4.5s linear infinite}
@keyframes csScan{0%{transform:translateY(-100%)}100%{transform:translateY(100%)}}
.cs-vignette{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 82% 74% at 50% 44%,transparent 52%,rgba(20,30,60,.09) 100%)}
.cs-hud{position:absolute;left:26px;right:26px;top:10px;display:flex;justify-content:space-between;align-items:center;font-family:var(--f-app);font-size:9px;font-weight:700;letter-spacing:.12em;pointer-events:none}
.cs-hud-tag{color:color-mix(in srgb,var(--keyA) 72%,#0b1424)}
.cs-hud-pwr{color:#6b7790}
/* ── turntable ──
   The whole viewport is the drag handle, so the model is turned by grabbing it
   rather than by hunting for a control. touch-action:pan-y is what keeps a
   vertical swipe scrolling the page while a horizontal one spins the figure. */
.cs-drag{position:absolute;inset:0;z-index:8;touch-action:pan-y;cursor:grab;background:transparent;outline:none}
.cs-drag:active{cursor:grabbing}
.cs-drag:focus-visible{box-shadow:inset 0 0 0 2px var(--keyA)}
.cs-turn{position:absolute;left:50%;bottom:7px;z-index:9;transform:translateX(-50%);display:flex;align-items:center;gap:4px;padding:3px 5px;border-radius:999px;background:rgba(255,255,255,.86);border:1px solid #14141317;box-shadow:0 2px 10px -4px rgba(20,30,60,.4);backdrop-filter:blur(4px)}
.cs-turn-b{display:inline-flex;align-items:center;gap:3px;min-width:24px;height:20px;justify-content:center;padding:0 6px;border:1px solid #1414131f;border-radius:999px;background:#fff;color:#5c6880;font-family:var(--f-app);font-size:9px;font-weight:700;letter-spacing:.06em;cursor:pointer;transition:color .16s,border-color .16s,background .16s}
.cs-turn-b:hover{color:#101828;border-color:var(--keyA)}
.cs-turn-b.wide{padding:0 8px}
.cs-turn-b.on{color:#04121b;background:var(--keyA);border-color:var(--keyA);box-shadow:0 0 10px -3px var(--keyA)}
.cs-turn-ic{font-size:10px;line-height:1}
.cs-turn-deg{min-width:30px;text-align:right;padding-right:3px;font-family:var(--f-app);font-size:9px;font-weight:700;color:#7a8497;font-variant-numeric:tabular-nums}
.cs-turn-hint{position:absolute;left:50%;bottom:33px;z-index:9;transform:translateX(-50%);padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.9);border:1px solid color-mix(in srgb,var(--keyA) 45%,transparent);color:#26324a;font-size:9.5px;font-weight:700;white-space:nowrap;pointer-events:none;box-shadow:0 2px 8px -4px rgba(20,30,60,.4);animation:csHint 2.6s ease-in-out infinite}
@keyframes csHint{0%,100%{opacity:.6}50%{opacity:1}}
.cs-bracket{position:absolute;width:15px;height:15px;pointer-events:none;opacity:.5}
.cs-bracket.tl{top:7px;left:7px;border-top:1.5px solid var(--keyA);border-left:1.5px solid var(--keyA)}
.cs-bracket.tr{top:7px;right:7px;border-top:1.5px solid var(--keyB);border-right:1.5px solid var(--keyB)}
.cs-bracket.bl{bottom:7px;left:7px;border-bottom:1.5px solid var(--keyB);border-left:1.5px solid var(--keyB)}
.cs-bracket.br{bottom:7px;right:7px;border-bottom:1.5px solid var(--keyA);border-right:1.5px solid var(--keyA)}
/* rarity raises the whole chamber's energy, it doesn't just recolour a chip */
.charstage.rar-rare{box-shadow:inset 0 -34px 44px -34px rgba(20,30,60,.16),inset 0 1px 0 #fff,0 8px 26px -16px var(--keyA),0 0 0 1px color-mix(in srgb,var(--keyA) 34%,transparent)}
.charstage.rar-epic .cs-aura{filter:blur(16px);animation-duration:2.6s}
.charstage.rar-epic{box-shadow:inset 0 -34px 44px -34px rgba(20,30,60,.18),inset 0 1px 0 #fff,0 10px 30px -16px var(--keyB),0 0 0 1.5px color-mix(in srgb,var(--keyB) 45%,transparent)}
.charstage.rar-legendary .cs-aura{filter:blur(19px);animation-duration:2s}
.charstage.rar-legendary .cs-ring1,.charstage.rar-legendary .cs-ring2{opacity:.85}
.charstage.rar-legendary{box-shadow:inset 0 -34px 44px -34px rgba(20,30,60,.2),inset 0 1px 0 #fff,0 12px 34px -14px #ffb300,0 0 0 1.5px #ffb30099}
@media (prefers-reduced-motion:reduce){.ca-hover,.ca-rune,.ca-visor,.ca-optic,.ca-core,.ca-eye,.ca-mouth,.ca-led,.ca-led circle,.ca-morph,.cs-grid,.cs-motes i,.cs-ring1,.cs-ring2,.cs-ring3,.cs-podium-glow,.cs-figure,.cs-aura,.cs-scan,.cs-turn-hint{animation:none}}
@media (max-width:380px){.charstage{height:344px;--floor:22px}.cs-figure,.cs-reflect{width:114px;height:296px}.cs-aura{height:286px}.cs-cast{width:104px}.cs-hat{width:34px;height:34px;top:-11px}.cs-wpn,.cs-acc{width:34px;height:34px}.char-models{gap:3px}.char-model-nm{font-size:8px}}
.char-slots{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}
.char-slot{display:flex;align-items:center;gap:6px;background:#f5f5f5;border:1px solid #eee;border-radius:8px;padding:6px 10px;font-size:12px}
.char-slot-ic{font-size:18px}
.char-slot-nm{font-weight:700;color:#333;flex:1}
.char-slot-rare{font-size:9px;font-weight:700;color:#00ccdd;text-transform:uppercase;letter-spacing:.3px;font-family:var(--f-app)}
.trial-banner{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 16px;background:#d97757;color:#fff}
.trial-banner-txt{font-size:13px;font-weight:700;font-family:var(--f-app);letter-spacing:.3px}
.trial-banner-btn{flex-shrink:0;background:rgba(255,255,255,.22);border:1.5px solid rgba(255,255,255,.5);color:#fff;border-radius:8px;padding:5px 13px;font-size:12px;font-weight:800;font-family:var(--f-app);cursor:pointer;white-space:nowrap}
.trial-expired{background:var(--card2);border-left:3px solid #d97757;padding:12px 16px;margin:8px 16px;border-radius:8px;display:flex;align-items:center;justify-content:space-between;gap:10px}
.billtoggle{display:flex;gap:8px;background:var(--card);border-radius:24px;padding:4px;margin-bottom:14px}
.billtog{flex:1;padding:9px;border-radius:20px;background:transparent;border:none;color:var(--muted);font-family:var(--f-app);font-size:14px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}
.billtog.on{background: #d97757;color:#fff}
.billtog-b2b{font-size:10.5px;line-height:1.2;letter-spacing:.2px;white-space:normal}
.billsave{font-family:var(--f-app);font-size:9px;background:#d97757;color:var(--grad1);border-radius:8px;padding:2px 5px}
.pr-yrsave{color:#d97757;font-size:12px;font-weight:700;margin:-4px 0 8px}
.upbtn{font-family:var(--f-app);font-size:10px;font-weight:800;color:var(--card2);background: #d97757;border:none;border-radius:20px;padding:5px 10px;cursor:pointer;animation:flamepulse 1.4s ease-in-out infinite alternate}
.setcard.pricing{max-width:420px}
.pr-sub{font-family:var(--f-app);font-size:14px;color:var(--muted);text-align:center;margin:0 0 14px}
.prtier{border:1px solid var(--bd2);border-radius:14px;padding:13px 14px;margin-bottom:11px;background:var(--card3)}
.prtier.hot{border-color:#d97757;box-shadow:0 0 22px -8px #d97757;background:var(--card3)}
.prtier.max{border-color:#d97757;box-shadow:0 0 22px -8px #d97757;background:var(--card3)}
.prtier.max .prtier-price{color:#d97757}
.prtier.maxfam{border-color:#d97757;box-shadow:0 0 26px -8px #d97757;background:var(--card3)}
.prtier.maxfam .prtier-price{color:#d97757}
.prtier.cur{outline:2px solid #d97757;outline-offset:1px}
.prtier.free{opacity:.85}
.prtier-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px}
.prtier-nm{font-family:var(--f-app);font-size:15px;font-weight:800;color:var(--text)}
.prtier-price{font-family:var(--f-app);font-size:20px;font-weight:900;color:#d97757}
.prtier-price small{font-size:11px;color:var(--muted);font-weight:600}
.paysum{display:flex;align-items:center;justify-content:space-between;padding:6px 0 12px;font-family:var(--f-app);font-weight:700;font-size:16px;color:var(--text)}
.payqr{display:block;width:230px;max-width:74%;margin:4px auto 12px;border-radius:14px;background:#fff;padding:10px}
.payqr.ext{border-radius:10px}
.payinfo{background:var(--card);border:1px solid var(--bd2);border-radius:12px;padding:11px 13px;display:flex;flex-direction:column;gap:5px;font-size:13.5px;color:var(--text2);margin-bottom:10px}
.payinfo b{color:var(--text);font-family:var(--f-num)}
.payok{text-align:center;padding:10px 4px}
.payok-h{font-family:var(--f-app);font-size:17px;font-weight:800;color:#d97757;margin:6px 0 8px}
.paychans{display:flex;gap:7px;margin:8px 0}
.paychanbtn{flex:1;padding:9px 6px;border:1.5px solid var(--bd2);border-radius:10px;background:var(--card2);cursor:pointer;font-size:13px;font-weight:600;color:var(--text2);transition:all .15s;text-align:center}
.paychanbtn.on{border-color:#d97757;background:rgba(217,119,87,.12);color:#d97757}
.paychan-ic{font-size:16px;vertical-align:middle;margin-right:3px}
.adminpay{flex:1;min-height:0;overflow-y:auto;padding:10px 14px 28px}
.adminpay-cfg{background:var(--card3);border:1px solid #ff525233;border-radius:13px;padding:12px;margin-bottom:14px}
.anrow{display:flex;align-items:center;gap:8px;padding:6px 0;font-family:var(--f-app)}
.anrow-rank{color:var(--muted);font-size:11px;font-family:var(--f-app);width:22px;flex-shrink:0}
.anrow-name{color:var(--text2);font-size:13px;flex-shrink:0;width:34%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.anrow-barwrap{flex:1;height:8px;background:var(--card3);border-radius:4px;overflow:hidden}
.anrow-bar{display:block;height:100%;background: #d97757;border-radius:4px}
.anrow-hits{color:#d97757;font-family:var(--f-app);font-size:12px;width:34px;text-align:right;flex-shrink:0}
.adminpay-cfg input{width:100%;background:var(--card3);border:1px solid #ffffff18;border-radius:9px;padding:9px 11px;color:var(--text2);font-size:13.5px;margin-top:7px;box-sizing:border-box}
.adminpay-row{display:flex;align-items:center;gap:11px;background:var(--card3);border:1px solid var(--bd1);border-radius:13px;padding:11px 13px;margin-bottom:8px;text-align:left;width:100%;cursor:pointer}
.adminpay-row.pending{border-color:#d9775755}
.adminpay-row.approved{opacity:.6}
.adminpay-badge{font-size:9px;font-family:var(--f-app);padding:3px 7px;border-radius:6px}
.adminpay-badge.pending{background:#d97757;color:var(--grad1)}
.adminpay-badge.approved{background:#d97757;color:var(--grad1)}
.adminpay-badge.rejected{background:#d97757;color:var(--grad1)}
.payslip{width:100%;max-width:320px;display:block;margin:10px auto;border-radius:12px;border:1px solid #ffffff1c}
.aibox{background:var(--card);border:1px solid #d9775755;border-radius:11px;padding:10px 12px;font-size:13px;color:var(--text2);white-space:pre-wrap;margin:8px 0}
.prfeat{list-style:none;margin:0 0 11px;padding:0;display:flex;flex-direction:column;gap:5px}
.prfeat li{font-family:var(--f-app);font-size:13px;color:var(--text2)}
.prtier .songbtn{width:100%}
.pr-note{text-align:center;font-family:var(--f-app);font-size:11px;color:var(--muted);margin:6px 0 12px}
.pr-school{width:100%;padding:11px;border-radius:12px;border:1px dashed #d9775744;background:transparent;color:var(--text2);font-family:var(--f-app);font-size:13px;font-weight:700;cursor:pointer}
/* parent dashboard */
.pd-head{font-family:var(--f-app);font-size:15px;color:var(--text);text-align:center;margin-bottom:12px}
.pd-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-bottom:6px}
.pd-stat{background:var(--card);border:1px solid var(--bd3);border-radius:10px;padding:9px 4px;text-align:center}
.pd-num{font-family:var(--f-app);font-size:16px;font-weight:800;color:#d97757}
.pd-lbl{font-family:var(--f-app);font-size:9.5px;color:var(--muted);margin-top:2px}
.pd-sec{font-family:var(--f-app);font-size:11px;font-weight:700;color:var(--text2);letter-spacing:.5px;margin:14px 0 7px}
.pd-tags{display:flex;flex-wrap:wrap;gap:6px}
.pd-tag{font-family:var(--f-app);font-size:12px;font-weight:600;border-radius:8px;padding:4px 9px}
.pd-tag.focus{color:#d97757;background:rgba(217,119,87,.12);border:1px solid #d9775733}
.pd-tag.good{color:#d97757;background:rgba(217,119,87,.1);border:1px solid #d9775733}
/* struggle tags doubling as "ask TIGA about this" buttons (SRS review modal,
   Auto Teaching recap) — a plain element reset since .pd-tag also still
   renders as an inert <span> elsewhere (mastered/recent tags) */
button.pd-tag{cursor:pointer;font-family:inherit}
button.pd-tag.focus:hover{background:rgba(217,119,87,.22)}
.atdash-last{margin-top:10px;border:1px solid var(--bd1);border-radius:12px;padding:11px 12px;background:var(--card3)}
.atdash-last-w{font-family:var(--f-app);font-size:14px;font-weight:700;color:#d97757;margin-bottom:3px}
.atdash-last-t{font-family:var(--f-app);font-size:12.5px;color:var(--muted);line-height:1.5}
.atdash-last-d{font-family:var(--f-num);font-size:9.5px;color:var(--muted);margin-top:6px;letter-spacing:.5px}
.atdash-empty{font-family:var(--f-app);font-size:12.5px;color:var(--muted);margin-top:8px}
/* exam prep */
.exgrade{border:1px solid var(--bd1);border-radius:13px;padding:12px 13px;margin-bottom:11px;background:var(--card3)}
.exgrade-top{display:flex;justify-content:space-between;font-family:var(--f-app);font-size:13px;font-weight:700;color:var(--text);margin-bottom:7px}
.extasks{display:flex;flex-direction:column;gap:5px;margin-top:9px}
.extask{display:flex;align-items:center;gap:8px;text-align:left;background:var(--card);border:1px solid var(--bd3);border-radius:9px;padding:9px 11px;color:var(--text2);font-family:var(--f-app);font-size:13px;font-weight:600;cursor:pointer}
.extask span{color:var(--muted);font-weight:800}
.extask.ok{border-color:#d977574d;color:#d97757}
.extask.ok span{color:#d97757}
.chestbtn{background:none;border:none;font-size:20px;cursor:pointer;animation:chestwiggle 1.4s ease-in-out infinite;padding:2px 4px}
@keyframes chestwiggle{0%,100%{transform:rotate(0) scale(1)}25%{transform:rotate(-12deg) scale(1.1)}75%{transform:rotate(12deg) scale(1.1)}}
.chestov{position:fixed;inset:0;z-index:1400;background:rgba(9,4,8,.82);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:20px;animation:fadein .2s}
.chestcard{text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px}
.chestbig{font-size:96px;filter:drop-shadow(0 0 30px #d97757)}
.chestbig.opening{animation:chestshake .5s ease-in-out infinite}
.chestbig.open{animation:chestpop .5s ease-out}
@keyframes chestshake{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
@keyframes chestpop{0%{transform:scale(.6)}60%{transform:scale(1.25)}100%{transform:scale(1)}}
.chesttitle{font-family:var(--f-app);font-size:18px;font-weight:800;color:#fff}
.chestrewards{display:flex;gap:18px;font-family:var(--f-app);font-size:18px;font-weight:700;color:#d97757}
.chestrewards span:last-child{color:#d97757}
.cheststreak{font-family:var(--f-app);font-size:14px;color:#d97757}
.chesttitle.jackpot{color:#d97757;font-size:24px;text-shadow:0 0 22px #d97757;animation:popcount .6s ease-out}
.chestwheel{position:relative;width:150px;height:150px;margin:8px auto 4px}
.chestwheel-ring{position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(#2a2a3a 0deg 45deg,#1c1c28 45deg 90deg);border:3px solid #d97757;box-shadow:0 0 30px -4px #d9775799,inset 0 0 16px -4px #000;transition:transform 2.4s cubic-bezier(.15,.68,.14,1)}
.cw-seg{position:absolute;top:50%;left:50%;width:24px;height:24px;margin:-12px 0 0 -12px;display:flex;align-items:center;justify-content:center;font-size:19px}
.chestwheel-ptr{position:absolute;top:-6px;left:50%;transform:translateX(-50%);font-size:20px;color:#ffd23f;filter:drop-shadow(0 0 6px #ffd23f);z-index:2}
.chestwheel-hub{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:50%;background:var(--card);border:2px solid #d97757;display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:0 0 14px -2px #000;z-index:1}

/* ── #3 Boss Battle ─────────────────────────────────────────────────────── */
.bosshud {
  position: absolute; top: 10px; left: 50%; transform: translateX(-50%);
  display: flex; align-items: center; gap: 8px;
  padding: 5px 12px; border-radius: 999px;
  background: rgba(20, 8, 30, 0.72); border: 1px solid rgba(168, 85, 247, 0.45);
  backdrop-filter: blur(6px); z-index: 6; pointer-events: none;
  box-shadow: 0 4px 18px rgba(0,0,0,0.35);
}
.bosshud-face { font-size: 17px; line-height: 1; filter: drop-shadow(0 0 6px rgba(168,85,247,0.7)); }
.bosshud-track { width: 130px; height: 9px; border-radius: 999px; background: rgba(255,255,255,0.14); overflow: hidden; }
.bosshud-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #a855f7, #ec4899); transition: width 0.18s ease; }
.bosshud-fill.low { background: linear-gradient(90deg, #f97316, #ef4444); }
.bosshud-pct { font-size: 11px; font-weight: 800; color: #e9d5ff; min-width: 32px; text-align: right; }
.bossfx {
  position: absolute; left: 50%; top: 42%; transform: translate(-50%, -50%);
  font-size: 54px; z-index: 7; pointer-events: none;
  animation: bossfx-pop 0.7s ease-out forwards;
}
.bossfx.hit { filter: drop-shadow(0 0 14px rgba(236,72,153,0.9)); }
.bossfx.attack { filter: drop-shadow(0 0 14px rgba(239,68,68,0.9)); }
.bossfx.defeat { filter: drop-shadow(0 0 18px rgba(250,204,21,0.95)); }
@keyframes bossfx-pop {
  0% { opacity: 0; transform: translate(-50%, -50%) scale(0.4); }
  25% { opacity: 1; transform: translate(-50%, -50%) scale(1.25); }
  60% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -80%) scale(0.9); }
}
/* ── #4 Knowledge Drops ─────────────────────────────────────────────────── */
.kdrop {
  position: absolute; left: 50%; bottom: 14%; transform: translateX(-50%);
  display: flex; align-items: center; gap: 8px; max-width: 86%;
  padding: 8px 14px; border-radius: 12px; z-index: 6; pointer-events: none;
  background: rgba(8, 20, 30, 0.85); border: 1px solid rgba(56, 189, 248, 0.5);
  backdrop-filter: blur(6px);
  box-shadow: 0 6px 22px rgba(14, 165, 233, 0.25);
  animation: kdrop-in 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.2);
}
.kdrop-badge { font-size: 18px; line-height: 1; }
.kdrop-text { font-size: 12.5px; font-weight: 600; color: #e0f2fe; line-height: 1.35; }
@keyframes kdrop-in {
  0% { opacity: 0; transform: translateX(-50%) translateY(14px); }
  100% { opacity: 1; transform: translateX(-50%) translateY(0); }
}
.kshelf-modal {
  position: fixed; inset: 0; z-index: 90;
  background: rgba(0,0,0,0.6); backdrop-filter: blur(4px);
  display: flex; align-items: center; justify-content: center; padding: 20px;
}
.kshelf-card {
  width: 100%; max-width: 400px; max-height: 72vh; display: flex; flex-direction: column;
  background: var(--card, #16161f); border: 1px solid var(--bd1, #33334a);
  border-radius: 18px; overflow: hidden; box-shadow: 0 18px 60px rgba(0,0,0,0.5);
}
.kshelf-hd {
  display: flex; align-items: center; justify-content: space-between;
  padding: 13px 16px; font-weight: 800; font-size: 15px;
  border-bottom: 1px solid var(--bd1, #33334a); background: rgba(56,189,248,0.06);
}
.kshelf-list { overflow-y: auto; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; }
.kshelf-item {
  display: flex; align-items: center; gap: 10px; padding: 9px 11px;
  border-radius: 11px; background: rgba(56,189,248,0.07); border: 1px solid rgba(56,189,248,0.18);
}
.kshelf-key {
  min-width: 34px; height: 26px; display: flex; align-items: center; justify-content: center;
  border-radius: 7px; font-size: 11.5px; font-weight: 800; color: #04121d;
  background: linear-gradient(135deg, #38bdf8, #818cf8);
}
.kshelf-txt { font-size: 12.5px; color: var(--text, #dde3ea); line-height: 1.4; }
.kshelf-empty { padding: 22px 10px; text-align: center; font-size: 13px; color: var(--muted, #8b93a3); }
/* ── #1 Mistake Loop drill card ─────────────────────────────────────────── */
.drillcard {
  margin-top: 12px; padding: 12px;
  border-radius: 14px; border: 1px solid rgba(245, 158, 11, 0.35);
  background: rgba(245, 158, 11, 0.06);
}
.drillcard-title { font-size: 13.5px; font-weight: 800; margin-bottom: 9px; color: #fbbf24; }
.drillcard-segs { display: flex; flex-direction: column; gap: 7px; }
.drillseg {
  position: relative; overflow: hidden; display: flex; align-items: center; gap: 8px;
  width: 100%; padding: 10px 12px; border-radius: 10px; cursor: pointer;
  border: 1px solid rgba(245, 158, 11, 0.28); background: rgba(30, 20, 8, 0.5);
  color: var(--text, #dde3ea); font-size: 12.5px; font-weight: 600; text-align: left;
  transition: transform 0.12s ease, border-color 0.12s ease;
}
.drillseg:active { transform: scale(0.98); }
.drillseg:hover { border-color: rgba(245, 158, 11, 0.7); }
.drillseg-num { font-weight: 800; color: #fbbf24; min-width: 22px; }
.drillseg-bar { position: absolute; left: 0; top: 0; bottom: 0; width: var(--w, 50%); background: linear-gradient(90deg, rgba(245,158,11,0.16), rgba(239,68,68,0.22)); z-index: -1; }
.drillseg-info { flex: 1; }
.drillcard-hint { margin-top: 8px; font-size: 11px; color: var(--muted, #8b93a3); line-height: 1.45; }

.songbonus{position:absolute;left:0;right:0;top:28%;text-align:center;font-family:var(--f-app);font-size:24px;font-weight:900;color:#d97757;text-shadow:0 0 18px #d97757;pointer-events:none;animation:judgepop .9s ease-out forwards;z-index:6}
/* Between-run recap toast (auto-loop / setlist chaining) — sits centered over
   the paused canvas for the ~1.8s gap before the next song starts. */
.looprecap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:rgba(5,4,20,.72);z-index:7;animation:fadein .25s}
.looprecap-stars{font-size:30px;color:#d97757;letter-spacing:4px;text-shadow:0 0 18px #d9775766}
.looprecap-row{font-family:var(--f-app);font-size:16px;font-weight:700;color:#fff}
.looprecap-next{font-family:var(--f-num);font-size:12px;color:#c4b5fd;margin-top:4px}
/* fever mode + flying score popups + combo shouts (dopamine) */
.feverbg{position:absolute;inset:0;pointer-events:none;z-index:1;opacity:.5;background:linear-gradient(125deg,#ff5252,#ffd23f,#d97757,#6a9bcc,#788c5d,#ff5252);background-size:400% 400%;animation:feverflow 2.2s linear infinite;mix-blend-mode:screen}
@keyframes feverflow{0%{background-position:0% 50%}100%{background-position:400% 50%}}
.songstage.fever{box-shadow:inset 0 0 60px -10px #ff5252}
.feverbadge{position:absolute;top:8px;left:50%;transform:translateX(-50%);font-family:var(--f-app);font-size:14px;font-weight:900;color:#fff;text-shadow:0 0 14px #ff5252;z-index:6;animation:flamepulse .4s ease-in-out infinite alternate;pointer-events:none}
.songpop{position:absolute;top:62%;font-family:var(--f-app);font-size:18px;font-weight:800;color:var(--text2);text-shadow:0 2px 6px #000;pointer-events:none;animation:popfly .78s ease-out forwards;z-index:5}
.songpop.perfect{font-size:24px;color:#d97757;text-shadow:0 0 14px #d97757}
@keyframes popfly{0%{opacity:0;transform:translateY(8px) scale(.7)}25%{opacity:1;transform:translateY(0) scale(1.1)}100%{opacity:0;transform:translateY(-60px) scale(1)}}
.songannounce{position:absolute;left:0;right:0;top:20%;text-align:center;font-family:var(--f-app);font-size:30px;font-weight:900;letter-spacing:1px;pointer-events:none;z-index:6;color:#d97757;text-shadow:0 0 20px #d9775766;animation:announcepop 1.1s ease-out forwards}
@keyframes announcepop{0%{transform:scale(.4) rotate(-8deg);opacity:0}20%{transform:scale(1.2) rotate(3deg);opacity:1}40%{transform:scale(1) rotate(0)}80%{opacity:1}100%{transform:scale(1.1);opacity:0}}
/* daily hook hub (home) */
.dailyhub{display:flex;align-items:stretch;gap:10px;margin:10px 12px 4px;padding:11px 13px;border-radius:15px;background:var(--card3);border:1px solid var(--bd2)}
.dailyhub.atrisk{border-color:#d9775766;box-shadow:0 0 18px -8px #d97757}
.dh-streak{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:56px;position:relative}
.dh-flame{font-size:26px;line-height:1;animation:flamepulse .8s ease-in-out infinite alternate}
.dh-streaknum{font-family:var(--f-app);font-size:24px;font-weight:900;color:#d97757;line-height:1;margin-top:-4px}
.dh-streaklbl{font-family:var(--f-app);font-size:9px;color:var(--muted);letter-spacing:.5px}
.dh-mid{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:5px}
.dh-goal-top{display:flex;justify-content:space-between;align-items:baseline;font-family:var(--f-app);font-size:12.5px;font-weight:600;color:var(--text2)}
.dailyhub.atrisk .dh-goal-top span{color:#d97757}
.dh-goal-top b{font-family:var(--f-app);font-size:11px;color:#d97757}
.dh-goalbar{height:8px;border-radius:5px;background:var(--card2);overflow:hidden}
.dh-goalbar div{height:100%;border-radius:5px;background: #d97757;transition:width .5s}
.dh-actions{display:flex;gap:8px;align-items:center;min-height:18px}
.dh-freeze{font-family:var(--f-app);font-size:10px;font-weight:700;color:#d97757}
.dh-buyfreeze{font-family:var(--f-app);font-size:10.5px;font-weight:700;color:var(--muted);background:var(--card2);border:1px solid var(--bd2);border-radius:14px;padding:3px 9px;cursor:pointer}
.dh-buyfreeze:active{transform:scale(.95)}
.dh-chest{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:62px;border-radius:12px;border:none;cursor:pointer;background: #d97757;color:var(--card2);font-size:24px;padding:6px}
.dh-chest span{font-family:var(--f-app);font-size:8.5px;font-weight:800;letter-spacing:.3px}
.dh-chest:not(.done){animation:chestwiggle 1.4s ease-in-out infinite}
.dh-chest.done{background: #d97757}
.dh-chest:active{transform:scale(.95)}
.dailyrec{display:flex;align-items:center;gap:10px;margin:6px 12px 0;padding:13px 14px;width:calc(100% - 24px);border-radius:13px;border:1px solid #d9775733;background:var(--card3);cursor:pointer;text-align:left}
.dailyrec:active{transform:scale(.99)}
.dailyrec-lbl{font-family:var(--f-app);font-size:9px;font-weight:800;letter-spacing:.5px;color:#d97757;flex-shrink:0}
.dailyrec-ic{font-size:18px;flex-shrink:0}
.dailyrec-txt{flex:1;min-width:0;font-family:var(--f-app);font-size:14.5px;font-weight:700;line-height:1.3;color:var(--text);white-space:normal}
.dailyrec-go{color:#d97757;font-weight:800;flex-shrink:0}
/* quick "change key" back button on the Sensei page — returns to Pathway with
   the same topic's key picker already open, instead of a ☰-menu round trip */
.senseiback{display:flex;align-items:center;gap:6px;margin:8px 12px 0;padding:8px 13px;border-radius:20px;border:1px solid #d9775744;background:rgba(217,119,87,.08);color:var(--text2);font-family:var(--f-app);font-size:13px;font-weight:600;cursor:pointer;align-self:flex-start}
.senseiback:active{transform:scale(.97);background:rgba(217,119,87,.16)}
.senseiback span:first-child{font-size:15px}

/* Today's plan, on the page the learner stands on (plan 26 · P1/P3). One row,
   one button: it runs the first step not done yet, and the bar under it is the
   real nDone/steps from buildTodaySteps() — the same numbers the full plan
   page shows. Sized to sit above the back button without pushing the piano
   off a phone screen. */
.todaybar{margin:8px 12px 0;padding:10px 12px 9px;border-radius:15px;border:1px solid #d9775744;background:var(--card3);box-shadow:var(--sh1)}
.todaybar-btn{display:flex;align-items:center;gap:10px;width:100%;padding:0;border:none;background:none;cursor:pointer;text-align:left}
.todaybar-btn:active{opacity:.7}
.todaybar-ic{font-size:19px;flex-shrink:0;line-height:1}
.todaybar-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.todaybar-tag{font-family:var(--f-app);font-size:9.5px;font-weight:800;letter-spacing:.4px;color:#d97757;text-transform:uppercase}
.todaybar-lb{font-family:var(--f-app);font-size:13.5px;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.todaybar-ct{font-family:var(--f-num,monospace);font-size:13px;font-weight:800;color:#d97757;flex-shrink:0}
.todaybar-track{margin-top:9px;height:5px;border-radius:999px;background:#d9775722;overflow:hidden}
.todaybar-fill{height:100%;border-radius:999px;background:#d97757;transition:width .35s ease}
/* the goal bar at the top of the page (plan 26 · P2) needs a bottom edge
   instead of the top one it had under the chat input */
.chatprog.chatprog-top{border-top:none;border-bottom:1px solid #d9775722;margin-bottom:2px}

/* P5/P6/P7 — resume, missed notes, plan-complete. All three sit between the
   plan bar and the back button, and all three collapse to nothing when there
   is no real data behind them, so a brand-new learner sees only the plan. */
.resumebar{display:flex;align-items:center;gap:9px;width:calc(100% - 24px);margin:7px 12px 0;padding:8px 12px;border-radius:13px;border:1px solid var(--bd2);background:var(--card);cursor:pointer;text-align:left}
.resumebar:active{transform:scale(.99)}
.resumebar-ic{font-size:15px;color:#d97757;flex-shrink:0}
.resumebar-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.resumebar-tag{font-family:var(--f-app);font-size:9px;font-weight:800;letter-spacing:.5px;color:var(--muted);text-transform:uppercase}
.resumebar-lb{font-family:var(--f-app);font-size:13px;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.resumebar-acc{font-family:var(--f-num,monospace);font-size:12.5px;font-weight:800;color:#d97757;flex-shrink:0}
.missbar{display:flex;align-items:center;gap:6px;margin:7px 12px 0;flex-wrap:wrap}
.missbar-lbl{font-family:var(--f-app);font-size:10px;font-weight:700;color:var(--muted);letter-spacing:.3px}
.misschip{display:inline-flex;align-items:baseline;gap:3px;padding:4px 9px;border-radius:999px;border:1px solid #d9775744;background:rgba(217,119,87,.08);color:var(--text2);font-family:var(--f-num,monospace);font-size:12px;font-weight:700;cursor:pointer}
.misschip:active{background:rgba(217,119,87,.18)}
.misschip em{font-style:normal;font-size:9.5px;color:var(--muted)}
.todaydone{display:flex;align-items:center;gap:10px;margin:7px 12px 0;padding:9px 12px;border-radius:13px;border:1px solid #d9775766;background:rgba(217,119,87,.1)}
.todaydone-ic{font-size:19px;flex-shrink:0}
.todaydone-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.todaydone-tx b{font-family:var(--f-app);font-size:13px;color:var(--text)}
.todaydone-acc{font-family:var(--f-num,monospace);font-size:12px;color:var(--muted)}
.todaydone-arrow{color:var(--muted)}
.todaydone-acc em{font-style:normal;font-weight:800;margin-left:5px}
.todaydone-acc em.up{color:var(--ok,#16a34a)}
.todaydone-acc em.down{color:var(--accent)}
.hwbar{display:flex;align-items:center;gap:9px;margin:6px 12px 0;padding:9px 13px;width:calc(100% - 24px);border-radius:13px;border:1px solid #d9775733;background:var(--card3)}
.hwbar-ic{font-size:17px;flex-shrink:0}
.hwbar-tx{flex:1;min-width:0;font-family:var(--f-app);font-size:13px;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hwbar-tx b{color:#d97757;font-weight:800}
.hwbar-done{flex-shrink:0;width:28px;height:28px;border-radius:50%;border:1px solid #d9775766;background:var(--card3);color:#d97757;font-weight:800;cursor:pointer}
.hwbar-done:active{transform:scale(.9)}
.setcard.wlc{max-width:380px;padding:24px 22px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px}
.wlc-mascot{font-size:62px;animation:mascotidle 2.4s ease-in-out infinite}
.wlc-title{font-family:var(--f-app);font-size:18px;font-weight:800;color:var(--text)}
.wlc-tips{display:flex;flex-direction:column;gap:11px;width:100%}
.wlc-tip{display:flex;align-items:center;gap:11px;text-align:left;background:var(--card);border:1px solid var(--bd1);border-radius:12px;padding:11px 13px}
.wlc-tip span{font-size:24px;flex-shrink:0}
.wlc-tip b{font-family:var(--f-app);font-size:13.5px;font-weight:600;color:var(--text2)}
.eventbanner{position:fixed;top:0;left:0;right:0;z-index:850;display:flex;align-items:center;justify-content:center;gap:8px;padding:6px 12px;padding-top:calc(6px + env(safe-area-inset-top,0px));background:linear-gradient(90deg,#d97757,#a855f7);font-family:var(--f-app);font-size:11.5px;font-weight:700;color:#fff;text-align:center;flex-wrap:wrap;box-shadow:0 2px 10px -2px #000}
.eventbanner-mult{font-family:var(--f-app);font-size:10px;background:rgba(255,255,255,.2);border-radius:10px;padding:2px 8px}
.eventbanner-spot{font-family:var(--f-app);font-size:11px;font-weight:700;color:#fff;background:rgba(0,0,0,.18);border:1px solid rgba(255,255,255,.4);border-radius:10px;padding:2px 10px;cursor:pointer}
.eventbanner-spot:hover{background:rgba(0,0,0,.3)}
.mascot{position:fixed;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:900;cursor:pointer;animation:mascotidle 2.6s ease-in-out infinite;will-change:transform}
.mascot-face{font-size:38px;filter:drop-shadow(0 4px 8px rgba(0,0,0,.5))}
.mascot.happy{animation:mascothop .5s ease-out}
.mascot.celebrate{animation:mascotcheer .6s ease-out infinite}
.mascot.sad{animation:mascotsad .5s ease-in-out}
.mascot-spark{position:absolute;top:-6px;right:-6px;font-size:18px;animation:flamepulse .5s ease-in-out infinite alternate}
@keyframes mascotidle{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes mascothop{0%{transform:translateY(0)}40%{transform:translateY(-16px)}100%{transform:translateY(0)}}
@keyframes mascotcheer{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-12px) rotate(6deg)}}
@keyframes mascotsad{0%,100%{transform:translateY(0) rotate(0)}30%{transform:translateY(4px) rotate(-4deg)}60%{transform:translateY(4px) rotate(4deg)}}
/* cosmetics shop + key-skins + themes */
.shopsec{display:flex;align-items:center;gap:8px;font-family:var(--f-app);font-size:12px;font-weight:700;color:var(--text2);letter-spacing:1px;margin:16px 0 8px}
.shopsec:first-child{margin-top:0}
.shopgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.shopitem{position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;padding:12px 6px 10px;border-radius:12px;border:1px solid #00f0ff22;background:linear-gradient(135deg,#0a0015,#1a0033);color:#c0c0e0;cursor:pointer}
.shopitem:active{transform:scale(.96)}
.shopitem.equipped{border-color:#00f0ff;box-shadow:0 0 0 1px #00f0ff,0 0 14px -4px #00f0ff}
/* rarity border tint — common stays neutral, higher tiers get a colored ring so
   pricier items visibly look more special even before reading the coin cost */
.shopitem.rare{border-color:#00f0ff44;box-shadow:0 0 8px -4px #00f0ff55}
.shopitem.epic{border-color:#aa00ff77;box-shadow:0 0 10px -4px #aa00ffaa,0 0 16px -6px #00f0ff44}
.shopitem.legendary{border-color:#ffd23f;box-shadow:0 0 14px -3px #ffd23faa,0 0 20px -6px #aa00ff}
.shopitem.legendary.equipped{border-color:#ffd23f;box-shadow:0 0 0 1px #ffd23f,0 0 16px -3px #ffd23f,0 0 24px -6px #aa00ff}
.shopitem-new{position:absolute;top:-6px;right:-6px;background:linear-gradient(135deg,#00f0ff,#aa00ff);color:#fff;font-family:var(--f-app);font-size:7.5px;font-weight:800;letter-spacing:.5px;padding:2px 6px;border-radius:8px;box-shadow:0 2px 6px -2px #d97757;z-index:1}
/* a drawn item gets a square of its own rather than a text line box */
.shopitem-art{display:block;width:100%;max-width:56px;aspect-ratio:1;margin:0 auto 2px}
.shopitem-art svg{display:block;width:100%;height:100%;filter:drop-shadow(0 2px 4px rgba(0,0,0,.35))}
.stgitem-art{display:block;width:100%;max-width:52px;aspect-ratio:1;margin:0 auto}
.stgitem-art svg{display:block;width:100%;height:100%}
.char-slot-ic svg{display:block;width:26px;height:26px}
/* ── the shop, in daylight ──
   The catalogue was a black modal dropped into a warm off-white app, which made
   the one place people spend their coins feel like it belonged to a different
   product. Everything below is scoped to .shop-full so the other modals keep
   their own look; rarity survives the move as a tinted border and a tinted
   wash instead of a neon glow, which is what rarity looks like on white. */
.shop-full{background:var(--card)!important;border-color:var(--bd1)!important;box-shadow:0 24px 60px -20px rgba(20,30,60,.45)!important}
.shop-full .sethdr{background:var(--card);border-bottom-color:var(--bd1);color:#d97757;text-shadow:none}
.shop-full .shop-tabs{border-bottom-color:var(--bd1);background:linear-gradient(180deg,transparent,rgba(20,30,60,.03))}
.shop-full .shop-tab{background:var(--card2);border-color:var(--bd1);color:var(--muted)}
.shop-full .shop-tab.on{background:linear-gradient(135deg,#d9775714,#d9775722);border-color:#d97757;color:#c0603f;box-shadow:0 2px 10px -5px #d97757}
.shop-full .shop-tab-n{color:#a8a49a}
.shop-full .shop-tab.on .shop-tab-n{color:#d97757}
.shop-full .shop-allbtn{background:var(--card2);border-color:var(--bd1);color:var(--muted)}
.shop-full .shop-allbtn:hover{border-color:#d97757;color:#d97757}
.shop-full .shop-allbtn.on{background:linear-gradient(135deg,#d9775718,#d9775728);border-color:#d97757;color:#c0603f;box-shadow:0 2px 10px -5px #d97757}
.shop-full .shop-summary{color:var(--muted);border-bottom-color:var(--bd1)}
.shop-full .shopitem{background:var(--card2);border-color:var(--bd1);color:var(--text);box-shadow:0 1px 2px rgba(20,30,60,.05)}
.shop-full .shopitem:hover{border-color:#d9775788}
.shop-full .shopitem-nm{color:var(--text)}
.shop-full .shopitem-desc{color:var(--muted)}
.shop-full .shopitem-rare{color:#a8a49a}
.shop-full .shopitem.rare{border-color:#3aa8ff5c;background:linear-gradient(165deg,#3aa8ff0a,var(--card2))}
.shop-full .shopitem.rare .shopitem-rare{color:#2b86d0}
.shop-full .shopitem.epic{border-color:#9b4dff5c;background:linear-gradient(165deg,#9b4dff0d,var(--card2))}
.shop-full .shopitem.epic .shopitem-rare{color:#7b3fd0}
.shop-full .shopitem.legendary{border-color:#e0a01c8a;background:linear-gradient(165deg,#ffb3001a,var(--card2));box-shadow:0 2px 12px -6px #e0a01c}
.shop-full .shopitem.legendary .shopitem-rare{color:#b8790a}
.shop-full .shopitem.equipped{border-color:#00a6bd;box-shadow:0 0 0 1px #00a6bd66,0 3px 12px -6px #00a6bd}
.shop-full .shopitem.legendary.equipped{border-color:#e0a01c;box-shadow:0 0 0 1px #e0a01c88,0 3px 14px -6px #e0a01c}
.shop-full .shopitem-tag{color:var(--muted)}
.shop-full .shopitem.equipped .shopitem-tag{color:#00a6bd}
.shop-full .shopitem-art svg{filter:drop-shadow(0 2px 4px rgba(20,30,60,.22))}

/* ── Sub-category chips ── */
.shop-subtabs{display:flex;flex-wrap:wrap;gap:4px;padding:6px 10px;border-bottom:1px solid var(--bd1);background:var(--card2)}
.shop-subtab{display:inline-flex;align-items:center;gap:3px;background:var(--card);border:1.5px solid var(--bd1);border-radius:16px;padding:4px 10px;cursor:pointer;font-size:11px;font-weight:600;font-family:var(--f-app);color:var(--muted);transition:all .15s;white-space:nowrap}
.shop-subtab.on{background:linear-gradient(135deg,#d9775718,#d9775728);border-color:#d97757;color:#c0603f}
.shop-subtab.gem{border-color:#a86bff44;color:#7b46c9}
.shop-subtab.gem.on{border-color:#a86bff;background:linear-gradient(135deg,#a86bff18,#a86bff28);box-shadow:0 0 6px rgba(168,107,255,.2)}

.shop-full .shopitem-icon-lg{filter:none}
.shop-full .coinpill{color:#d97757}
.shopitem-icon-lg{font-size:40px;line-height:1;filter:drop-shadow(0 0 6px rgba(0,240,255,.3));margin-bottom:4px}
.shopitem-nm{font-family:var(--f-app);font-size:12px;font-weight:600;color:#d0d0ff}
.shopitem-rare{font-family:var(--f-num);font-size:8px;letter-spacing:.5px;color:var(--muted);text-transform:uppercase}
.shopitem-tag{font-family:var(--f-num);font-size:10px;color:#d97757}
.shopitem.equipped .shopitem-tag{color:#d97757}
.shop-full{max-height:90vh!important;max-width:420px!important;display:flex;flex-direction:column}
/* wraps rather than scrolls: a category nobody can see is a category nobody buys from */
.shop-tabs{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;padding:8px 10px;flex-shrink:0;border-bottom:1px solid #00f0ff22;background:linear-gradient(180deg,#0a001500,#0a001533)}
.shop-tabs::-webkit-scrollbar{display:none}
.shop-tab{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;background:#ffffff08;border:1.5px solid transparent;border-radius:10px;padding:6px 3px;cursor:pointer;transition:all .2s;min-width:0;color:#8888aa}
.shop-tab.on{background:linear-gradient(135deg,#00f0ff15,#aa00ff15);border-color:#00f0ff;color:#00f0ff;box-shadow:0 0 8px rgba(0,240,255,.2)}
.shop-tab:hover{background:rgba(0,240,255,.08);border-color:#00f0ff44}
.shop-tab-ic{font-size:18px}
.shop-tab-lbl{font-size:9px;font-weight:700;font-family:var(--f-app);letter-spacing:.2px;line-height:1.1;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* how many items are in there — the weapon rack being the biggest is worth seeing */
.shop-tab-n{position:absolute;top:2px;right:3px;font-family:var(--f-app);font-size:7.5px;font-weight:700;color:#ffffff59}
.shop-tab.on .shop-tab-n{color:#00f0ff}
/* the everything view: a switch in the corner, not a category */
.shop-hdr{gap:7px}
.shop-hdr-t{margin-right:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.shop-allbtn{display:inline-flex;align-items:center;gap:4px;flex-shrink:0;padding:4px 9px;border-radius:20px;border:1px solid #ffffff2e;background:#ffffff0d;color:#9fb1cc;font-family:var(--f-app);font-size:11px;font-weight:700;cursor:pointer;transition:all .2s}
.shop-allbtn:hover{border-color:#00f0ff88;color:#dff6ff}
.shop-allbtn.on{background:linear-gradient(135deg,#00f0ff22,#aa00ff22);border-color:#00f0ff;color:#00f0ff;box-shadow:0 0 8px rgba(0,240,255,.25)}
@media (max-width:380px){.shop-allbtn-l{display:none}}
.shop-body{overflow-y:auto;flex:1;-webkit-overflow-scrolling:touch}
.shop-summary{display:flex;justify-content:space-between;font-size:11px;color:#8888aa;padding:4px 0 8px;border-bottom:1px solid #00f0ff15;margin-bottom:10px}
.shop-grid-full{padding:0 10px 16px}
body[data-skin="sunset"] .pk.w.lit{background:linear-gradient(180deg,#ff9e00,#ff5d3a 40%,#fff);box-shadow:0 0 16px #ff7a3d,0 0 40px #ff7a3d66}
body[data-skin="sunset"] .pk.b.lit{background:linear-gradient(180deg,#ff9e00,#a83200);box-shadow:0 0 14px #ff7a3d}
body[data-skin="neon"] .pk.w.lit{background:linear-gradient(180deg,#06ffa5,#00d488 40%,#fff);box-shadow:0 0 16px #06ffa5,0 0 40px #06ffa566}
body[data-skin="neon"] .pk.b.lit{background:linear-gradient(180deg,#06ffa5,#04694a);box-shadow:0 0 14px #06ffa5}
body[data-skin="candy"] .pk.w.lit{background:linear-gradient(180deg,#ff76d8,#ff94e0 40%,#fff);box-shadow:0 0 16px #ff76d8,0 0 40px #ff76d866}
body[data-skin="candy"] .pk.b.lit{background:linear-gradient(180deg,#ff76d8,#cc1b7a);box-shadow:0 0 14px #ff76d8}
body[data-skin="gold"] .pk.w.lit{background:linear-gradient(180deg,#ffd23f,#e0a800 40%,#fff6d8);box-shadow:0 0 16px #ffd23f,0 0 40px #ffd23f66}
body[data-skin="gold"] .pk.b.lit{background:linear-gradient(180deg,#ffd23f,#9a7400);box-shadow:0 0 14px #ffd23f}
body[data-skin="ocean"] .pk.w.lit{background:linear-gradient(180deg,#00d4ff,#0077b6 40%,#fff);box-shadow:0 0 16px #00d4ff,0 0 40px #00d4ff66}
body[data-skin="ocean"] .pk.b.lit{background:linear-gradient(180deg,#00d4ff,#023e5c);box-shadow:0 0 14px #00d4ff}
body[data-skin="ice"] .pk.w.lit{background:linear-gradient(180deg,#d0f4ff,#7dd3ec 40%,#fff);box-shadow:0 0 16px #a5f3fc,0 0 40px #a5f3fc66}
body[data-skin="ice"] .pk.b.lit{background:linear-gradient(180deg,#a5f3fc,#0891b2);box-shadow:0 0 14px #a5f3fc}
body[data-skin="fire"] .pk.w.lit{background:linear-gradient(180deg,#ff6b35,#c1121f 40%,#fff);box-shadow:0 0 16px #ff6b35,0 0 40px #ff6b3566}
body[data-skin="fire"] .pk.b.lit{background:linear-gradient(180deg,#ff6b35,#6b0f16);box-shadow:0 0 14px #ff6b35}
body[data-skin="galaxy"] .pk.w.lit{background:linear-gradient(180deg,#c084fc,#7c3aed 40%,#fff);box-shadow:0 0 16px #a855f7,0 0 40px #a855f766}
body[data-skin="galaxy"] .pk.b.lit{background:linear-gradient(180deg,#a855f7,#4c1d95);box-shadow:0 0 14px #a855f7}
/* 2026-12-11: four skins were on sale without a lit colour of their own (the key stayed the basic clay after the purchase) */
body[data-skin="jade"] .pk.w.lit{background:linear-gradient(180deg,#3ddc84,#1fa860 40%,#fff);box-shadow:0 0 16px #3ddc84,0 0 40px #3ddc8466}
body[data-skin="jade"] .pk.b.lit{background:linear-gradient(180deg,#3ddc84,#0d3a24);box-shadow:0 0 14px #3ddc84}
body[data-skin="magma"] .pk.w.lit{background:linear-gradient(180deg,#ff5a1a,#d63a00 40%,#fff);box-shadow:0 0 16px #ff5a1a,0 0 40px #ff5a1a66}
body[data-skin="magma"] .pk.b.lit{background:linear-gradient(180deg,#ff5a1a,#3a0d00);box-shadow:0 0 14px #ff5a1a}
body[data-skin="keysakura"] .pk.w.lit{background:linear-gradient(180deg,#ff8fc0,#f06aa6 40%,#fff);box-shadow:0 0 16px #ff8fc0,0 0 40px #ff8fc066}
body[data-skin="keysakura"] .pk.b.lit{background:linear-gradient(180deg,#ff8fc0,#5c1236);box-shadow:0 0 14px #ff8fc0}
body[data-skin="void"] .pk.w.lit{background:linear-gradient(180deg,#a86bff,#6d3fd6 40%,#fff);box-shadow:0 0 16px #a86bff,0 0 40px #a86bff66}
body[data-skin="void"] .pk.b.lit{background:linear-gradient(180deg,#a86bff,#0a0616);box-shadow:0 0 14px #a86bff}
/* Prism is the one legendary skin allowed to keep a moving multi-hue gradient —
   unlike the app's own default styling, a purchased cosmetic's whole value is
   looking different/special, so this is exempt from the one-flat-pink rule. */
body[data-skin="prism"] .pk.w.lit,body[data-skin="prism"] .pk.b.lit{background:linear-gradient(180deg,#ff5252,#ffd23f,#06ffa5,#00d4ff,#a855f7,#ff76d8);background-size:100% 400%;animation:prismshift 3s linear infinite;box-shadow:0 0 16px #d97757,0 0 40px #d9775766}
@keyframes prismshift{0%{background-position:50% 0%}100%{background-position:50% 400%}}
/* Shop-purchased cosmetic backgrounds only apply in dark mode — a light-mode choice
   must always win, so equipping Aurora/Ember/Forest can't force a dark screen back on. */
html[data-theme="dark"] body[data-theme="aurora"] .tg{background:radial-gradient(120% 90% at 30% 0%,#0b2a3a,#0a1326 60%,#070a16)}
html[data-theme="dark"] body[data-theme="ember"] .tg{background:radial-gradient(120% 90% at 70% 0%,var(--grad1),#180b10 55%,#0a0708)}
html[data-theme="dark"] body[data-theme="forest"] .tg{background:radial-gradient(120% 90% at 40% 0%,#0c2a1c,#0a1a16 60%,#070f0c)}
html[data-theme="dark"] body[data-theme="sakura"] .tg{background:radial-gradient(120% 90% at 50% 0%,#3a1a2e,#220f1c 55%,#120810)}
html[data-theme="dark"] body[data-theme="deepsea"] .tg{background:radial-gradient(120% 90% at 30% 0%,#052030,#031824 60%,#01080c)}
html[data-theme="dark"] body[data-theme="volcano"] .tg{background:radial-gradient(120% 90% at 60% 0%,#3a1005,#220a08 55%,#100403)}
html[data-theme="dark"] body[data-theme="starlight"] .tg{background:radial-gradient(120% 90% at 40% 0%,#1a0a3a,#12082a 55%,#08041a)}
.songready{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:rgba(5,9,16,.5);backdrop-filter:blur(2px);padding:20px;text-align:center}
.songready-info{font-family:var(--f-app);font-size:15px;color:#ffcfe9}
.songtempo{display:flex;gap:8px}
.songtempobtn{padding:7px 15px;border-radius:10px;background:var(--card);border:1px solid #ffffff18;color:var(--muted);font-family:var(--f-app);font-size:12px;font-weight:700;cursor:pointer}
.songtempobtn.on{border-color:#d97757;color:#d97757;background:rgba(217,119,87,.08)}
.songready-btns{display:flex;gap:11px;flex-wrap:wrap;justify-content:center}
.songbtn{padding:12px 22px;border-radius:12px;font-family:var(--f-app);font-size:13px;font-weight:700;cursor:pointer;border:1px solid}
.songbtn.go{background: #d97757;border-color:transparent;color:var(--card2);box-shadow:0 6px 22px -8px #d97757}
.songbtn.ghost{background:transparent;border-color:var(--bd5);color:var(--text2)}
.songbtn:active{transform:scale(.96)}
.songsrc{font-family:var(--f-num);font-size:11px;color:var(--muted)}
.songlanes{display:flex;gap:3px;padding:7px 4px;flex-shrink:0;background:var(--card3);border-top:1px solid #d9775722}
.songlane{flex:1;padding:13px 2px;border-radius:9px;border:1px solid hsla(var(--lh,332),70%,55%,.4);background:hsla(var(--lh,332),70%,50%,.1);color:hsla(var(--lh,332),85%,76%,1);font-family:var(--f-app);font-size:14px;font-weight:700;cursor:pointer}
.songlane:active{background:hsla(var(--lh,332),80%,55%,.35);transform:translateY(1px)}
/* responsive game keyboard — fills full width on any device */
.gpwrap{flex-shrink:0;background:var(--card3);border-top:1px solid #d9775722;padding:4px 0 calc(4px + env(safe-area-inset-bottom,0px))}
.gprow{position:relative;display:flex;gap:2px;width:100%;max-width:1200px;margin:0 auto;padding:0 4px;height:clamp(54px,11vh,140px)}
.gpw{position:relative;flex:1;min-width:0;height:100%;background: #ffffff;border:1px solid #d4cfc5;border-top:none;border-radius:0 0 6px 6px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:5px;cursor:pointer;box-shadow:0 3px 5px rgba(0,0,0,.4);transition:filter .08s,transform .05s;-webkit-tap-highlight-color:transparent}
.gpfinger{position:absolute;top:3px;left:50%;transform:translateX(-50%);width:15px;height:15px;border-radius:50%;background:#ff5252;color:#fff;font-size:9px;font-weight:700;font-family:var(--f-app);display:flex;align-items:center;justify-content:center;box-shadow:0 0 8px #ff525299;z-index:6;pointer-events:none}
.gpw span{font-family:var(--f-num);font-size:clamp(8px,1.7vw,14px);color:var(--muted);pointer-events:none}
.gpw:active{transform:translateY(2px)}
.gpw.lit{background:#d97757;box-shadow:0 0 16px #d97757,0 0 38px #d9775766}
.gpw.pressed{transform:translateY(2px);filter:brightness(.94)}
.gpb{position:absolute;top:0;height:62%;background:#1a1a1a;border:1px solid #111;border-radius:0 0 5px 5px;z-index:2;cursor:pointer;box-shadow:0 4px 8px rgba(0,0,0,.8);-webkit-tap-highlight-color:transparent}
.gpb:active{transform:translateY(1px)}
.gpb.lit{background:#d97757;box-shadow:0 0 14px #d97757}
.gpb.pressed{transform:translateY(1px);filter:brightness(1.3)}
.gpw.flash{animation:keypop .32s ease-out}
.gpb.flash{animation:keypop .32s ease-out}
/* realistic, slidable keyboard (voice mode): taller keys, swipe to reach octaves */
.gpscroll{overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;scrollbar-width:thin}
.gpscroll::-webkit-scrollbar{height:5px}
.gpscroll::-webkit-scrollbar-thumb{background:#d9775755;border-radius:3px}
.gpscroll .gprow{height:clamp(118px,23vh,188px);gap:2px}
.gpscroll .gpw span{font-size:10px}
/* song library: filters, favorites, first song */
.songfilters{display:flex;gap:7px;overflow-x:auto;padding:0 14px 10px;scrollbar-width:none}
.songfilters::-webkit-scrollbar{display:none}
.songfilter{flex:0 0 auto;padding:7px 14px;border-radius:20px;border:1px solid var(--bd2);background:var(--card);color:var(--muted);font-family:var(--f-app);font-size:13px;font-weight:700;cursor:pointer}
.songfilter.on{background: #d97757;color:var(--card2);border-color:transparent}
.genrefilters{display:flex;gap:6px;overflow-x:auto;padding:0 14px 10px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.genrefilters::-webkit-scrollbar{display:none}
.genrechip{flex:0 0 auto;padding:5px 13px;border-radius:18px;border:1.5px solid var(--bd2);background:transparent;color:var(--muted);font-size:12.5px;font-weight:600;cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s,color .15s}
.genrechip.active{background:#6c47ff;border-color:#6c47ff;color:#fff}
/* the line under the chips when an era is chosen: its years, its composers, how many pieces */
.erainfo{padding:0 16px 8px;font-size:12px;line-height:1.35;color:var(--muted)}
.erainfo b{color:var(--text);font-weight:700}
/* the library is long (1,000+ songs): cards that are off the screen are neither laid out nor painted until they scroll near */
.songgrid>.songcard{content-visibility:auto;contain-intrinsic-size:auto 72px}
/* a long title (the classical ones carry a catalogue number and the composer) wraps before the favourite star in the corner, not under it */
.songgrid .songcard-nm{padding-right:26px;overflow-wrap:anywhere}
/* the orange heading that opens each section of the song grid — a category or an era, then its years and how many songs it holds (owner, 2026-10-02) */
.songsec{display:flex;align-items:baseline;gap:9px;margin:16px 2px -3px;padding:0;font-family:var(--f-app);min-width:0}
.songgrid>.songsec:first-child{margin-top:2px}
.songsec-nm{flex:0 1 auto;min-width:0;font-size:16px;font-weight:800;line-height:1.25;color:var(--clay,#d97757)}
.songsec-sub{flex:0 0 auto;font-size:11.5px;font-weight:600;color:var(--muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.songsec::after{content:"";flex:1 1 12px;min-width:12px;height:1px;align-self:center;background:linear-gradient(90deg,rgba(217,119,87,.5),rgba(217,119,87,0))}
.drillhint{padding:0 16px 10px;margin:0;color:var(--muted);font-size:12.5px;line-height:1.45}
.songcontinue{padding:0 14px 4px}
.songcontinue .songcard{width:100%;box-sizing:border-box} /* a button shrinks to its text outside the grid */
.songcontinue-lbl{font-family:var(--f-app);font-size:11px;font-weight:700;color:#d97757;letter-spacing:1px;margin-bottom:6px}
.songcard{position:relative}
.favbtn{position:absolute;top:7px;right:34px;font-size:18px;line-height:1;color:var(--muted);background:none;border:none;cursor:pointer;padding:4px;z-index:2}
.favbtn.on{color:#d97757;text-shadow:0 0 10px #d9775766}
.songempty{grid-column:1/-1;text-align:center;color:var(--muted);font-family:var(--f-app);font-size:14px;padding:24px}
/* The "our own" shelf: a line saying how many pieces there are and that they are ours, and
   the Original badge on every card. The badge uses the same accent the section headings use,
   so a reader can tell at a glance that this shelf is not someone else's repertoire. */
.songorigbar{font-family:var(--f-app);font-size:12px;color:var(--muted);padding:0 14px 10px;line-height:1.5}
.songcard-og{font-size:9.5px;font-weight:700;letter-spacing:.4px;padding:1px 6px;border-radius:999px;color:#d97757;border:1px solid #d9775755;background:#d9775714}
.aicreate{display:block;width:calc(100% - 28px);margin:0 14px 10px;padding:11px;border-radius:13px;border:1px solid #d9775755;background:var(--card3);color:var(--text);font-family:var(--f-app);font-size:13px;font-weight:700;cursor:pointer}
.aicreate:active{transform:scale(.99)}
.aicreate-hint{font-family:var(--f-app);font-size:13px;color:var(--muted);margin:0 0 10px;line-height:1.4}
.aicreate-in{width:100%;box-sizing:border-box;padding:11px 13px;border-radius:11px;border:1px solid var(--bd4);background:var(--card2);color:var(--text);font-family:var(--f-app);font-size:15px}
.aicreate-in:focus{outline:none;border-color:#d97757}
.aicreate-err{color:#ff5252;font-family:var(--f-app);font-size:12px;margin-top:8px}
.favbtn.del{color:#ff5252;font-size:15px}
.songcard.locked{opacity:.55;filter:grayscale(.5)}
.songcard.locked .songcard-meta span:last-child{color:#d97757}
/* record & playback bar (main keyboard) */
.recbar{display:flex;align-items:center;justify-content:center;gap:9px;padding:2px 8px 10px}
.recbtn{padding:8px 18px;border-radius:20px;border:1px solid var(--bd4);background:var(--card);color:var(--text2);font-family:var(--f-app);font-size:11px;font-weight:700;cursor:pointer}
.recbtn.on{background: #ff5252;color:#fff;border-color:transparent;animation:metblink 1.1s steps(2) infinite}
.recbtn.ghost{background:transparent}
.recbtn.ai{background: #d97757;color:var(--card2);border-color:transparent}
.recbtn:disabled{opacity:.4;cursor:default}
.recbtn:active:not(:disabled){transform:scale(.96)}
.recdot{font-family:var(--f-num);font-size:11px;color:#ff5252;font-weight:700}
.songsrcbar{text-align:center;font-family:var(--f-num);font-size:10px;color:var(--muted);padding:5px;padding-bottom:calc(5px + env(safe-area-inset-bottom,0px));flex-shrink:0}
/* Result screen must SCROLL when its content outgrows the screen: stars +
   score grid + AI analysis + drill segments + share/challenge buttons easily
   exceed one viewport on a phone. justify-content:center used to clip both
   the top AND bottom of the overflow with no way to reach it (classic
   flexbox centering + overflow trap); margin:auto on the ends keeps the
   centered look when content fits while letting it scroll when it does not. */
.songresult{flex:1;display:flex;flex-direction:column;align-items:center;gap:15px;padding:24px;text-align:center;overflow-y:auto;min-height:0;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.songresult>*{flex-shrink:0;margin-left:auto;margin-right:auto}
.songresult>:first-child{margin-top:auto}
.songresult>:last-child{margin-bottom:auto}
.songstars{font-size:46px;color:#d97757;letter-spacing:6px;text-shadow:0 0 24px #d9775766;animation:popcount .6s ease-out}
/* Setlist finale banner — score/max-combo shown lower on this same result
   screen are already the whole concert's totals; this just names them and
   lists each song's own stars. */
.concertrecap{width:100%;padding:14px;border-radius:16px;background:linear-gradient(135deg,rgba(167,139,250,.18),rgba(139,92,246,.06));border:1.5px solid #a78bfa55}
.concertrecap-title{font-family:var(--f-app);font-size:16px;font-weight:900;color:#c4b5fd;text-shadow:0 0 14px #a78bfa66}
.concertrecap-songs{display:flex;flex-direction:column;gap:5px;margin-top:9px;font-family:var(--f-app);font-size:13px;color:var(--text2)}
.concertrecap-song{display:flex;justify-content:space-between;gap:10px}
.songresult-acc{font-family:var(--f-app);font-size:40px;font-weight:900;color:var(--text)}
.songresult-grid{display:grid;grid-template-columns:1fr 1fr;gap:11px;width:100%;max-width:300px}
.songresult-grid>div{background:var(--card);border:1px solid var(--bd1);border-radius:12px;padding:11px}
.songresult-grid span{display:block;font-family:var(--f-app);font-size:11px;color:var(--muted)}
.songresult-grid b{font-family:var(--f-app);font-size:18px;color:#d97757}
.songanalysis{width:100%;max-width:300px;text-align:left;background:var(--card);border:1px solid var(--bd1);border-radius:12px;padding:12px 13px}
.songanalysis-load{font-family:var(--f-app);font-size:13px;color:var(--muted);text-align:center;animation:flamepulse .8s ease-in-out infinite alternate}
.songanalysis-hd{font-family:var(--f-app);font-size:11px;font-weight:700;letter-spacing:.4px;color:#d97757;margin-bottom:6px}
.songanalysis-weak{font-family:var(--f-app);font-size:14px;font-weight:700;color:var(--text);margin-bottom:8px}
.songanalysis-steps{margin:0;padding-left:18px;font-family:var(--f-app);font-size:12.5px;line-height:1.6;color:var(--text2)}
.songanalysis-steps li{margin-bottom:3px}
.studioback{position:absolute;left:12px;top:12px;background:rgba(255,255,255,.06);border:1px solid var(--bd4);color:var(--text2);border-radius:9px;padding:6px 12px;font-family:var(--f-app);font-size:13px;font-weight:600;cursor:pointer;z-index:2}
/* the songs page opens on a back button alone — no title block (owner, 2026-10-01) */
.songtop{padding:10px 14px 8px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.shop-full .shop-category{flex:none;margin:8px 12px;width:calc(100% - 24px);box-sizing:border-box}
.songtop .song-category{flex:1 1 95px}
.shop-full .shop-category,.songtop .song-category{min-width:0;max-width:100%;height:44px;padding:0 10px;border-radius:22px;border:1px solid var(--bd2);font:600 14px var(--f-app);background:var(--clay-btn,#a73921);color:white;cursor:pointer;text-overflow:ellipsis}
:is(.shop-category,.song-category) :is(option,optgroup){color:CanvasText;background:Canvas}
.shop-full .shop-category:focus-visible,.songtop .song-category:focus-visible{outline:2px solid var(--text);outline-offset:2px}
@media(max-width:440px){.songpage .songtop{gap:6px;padding-inline:10px}.songpage .songtop :is(.studioback,.songfiltbtn){padding-inline:9px;font-size:13px}.songtop .song-category{font-size:13px;padding-inline:6px}}
.songtop .studioback{position:static;flex:0 0 auto}
/* the Original Content page's own heading, sitting next to Back on the same row */
.songh1{margin:0;font-size:20px;font-weight:800;letter-spacing:-.01em;color:var(--text1);display:flex;align-items:center;gap:6px}
.songh1 small{font-size:12px;font-weight:600;color:var(--muted);letter-spacing:0}
/* the entry button on the song list, next to Back (owner marked the spot on
   the song page, so it sits on the same row rather than under it). Purple with
   white text and its own icon slot (owner, 2026-10-04) — the one solid block of
   colour on a page of outlines, so the way into the shelf is the thing the eye
   lands on first. */
.songnow{display:flex;flex-direction:column;gap:8px;padding:12px;margin:0 14px 12px;border-radius:16px;background:var(--card);border:1px solid var(--bd2)}
.songnow .songcontinue-lbl{margin:0}
.songfiltbtn{margin-left:auto;min-height:44px;padding:0 14px;border-radius:22px;border:1.5px solid var(--bd2);background:transparent;color:var(--text);font-family:var(--f-app);font-size:13.5px;font-weight:700;cursor:pointer;position:relative}
.songfiltbtn.on{border-color:var(--clay);color:var(--clay)}
.songfiltdot{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--clay);margin-left:6px;vertical-align:middle}
.songfilters[hidden]{display:none}
.songfilter,.genrechip{min-height:40px}
.genrechip.active{background:var(--clay);border-color:var(--clay)}
.songocbtn{margin:0;padding:9px 14px;border-radius:12px;border:1px solid #ffffff2e;background:linear-gradient(180deg,#8b5cf6,#6d28d9);color:#fff;font-family:var(--f-app);font-size:13.5px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:8px;flex:1 1 auto;min-width:0;text-align:left;box-shadow:0 6px 18px -10px #6d28d9}
.songocbtn:hover{background:linear-gradient(180deg,#9d78f8,#7c3aed)}
.songocbtn:active{transform:scale(.99)}
.songocbtn b{font-weight:800;color:#fff}
.songocbtn-ic{font-size:15px;line-height:1;flex:0 0 auto}
.songocbtn-sub{color:#ffffffc7;font-weight:600;font-size:12px;margin-left:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media (max-width:430px){.songocbtn-sub{display:none}}
/* sight-reading */
.sightov .practicebody{align-items:stretch}
.staffwrap{background:var(--card);border:1px solid var(--bd2);border-radius:16px;padding:14px 8px;margin:6px 0;transition:box-shadow .2s,border-color .2s}
.staffwrap.ok{border-color:#d97757;box-shadow:0 0 24px -8px #d97757}
.staffwrap.bad{border-color:#ff5252;box-shadow:0 0 24px -8px #ff5252}
.staffwrap.phraseclean{border-color:#ffd23f;box-shadow:0 0 32px -6px #ffd23f}
.sightphrase{letter-spacing:2px;font-size:14px;color:#d97757}
.sightstreak{font-family:var(--f-app);color:#ffd23f;text-shadow:0 0 10px #ffd23f99;animation:sightstreakpop .3s ease}
@keyframes sightstreakpop{0%{transform:scale(1.3)}100%{transform:scale(1)}}
.staffsvg{display:block;max-height:175px}
.clefsel{display:flex;gap:8px;justify-content:center;margin:8px 0 2px}
.clefbtn{display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:11px;border:1px solid var(--bd2);background:rgba(255,255,255,.03);color:var(--muted);font-family:var(--f-app);font-size:13px;font-weight:700;cursor:pointer;transition:all .2s}
.clefbtn .clefgly{font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1}
.clefbtn.on{color:#d97757;border-color:#d97757aa;background: rgba(217,119,87,.16);box-shadow:0 0 18px -8px #d97757}
.clefbtn:active{transform:scale(.96)}
.clefbest{font-family:var(--f-num);font-size:10px;color:#ffd23f;margin-left:2px}
/* Belt ranking — header badge always visible during play; the promotion
   celebration reuses the existing gold .punlock treatment as-is (the belt's
   own icon already carries its color, from white through black). */
.sightbelt{display:flex;align-items:center;gap:5px;font-family:var(--f-app);font-size:12px;font-weight:700;color:var(--text2);background:var(--card3);border:1px solid var(--bd2);border-radius:20px;padding:5px 11px;flex-shrink:0}
.sightbelt span{font-size:15px}
.sightnewbest{font-family:var(--f-app);font-size:13px;font-weight:800;color:#ffd23f;text-shadow:0 0 12px #ffd23f77}
.beltprog{width:100%;padding:10px 14px;border-radius:12px;background:var(--card3);border:1px solid var(--bd2)}
.beltprog-row{display:flex;justify-content:space-between;font-family:var(--f-app);font-size:12.5px;font-weight:700;color:var(--text2)}
.beltprog-bar{margin-top:7px}
.beltprog-count{margin-top:5px;font-family:var(--f-num);font-size:10px;color:var(--muted);text-align:center}
.sighthint{text-align:center;font-family:var(--f-app);font-size:15px;font-weight:600;color:var(--text2);min-height:22px;margin:4px 0 8px}
.sighthint.show{color:#d97757}
/* camera coach */
.camov .camstage{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#04070d}
.camvideo,.camcanvas{position:absolute;max-width:100%;height:100%;width:auto;transform:scaleX(-1)}
.camcanvas{pointer-events:none}
.camoverlay{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:24px;background:rgba(4,8,14,.78);font-family:var(--f-app);font-size:15px;color:#ffcfe9}
.camoverlay.err{color:#ff9ebd}
.camcoach{position:absolute;left:10px;right:10px;bottom:10px;max-height:55%;overflow-y:auto;background:rgba(8,14,26,.93);border:1px solid #d9775766;border-radius:14px;padding:13px 15px;backdrop-filter:blur(4px)}
.camcoach-load{font-family:var(--f-app);font-size:14px;color:#d97757;text-align:center;animation:flamepulse .8s ease-in-out infinite alternate}
.camcoach-hd{font-family:var(--f-app);font-size:12px;font-weight:700;color:#d97757;margin-bottom:6px}
.camcoach-tx{font-family:var(--f-app);font-size:14px;line-height:1.5;color:#f5ede8;white-space:pre-wrap;margin-bottom:8px}
.camspeaking{animation:flamepulse .6s ease-in-out infinite alternate}
.camrecap{text-align:center}
.camrecap-pct{font-family:var(--f-app);font-size:26px;font-weight:900;color:#f5ede8;margin:4px 0}
.camrecap-trend{font-family:var(--f-app);font-size:13px;color:#d97757;margin-bottom:10px}
.camstreak-badge{display:inline-flex;align-items:center;gap:3px;margin-left:8px;font-family:var(--f-num);font-size:11px;font-weight:700;color:#ffd23f;background:rgba(255,210,63,.12);border:1px solid rgba(255,210,63,.4);border-radius:20px;padding:2px 9px}
.camrecap-streak{font-family:var(--f-app);font-size:13px;font-weight:700;color:#ffd23f;margin-bottom:6px}
.camrecap-streak.tierup{animation:flamepulse .7s ease-in-out infinite alternate}
.camrecap-tierup-tag{display:inline-block;margin-left:6px;font-size:10px;font-weight:900;color:#d97757}
.camrecap-reward{font-family:var(--f-num);font-size:12px;color:#d97757;margin-bottom:10px}
/* Auto Teaching real-time coaching card */
.atpopup{position:fixed;inset:0;z-index:1300;display:flex;align-items:center;justify-content:center;background:rgba(10,5,9,.72);backdrop-filter:blur(3px);animation:fadein .25s;padding:18px 16px}
.atpopup-card{width:100%;max-width:420px;background:var(--card);border:1px solid #d9775755;border-radius:18px;padding:16px 17px;box-shadow:0 -10px 34px -10px #000,0 0 26px -10px #d9775766;animation:installin .28s ease-out}
.atpopup-hd{display:flex;align-items:center;gap:8px;margin-bottom:10px}
.atpopup-ic{font-size:20px}
.atpopup-tt{flex:1;font-family:var(--f-app);font-size:13px;font-weight:700;letter-spacing:.4px;color:#d97757}
.atpopup-x{background:none;border:none;color:var(--muted);font-size:20px;line-height:1;cursor:pointer;padding:2px 4px}
.atpopup-weak{font-family:var(--f-app);font-size:16px;font-weight:700;color:var(--text);margin-bottom:10px}
.atpopup-steps{margin:0 0 14px;padding:0;list-style:none;display:flex;flex-direction:column;gap:7px;font-family:var(--f-app);font-size:14px;color:var(--text2)}
.atpopup-steps li{margin:0}
.atpopup-step{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;background:rgba(217,119,87,.07);border:1px solid var(--bd5);border-radius:11px;padding:9px 12px;color:var(--text);font-family:var(--f-app);font-size:14px;line-height:1.45;cursor:pointer}
.atpopup-step:active{background:rgba(217,119,87,.16)}
.atpopup-step-go{color:#d97757;font-weight:900;font-size:15px;flex-shrink:0}
.atpopup-ok{width:100%;background: #d97757;color:#fff;border:none;border-radius:12px;padding:11px;font-family:var(--f-app);font-size:12px;font-weight:700;letter-spacing:.5px;cursor:pointer}
.camfoot-btns{display:flex;gap:8px;justify-content:center}
.camfoot .songsrcbar{font-size:13.5px;font-weight:600;color:#e8d5cc;font-family:var(--f-app);letter-spacing:.2px}
.cammsg{position:absolute;left:0;right:0;bottom:14px;text-align:center;font-family:var(--f-app);font-size:18px;font-weight:800;color:#fff;text-shadow:0 2px 10px #000,0 0 22px rgba(0,0,0,.7);padding:0 16px}
/* ═══ camera coach GAME HUD (fun pass) ═══ */
.camgame-hud{position:absolute;top:10px;left:10px;right:10px;display:flex;flex-direction:column;gap:6px;pointer-events:none;z-index:3}
.camgame-score{display:flex;align-items:center;gap:8px}
.camgame-rank{font-size:20px;filter:drop-shadow(0 2px 6px rgba(0,0,0,.6))}
.camgame-bar{flex:1;height:12px;border-radius:8px;background:rgba(8,14,26,.75);border:1px solid rgba(217,119,87,.45);overflow:hidden;backdrop-filter:blur(3px)}
.camgame-fill{height:100%;border-radius:8px;background:linear-gradient(90deg,#d97757,#ffb347,#ffd23f);transition:width .35s ease;box-shadow:0 0 12px -2px #d97757}
.camgame-num{font-size:13px;font-weight:700;color:#fff;text-shadow:0 2px 6px #000;min-width:26px;text-align:right;font-family:var(--f-num)}
.camgame-side{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:22px}
.camgame-combo{font-family:var(--f-app);font-size:14px;font-weight:900;color:#ffd23f;text-shadow:0 2px 8px #000}
.camgame-combo small{font-family:var(--f-app);font-size:11px;font-weight:700;color:#fff;opacity:.9;margin-left:4px}
.camgame-combo.c1{animation:flamepulse .6s ease-in-out infinite alternate}
.camgame-combo.c2{color:#ffb347;font-size:16px;animation:flamepulse .5s ease-in-out infinite alternate}
.camgame-combo.c3{color:#ffd23f;font-size:18px;text-shadow:0 0 14px #ffd23f;animation:flamepulse .4s ease-in-out infinite alternate}
.camgame-stars{font-family:var(--f-num);font-size:13px;font-weight:700;color:#ffd23f;background:rgba(255,210,63,.12);border:1px solid rgba(255,210,63,.4);border-radius:20px;padding:2px 10px}
.cammission{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:min(88%,380px);background:rgba(8,14,26,.82);border:1.5px solid #d97757aa;border-radius:16px;padding:14px 18px;backdrop-filter:blur(6px);z-index:2;pointer-events:none;text-align:center;box-shadow:0 8px 40px rgba(0,0,0,.45)}
.cammission-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:3px}
.cammission-lbl{font-family:var(--f-app);font-size:12px;font-weight:700;letter-spacing:1px;color:#ffb98a}
.cammission-timer{font-size:15px;font-weight:700;color:#fff;opacity:.95;font-family:var(--f-num);background:rgba(217,119,87,.18);border-radius:10px;padding:1px 9px}
.cammission-txt{font-family:var(--f-app);font-size:23px;font-weight:900;line-height:1.25;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.5);margin-bottom:4px}
.cammission-how{font-family:var(--f-app);font-size:14.5px;font-weight:600;line-height:1.45;color:#e8d5cc;margin-bottom:9px}
.cammission-bar{height:9px;border-radius:6px;background:rgba(255,255,255,.14);overflow:hidden}
.cammission-fill{height:100%;border-radius:6px;background:linear-gradient(90deg,#d97757,#ffd23f);transition:width .3s ease;box-shadow:0 0 10px -2px #ffd23f}
.campraise{position:absolute;top:22%;left:50%;font-family:var(--f-app);font-size:clamp(18px,5vw,26px);font-weight:900;color:#ffd23f;text-shadow:0 3px 16px #000,0 0 24px rgba(255,210,63,.5);z-index:5;pointer-events:none;animation:campraise-pop .45s cubic-bezier(.2,1.6,.4,1)}
@keyframes campraise-pop{0%{transform:translate(-50%,-50%) scale(.4);opacity:0}100%{transform:translate(-50%,-50%) scale(1);opacity:1}}
.camrecap-game{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;font-family:var(--f-app);font-size:13px;font-weight:700;color:#ffd23f;margin-bottom:8px}
.camfoot{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--bd3);flex-shrink:0}
/* leaderboard */
.lbmine{margin-left:auto;font-family:var(--f-num);font-size:11px;font-weight:400;color:#d97757}
.lblist{display:flex;flex-direction:column;gap:5px}
.lbpodium{display:flex;align-items:flex-end;justify-content:center;gap:8px;margin-bottom:12px}
.lbpod{flex:1;max-width:108px;display:flex;flex-direction:column;align-items:center;gap:3px;background:var(--card3);border:1px solid var(--bd1);border-radius:12px 12px 0 0;padding:10px 6px}
.lbpod.p1{padding-bottom:30px;border-color:#d9775766;box-shadow:0 0 18px -6px #d97757}
.lbpod.p2{padding-bottom:18px}
.lbpod.me{border-color:#d97757;background:var(--card3)}
.lbpod-medal{font-size:22px}
.lbpod-ava{width:34px;height:34px;border-radius:50%;background: #d97757;color:var(--card2);font-family:var(--f-app);font-weight:900;font-size:15px;display:flex;align-items:center;justify-content:center}
.lbpod.p1 .lbpod-ava{width:42px;height:42px;font-size:18px}
.lbpod-nm{font-family:var(--f-app);font-size:11px;font-weight:700;color:var(--text);max-width:96px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lbpod-exp{font-family:var(--f-app);font-size:11px;font-weight:700;color:#d97757}
.lbtonext{text-align:center;font-family:var(--f-app);font-size:12px;font-weight:600;color:#d97757;margin-bottom:8px}
.leaguereset{font-size:10px;color:var(--muted);font-family:var(--f-num);text-align:center;margin-top:10px;letter-spacing:.3px}
.gemrow{display:flex;align-items:center;justify-content:space-between;gap:10px}
.gemrow-bal{font-family:var(--f-app);font-size:14px;font-weight:700;color:#a855f7}
.gemrow-x{background:rgba(168,85,247,.12);color:#a855f7;border:1px solid #a855f755;border-radius:9px;padding:8px 12px;font-family:var(--f-app);font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}
.gemrow-x:disabled{opacity:.4;cursor:default}
.cqbar{height:10px;border-radius:6px;background:var(--card2);overflow:hidden;margin-bottom:6px}
.cqbar div{height:100%;border-radius:6px;background:linear-gradient(90deg,#788c5d,#d97757);transition:width .5s}
.cqstat{font-family:var(--f-app);font-size:12px;font-weight:700;color:var(--text);text-align:center}
.wktrack{display:flex;gap:5px;margin-bottom:10px}
.wktrack-seg{flex:1;height:6px;border-radius:4px;background:var(--card);border:1px solid var(--bd2)}
.wktrack-seg.done{background:#d97757;border-color:#d97757;box-shadow:0 0 8px -1px #d97757aa}
.wkrow{display:flex;align-items:center;gap:11px;padding:9px 4px}
.wkic{font-size:22px;flex-shrink:0}
.wkbody{flex:1;min-width:0}
.wktop{display:flex;justify-content:space-between;font-family:var(--f-app);font-size:13px;color:var(--text2);margin-bottom:4px}
.wktop b{color:#d97757;font-family:var(--f-app);font-size:11px}
.wkrow.done .wktop b{color:#d97757}
.wkbar{height:7px;border-radius:4px;background:var(--card);overflow:hidden}
.wkbar div{height:100%;border-radius:4px;background: #d97757;transition:width .4s}
.wkrow.done .wkbar div{background: #d97757}
.lbrow{display:flex;align-items:center;gap:11px;padding:9px 11px;border-radius:10px;background:var(--card);border:1px solid var(--bd6);animation:lbin .3s ease-out both}
@keyframes lbin{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:translateX(0)}}
.lbrow.me{border-color:#d9775766;background:rgba(217,119,87,.08)}
.lbrank{min-width:26px;text-align:center;font-family:var(--f-app);font-size:13px;font-weight:700;color:var(--muted)}
.lbrank.top{font-size:17px}
.lbname{flex:1;min-width:0;font-family:var(--f-app);font-size:14px;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lbrow.me .lbname{color:#d97757}
.lbexp{font-family:var(--f-app);font-size:13px;font-weight:700;color:#d97757;white-space:nowrap}
.lbexp small{font-size:9px;color:var(--muted)}
.lbempty{text-align:center;font-family:var(--f-app);font-size:13px;color:var(--muted);padding:14px}
.songcard-badge{display:inline-block;margin-left:7px;font-family:var(--f-app);font-size:8px;font-weight:700;letter-spacing:1px;color:var(--card2);background:var(--sc,#d97757);border-radius:5px;padding:2px 5px;vertical-align:middle}
/* B5: Warmup banner */
.warmup-banner{display:flex;align-items:center;gap:12px;margin:10px 14px 0;padding:14px 16px;background:rgba(217,119,87,.1);border:1px solid rgba(217,119,87,.3);border-radius:14px;animation:fadein .3s}
.warmup-banner-ic{font-size:26px;flex-shrink:0}
.warmup-banner-body{flex:1;min-width:0}
.warmup-banner-title{font-family:var(--f-app);font-size:15px;font-weight:700;color:var(--text)}
.warmup-banner-sub{font-size:11px;color:var(--muted);margin-top:2px}
.warmup-banner-btn{font-family:var(--f-app);font-size:13px;font-weight:700;background:#d97757;color:#fff;border:none;border-radius:10px;padding:7px 14px;cursor:pointer;flex-shrink:0}
.warmup-banner-skip{font-size:11px;color:var(--muted);background:none;border:none;cursor:pointer;flex-shrink:0;padding:4px}
/* E4: Event countdown */
.event-countdown{display:flex;align-items:center;gap:10px;margin:10px 14px 0;padding:12px 16px;background:rgba(217,119,87,.08);border:1px solid rgba(217,119,87,.25);border-radius:14px;cursor:pointer;font-family:var(--f-num);font-size:12px}
.event-ic{font-size:18px;flex-shrink:0}
.event-name{flex:1;color:var(--text);font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.event-days{color:#d97757;font-weight:700;flex-shrink:0}
.event-hint{font-size:11px;color:var(--muted);flex-shrink:0}
.event-set-btn{display:block;width:calc(100% - 28px);margin:10px 14px 0;padding:10px;font-family:var(--f-app);font-size:13px;font-weight:700;color:var(--muted);background:transparent;border:1px dashed var(--bd2);border-radius:12px;cursor:pointer;text-align:center}
.event-set-btn:hover{border-color:var(--bd4);color:var(--text)}
/* D4: Chord Mood Board */
.chord-mood-panel{background:var(--card3);border-radius:12px;padding:14px;border:1px solid var(--bd1)}
.chord-mood-desc{font-size:12px;color:var(--muted);margin-bottom:12px;line-height:1.5}
.chord-mood-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.chord-btn{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 6px;background:var(--card2);border:1px solid var(--bd1);border-radius:10px;cursor:pointer;transition:all .2s;font-family:inherit}
.chord-btn:hover{border-color:#d97757;background:rgba(217,119,87,.08)}
.chord-btn.playing{border-color:#d97757;background:rgba(217,119,87,.15);transform:scale(1.06)}
.chord-btn-name{font-family:var(--f-app);font-size:11px;font-weight:700;color:var(--text)}
.chord-btn-play{font-size:10px;color:#d97757}
/* Studio Max section */
.studio-max-hdr{display:flex;align-items:center;gap:8px;padding:18px 14px 6px;font-family:var(--f-app);font-size:13px;font-weight:700;color:var(--muted);border-top:1px solid var(--bd2);margin-top:8px}
.studio-max-badge{font-family:var(--f-app);font-size:9px;font-weight:900;letter-spacing:1px;color:#fff;background:#d97757;border-radius:6px;padding:2px 7px}
.studio-max-unlock{margin-left:auto;font-family:var(--f-app);font-size:12px;font-weight:700;color:#d97757;background:rgba(217,119,87,.12);border:1px solid rgba(217,119,87,.4);border-radius:12px;padding:2px 10px;cursor:pointer}
.studio-max-card.locked{opacity:.7}
.studio-max-card.locked .songcard-go{color:#d97757}
.studio-max-card.active{background:rgba(217,119,87,.07)}
.max-lock-ico{position:absolute;bottom:-4px;right:-4px;font-size:11px;line-height:1}
/* AI voice tutor */
.vmstage{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:12px 16px 6px;flex-shrink:0}
.vmorb{position:relative;width:96px;height:96px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:36px;background:var(--card2);border:2px solid var(--bd4);transition:border-color .3s;cursor:pointer;padding:0;color:inherit;-webkit-tap-highlight-color:transparent}
.vmorb.listening{border-color:#d97757;animation:vmpulse 1.5s ease-out infinite}
.vmorb.thinking{border-color:#d97757;animation:vmspin 1.1s linear infinite}
.vmorb.speaking{border-color:#ff5252;box-shadow:0 0 30px -4px #ff5252;animation:vmwave .7s ease-in-out infinite alternate}
@keyframes vmpulse{0%{box-shadow:0 0 0 0 #d9775755}100%{box-shadow:0 0 0 30px #d9775700}}
@keyframes vmspin{to{transform:rotate(360deg)}}
@keyframes vmwave{from{transform:scale(1)}to{transform:scale(1.05)}}
.vmstate{font-family:var(--f-app);font-size:12px;font-weight:700;letter-spacing:1.5px;color:var(--text2)}
.vmcaption{min-height:22px;font-family:var(--f-app);font-size:16px;font-weight:600;color:var(--text);text-align:center;max-width:92%}
.vmnotes{display:flex;gap:5px;flex-wrap:wrap;justify-content:center}
.vmnote{font-family:var(--f-num);font-size:12px;color:#d97757;background:rgba(217,119,87,.1);border:1px solid #d9775744;border-radius:7px;padding:3px 8px}
.vminstant{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:64px;font-weight:900;animation:vminst .65s ease-out forwards;pointer-events:none}
.vminstant.ok{color:#d97757;text-shadow:0 0 18px #d97757}
.vminstant.bad{color:#ff5252;text-shadow:0 0 18px #ff5252}
@keyframes vminst{0%{transform:scale(.5);opacity:0}25%{transform:scale(1.15);opacity:1}100%{transform:scale(1);opacity:0}}
.vmstaff{width:100%;max-width:360px;background:var(--card2);border:1px solid var(--bd2);border-radius:12px;padding:6px 6px 2px;margin:2px auto 0}
.vmstaff .staffsvg{max-height:120px}
.vmtextrow{display:flex;gap:6px;width:100%;max-width:420px;margin:0 auto}
.vmtextin{flex:1;min-width:0;background:rgba(255,255,255,.06);border:1px solid var(--bd5);border-radius:12px;padding:9px 13px;color:var(--text);font-family:var(--f-app);font-size:14px;outline:none}
.vmtextin:focus{border-color:#d97757aa}
.vmtextsend{flex-shrink:0;width:42px;border-radius:12px;border:1px solid #d97757aa;background: #d97757;color:#fff;font-size:15px;cursor:pointer}
.vmtextsend:active{transform:scale(.95)}
.vmlog{flex:1;min-height:118px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:10px 16px;width:100%;max-width:540px;margin:0 auto;scrollbar-width:thin;scrollbar-color:#d97757 var(--card3);box-sizing:border-box}
.vmbub{max-width:84%;padding:9px 13px;border-radius:14px;font-family:var(--f-app);font-size:14px;line-height:1.4}
.vmbub.user{align-self:flex-end;background: #d97757;color:var(--card2);font-weight:600}
.vmbub.ai{align-self:flex-start;background:var(--card);border:1px solid var(--bd1);color:var(--text)}
.vmfoot{position:relative;display:flex;flex-direction:column;align-items:center;gap:9px;padding:11px 16px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--bd3);flex-shrink:0}
/* ── ⋯ voice-settings popover (speed / voice tone / HQ / chord-ear live in here) ── */
.vmmorewrap{position:absolute;right:10px;bottom:calc(100% + 10px);z-index:40}
.vmmore{width:44px;height:44px;border-radius:50%;background:var(--card3);border:1px solid #ffffff26;color:var(--text2);font-size:22px;font-weight:900;line-height:1;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent}
.vmmore:active{transform:scale(.93)}
.vmmenu{position:absolute;bottom:52px;right:0;background:var(--card);border:1px solid #d9775755;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:10px;min-width:250px;box-shadow:0 10px 34px rgba(0,0,0,.55);animation:dropdown .18s ease-out}
.vmmenu .vmspeed{justify-content:flex-start}
.vmmenu .vmvoicetgl{align-self:flex-start;margin-bottom:0}
.vmbig{padding:14px 42px;border-radius:40px;font-family:var(--f-app);font-size:15px;font-weight:700;cursor:pointer;border:none;color:var(--card2);background: #d97757;box-shadow:0 8px 26px -8px #d97757}
.vmbig.stop{background: #ff5252;box-shadow:0 8px 26px -8px #ff5252}
.vmbig:active{transform:scale(.96)}
.vmvoicetgl{align-self:center;font-family:var(--f-app);font-size:11px;font-weight:700;color:var(--text2);background:rgba(255,255,255,.05);border:1px solid var(--bd4);border-radius:14px;padding:4px 12px;cursor:pointer;margin-bottom:2px}
.vmvoicetgl:active{transform:scale(.95)}
.vmvoicetgl.on{color:#0a1020;background: #d97757;border-color:transparent}
.vmspeed{display:flex;align-items:center;gap:5px;flex-wrap:wrap;justify-content:center}
.vmspeed-lbl{font-family:var(--f-app);font-size:11px;font-weight:700;color:var(--muted);margin-right:2px}
.vmspeed-b{font-family:var(--f-num);font-size:11px;font-weight:700;color:var(--text2);background:rgba(255,255,255,.05);border:1px solid var(--bd4);border-radius:10px;padding:4px 9px;cursor:pointer;transition:all .15s}
.vmspeed-b.on{color:#d97757;border-color:#d97757aa;background: rgba(217,119,87,.22);box-shadow:0 0 14px -6px #d97757}
.vmspeed-b:active{transform:scale(.93)}
/* octave shift on the on-screen keyboard */
.octctl{display:flex;align-items:center;gap:6px;margin-left:auto;margin-right:8px}
.octbtn{width:26px;height:26px;border-radius:7px;border:1px solid #d9775733;background:var(--card);color:var(--text2);font-size:11px;cursor:pointer;display:flex;align-items:center;justify-content:center}
.octbtn:disabled{opacity:.3;cursor:default}
.octbtn:active:not(:disabled){background:var(--grad1)}
.octlbl{font-family:var(--f-num);font-size:10px;color:var(--muted);min-width:54px;text-align:center}
/* metronome quick pill in the header */
.metropill{display:flex;align-items:center;gap:3px;background: #d97757;color:var(--card2);border:none;border-radius:20px;padding:5px 11px;font-family:var(--f-app);font-size:11px;font-weight:700;cursor:pointer;animation:metblink 1s steps(2) infinite}
@keyframes metblink{50%{opacity:.55}}
/* settings overlay */
.setov{position:fixed;inset:0;z-index:1300;background:rgba(5,0,15,.85);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px;animation:fadein .2s}
.setcard{width:100%;max-width:420px;max-height:88vh;overflow-y:auto;background:linear-gradient(180deg,#0a0015 0%,#120025 50%,#0a0015 100%);border:1px solid #00f0ff33;border-radius:18px;box-shadow:0 0 30px rgba(0,240,255,.1),0 0 60px rgba(170,0,255,.05),0 24px 60px -20px #000}
.sethdr{display:flex;align-items:center;justify-content:space-between;padding:15px 16px;border-bottom:1px solid #00f0ff33;font-family:var(--f-app);font-size:14px;font-weight:700;color:#00f0ff;position:sticky;top:0;background:#0a0015ee;z-index:1;text-shadow:0 0 6px rgba(0,240,255,.3)}
.setbody{padding:14px 16px 18px;color:#c0c0e0}
/* friends + duels modal */
.frtabs{display:flex;gap:4px;padding:10px 16px 0;border-bottom:1px solid var(--bd3)}
.frtabs button{flex:1;padding:8px 4px;background:none;border:none;border-bottom:2px solid transparent;color:var(--muted);font-family:var(--f-app);font-size:12.5px;font-weight:700;cursor:pointer}
.frtabs button.active{color:#d97757;border-bottom-color:#d97757}
.frmsg{font-size:11.5px;color:#d97757;font-family:var(--f-app);font-weight:700;text-align:center;padding:6px 0 10px}
.fradd{display:flex;gap:8px;margin-bottom:14px}
.fradd input{flex:1;background:var(--card2);border:1px solid var(--bd2);border-radius:9px;padding:9px 11px;color:var(--text);font-family:var(--f-app);font-size:13px}
.fradd button{background:#d97757;color:#fff;border:none;border-radius:9px;padding:0 16px;font-family:var(--f-app);font-size:11px;font-weight:700;cursor:pointer}
.fradd button:disabled{opacity:.5;cursor:default}
.frrow{display:flex;align-items:center;gap:8px;padding:10px 4px;border-bottom:1px solid var(--bd1)}
.frrow:last-child{border-bottom:none}
.frrow-nm{flex:1;min-width:0;font-family:var(--f-app);font-size:13.5px;font-weight:700;color:var(--text2);display:flex;flex-direction:column;gap:2px}
.frrow-sub{font-size:10.5px;font-weight:600;color:var(--muted);font-family:var(--f-num)}
.frrow-go{background:rgba(217,119,87,.12);color:#d97757;border:1px solid #d9775755;border-radius:8px;padding:6px 10px;font-family:var(--f-app);font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap}
.frrow-x{background:none;border:1px solid var(--bd4);color:var(--muted);border-radius:8px;width:28px;height:28px;cursor:pointer;flex-shrink:0}
.frrow-pending{font-size:10.5px;color:var(--muted);font-family:var(--f-num)}
.frduel{background:var(--card2);border:1px solid var(--bd2);border-radius:12px;padding:11px 13px;margin-bottom:9px}
.frduel-top{display:flex;justify-content:space-between;align-items:center;font-family:var(--f-app);font-size:12.5px;font-weight:700;color:var(--text2);margin-bottom:8px}
.frduel-status{font-family:var(--f-num);font-size:9px;letter-spacing:.5px;text-transform:uppercase;padding:2px 8px;border-radius:10px;background:var(--card3);color:var(--muted)}
.frduel-status.done{color:#d97757;background:rgba(217,119,87,.12)}
.frduel-subject{font-family:var(--f-num);font-size:9.5px;color:var(--muted);margin-bottom:6px}
.frduel-score{display:flex;justify-content:space-between;font-family:var(--f-app);font-size:12px;color:var(--text);margin-bottom:8px}
.frduel-score .frduel-win{color:#d97757;font-weight:700}
.frsonglist{display:flex;flex-direction:column;gap:6px;max-height:340px;overflow-y:auto}
.frsongpick{text-align:left;background:var(--card2);border:1px solid var(--bd2);border-radius:9px;padding:10px 12px;color:var(--text2);font-family:var(--f-app);font-size:13px;font-weight:600;cursor:pointer}
.frsongpick:hover{border-color:#d97757}
.setrow{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 0}
.setrow.col{flex-direction:column;align-items:stretch;gap:8px}
.setrow.setbtns{justify-content:center;gap:8px}
.setrow label{font-family:var(--f-app);font-size:14px;font-weight:600;color:var(--text2)}
.setrow input[type=range]{flex:1;max-width:200px;accent-color:#d97757}
.setdiv{height:1px;background:#ffffff0f;margin:6px 0}
.settoggle{min-width:64px;padding:7px 14px;border-radius:20px;border:1px solid var(--bd4);background:var(--card);color:var(--muted);font-family:var(--f-app);font-size:11px;font-weight:700;cursor:pointer}
.settoggle.on{background: #d97757;color:var(--card2);border-color:transparent}
.setbtn{min-width:48px;padding:9px 14px;border-radius:10px;border:1px solid #d977572e;background:var(--card);color:var(--text2);font-family:var(--f-app);font-size:12px;font-weight:700;cursor:pointer}
.setbtn.wide{flex:1}
.setbtn:active{transform:scale(.96)}
.setlangs{display:flex;gap:7px}
.setlangbtn{flex:1;padding:9px 6px;border-radius:10px;border:1px solid var(--bd2);background:var(--card);color:var(--muted);font-family:var(--f-app);font-size:13px;font-weight:600;cursor:pointer}
.setlangbtn.on{background: #d97757;color:var(--card2);border-color:transparent}
.setsub{font-family:var(--f-app);font-size:11.5px;color:var(--muted);line-height:1.4}
.setver{text-align:center;font-family:var(--f-num);font-size:9px;color:var(--muted);margin-top:14px;letter-spacing:1px}
/* progress dashboard (profile) */
.heatcard{background:var(--card2);border:1px solid var(--bd1);border-radius:14px;padding:13px 14px}
.heatgrid{display:grid;grid-template-rows:repeat(7,1fr);grid-auto-flow:column;grid-auto-columns:1fr;gap:3px}
.heatcell{width:100%;aspect-ratio:1;border-radius:2px;min-width:0}
.heatlegend{display:flex;align-items:center;justify-content:flex-end;gap:4px;margin-top:8px;font-family:var(--f-num);font-size:9px;color:var(--muted)}
.heatlegend i{width:10px;height:10px;border-radius:2px;display:inline-block}
.trendwrap{margin-top:12px;border-top:1px solid var(--bd6);padding-top:10px}
.trendlbl{font-family:var(--f-app);font-size:12px;color:var(--muted);margin-bottom:4px}
.trendlbl b{color:#d97757;font-size:13px}
.trendsvg{width:100%;height:38px;display:block}
.trendempty{margin-top:10px;text-align:center;font-family:var(--f-app);font-size:12px;color:var(--muted);padding:6px}
/* interactive progress dashboard */
.dashranges{display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap}
.dashrange{flex:1;min-width:48px;font-family:var(--f-num);font-size:11px;font-weight:700;color:var(--text2);background:rgba(255,255,255,.05);border:1px solid var(--bd4);border-radius:9px;padding:7px 4px;cursor:pointer;transition:all .15s}
.dashrange.on{color:#d97757;border-color:#d97757aa;background: rgba(217,119,87,.22);box-shadow:0 0 14px -6px #d97757}
.dashrange:active{transform:scale(.95)}
.dashcards{display:grid;grid-template-columns:repeat(2,1fr);gap:9px;margin-bottom:13px}
.dashcard{background:var(--card2);border:1px solid var(--bd1);border-radius:12px;padding:11px 13px;position:relative}
.dashcard-v{font-family:var(--f-app);font-size:21px;font-weight:900;color:var(--text);line-height:1}
.dashcard-l{font-family:var(--f-app);font-size:11px;color:var(--muted);margin-top:3px}
.dashcard-d{position:absolute;top:10px;right:11px;font-family:var(--f-num);font-size:10px;font-weight:700}
.dashcard-d.up{color:#d97757}
.dashcard-d.down{color:#ff5252}
.dashchart{background:var(--card2);border:1px solid var(--bd1);border-radius:12px;padding:11px 13px;margin-bottom:11px}
.dashchart-h{font-family:var(--f-app);font-size:12px;font-weight:700;color:var(--text2);margin-bottom:9px;display:flex;justify-content:space-between;align-items:center}
.dashtip{font-family:var(--f-num);font-size:10px;color:#d97757}
.dashbars{display:flex;align-items:flex-end;gap:2px;height:78px}
.dashbar{flex:1;min-width:0;height:100%;display:flex;align-items:flex-end;background:none;border:none;padding:0;cursor:pointer}
.dashbar>span{display:block;width:100%;min-height:2px;border-radius:3px 3px 0 0;background: #d97757;transition:height .25s}
.dashbar.sel>span,.dashbar:active>span{background: #d97757;box-shadow:0 0 10px -2px #d97757}
/* Activity heatmap — a real day-grid (GitHub-contribution style), unlike
   ProgressDashboard above it (bucketed bar totals per period, can't show
   which specific days were active) */
.heatmap-wrap{display:flex;gap:4px;overflow-x:auto;padding-bottom:2px}
.heatmap-dow{display:flex;flex-direction:column;gap:3px;flex-shrink:0;padding-top:1px}
.heatmap-dow span{height:11px;line-height:11px;font-family:var(--f-num);font-size:8px;color:var(--muted)}
.heatmap-grid{display:flex;gap:3px}
.heatmap-col{display:flex;flex-direction:column;gap:3px}
.heatmap-cell{width:11px;height:11px;border-radius:3px;border:none;padding:0;cursor:pointer;background:var(--card3)}
.heatmap-cell.empty{visibility:hidden;cursor:default}
.heatmap-cell.lv0{background:var(--card3)}
.heatmap-cell.lv1{background:#d9775733}
.heatmap-cell.lv2{background:#d9775766}
.heatmap-cell.lv3{background:#d97757a8}
.heatmap-cell.lv4{background:#d97757;box-shadow:0 0 6px -1px #d97757}
.heatmap-legend{display:flex;align-items:center;gap:4px;margin-top:8px;font-family:var(--f-num);font-size:9px;color:var(--muted)}
.heatmap-legend .heatmap-cell{cursor:default}
.dashline{width:100%;height:46px;display:block}
.dashcards.three{grid-template-columns:repeat(3,1fr)}
.dashdetail{background:var(--card2);border:1px solid #d9775733;border-radius:12px;padding:11px 13px;margin-bottom:11px}
.dashdetail-h{font-family:var(--f-app);font-size:12px;font-weight:800;color:#d97757;margin-bottom:7px}
.dashdetail-stats{display:flex;flex-wrap:wrap;gap:12px;font-family:var(--f-app);font-size:12px;color:var(--muted)}
.dashdetail-stats b{color:var(--text);font-size:14px}
.dashdetail-games{margin-top:9px;display:flex;flex-direction:column;gap:5px;border-top:1px solid var(--bd3);padding-top:8px}
.dashgame-row{display:flex;justify-content:space-between;align-items:center;font-family:var(--f-app);font-size:12px;color:var(--text2)}
.dashgame-row .dashgame-acc{font-family:var(--f-num);color:#d97757;font-weight:700}
.dashgame-x{display:flex;gap:2px;margin-top:5px}
.dashgame-x span{flex:1;text-align:center;font-family:var(--f-num);font-size:7.5px;color:var(--muted);overflow:hidden;white-space:nowrap}
/* accessibility & mobile ergonomics */
button,.pk,.songlane,.octbtn,.navbtn,a{touch-action:manipulation}
.octbtn{min-width:30px;min-height:30px}
.navbtn{color:var(--muted)}            /* lift inactive nav contrast */
.songsrcbar{color:var(--muted);font-size:11px}
@media (prefers-reduced-motion: reduce){
  *,*::before,*::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}
}
@media(max-width:480px){.lname{font-size:11px;letter-spacing:1px}.bbl{font-size:12px;padding:8px 11px}}
/* F5: Certificate banner */
.cert-banner{display:flex;align-items:center;flex-wrap:wrap;gap:10px 14px;margin:14px 14px 0;padding:18px 16px;background:linear-gradient(135deg,rgba(217,119,87,.15),rgba(217,119,87,.05));border:2px solid rgba(217,119,87,.4);border-radius:16px;animation:fadein .4s}
.cert-ic{font-size:36px;flex-shrink:0}
.cert-body{flex:1;min-width:140px}
.cert-title{font-family:var(--f-app);font-size:16px;font-weight:700;color:var(--text)}
.cert-sub{font-size:11px;color:#d97757;margin-top:2px;font-family:var(--f-app);font-size:9px;letter-spacing:1px}
.cert-dl-btn{font-family:var(--f-app);font-size:13px;font-weight:700;background:#d97757;color:#fff;border:none;border-radius:10px;padding:9px 14px;cursor:pointer;flex-shrink:0;white-space:nowrap}
.cert-share-btn{font-family:var(--f-app);font-size:13px;font-weight:700;background:transparent;color:#d97757;border:1.5px solid #d9775766;border-radius:10px;padding:8px 13px;cursor:pointer;flex-shrink:0;white-space:nowrap}
.cert-dl-btn:hover{background:#c86846}
/* Group Boss Challenge banner — reuses .cert-banner's layout, re-themed purple
   (same family as .punlock.pboss) so it reads as a distinct "final exam" call
   to action rather than another certificate. .done dims it to a quiet trophy
   case once the group's boss has already been cleared once. */
.bossbanner{background:linear-gradient(135deg,rgba(167,139,250,.2),rgba(139,92,246,.06));border-color:#a78bfa66}
.bossbanner .cert-ic{filter:drop-shadow(0 0 10px #a78bfa77)}
.bossbanner .cert-sub{color:#c4b5fd}
.bossbanner .boss-fight-btn{background:#8b5cf6}
.bossbanner .boss-fight-btn:hover{background:#7c3aed}
.bossbanner.done{background:linear-gradient(135deg,rgba(167,139,250,.08),rgba(139,92,246,.03));border-color:#a78bfa33}
.bossbanner.done .boss-fight-btn{background:transparent;color:#a78bfa;border:1.5px solid #a78bfa55}
/* Challenging page — locked teaser row for a section not yet fully passed */
.cert-banner.locked{background:var(--card2);border-color:var(--bd1);opacity:.6}
.cert-banner.locked .cert-ic{filter:grayscale(1)}
.cert-banner.locked .cert-sub{color:var(--muted)}
/* Shared modal overlay + box (used by StudioPage quick/mood/event/chord modals) */
.modal-ov{position:fixed;inset:0;z-index:1350;background:rgba(9,4,8,.78);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:18px;animation:fadein .2s}
.modal-box{width:100%;max-width:380px;max-height:88vh;overflow-y:auto;background:var(--card3);border:1px solid #d9775726;border-radius:18px;box-shadow:0 24px 60px -20px #000;padding:18px}
.modal-hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;font-family:var(--f-app);font-size:15px;font-weight:700;color:var(--text)}
.modal-x{font-size:15px;color:var(--muted);background:none;border:none;cursor:pointer;padding:2px 6px;line-height:1}
/* Filter chip (mood/time picker) */
.filter-chip{padding:7px 14px;border-radius:20px;border:1px solid var(--bd2);background:var(--card);color:var(--muted);font-family:var(--f-app);font-size:13px;font-weight:700;cursor:pointer;transition:all .18s}
.filter-chip.on{background:#d97757;color:#fff;border-color:transparent}
/* B2: Note Weakness Heatmap */
.noteheat-card{padding:16px;background:var(--card2);border-radius:14px;border:1px solid var(--bd2)}
.noteheat-sub{font-size:12px;color:var(--muted);margin-bottom:14px}
.noteheat-keys{position:relative;height:78px;user-select:none}
.noteheat-white-row{display:flex;gap:3px;height:78px;align-items:stretch}
.noteheat-white{flex:1;border-radius:4px;border:1px solid var(--bd4);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:4px;cursor:default;min-width:0;transition:background .3s}
.noteheat-pc{font-family:var(--f-num);font-size:9px;color:var(--muted);font-weight:700}
.noteheat-n{font-family:var(--f-app);font-size:8px;color:#d97757;font-weight:700}
.noteheat-black-row{position:absolute;top:0;left:0;right:0;height:48px;pointer-events:none}
.noteheat-black{position:absolute;width:calc(100%/9);height:100%;border-radius:3px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:4px;transform:translateX(-50%);transition:background .3s}
.noteheat-bpc{font-family:var(--f-num);font-size:7px;color:#fff8;font-weight:700;line-height:1}
.noteheat-gap{display:inline-block}
/* B1: SRS list */
.srs-list{display:flex;flex-direction:column;gap:8px}
.srs-item{display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--card2);border-radius:10px;border:1px solid var(--bd2)}
.srs-ic{font-size:16px}
.srs-label{flex:1;font-family:var(--f-app);font-size:14px;font-weight:600;color:var(--text)}
.srs-count{font-family:var(--f-app);font-size:10px;color:var(--muted)}
/* strength-meter presentation — real per-stage mastery % instead of a raw
   ×N open count, and a direct deep-link into that exact stage's drill */
.srs-body{display:flex;flex-direction:column;gap:5px;flex:1;min-width:0}
.srs-body .wkbar{width:100%}
.srs-go{flex-shrink:0;font-family:var(--f-num);font-size:10px;font-weight:700;color:#d97757;background:rgba(217,119,87,.12);border:1px solid #d9775755;border-radius:8px;padding:7px 11px;cursor:pointer;white-space:nowrap}
/* A2: Goal Planner */
.goal-song-name{font-family:var(--f-app);font-size:20px;font-weight:700;color:#d97757;margin-bottom:4px}
.goal-days-left{font-family:var(--f-app);font-size:13px;color:var(--muted);margin-bottom:16px}
.goal-plan-list{display:flex;flex-direction:column;gap:8px;max-height:300px;overflow-y:auto}
.goal-plan-step{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;background:var(--card2);border-radius:10px;border:1px solid var(--bd2)}
.goal-step-num{font-family:var(--f-app);font-size:9px;color:#d97757;font-weight:700;white-space:nowrap;padding-top:1px}
.goal-step-txt{font-family:var(--f-app);font-size:13px;color:var(--text);line-height:1.4}
/* F3: Thai Music Corner */
.thai-cards{display:flex;flex-direction:column;gap:12px}
.thai-card{padding:14px;background:var(--card2);border-radius:12px;border:1px solid var(--bd2)}
.thai-card-h{font-family:var(--f-app);font-size:14px;font-weight:700;color:#d97757;margin-bottom:8px}
.thai-card-b{font-size:13px;color:var(--text);line-height:1.55;margin-bottom:10px}
.thai-play-btn{font-family:var(--f-app);font-size:12px;font-weight:700;background:rgba(217,119,87,.15);color:#d97757;border:1px solid rgba(217,119,87,.4);border-radius:16px;padding:6px 14px;cursor:pointer}
.thai-play-btn:hover{background:rgba(217,119,87,.25)}

/* one-time native-app mic/camera disclosure */
.permprimer-overlay{position:fixed;inset:0;z-index:1500;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(4,4,12,.62);backdrop-filter:blur(3px);animation:fadein .2s}
.permprimer-card{max-width:340px;width:100%;background:var(--card);border:1px solid var(--bd2);border-radius:18px;padding:24px 20px;text-align:center;box-shadow:0 20px 60px -10px rgba(0,0,0,.4)}
.permprimer-ic{font-size:34px;margin-bottom:10px}
.permprimer-title{font-family:var(--f-app);font-size:17px;font-weight:700;color:var(--text);margin-bottom:8px}
.permprimer-body{font-size:13px;color:var(--muted);line-height:1.55;margin-bottom:18px}
.permprimer-btn{width:100%;font-family:var(--f-app);font-size:14px;font-weight:700;background:#d97757;color:#fff;border:none;border-radius:12px;padding:12px;cursor:pointer}
.permprimer-row{display:flex;gap:10px}
.permprimer-row .permprimer-btn{width:auto;flex:1}
.permprimer-btn2{flex:1;font-family:var(--f-app);font-size:14px;font-weight:700;background:transparent;color:var(--muted);border:1px solid var(--bd2);border-radius:12px;padding:12px;cursor:pointer}

.guestloginpill{display:flex;align-items:center;gap:4px;background: #d97757;color:var(--card2);border:none;border-radius:20px;padding:5px 11px;font-family:var(--f-app);font-size:11px;font-weight:700;cursor:pointer}
.guestloginpill .oauthico{background:#fff;color:#4285F4;border-radius:50%;width:14px;height:14px;font-size:9px;display:inline-flex;align-items:center;justify-content:center;font-weight:800}
.guestloginpill-timer{opacity:.75;font-weight:600;font-variant-numeric:tabular-nums}

/* ══ digital pet ══
   Everything here reads its colours from the app's tokens so the page works
   in both themes; the one deliberate exception is the room, which is a lit
   scene and stays dark on purpose in either theme. */
.pa{display:block;width:100%;height:100%}
/* A baked thumbnail (sprite.tsx) fills its box the way the live SVG it stands
   in for would. contain:size is what keeps it from reshaping that box: the
   boxes are sized by aspect-ratio, whose automatic minimum height is the
   content's, and an <img> brings its own natural height — so a 1:1.12 image
   stretched a 1:1.05 shop card by 7%. The SVG never had a natural size. It
   does mean the box must be sized (a width plus aspect-ratio, or px) — every
   thumbnail box is. */
.spr{display:block;width:100%;height:100%;contain:size;object-fit:cover;pointer-events:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.pa-bob{animation:pabob 2.6s ease-in-out infinite;transform-origin:60px 120px}
.pa-sag{animation:pasag 4.4s ease-in-out infinite;transform-origin:60px 120px}
@keyframes pabob{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-3.5px) scale(.99,1.012)}}
@keyframes pasag{0%,100%{transform:translateY(1px) scale(1.006,.99)}50%{transform:translateY(2.5px) scale(1.012,.982)}}
@media (prefers-reduced-motion:reduce){.pa-bob,.pa-sag,.pr-fx,.pvppet{animation:none}}

/* the pod beside the avatar — absolutely placed so the avatar stays centred */
.petpod{position:absolute;top:24px;right:10px;z-index:2;width:82px;display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 4px 6px;border:1px solid var(--bd4);border-radius:16px;background:var(--card);color:var(--text);cursor:pointer;box-shadow:0 8px 20px -16px rgba(20,30,60,.8)}
.petpod:hover{border-color:var(--bd5)}
.petpod:active{transform:scale(.96)}
.petpod .pp-art{width:52px;height:56px;filter:drop-shadow(0 4px 9px color-mix(in srgb,var(--pc,#8ab) 45%,transparent))}
.petpod .pp-art.egg{display:flex;align-items:center;justify-content:center;font-size:30px;filter:none}
.petpod b{font-family:var(--f-app);font-size:11px;font-weight:700;line-height:1.15;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.petpod i{font-family:var(--f-num);font-style:normal;font-size:9px;color:var(--muted)}
.petpod.empty b{font-size:9.5px;white-space:normal;color:var(--muted)}
/* one dot, because "something needs doing" is all this corner has room to say */
.petpod em{position:absolute;top:-4px;right:-4px;width:12px;height:12px;border-radius:50%;background:#d97757;border:2px solid var(--card);animation:pppulse 1.6s ease-in-out infinite}
@keyframes pppulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.22);opacity:.75}}
@media (prefers-reduced-motion:reduce){.petpod em{animation:none}}
@media (max-width:340px){.petpod{width:70px;top:20px;right:6px}.petpod .pp-art{width:44px;height:48px}}

/* .tg is a clipped flex column, so a page has to own its own scroll — a
   min-height page just overflows the clip with nowhere to go */
.petpage{flex:1;min-height:0;overflow-y:auto;background:var(--bg);color:var(--text);padding:0 0 90px;scrollbar-width:thin;scrollbar-color:#d97757 var(--card3)}
.petpage>*{max-width:560px;margin-left:auto;margin-right:auto}
/* the real centering now happens once, on the single wrapper — individual
   cards inside are free to set their own margin without re-fighting it on a
   wide screen or iPad */
.pet-inner{max-width:560px;margin:0 auto}
.pet-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;max-width:none !important;padding:11px 13px;background:var(--card);border-bottom:1px solid var(--bd1)}
.pet-top>b{flex:1;font-family:var(--f-app);font-size:17px;font-weight:700;text-align:center}
.pet-back{width:34px;height:34px;flex:none;border:1px solid var(--bd4);border-radius:11px;background:var(--card2);color:var(--text);font-size:16px;cursor:pointer}
.pet-coins{flex:none;font-family:var(--f-num);font-size:11px;color:var(--muted);min-width:34px;text-align:right}
.pet-intro{font-size:12.5px;line-height:1.6;color:var(--text2);margin:12px 13px}

/* the shelf splits cute from cool, because thirty-two eggs on one page is a
   wall and nobody browses a wall */
.pet-looks{display:flex;gap:7px;justify-content:center;padding:0 13px 10px}
.pet-look{display:inline-flex;align-items:center;gap:5px;padding:7px 14px;border-radius:20px;cursor:pointer;
  border:1px solid var(--bd4);background:var(--card);color:var(--muted);
  font-family:var(--f-app);font-size:13px;font-weight:700;letter-spacing:.3px}
.pet-look em{font-style:normal;font-family:var(--f-num);font-size:9.5px;opacity:.65;font-variant-numeric:tabular-nums}
.pet-look.on{color:var(--text);border-color:#7fd7ff88;background:color-mix(in srgb,#7fd7ff 12%,var(--card));
  box-shadow:0 0 0 1px #7fd7ff33 inset}
.pet-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:8px;padding:0 13px}
.pet-card{display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 6px 7px;border:1px solid var(--bd4);border-radius:14px;background:var(--card);color:var(--text);cursor:pointer}
.pet-card:hover{border-color:var(--bd5)}
.pet-card.on{border-color:var(--tc,#8cf);box-shadow:0 0 0 1px var(--tc,#8cf) inset,0 10px 26px -18px var(--tc,#8cf)}
.pc-art{width:100%;aspect-ratio:1/1.1;filter:drop-shadow(0 5px 11px color-mix(in srgb,var(--pc,#8ab) 40%,transparent))}
.pet-card>b{font-family:var(--f-app);font-size:12.5px;font-weight:700;margin-top:2px}
.pc-type{font-size:9.5px;font-style:normal;color:var(--tc,#9fb)}
.pc-code{font-family:var(--f-num);font-size:8.5px;font-style:normal;color:var(--muted);letter-spacing:.05em}

.pet-confirm{position:sticky;bottom:8px;margin:12px 13px 0;padding:11px;border:1px solid var(--bd4);border-radius:16px;background:var(--card);box-shadow:0 10px 30px -18px rgba(20,30,60,.6)}
.pcf-row{display:flex;gap:11px;align-items:flex-start}
.pcf-art{width:74px;flex:none;aspect-ratio:1/1.1}
.pcf-b{flex:1;min-width:0}
.pcf-b>b{font-family:var(--f-app);font-size:15px;font-weight:700}
.pcf-b>p{margin:3px 0 6px;font-size:11.5px;line-height:1.5;color:var(--text2)}
.pcf-tags{display:flex;flex-wrap:wrap;gap:5px}
.pcf-tags span{font-size:10px;padding:2px 8px;border-radius:20px;background:var(--card2);border:1px solid var(--bd1);color:var(--text2)}
.pcf-tags span:first-child{color:var(--tc,inherit)}
.pcf-name{box-sizing:border-box;width:100%;margin-top:9px;padding:9px 11px;border:1px solid var(--bd4);border-radius:11px;background:var(--card2);color:var(--text);font-size:13px;font-family:inherit}
.pcf-go{width:100%;margin-top:8px;padding:11px;border:none;border-radius:12px;background:linear-gradient(135deg,#e2865f,#d05f43);color:#fff;font-family:var(--f-app);font-size:15px;font-weight:700;cursor:pointer}

/* var(--card) rather than a hardcoded white: this stays a plain light stage
   in light theme (matching .pet-bond right below it) and a dark card in dark
   theme, instead of a fixed white box breaking the rest of a dark UI. */
.pet-room{position:relative;height:230px;margin:11px 13px;border:1px solid var(--bd4);border-radius:18px;overflow:hidden;background:var(--card)}
.pr-floor{position:absolute;left:0;right:0;bottom:0;height:38%;background:linear-gradient(180deg,color-mix(in srgb,var(--tc,#8cf) 7%,transparent),transparent);border-top:1px solid var(--bd4)}
.pr-pet{position:absolute;left:50%;bottom:10px;width:152px;height:172px;transform:translateX(-50%);cursor:pointer;z-index:2;filter:drop-shadow(0 10px 22px color-mix(in srgb,var(--pc,#8ab) 55%,transparent))}
.pr-pet:active{transform:translateX(-50%) scale(.97)}
.pr-pet.sad{filter:saturate(.55) drop-shadow(0 8px 20px #0006)}
.pr-mess{position:absolute;width:28px;height:28px;padding:0;border:none;border-radius:50%;background:#ffffff14;font-size:15px;line-height:1;cursor:pointer;transform:translate(-50%,-50%);z-index:3}
.pr-mess:hover{background:#ffffff2b}
.pr-fx{position:absolute;bottom:56px;font-size:19px;pointer-events:none;animation:prfx 1.4s ease-out forwards}
@keyframes prfx{0%{opacity:0;transform:translateY(0) rotate(0)}18%{opacity:1}100%{opacity:0;transform:translateY(-88px) rotate(var(--rot,0deg))}}
.pr-hint{position:absolute;left:50%;transform:translateX(-50%);top:9px;max-width:92%;padding:3px 12px;border-radius:20px;border:1px solid var(--bd1);background:color-mix(in srgb,var(--card2) 88%,transparent);text-align:center;font-size:10.5px;white-space:nowrap;color:var(--text2);opacity:.92}

.pet-idcard{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:11px 13px 0}
.pet-idcard span{font-size:10.5px;padding:3px 9px;border-radius:20px;background:var(--card2);border:1px solid var(--bd1);color:var(--text2)}
.pi-code{font-family:var(--f-num)}
.pi-type{color:var(--tc,inherit) !important}
.pi-happy.low{background:color-mix(in srgb,#d97757 14%,var(--card2));color:#c25a3a !important}

.pet-bond{margin:11px 13px;padding:10px 12px;border:1px solid var(--bd4);border-radius:14px;background:var(--card)}
.pb-row{display:flex;justify-content:space-between;font-size:12.5px}
.pb-row b{font-family:var(--f-app);font-weight:700}
.pb-row span{color:var(--muted);font-family:var(--f-num);font-size:11px}
.pb-bar{height:8px;margin:7px 0 5px;border-radius:20px;background:var(--card2);border:1px solid var(--bd1);overflow:hidden}
.pb-bar i{display:block;height:100%;border-radius:20px;background:linear-gradient(90deg,var(--pc,#8ab),var(--tc,#8cf));transition:width .5s cubic-bezier(.4,0,.2,1)}
.pb-sub{font-size:10.5px;color:var(--muted)}

.pet-stats{display:flex;flex-direction:column;gap:7px;padding:0 13px}
.ps-row{display:flex;align-items:center;gap:9px;font-size:12px}
.ps-nm{width:82px;flex:none;color:var(--text2)}
.ps-bar{flex:1;height:10px;border-radius:20px;background:var(--card2);border:1px solid var(--bd1);overflow:hidden}
.ps-bar i{display:block;height:100%;border-radius:20px;transition:width .4s ease}
.ps-n{width:26px;flex:none;text-align:right;color:var(--muted);font-family:var(--f-num);font-size:11px}
.ps-row.low .ps-nm{color:#c25a3a;font-weight:600}

.pet-acts{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;padding:12px 13px}
.pet-act{display:flex;flex-direction:column;align-items:center;gap:4px;padding:11px 4px;border:1px solid color-mix(in srgb,var(--ac,#8cf) 40%,transparent);border-radius:14px;background:color-mix(in srgb,var(--ac,#8cf) 11%,var(--card));color:var(--text);cursor:pointer}
.pet-act:hover{background:color-mix(in srgb,var(--ac,#8cf) 20%,var(--card))}
.pet-act:active{transform:scale(.96)}
.pet-act span{font-size:20px;line-height:1}
.pet-act b{font-family:var(--f-app);font-size:11.5px;font-weight:700}
.pet-act u{font-family:var(--f-num);font-size:9px;text-decoration:none;color:var(--muted)}
.pet-act.poor{opacity:.42}
.pet-why{margin:0 13px 12px;font-size:10.5px;line-height:1.5;color:var(--muted);text-align:center}

.pet-tray,.pet-shop{margin:0 13px 11px;padding:11px;border:1px solid var(--bd4);border-radius:15px;background:var(--card)}
.pt-hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:9px}
.pt-hdr b{font-family:var(--f-app);font-size:13px;font-weight:700}
.pt-hdr button{width:26px;height:26px;border:none;border-radius:8px;background:var(--card2);color:var(--text);cursor:pointer}
.pt-empty{margin:0;font-size:11.5px;color:var(--muted)}
.pt-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
.pt-food{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:14px 5px 8px;border:1px solid var(--bd4);border-radius:13px;background:var(--card2);color:var(--text);cursor:pointer}
.pt-food:hover{border-color:var(--bd5)}
.pt-food:active{transform:scale(.97)}
.pt-food.fav{border-color:#d9a23f88;background:color-mix(in srgb,#ffd23f 9%,var(--card2))}
.pt-food.poor{opacity:.45}
.pt-ic{width:40px;height:40px}
.pt-food b{font-size:10.5px;text-align:center;line-height:1.25}
.pt-food i,.pt-food u{font-family:var(--f-num);font-size:10px;font-style:normal;text-decoration:none;color:var(--muted)}
.pt-food em{position:absolute;top:4px;left:50%;transform:translateX(-50%);font-size:8px;font-style:normal;white-space:nowrap;padding:1px 6px;border-radius:20px;background:#e8b93c;color:#3a2a00;font-weight:700}

.pet-arena{display:flex;flex-direction:column;gap:4px;margin:0 13px;padding:11px 13px;border:1px solid var(--bd4);border-radius:14px;background:color-mix(in srgb,#d97757 8%,var(--card))}
.pet-arena b{font-family:var(--f-app);font-size:12.5px;font-weight:700}
.pet-arena span{font-size:11.5px;color:var(--text2);line-height:1.45}
.pet-arena.off{border-color:#d9775766}
.pet-arena.off span{color:#c25a3a}

/* the companion sits inside .pvpfighter, which sizes every svg it contains
   to a full 198px chassis — the pet needs its own size back */
.pvppet{position:absolute;left:0;bottom:2px;width:52px;height:58px;z-index:2;pointer-events:none;animation:pvppetin .5s ease}
.pvpfighter.op .pvppet{left:auto;right:0}
.pvppet svg{display:block;width:100%;height:100%;filter:drop-shadow(0 5px 7px rgba(20,30,60,.34))}
/* ── the pet as a third body ──
   Same absolute frame as a fighter so it shares the floor line, but its own
   width and its own transform. --petk is how grown it is. */
.pvppet3{position:absolute;bottom:var(--pvpfloor,6px);left:0;width:44%;height:96px;z-index:2;pointer-events:none;
  display:flex;align-items:flex-end;justify-content:center;will-change:transform;transition:transform .09s linear}
.pvppet3-in{display:block;width:74px;height:88px;transform:scale(var(--petk,.85));transform-origin:50% 100%;
  animation:pvppetin .5s ease;transition:transform .16s cubic-bezier(.34,1.56,.64,1)}
.pvppet3-in svg{display:block;width:100%;height:100%}
/* a pet shown as its picture (figure-cache.tsx): the idle bob its live
   drawing does inside the SVG moves to the picture as a whole — a transform,
   so it costs the compositor and not a repaint */
svg.fig-pet{transform-origin:50% 93%;animation:figPetBob 2.6s ease-in-out infinite}
svg.fig-pet.sad{animation:figPetSag 4.4s ease-in-out infinite}
@keyframes figPetBob{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-2.2%) scale(.99,1.012)}}
@keyframes figPetSag{0%,100%{transform:translateY(.6%) scale(1.006,.99)}50%{transform:translateY(1.6%) scale(1.012,.982)}}
@media (prefers-reduced-motion:reduce){svg.fig-pet,svg.fig-pet.sad{animation:none}}
/* the contact shadow — a pet with no shadow floats, whatever its build */
.pvppet3-sh{position:absolute;bottom:1px;left:50%;width:46px;height:9px;transform:translateX(-50%) scale(var(--petk,.85));
  border-radius:50%;background:radial-gradient(50% 50% at 50% 50%,rgba(6,10,22,.5),rgba(6,10,22,0) 72%)}
/* it turns to face what you are fighting */
.pvppet3-in{transform:scale(var(--petk,.85)) scaleX(-1)}
.pvppet3.cheer .pvppet3-in{animation:pvppetcheer .6s ease}
.pvppet3.flinch .pvppet3-in{transform:scale(calc(var(--petk,.85) * .88)) scaleX(-1) translateY(4px)}
.pvppet3.cast .pvppet3-in{transform:scale(calc(var(--petk,.85) * 1.14)) scaleX(-1)}
.pvppet3.win .pvppet3-in{animation:pvppetcheer .7s ease infinite}
.pvppet3.lose .pvppet3-in{transform:scale(calc(var(--petk,.85) * .9)) scaleX(-1) translateY(6px);filter:saturate(.5)}
@keyframes pvppetcheer{0%{transform:scale(var(--petk,.85)) scaleX(-1) translateY(0)}
  35%{transform:scale(calc(var(--petk,.85) * 1.1)) scaleX(-1) translateY(-13px)}
  60%{transform:scale(var(--petk,.85)) scaleX(-1) translateY(0)}
  78%{transform:scale(calc(var(--petk,.85) * 1.05)) scaleX(-1) translateY(-6px)}
  100%{transform:scale(var(--petk,.85)) scaleX(-1) translateY(0)}}
@media (prefers-reduced-motion:reduce){.pvppet3,.pvppet3-in{animation:none;transition:none}}
/* ── pet-only: the pet in the robot's box ──
   Faces the opponent (the art faces left, hence scaleX(-1)). The box lunges
   and recoils as it does for a robot; the pose adds squash and stretch on the
   animal itself. Inside scaleX(-1), a negative translateX moves it forward. */
.pvpfpet{display:block;height:74%;aspect-ratio:144/156;transform:scaleX(-1);transform-origin:50% 100%;
  transition:transform .13s cubic-bezier(.2,.9,.25,1.15),filter .2s ease;filter:drop-shadow(0 10px 12px rgba(0,0,0,.34))}
.pvpfpet svg{display:block;width:100%;height:100%}
.pvpfpet.p-attack{transform:scaleX(-1) translateX(-12%) rotate(7deg) scale(1.07,.95)}
.pvpfpet.p-jab{transform:scaleX(-1) translateX(-9%) rotate(3deg) scale(1.04,.98)}
.pvpfpet.p-hook{transform:scaleX(-1) translateX(-14%) rotate(13deg) scale(1.08,.94)}
.pvpfpet.p-upper{transform:scaleX(-1) translateX(-8%) translateY(-9%) rotate(-12deg) scale(.98,1.1)}
.pvpfpet.p-front{transform:scaleX(-1) translateX(-11%) rotate(-3deg) scale(1.09,.97)}
.pvpfpet.p-round{transform:scaleX(-1) translateX(-7%) translateY(-4%) rotate(-17deg) scale(1.06)}
.pvpfpet.p-sweep{transform:scaleX(-1) translateX(-10%) translateY(5%) rotate(9deg) scale(1.1,.88)}
.pvpfpet.p-wind{transform:scaleX(-1) translateX(5%) rotate(-5deg) scale(.96,1.03)}
.pvpfpet.p-kick{transform:scaleX(-1) translateX(-9%) translateY(-6%) rotate(-9deg) scale(1.05)}
.pvpfpet.p-shoot,.pvpfpet.p-beam,.pvpfpet.p-throw{transform:scaleX(-1) scale(1.1,.9);filter:drop-shadow(0 0 14px var(--pc,#fff)) drop-shadow(0 10px 12px rgba(0,0,0,.34))}
.pvpfpet.p-hit,.pvpfpet.flinch{transform:scaleX(-1) translateX(9%) rotate(-7deg) scale(.93)}
.pvpfpet.p-guard{transform:scaleX(-1) scale(1.05,.84)}
.pvpfpet.p-jump{transform:scaleX(-1) scale(.94,1.08)}
.pvpfpet.cast{transform:scaleX(-1) scale(1.12);filter:drop-shadow(0 0 18px var(--pc,#fff)) drop-shadow(0 10px 12px rgba(0,0,0,.34))}
.pvpfpet.p-win,.pvpfpet.win,.pvpfpet.cheer{animation:pvpfpetcheer .7s ease infinite}
.pvpfpet.cheer{animation-iteration-count:1}
.pvpfpet.p-down,.pvpfpet.lose{transform:scaleX(-1) translateY(6%) scale(.9);filter:saturate(.5) drop-shadow(0 8px 10px rgba(0,0,0,.3))}
@keyframes pvpfpetcheer{0%,60%,100%{transform:scaleX(-1) translateY(0)}35%{transform:scaleX(-1) translateY(-12%) scale(1.06)}78%{transform:scaleX(-1) translateY(-5%)}}
.pvppage.land .pvpfpet{height:80%}
@media (prefers-reduced-motion:reduce){.pvpfpet{transition:none;animation:none!important}}
/* the pet command sits with the attack buttons and wears its element's colour */
.pvpact.petcmd{background:linear-gradient(180deg,color-mix(in srgb,var(--pc,#8fa6c8) 26%,transparent),color-mix(in srgb,var(--pc,#8fa6c8) 12%,transparent));
  border-color:color-mix(in srgb,var(--pc,#8fa6c8) 55%,transparent)}
.pvpact.petcmd b{filter:drop-shadow(0 0 6px var(--pc,#8fa6c8))}
.pvpact.petcmd.cd{opacity:.42;filter:grayscale(.6)}
/* the fusion: the pet leaves your heel and crosses the stage with you */
.pvppet3.fusion{transition:transform .34s cubic-bezier(.3,1.4,.5,1);transform:translate3d(80%,0,0) !important}
.pvppet3.fusion .pvppet3-in{transform:scale(calc(var(--petk,.85) * 1.3)) scaleX(-1);filter:drop-shadow(0 0 16px #fff)}
/* the beast round: the creature leads and is lit for it */
.pvppet3.beast{z-index:4}
.pvppet3.beast .pvppet3-in{transform:scale(calc(var(--petk,.85) * 1.26)) scaleX(-1);filter:drop-shadow(0 0 14px rgba(255,210,63,.7))}
.pvppet3.beast .pvppet3-sh{width:58px;height:11px}
/* awakened: it grows, burns white at the edges, and stands in front of you */
.pvppet3.awake{z-index:4}
.pvppet3.awake .pvppet3-in{transform:scale(calc(var(--petk,.85) * 1.42)) scaleX(-1);
  filter:drop-shadow(0 0 18px #fff) drop-shadow(0 0 34px rgba(255,210,63,.75));animation:petawake 1.1s ease-in-out infinite}
@keyframes petawake{0%,100%{filter:drop-shadow(0 0 14px #fff) drop-shadow(0 0 28px rgba(255,210,63,.6))}
  50%{filter:drop-shadow(0 0 22px #fff) drop-shadow(0 0 44px rgba(255,210,63,.9))}}
/* ── the branch fork on the pet page ── */
.pet-scene{position:absolute;left:0;right:0;bottom:0;width:100%;height:64%;pointer-events:none;z-index:1}
.pet-shopfur{margin:8px 0;padding:11px 13px;border-radius:14px;background:#16203a;border:1px solid #ffffff1f;font-family:var(--f-app)}
.pet-shopfur>b{display:block;font-size:15px;color:#e8eefc;margin-bottom:8px}
.pet-fur-row{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.pet-fur{display:flex;flex-direction:column;gap:2px;align-items:center;padding:8px 4px;border-radius:10px;cursor:pointer;
  background:#0f1626;border:1px solid #ffffff1f;color:#e8eefc;font-family:var(--f-app)}
.pet-fur:disabled{cursor:default}
.pet-fur.own{background:#15291f;border-color:#3ddc8440}
.pet-fur:disabled:not(.own){opacity:.45}
.pet-fur b{font-size:12px;font-weight:700;text-align:center;line-height:1.15}
.pet-fur i{font-style:normal;font-size:11px;color:#8fa3bd}
.pet-exped{margin:8px 0;padding:11px 13px;border-radius:14px;background:#16203a;border:1px solid #ffffff1f;font-family:var(--f-app);
  display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.pet-exped>b{font-size:15px;color:#e8eefc}
.pet-exped>i{font-style:normal;font-size:15px;color:#7fe8ff;font-variant-numeric:tabular-nums}
.pet-exped.done{background:#15291f;border-color:#3ddc8440}
.pet-exped button{padding:9px 15px;border-radius:10px;border:1px solid #ffffff26;background:#0f1626;color:#e8eefc;cursor:pointer;font-family:var(--f-app);font-size:14px;font-weight:700}
.pet-exped.pick{flex-direction:column;align-items:stretch}
.pet-exped-row{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:8px}
.pet-exped-row button{display:flex;flex-direction:column;gap:3px;align-items:center;padding:9px 6px}
.pet-exped-row button b{font-size:13px}
.pet-exped-row button i{font-style:normal;font-size:11px;color:#8fa3bd}
.pet-practice{margin:8px 0;padding:9px 13px;border-radius:12px;font-family:var(--f-app);font-size:14px;
  background:#2a1f16;border:1px solid #ffae5726;color:#ffb877;text-align:center}
.pet-practice.good{background:#15291f;border-color:#3ddc8426;color:#7fe8b0}
.pet-fork{margin:10px 0;padding:12px;border-radius:16px;background:linear-gradient(180deg,#1a2337,#141c2c);border:1px solid #ffffff1f}
.pet-fork>b{display:block;font-family:var(--f-app);font-size:15px;color:#ffd23f;margin-bottom:8px;text-align:center}
.pet-fork-row{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.pet-fork-opt{display:flex;flex-direction:column;gap:3px;align-items:center;padding:11px 8px;border-radius:12px;cursor:pointer;
  background:#0f1626;border:1px solid #ffffff26;color:#e8eefc;font-family:var(--f-app)}
.pet-fork-opt:active{transform:scale(.97)}
.pet-fork-opt b{font-size:16px;font-weight:700}
.pet-fork-opt i{font-size:12px;color:#8fa3bd;font-style:normal}
/* ── the evolution cutscene ── */
.pet-evo{position:fixed;inset:0;z-index:1500;display:flex;align-items:center;justify-content:center;background:rgba(5,8,16,.82);backdrop-filter:blur(6px);animation:petevoin .3s ease}
.pet-evo-in{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:22px}
.pet-evo-art{width:190px;height:210px;animation:petevopop .8s cubic-bezier(.3,1.5,.5,1)}
.pet-evo-art svg{width:100%;height:100%;filter:drop-shadow(0 0 26px rgba(255,255,255,.55))}
.pet-evo-in b{font-family:var(--f-app);font-size:30px;font-weight:800;color:#fff;letter-spacing:.03em}
.pet-evo-in i{font-family:var(--f-app);font-size:14px;font-style:normal;color:#7fe8ff}
.pet-evo-in button{margin-top:12px;padding:11px 30px;border-radius:999px;border:none;cursor:pointer;
  background:linear-gradient(180deg,#ffd23f,#f0a500);color:#2a1c00;font-family:var(--f-app);font-size:17px;font-weight:800}
@keyframes petevoin{from{opacity:0}to{opacity:1}}
@keyframes petevopop{0%{transform:scale(.3);filter:brightness(4)}55%{transform:scale(1.12);filter:brightness(1.6)}100%{transform:scale(1);filter:brightness(1)}}
@media (prefers-reduced-motion:reduce){.pet-evo,.pet-evo-art{animation:none}}
@keyframes pvppetin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}

.pet-note{position:fixed;left:50%;bottom:76px;transform:translateX(-50%);z-index:60;max-width:88vw;padding:9px 16px;border-radius:22px;background:var(--card);border:1px solid var(--bd5);color:var(--text);font-size:12.5px;box-shadow:0 12px 34px -16px rgba(20,30,60,.7);animation:petnote .25s ease}
@keyframes petnote{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}

/* header shortcuts that replaced the plan badge - 38px to match .shopbtn's
   own explicit height, so the two read as the same size next to each other.
   Matching the height alone was not enough: at 12px radius, a hairline neutral
   border and a small glyph, this still READ as the smaller of the two next to
   the shop pill. The radius, the border weight and the accent colour are now
   the shop pill's, so the pair reads as one family and the square stops
   looking like a leftover. */
.hdrgo{display:flex;align-items:center;justify-content:center;width:38px;height:38px;box-sizing:border-box;flex:0 0 auto;border:1.5px solid #d9775755;border-radius:20px;background:var(--card);color:#d97757;cursor:pointer;padding:0;transition:all .2s}
.hdrgo:hover{border-color:#d97757;background:rgba(217,119,87,.1);box-shadow:0 0 10px rgba(217,119,87,.2)}
.hdrgo:active{transform:scale(.94)}

/* ══════════ answer reveal ══════════
   Shown after every answer in both the arena and the RPG: a green tick tells
   a learner they were right, a keyboard and a staff tell them what the answer
   WAS — which is the only version of this that teaches anything. */
.nrv{background:linear-gradient(180deg,rgba(11,18,32,.97),rgba(7,11,22,.98));border:1px solid #26314a;border-radius:16px;padding:12px 12px 13px}
.nrv.ok{border-color:#2c6b45;box-shadow:0 0 0 1px #2c6b4544 inset}
.nrv.no{border-color:#7a3141;box-shadow:0 0 0 1px #7a314144 inset}
.nrv-head{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap;margin-bottom:4px}
.nrv-verdict{font-family:var(--f-app);font-size:11px;letter-spacing:.1em}
.nrv.ok .nrv-verdict{color:#7fe0a0}
.nrv.no .nrv-verdict{color:#ff8a8a}
.nrv-ans{font-family:var(--f-app);font-size:19px;font-weight:900;color:#3fb9ff;text-shadow:0 0 16px #3fb9ff66}
.nrv-lab{font-family:var(--f-num);font-size:10px;color:#8b9ec4;margin-left:auto}
.nrv-you{font-family:var(--f-app);font-size:11.5px;color:#c99;margin-bottom:5px}
.nrv-you b{color:#ff8a8a}
.nrv-staffwrap{background:#0a101d;border:1px solid #1d2740;border-radius:11px;padding:4px 2px;margin-bottom:8px}
.nrv-keyswrap{filter:drop-shadow(0 6px 14px rgba(0,0,0,.55))}
.nrv-staff,.nrv-keys{display:block;width:100%;height:auto}
.nrv-next{margin-top:10px;width:100%;border:1px solid #3fb9ff;background:#3fb9ff;color:#06243a;border-radius:11px;padding:11px;font-family:var(--f-app);font-weight:700;font-size:14px;cursor:pointer}
.nrv-next:active{transform:scale(.98)}
/* the arena keeps the reveal on the page rhythm the question card had */
.pvppage .nrv{max-width:520px;margin:10px auto 0;width:calc(100% - 26px)}
/* landscape is short, so the staff and the keyboard sit side by side rather
   than stacked — both halves of the answer stay on screen at once */
@media (orientation:landscape){
  .nrv{display:grid;grid-template-columns:1fr 1fr;grid-template-areas:"hd hd" "yo yo" "st ky" "nx nx";column-gap:11px;padding:9px 11px 10px;max-width:640px;margin-left:auto;margin-right:auto}
  .nrv-head{grid-area:hd;margin-bottom:2px}
  .nrv-you{grid-area:yo;margin-bottom:3px}
  .nrv-staffwrap{grid-area:st;margin-bottom:0;align-self:center}
  .nrv-keyswrap{grid-area:ky;align-self:center}
  .nrv-next{grid-area:nx;margin-top:7px;padding:9px}
}
/* in the full-screen arena the reveal is an overlay: everything else on that
   page is positioned off the viewport edges, so a card left in normal flow
   would sit behind the stage */
.pvppage.land .nrv{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:12;width:min(94%,640px);max-width:none;margin:0;max-height:90%;overflow-y:auto;box-shadow:0 26px 64px -22px #000}


/* ── AUTH PANEL (login / sign-up) ──
   Minimal-modern on purpose: one card, one accent (#d97757), hairline borders,
   generous 48-50px targets, no glow. The old version buried e-mail sign-up
   behind a link reading "log in with existing account", so a visitor with no
   Google account had no visible way in at all — the two routes are equal here
   and the choice is made with a segmented control before anything else.

   COLOURS. This panel renders on two different kinds of surface, and that is
   the whole reason it has its own variables. LoginModal puts it inside
   .setcard, a hard-coded dark gradient that stays dark in both themes. But
   GuestGateScreen — the forced stop, the one nearly every visitor meets —
   puts it straight inside .tg, whose background is var(--bg): cream in light
   mode, which is the DEFAULT and what every first-time visitor and every
   in-app browser (fresh storage, no saved preference) gets.

   For months the panel carried one hard-coded light-on-dark palette for both.
   On the gate that painted #f4f1fa text on #faf9f5 cream — a measured 1.06:1,
   invisible — so the sign-up form was effectively blank for anyone who had
   not turned dark mode on. The owner never saw it because their own browser
   had dark mode saved; it showed up the moment a link was opened from
   Messenger or LINE. Hence: the variables follow the theme, and the dark set
   is re-asserted under .setcard where the surface really is always dark.

   Every colour the panel uses is a variable, semantic ones included. A literal
   tuned for one surface is how this broke the first time. ── */
.au{--auT:#141413;--auM:#5f5c54;--auS:#ffffff;--auB:#14141326;--auCk:#ffffff;
    --auAcc:#a8441f;
    --auErrT:#96122f;--auErrBg:#c9184a14;--auErrBd:#c9184a4d;
    --auOkT:#0a6b42;--auOkBg:#0a6b4214;--auOkBd:#0a6b4247;
    --auWarnT:#7a4a08;--auWarnH:#8a4f00;--auWarnBg:#ffb2362e;--auWarnBd:#b57a1a66;
    display:flex;flex-direction:column;gap:16px;width:100%}
/* The dark set — for the dark theme, and for .setcard's fixed dark gradient in
   EITHER theme. Both selectors out-specify the bare .au above. */
html[data-theme="dark"] .au,.setcard .au{
    --auT:#f4f1fa;--auM:#a29bb8;--auS:rgba(255,255,255,.055);--auB:rgba(255,255,255,.14);--auCk:rgba(0,0,0,.25);
    --auAcc:#e8967a;
    --auErrT:#ff97a6;--auErrBg:#ff4d6a1f;--auErrBd:#ff4d6a55;
    --auOkT:#7fe7b4;--auOkBg:#3ddc841f;--auOkBd:#3ddc8455;
    --auWarnT:#e0ab76;--auWarnH:#ffb236;--auWarnBg:#ffb2361f;--auWarnBd:#ffb23666}
.au-head{text-align:center}
.au-title{font-family:var(--f-app);font-size:23px;font-weight:700;color:var(--auT);letter-spacing:.2px;line-height:1.25}
.au-sub{font-size:13px;color:var(--auM);margin-top:5px;line-height:1.55;white-space:pre-line}
.au-seg{display:flex;gap:4px;padding:4px;background:var(--auS);border:1px solid var(--auB);border-radius:12px}
.au-segb{flex:1;padding:10px 8px;border:none;border-radius:9px;background:none;color:var(--auM);font-family:var(--f-app);font-size:14.5px;font-weight:600;cursor:pointer;transition:.18s}
.au-segb.on{background:#d97757;color:#fff}
.au-g{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:50px;border-radius:12px;border:1px solid rgba(0,0,0,.12);background:#fff;color:#1f1f1f;font-family:var(--f-app);font-size:15px;font-weight:600;cursor:pointer;transition:.18s}
.au-line{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:50px;border-radius:12px;border:none;background:#06c755;color:#fff;font-family:var(--f-app);font-size:15px;font-weight:700;cursor:pointer}
.au-line:disabled{opacity:.6;cursor:default}
.au-g:hover{transform:translateY(-1px);box-shadow:0 6px 18px -8px #000}
.au-g:active{transform:none}
.au-gico{width:20px;height:20px;flex:none}
.au-or{display:flex;align-items:center;gap:12px;color:var(--auM);font-size:12px}
.au-or:before,.au-or:after{content:"";flex:1;height:1px;background:var(--auB)}
.au-f{display:flex;flex-direction:column;gap:10px}
.au-in{width:100%;height:48px;padding:0 14px;border-radius:12px;border:1px solid var(--auB);background:var(--auS);color:var(--auT);font-family:var(--f-app);font-size:15px;outline:none;transition:.18s;box-sizing:border-box}
.au-in::placeholder{color:var(--auM)}
.au-in:focus{border-color:#d97757;box-shadow:0 0 0 3px #d9775733}
.au-cta{width:100%;height:50px;border:none;border-radius:12px;background:#d97757;color:#fff;font-family:var(--f-app);font-size:16px;font-weight:700;cursor:pointer;transition:.18s}
.au-cta:hover:not(:disabled){filter:brightness(1.08)}
.au-cta:disabled{opacity:.5;cursor:default}
.au-link{background:none;border:none;color:var(--auM);font-family:var(--f-app);font-size:13px;cursor:pointer;padding:3px;text-decoration:underline;text-underline-offset:3px}
.au-link:hover{color:var(--auT)}
.au-err{background:var(--auErrBg);border:1px solid var(--auErrBd);color:var(--auErrT);border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.5}
.au-ok{background:var(--auOkBg);border:1px solid var(--auOkBd);color:var(--auOkT);border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.5}
/* PDPA: the required purpose and the optional one are visually separate on
   purpose — consent to marketing must be refusable without losing the service,
   and one lumped checkbox cannot express that. */
.au-pdpa{background:var(--auS);border:1px solid var(--auB);border-radius:12px;padding:13px;display:flex;flex-direction:column;gap:11px}
.au-pdpa-h{font-size:11px;font-weight:700;color:var(--auM);letter-spacing:.7px}
.au-pdpa-p{font-size:12px;color:var(--auM);line-height:1.65;margin:-4px 0 1px}
.au-ck{display:flex;gap:11px;align-items:flex-start;cursor:pointer;font-size:12.5px;line-height:1.55;color:var(--auT)}
.au-ck input{appearance:none;-webkit-appearance:none;flex:none;width:20px;height:20px;margin:0;border-radius:6px;border:1.5px solid var(--auB);background:var(--auCk);cursor:pointer;position:relative;transition:.15s}
.au-ck input:checked{background:#d97757;border-color:#d97757}
.au-ck input:checked:after{content:"";position:absolute;left:6.5px;top:2.5px;width:4px;height:9px;border:solid #fff;border-width:0 2.2px 2.2px 0;transform:rotate(43deg)}
.au-ck a{color:var(--auAcc);text-decoration:underline;text-underline-offset:2px}
.au-req{color:var(--auAcc);font-weight:700}
.au-fine{font-size:11px;color:var(--auM);line-height:1.65;text-align:center}
.au-fine a{color:var(--auM);text-decoration:underline;text-underline-offset:2px}
/* in-app browser escape hatch — see inAppBrowser() in app-shell.tsx */
.au-warn{background:var(--auWarnBg);border:1px solid var(--auWarnBd);border-radius:12px;padding:12px 13px;font-size:12.5px;line-height:1.6;color:var(--auWarnT)}
.au-warn b{color:var(--auWarnH);display:block;margin-bottom:3px;font-size:13px}
.au-esc{display:flex;gap:8px}
.au-escb{flex:1;height:42px;border-radius:10px;border:1px solid var(--auB);background:var(--auS);color:var(--auT);font-family:var(--f-app);font-size:13px;font-weight:600;cursor:pointer;transition:.18s}
.au-escb:hover{border-color:var(--auWarnBd)}


/* ── signed-out visitor headline (top of User Activity) ── */
.anonhero{display:flex;align-items:center;gap:14px;width:100%;text-align:left;cursor:pointer;
  background:linear-gradient(135deg,#d9775718,#d9775708);border:1.5px solid #d9775755;
  border-radius:14px;padding:13px 15px;margin-bottom:10px;transition:.18s;font-family:var(--f-app)}
.anonhero:hover{border-color:#d97757aa;transform:translateY(-1px)}
.anonhero-l{flex:none}
.anonhero-k{font-size:11.5px;color:var(--muted);letter-spacing:.3px;margin-bottom:1px}
.anonhero-v{font-size:34px;font-weight:800;color:#d97757;line-height:1;display:flex;align-items:baseline;gap:5px}
.anonhero-v span{font-size:13px;font-weight:600;color:var(--muted)}
.anonhero-r{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.anonhero-s{font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.anonhero-s b{color:var(--text);font-size:13.5px}
.anonhero-w{font-size:11.5px;color:#d9944a;font-weight:600;margin-top:2px}
.anonhero-go{flex:none;font-size:12px;font-weight:700;color:#d97757;white-space:nowrap}
/* The in-app-browser warning. Its colours used to be written inline for a dark
   card (#ffd9a0 body on a faint amber wash) while the admin page follows the
   theme — so in light mode it was pale cream on near-white and effectively
   unreadable. Same class of bug as the auth panel: a palette picked for one
   theme applied to a surface that has two. Dark ink in light mode, the
   original light ink in dark mode, both on the same amber wash. */
.anonwv{border-radius:12px;padding:11px 13px;margin-bottom:12px;font-size:13px;line-height:1.55;
  background:rgba(217,148,74,.16);border:1.5px solid rgba(191,120,40,.55);color:#5d3a08}
.anonwv b{display:block;margin-bottom:2px;font-size:13.5px;color:#95540d}
.anonwv-n{font-size:11.5px;font-weight:700;color:#7a4a0c;opacity:.9;margin-bottom:4px}
html[data-theme="dark"] .anonwv{background:rgba(255,178,54,.12);border-color:rgba(255,178,54,.45);color:#ffd9a0}
html[data-theme="dark"] .anonwv b{color:#ffb236}
html[data-theme="dark"] .anonwv-n{color:#ffc97a}
/* The two sign-up-route cards that sit directly under the visitor hero. Two
   columns that stack on a narrow phone, with the all-time figure as the big
   number and the in-range figure beneath, so the card still says something on
   a quiet week instead of reading as a pair of zeroes. */
.sumeth{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0 12px}
.sumeth-c{background:var(--card3);border:1px solid var(--bd4);border-radius:12px;padding:11px 13px;min-width:0;
  display:flex;flex-direction:column}
/* The label wraps rather than truncating: "สมัครสมาชิกใหม่ (อีเมล)" does not fit
   one phone-width column, and an ellipsis on the only word that says which
   route this is would defeat the card. min-height keeps the two big numbers on
   the same baseline when one label wraps and the other does not. */
.sumeth-k{font-size:11.5px;color:var(--muted);font-weight:700;margin-bottom:4px;
  line-height:1.3;min-height:2.6em;display:flex;align-items:flex-start}
.sumeth-v{font-size:29px;font-weight:800;color:#d97757;line-height:1;display:flex;align-items:baseline;gap:5px}
.sumeth-v span{font-size:12px;font-weight:600;color:var(--muted)}
.sumeth-s{font-size:11.5px;color:var(--muted);margin-top:5px}
.sumeth-s b{color:var(--text)}
.sumeth-f{grid-column:1/-1;font-size:11.5px;color:var(--muted);text-align:center;padding-top:1px}
/* Only stack on genuinely tiny screens — every normal phone keeps the pair
   side by side, matching the stat cards already on this page. */
@media(max-width:339px){.sumeth{grid-template-columns:1fr}.sumeth-k{min-height:0}}
@media(max-width:430px){.anonhero{gap:10px;padding:11px 12px}.anonhero-v{font-size:28px}.anonhero-go{display:none}}

/* ── TIGA Capability Hub tip bar (sight-reading + song result) ── */
.tigatipbar{display:flex;align-items:center;gap:8px;margin:10px 12px;padding:9px 12px;border-radius:12px;background:linear-gradient(135deg,rgba(124,92,255,.14),rgba(124,92,255,.05));border:1px solid rgba(124,92,255,.35);font-size:12.5px;line-height:1.5;color:var(--text,#eee)}
.tigatipbar.song{margin:8px auto 2px;max-width:340px}
.tigatipbar.prof{margin:2px 14px 10px;font-size:12px}
.tigahub-chip{display:inline-block;margin:2px 4px;padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:700;background:rgba(124,92,255,.16);border:1px solid rgba(124,92,255,.4);color:#cdb9ff}
.tigatipbadge{flex:none;font-size:10.5px;font-weight:800;letter-spacing:.5px;padding:3px 8px;border-radius:999px;background:rgba(124,92,255,.25);border:1px solid rgba(124,92,255,.5);color:#cdb9ff}

/* Practice Mode v4 (plan §4): per-note miss-state chips (A2) — green = clean
   hit is the existing .pchip.done; amber = missed this round; red = was
   missed at finish (spot launcher list) */
.pchip--ok{background:rgba(52,199,89,.14);border-color:#34c759;color:#34c759}
.pchip--retry{background:rgba(255,159,10,.14);border-color:#ffa502;color:#ffa502}
.pchip--miss{background:rgba(255,82,82,.14);border-color:#ff5252;color:#ff5252}
.pspot{text-align:left}
.pspot .pchip{margin:2px}

${B}
${S}
${O}
${I}

/* ── chat history (chat-ui.tsx · ChatHistorySheet) ── */
.chhbtns{display:inline-flex;gap:6px;margin-left:auto;margin-right:6px}
.chhbar{display:flex;justify-content:flex-end;padding:6px 14px 0}
.sbrow{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-right:12px}.sbrow .chhbtns{margin:0}
.chhbtn{position:relative;width:44px;height:44px;border-radius:22px;border:1.5px solid var(--bd2);background:var(--card);color:var(--text);font-size:18px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.chhbtn-n{position:absolute;top:-4px;right:-4px;font-style:normal;font-size:10px;font-weight:800;min-width:18px;height:18px;border-radius:9px;background:var(--clay,#d97757);color:#fff;display:flex;align-items:center;justify-content:center;padding:0 4px}
.chhov{position:fixed;inset:0;z-index:2500;background:rgba(10,10,12,.45);display:flex;align-items:flex-end;justify-content:center}
.chhsheet{width:100%;max-width:560px;max-height:86vh;display:flex;flex-direction:column;background:var(--bg);border-radius:22px 22px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));box-shadow:0 -18px 40px -20px rgba(0,0,0,.5);animation:chhup .22s ease-out}
@keyframes chhup{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
.chhhead{display:flex;align-items:center;gap:8px}.chhhead b{font-size:17px;color:var(--text);flex:1}
.chhnew{min-height:40px;padding:0 14px;border-radius:20px;border:0;background:linear-gradient(180deg,#d97757,#b4532f);color:#fff;font-weight:800;font-size:13.5px;cursor:pointer}
.chhx{width:40px;height:40px;border-radius:20px;border:1.5px solid var(--bd2);background:transparent;color:var(--text);font-size:20px;cursor:pointer}
.chhsearch{margin:10px 0 8px;min-height:44px;border-radius:14px;border:1.5px solid var(--bd2);background:var(--card);color:var(--text);padding:0 14px;font-size:15px;font-family:var(--f-app)}
.chhcats{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}.chhcats::-webkit-scrollbar{display:none}
.chhcat{flex:0 0 auto;position:relative;min-height:44px;padding:0 12px;border-radius:14px;border:1.5px solid var(--bd2);background:transparent;color:var(--muted);font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap;overflow:hidden}
.chhcat i{font-style:normal;font-size:10.5px;opacity:.85;margin-left:4px}
.chhcat.on{border-color:#d97757;color:#d97757;background:#d977571a}
.chhcat-bar{position:absolute;left:8px;right:8px;bottom:3px;height:3px;border-radius:2px;background:var(--bd1);overflow:hidden}.chhcat-bar span{display:block;height:100%;background:linear-gradient(90deg,#d97757,#f0a07c)}
.chhlist{overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-bottom:6px}
.chhempty{padding:28px 10px;text-align:center;color:var(--muted);font-size:14px}
.chhcard{position:relative;display:flex;align-items:stretch;gap:4px;border-radius:16px;border:1.5px solid var(--bd1);background:var(--card);padding:4px}
.chhcard.cur{border-color:#d97757}
.chhcard-main{flex:1;min-width:0;display:flex;align-items:center;gap:10px;border:0;background:transparent;text-align:left;padding:8px;cursor:pointer;color:var(--text);font-family:var(--f-app)}
.chhcard-ic{font-size:22px;flex:0 0 auto}
.chhcard-tx{display:flex;flex-direction:column;min-width:0;gap:1px}.chhcard-tx b{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chhcard-tx i{font-style:normal;font-size:12px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.chhcard-tx em{font-style:normal;font-size:11px;color:var(--muted);opacity:.8}
.chhcard-b{width:40px;border:0;background:transparent;color:var(--muted);font-size:17px;cursor:pointer;border-radius:12px}
.chhmove{position:absolute;right:8px;top:100%;z-index:3;margin-top:2px;display:flex;flex-direction:column;gap:2px;padding:6px;border-radius:14px;background:var(--bg);border:1.5px solid var(--bd2);box-shadow:0 12px 28px -14px rgba(0,0,0,.5)}
.chhmove button{min-height:40px;padding:0 12px;border:0;border-radius:10px;background:transparent;color:var(--text);text-align:left;font-size:13.5px;cursor:pointer}.chhmove button.on{background:#d977571a;color:#d97757}
.chhundo{display:flex;align-items:center;gap:10px;margin-top:8px;padding:10px 14px;border-radius:14px;background:var(--text);color:var(--bg);font-size:13px}.chhundo button{margin-left:auto;border:0;background:transparent;color:#f0a07c;font-weight:800;font-size:13.5px;cursor:pointer;min-height:36px}
.chhknow{display:flex;gap:10px;flex-wrap:wrap;padding:6px 4px 8px;font-size:12px;color:var(--muted)}.chhknow b{color:var(--text)}
.chhbtn.on{border-color:#d97757;color:#d97757}
.chhbadges{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;scrollbar-width:none}.chhbadges::-webkit-scrollbar{display:none}
.chhbadge{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:68px;padding:6px 8px;border-radius:14px;border:1.5px dashed var(--bd2);opacity:.55}
.chhbadge i{font-style:normal;font-size:22px}.chhbadge em{font-style:normal;font-size:10.5px;color:var(--muted);white-space:nowrap}
.chhbadge.got{opacity:1;border-style:solid;border-color:#d97757;background:#d977571a}.chhbadge.got em{color:var(--text);font-weight:700}
.chquest{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 12px 0;padding:8px 12px;border-radius:14px;background:var(--card);border:1.5px solid var(--bd1);font-size:12.5px;color:var(--text)}
.chquest-tx{flex:1 1 150px;min-width:0}.chquest-bar{flex:0 0 64px;height:6px;border-radius:3px;background:var(--bd1);overflow:hidden}.chquest-bar span{display:block;height:100%;background:linear-gradient(90deg,#d97757,#f0a07c);transition:width .35s}
.chquest-n{font-size:12.5px}.chquest em{font-style:normal;font-weight:800;color:#d97757;flex:1 0 100%}
.chquest.done{border-color:#d97757;background:#d977571a}
.chbadgetoast{position:fixed;left:50%;top:76px;transform:translateX(-50%);z-index:3000;display:flex;align-items:center;gap:12px;max-width:min(92vw,420px);padding:12px 16px;border-radius:18px;background:var(--card);border:2px solid #d97757;box-shadow:0 18px 40px -16px rgba(0,0,0,.55);animation:chbpop .5s cubic-bezier(.2,1.4,.4,1);pointer-events:none}
.chbadgetoast-ic{font-size:34px;animation:chbspin .9s ease-out}.chbadgetoast span:last-child{display:flex;flex-direction:column;min-width:0}
.chbadgetoast small{font-size:10.5px;letter-spacing:.8px;text-transform:uppercase;color:#d97757;font-weight:800}.chbadgetoast b{font-size:15px;color:var(--text)}.chbadgetoast i{font-style:normal;font-size:12px;color:var(--muted)}
@keyframes chbpop{from{transform:translateX(-50%) translateY(-20px) scale(.85);opacity:0}to{transform:translateX(-50%) none;opacity:1}}
@keyframes chbspin{from{transform:rotate(-30deg) scale(.4)}60%{transform:rotate(12deg) scale(1.25)}to{transform:none}}
.askverdict.pop{animation:askpop .45s cubic-bezier(.2,1.5,.4,1)}
@keyframes askpop{0%{transform:scale(.7);opacity:0}60%{transform:scale(1.12)}100%{transform:scale(1);opacity:1}}
@media (prefers-reduced-motion:reduce){.chhsheet,.chbadgetoast,.chbadgetoast-ic,.askverdict.pop{animation:none}.chquest-bar span{transition:none}}
/* round control pads (owner, 2026-10-11): every PvP / Adventure / online / survival pad button is a circle, never a rounded square */
.pvpdir,.pvpact{border-radius:50%!important;aspect-ratio:1/1;padding:0}
.pvpdir{width:54px;height:54px}.pvpact{width:60px;height:60px}.pvppad-r .pvpact.rocket{grid-column:auto!important;width:60px}
.pvppage.land .pvpdir{width:58px;height:58px}.pvppage.land .pvpact{width:62px;height:62px}
.pvpact i{max-width:90%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* every PvP button is round (owner, 2026-10-11): pills for wide buttons, circles for icon buttons, big soft cards for the multi-line ones */
.pvpgo,.pvpbig,.pvpghost,.pvpfriend,.pvptab,.pvpres-practice,.pvprpg-reset,.pvpsec-t,.adv-qopt,.adv-qgo,.adv-btn.go{border-radius:999px!important}
.pvptier,.pvpadv,.adv-planet,.adv-up{border-radius:34px!important}
.stgback,.adv-btn:not(.go){border-radius:50%!important}

/* ── GAME POWER (game-power-ui.tsx): the arena hero's top-right capsule, its sheet and the toast ── */
.gpbar{pointer-events:auto;position:absolute;top:10px;right:10px;z-index:4;display:flex;align-items:center;gap:8px;width:186px;padding:7px 10px 7px 8px;border-radius:18px;border:1.5px solid rgba(94,226,255,.55);background:linear-gradient(135deg,rgba(8,20,44,.9),rgba(40,14,86,.9));color:#eaf6ff;cursor:pointer;text-align:left;box-shadow:0 10px 24px -12px #6a3dd8,0 0 18px -6px #38d6ff,inset 0 1px 0 rgba(255,255,255,.14);font-family:var(--f-app,inherit)}
.gpbar-ic{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:16px;background:radial-gradient(circle at 35% 30%,#7df3ff,#2a7bff 55%,#6a3dd8);box-shadow:0 0 12px #38d6ff}
.gpbar-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.gpbar-k{font-size:8.5px;font-weight:800;letter-spacing:1.4px;color:#9fe9ff;white-space:nowrap}.gpbar-k i{font-style:normal;letter-spacing:0;color:#cdb6ff;font-weight:700}
.gpbar-segs{display:flex;gap:2px}.gpbar-segs b{flex:1;height:9px;border-radius:3px;background:rgba(255,255,255,.12);transform:skewX(-18deg)}
.gpbar-segs b.on{background:linear-gradient(180deg,#7df3ff,#38a8ff);box-shadow:0 0 6px rgba(94,226,255,.7)}
.gpbar-segs b.on:nth-child(n+7){background:linear-gradient(180deg,#c9a4ff,#8a5cff);box-shadow:0 0 6px rgba(160,110,255,.7)}
.gpbar-v{display:flex;align-items:baseline;gap:2px;line-height:1}.gpbar-v b{font-size:17px;font-weight:800;font-family:var(--f-num,monospace)}.gpbar-v em{font-style:normal;font-size:10px;color:#9fb4d0}
.gpbar-v u{margin-left:auto;text-decoration:none;font-size:10px;font-weight:800;color:#0b1730;background:linear-gradient(180deg,#9ff3ff,#5fc8ff);border-radius:99px;padding:3px 9px}
.gpbar.low{border-color:rgba(255,140,90,.8);box-shadow:0 10px 24px -12px #d9582b,0 0 18px -6px #ff7a45}
.gpbar.low .gpbar-segs b.on{background:linear-gradient(180deg,#ffd08a,#ff7a45);box-shadow:0 0 6px rgba(255,140,80,.8)}
@media (prefers-reduced-motion:no-preference){.gpbar.low .gpbar-ic{animation:gpPulse 1.6s ease-in-out infinite}}
.gpbar-flow{float:right;margin:0 0 4px 8px;width:176px}.gpbar-flow .gpbar{position:static;width:100%}
@keyframes gpPulse{50%{box-shadow:0 0 20px #ff7a45;transform:scale(1.08)}}
.gpsheet-bg{position:fixed;inset:0;z-index:99990;background:rgba(3,6,14,.66);display:flex;align-items:center;justify-content:center;padding:16px}
.gpsheet{position:relative;width:min(380px,100%);max-height:92vh;overflow:auto;border-radius:24px;padding:16px 16px 14px;background:linear-gradient(160deg,#0a1a3a,#22104f);border:1.5px solid rgba(94,226,255,.5);color:#eaf6ff;box-shadow:0 24px 60px -10px #000,0 0 30px -6px #38d6ff}
.gpsheet-x{position:absolute;top:10px;right:10px;width:30px;height:30px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;cursor:pointer}
.gpsheet-hd{display:flex;align-items:center;gap:10px;margin-bottom:10px}.gpsheet-hd>span{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:22px;background:radial-gradient(circle at 35% 30%,#7df3ff,#2a7bff 55%,#6a3dd8);box-shadow:0 0 16px #38d6ff}
.gpsheet-hd b{display:block;font-size:17px}.gpsheet-hd i{display:block;font-style:normal;font-size:12px;color:#9fe9ff;margin-top:2px}
.gpsheet-t{margin:10px 0 4px;font-size:11px;font-weight:800;letter-spacing:.5px;color:#cdb6ff}
.gpsheet-r{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:13px}.gpsheet-r span{width:22px;text-align:center}.gpsheet-r em{font-style:normal;font-weight:800;color:#7df3ff;min-width:34px;font-family:var(--f-num,monospace)}.gpsheet-r em.neg{color:#ffb089}.gpsheet-r b{font-weight:600}
.gpsheet-n{margin-top:8px;font-size:10.5px;color:#9fb4d0;line-height:1.5}
.gpsheet-go{margin-top:12px;width:100%;border:0;border-radius:99px;padding:12px;font-weight:800;font-size:14px;cursor:pointer;color:#fff;background:linear-gradient(180deg,#8a5cff,#6a3dd8);box-shadow:0 6px 16px -6px #6a3dd8}
.gptoast{position:fixed;z-index:1200;top:calc(env(safe-area-inset-top,0px) + 64px);left:50%;transform:translateX(-50%);padding:8px 16px;border-radius:99px;font-weight:800;font-size:13px;color:#eaf6ff;background:linear-gradient(135deg,#0a1a3a,#3a1a7a);border:1.5px solid rgba(94,226,255,.6);box-shadow:0 10px 28px -8px #6a3dd8,0 0 18px -4px #38d6ff;animation:gpIn .3s ease-out}
@keyframes gpIn{from{opacity:0;transform:translate(-50%,-8px)}to{opacity:1;transform:translate(-50%,0)}}

/* Teacher page: tighter gaps (owner 2026-10-17, red lines under the keys and under the record row) */
.sensei-scroll .fchart{margin-top:0!important}
.sensei-scroll .handsel{margin-top:4px!important}
.recbar{margin-top:2px!important;padding:0 8px 0!important}
.sensei-scroll .nowcard{margin-top:0!important}
/* the lobby Fight button is as wide as the Adventure button, not full width (owner, 2026-10-21) */
.pvpbody-top{width:190px;max-width:100%;margin:0 12px 0 auto;padding:6px 0 0}.pvpbody-top .pvpgo{width:190px;max-width:100%;min-height:56px;margin:0;align-self:flex-end;padding:6px 10px}.pvpbody-top .pvplvl{padding:10px 0 2px}.pvpbody-top .pvplvl-r{text-align:right}.pvpadv{left:auto!important;right:12px;width:190px;box-sizing:border-box}.pvpadv{min-height:46px!important}.pvpbody-top{position:relative;z-index:4;margin-top:-30px!important;padding-top:0!important}.pvpbody-top .pvpgo{min-height:46px!important;height:46px;padding:4px 10px!important;gap:0}.pvpbody-top .pvpgo b{font-size:15px}.pvpbody-top .pvpgo span{font-size:10.5px}.pvpadv.online{bottom:calc(9% + 54px)!important}.pvpadv.alien{bottom:calc(9% + 108px)!important}.pvphero .pvphero-fig svg.ca{height:85%!important}.pvpgo-hero{display:none}
.pvptabs-hero{display:none!important}
@media (orientation:portrait){.pvphero .pvphero-fig{width:calc(100% - 214px)!important;margin-left:0!important;margin-right:auto!important;align-self:flex-start}}
@media (orientation:landscape) and (max-height:560px){.pvpadv,.pvpgo-hero{position:absolute!important;bottom:auto!important;left:auto!important;right:12px;z-index:30;width:190px;box-sizing:border-box;min-height:42px!important;height:42px;padding-block:2px!important}.pvpadv.alien{top:79px}.pvpadv.online{top:127px}.pvpadv:not(.online):not(.alien){top:175px}.pvpgo-hero{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:0;top:223px;border:0;border-radius:999px;background:linear-gradient(180deg,#d97757,#b4532f);color:#fff;font-family:var(--f-app);cursor:pointer;box-shadow:0 10px 24px -12px #b4532f}.pvpgo-hero b{font-size:15px;font-weight:800}.pvpgo-hero span{font-size:10.5px;font-weight:600;opacity:.9}.pvpbody-top .pvpgo:not(.pvpgo-hero){display:none!important}.pvpbody-top .pvptabs{display:none!important}.pvptabs-hero{display:flex!important;position:absolute;left:50%;transform:translateX(-50%);bottom:calc(-1 * clamp(320px,56vh,470px) * .29);gap:0;width:auto;margin:0;z-index:31}.pvptabs-hero .pvptab{margin:0}.pvptabs-hero,.pvptabs-hero .pvptab{pointer-events:auto}.pvptabs-hero .pvptab{white-space:nowrap}@media (orientation:landscape) and (max-height:560px){.pvphero .pvphero-fig{margin-bottom:calc(clamp(320px,56vh,470px) * .33)!important}}.pvpbody-top{margin-top:0!important}}
@media (orientation:landscape) and (max-height:360px){.pvpadv,.pvpgo-hero{min-height:36px!important;height:36px}.pvpadv.online{top:119px}.pvpadv:not(.online):not(.alien){top:159px}.pvpgo-hero{top:199px}}
.pvplvl-hero{display:none}
@media (orientation:landscape) and (max-height:560px){.pvplvl-hero{display:block!important;position:absolute;right:12px;top:271px;width:190px;box-sizing:border-box;margin:0;padding:0;z-index:30;pointer-events:auto}.pvpbody-top .pvplvl:not(.pvplvl-hero){display:none!important}.pvplvl-hero input{width:100%;margin:0}.pvplvl-hero .pvplvl-t,.pvplvl-hero .pvplvl-r{margin-top:2px;line-height:1.2}}
@media (orientation:landscape) and (max-height:360px){.pvplvl-hero{top:241px}}
@media (orientation:landscape) and (max-height:560px){.gpbar{top:4px!important;right:12px!important;width:172px!important;padding:5px 9px 5px 7px!important;gap:6px}.gpbar-ic{width:26px;height:26px;font-size:14px}.gpbar-segs b{height:8px}.gpbar-v b{font-size:15px}.gpbar-v u{padding:2px 8px}.pvpadv,.pvpgo-hero{width:172px!important;height:36px!important;min-height:36px!important;padding-block:0!important;line-height:1.15}.pvpadv b,.pvpgo-hero b{font-size:13.5px}.pvpadv i,.pvpgo-hero span{font-size:9.5px}.pvpadv.alien{top:58px!important}.pvpadv.online{top:98px!important}.pvpadv:not(.online):not(.alien){top:138px!important}.pvpgo-hero{top:178px!important}.pvplvl-hero{top:220px!important;width:172px!important}}
@media (orientation:landscape) and (max-height:360px){.pvpadv,.pvpgo-hero{height:32px!important;min-height:32px!important}.pvpadv.alien{top:54px!important}.pvpadv.online{top:90px!important}.pvpadv:not(.online):not(.alien){top:126px!important}.pvpgo-hero{top:162px!important}.pvplvl-hero{top:200px!important}}
.pvppick-hero{display:none!important}
@media (orientation:landscape) and (max-height:560px){.pvppick-hero{display:flex!important;position:absolute;left:50%;transform:translateX(-50%);bottom:calc(-1 * clamp(320px,56vh,470px) * .29 + 50px);width:min(58%,460px);height:40px;gap:6px;overflow-x:auto;overflow-y:hidden;padding:2px 4px;margin:0;z-index:31;pointer-events:auto;flex-wrap:nowrap;scrollbar-width:none;justify-content:flex-start}.pvppick-hero::-webkit-scrollbar{display:none}.pvppick-hero .pvppick-b{flex:none;width:36px;height:36px;min-width:0;padding:0;border-radius:50%;overflow:hidden}.pvppick-hero .pvppick-b i{display:none}.pvppick-hero .pvppick-b>*{width:100%;height:100%}.pvpbody:not(.pvpbody-top) .pvppick:not(.pets){display:none!important}.pvpadv b,.pvpgo-hero b{white-space:nowrap;font-size:13px}.pvpadv i,.pvpgo-hero span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:9px}}
@media (orientation:landscape) and (max-height:560px){.pvppick-hero{width:min(70%,560px)!important}.pvppick-hero .pvppick-b.sq{font-size:15px;line-height:1;display:grid;place-items:center;white-space:nowrap}.pvpbody:not(.pvpbody-top) .pvpwho-h,.pvpbody:not(.pvpbody-top) .pvpsquad,.pvpbody:not(.pvpbody-top) .pvpsquad-hint,.pvpbody:not(.pvpbody-top) .pvppick.pets{display:none!important}.pvppick-hero .pvppick-b.locked{opacity:.55}}
@media (orientation:landscape) and (max-height:560px){.pvphero{height:calc(100vh - 108px)!important;min-height:0!important}.pvphero .pvphero-fig{margin-bottom:100px!important}.pvptabs-hero{bottom:-96px!important}.pvppick-hero{bottom:-48px!important;height:40px}.gpbar{top:2px!important;padding:4px 9px 4px 7px!important;border-radius:15px}.gpbar-k{font-size:8px}.gpbar-ic{width:24px;height:24px;font-size:13px}.gpbar-segs b{height:7px}.gpbar-v b{font-size:14px}.gpbar-v u{padding:2px 8px;font-size:9.5px}.pvpadv,.pvpgo-hero{height:32px!important;min-height:32px!important;border-radius:999px!important}.pvpadv>span{font-size:16px}.pvpadv.alien{top:52px!important}.pvpadv.online{top:88px!important}.pvpadv:not(.online):not(.alien){top:124px!important}.pvpgo-hero{top:160px!important}.pvplvl-hero{top:197px!important}.pvplvl-hero .pvplvl-t{font-size:9.5px;margin-top:1px}.pvplvl-hero .pvplvl-r{font-size:9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}}
@media (orientation:landscape) and (max-height:360px){.pvphero .pvphero-fig{margin-bottom:92px!important}.pvptabs-hero{bottom:-88px!important}.pvppick-hero{bottom:-44px!important;height:36px}.pvppick-hero .pvppick-b{width:32px!important;height:32px!important}.gpbar{padding:3px 8px 3px 6px!important}.gpbar-k{display:none}.pvpadv,.pvpgo-hero{height:28px!important;min-height:28px!important}.pvpadv b,.pvpgo-hero b{font-size:12px}.pvpadv>span{font-size:14px}.pvpadv.alien{top:44px!important}.pvpadv.online{top:75px!important}.pvpadv:not(.online):not(.alien){top:106px!important}.pvpgo-hero{top:137px!important}.pvplvl-hero{top:170px!important}}
@media (orientation:landscape) and (max-height:560px){.pvppick-hero{box-sizing:border-box!important;height:38px!important;bottom:-44px!important;padding:1px 4px!important;align-items:center}.pvplvl-hero{padding:0!important;gap:0!important;line-height:1.1}.pvplvl-hero input{height:16px;margin:0!important}}
@media (orientation:landscape) and (max-height:360px){.pvppick-hero{height:34px!important;bottom:-40px!important}.pvplvl-hero{top:168px!important}.pvplvl-hero .pvplvl-r{display:none}}
@media (orientation:landscape) and (max-height:560px){.pvppick-hero{width:min(56vw,520px)!important}}
.pvppop-btns,.pvppop-x{display:none}
@media (orientation:landscape) and (max-height:560px){.pvppop-btns{display:flex;flex-direction:column;gap:6px;position:absolute;left:12px;top:56%;z-index:32;pointer-events:auto;align-items:flex-start}.pvppop-btns button{height:30px;padding:0 14px;border-radius:999px;border:1px solid var(--bd1);background:var(--card);color:var(--text);font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 4px 12px -6px rgba(0,0,0,.35)}.pvppop-btns button.on{border-color:var(--clay);color:var(--clay)}.pvpbody.pvpbody-me{display:none!important}.pvpbody.pvpbody-me[data-pop="robot"],.pvpbody.pvpbody-me[data-pop="skill"]{display:block!important;position:fixed;z-index:70;left:50%;top:50%;transform:translate(-50%,-50%);width:min(86vw,560px);max-height:calc(100vh - 24px);overflow:auto;background:var(--bg);border:1px solid var(--bd1);border-radius:22px;padding:14px 16px;box-shadow:0 24px 60px -12px rgba(0,0,0,.55)}.pvpbody.pvpbody-me[data-pop] .pvppop-x{display:grid;place-items:center;position:sticky;top:0;margin:0 0 4px auto;width:32px;height:32px;border-radius:50%;border:1px solid var(--bd1);background:var(--card);color:var(--text);z-index:2}.pvpbody-me[data-pop="robot"]>*:not(.pvppop-x):not(.pvprpg),.pvpbody-me[data-pop="robot"] .pvprpg-s,.pvpbody-me[data-pop="skill"] .pvprpg-r{display:none!important}}
@media (orientation:landscape) and (max-height:560px){.pvptabs-hero{flex-direction:row-reverse}}
@media (orientation:landscape) and (max-height:560px){.pvppop-btns{left:calc(-50vw + 46px)!important;top:calc(56% + 24px)!important}.pvpbody.pvpbody-me[data-pop]{max-height:calc(100vh - 44px)!important}}
.gpbar-hdr{display:none}
@media (orientation:landscape) and (max-height:560px){.gpbar-hdr{display:block;margin-left:auto;margin-right:8px;flex:none}.gpbar-hdr .gpbar{position:static!important;width:176px!important;padding:3px 9px 3px 7px!important}.pvphero .gpbar{display:none!important}.pvpadv.alien{top:4px!important}.pvpadv.online{top:40px!important}.pvpadv:not(.online):not(.alien){top:76px!important}.pvpgo-hero{top:112px!important}.pvplvl-hero{top:150px!important}}
@media (orientation:landscape) and (max-height:360px){.pvpadv.alien{top:4px!important}.pvpadv.online{top:35px!important}.pvpadv:not(.online):not(.alien){top:66px!important}.pvpgo-hero{top:97px!important}.pvplvl-hero{top:128px!important}}
@media (orientation:landscape) and (max-height:560px){.gpbar-hdr .gpbar{padding:2px 9px 2px 6px!important;gap:6px;border-radius:14px}.gpbar-hdr .gpbar-k{display:none}.gpbar-hdr .gpbar-ic{width:22px;height:22px;font-size:12px}.gpbar-hdr .gpbar-segs b{height:6px}.gpbar-hdr .gpbar-v b{font-size:14px}.gpbar-hdr .gpbar-v u{padding:1px 8px;font-size:9.5px}}
.pvpadv.online b{font-size:12.5px;letter-spacing:.2px}
.prhero{display:flex;align-items:center;gap:14px;padding:12px;border:1px solid var(--bd,#e6dccf);border-radius:16px;background:var(--card,#fffdfa);margin:0 0 10px}
.prring{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;flex:none}
.prring i{width:64px;height:64px;border-radius:50%;background:var(--card,#fffdfa);display:grid;place-items:center;font-style:normal;font-weight:800;font-size:20px;color:var(--text,#2a211b)}
.prhero-tt{font-size:18px;font-weight:800}
.prhero .presultstars{margin:2px 0}
.prbars{display:grid;gap:7px;padding:10px 12px;border:1px solid var(--bd,#e6dccf);border-radius:14px;background:var(--card,#fffdfa);margin:0 0 10px}
.prbar{display:grid;grid-template-columns:64px 1fr 56px;gap:8px;align-items:center;font-size:12.5px}
.prbar b{text-align:right}
.prtrk{height:10px;border-radius:9px;background:rgba(128,128,128,.22);overflow:hidden}.prtrk i{display:block;height:100%;border-radius:9px}
.prprev{font-size:11px;opacity:.65}
.prmiss{padding:10px 12px;border:1px solid var(--bd,#e6dccf);border-radius:14px;background:var(--card,#fffdfa);margin:0 0 10px}
.prmiss-h{font-size:12.5px;font-weight:700;opacity:.75;margin-bottom:6px}
.prkeys{display:flex;height:48px;position:relative;margin:2px 0 8px}
.prk{flex:1;border:1px solid #b9a998;border-radius:0 0 5px 5px;background:#fff;position:relative}
.prk.hit{background:#fbe3e0;border-color:#d2493f}.prk.hit::after{content:"";position:absolute;left:50%;bottom:5px;width:9px;height:9px;margin-left:-4.5px;border-radius:50%;background:#d2493f}
.prbk{position:absolute;top:0;width:8.5%;height:29px;background:#2b2420;border-radius:0 0 4px 4px}.prbk.hit{background:#d2493f}
.prbig{width:100%;margin:0 0 10px;padding:13px;font-size:15px;font-weight:800;border-radius:14px}
.prmore{margin:4px 0 12px}.prmore>summary{cursor:pointer;font-weight:700;font-size:13px;color:var(--clay,#c8623a);padding:8px 2px;list-style:none;text-align:center}
.prmore>summary::-webkit-details-marker{display:none}.prmore>summary::before{content:"▾ "}.prmore[open]>summary::before{content:"▴ "}
.prtipsbtn{display:block;margin:2px auto 12px;padding:9px 18px;border-radius:99px;border:1px solid var(--bd,#e6dccf);background:var(--card,#fffdfa);color:var(--clay,#c8623a);font:700 13px inherit;font-family:inherit;cursor:pointer}
.prsheet{position:fixed;inset:0;z-index:99999;background:rgba(20,12,8,.55);align-items:flex-end;justify-content:center}
.prsheet-in{position:relative;width:100%;max-width:520px;max-height:88%;overflow:auto;background:var(--bg,#f7f3ee);border-radius:22px 22px 0 0;padding:16px 14px 22px;box-shadow:0 -10px 40px #0006}
.prsheet-tt{font-weight:800;font-size:16px;margin:0 36px 12px 2px}
.prsheet-x{position:absolute;right:10px;top:10px;width:34px;height:34px;border-radius:50%;border:1px solid var(--bd,#e6dccf);background:var(--card,#fffdfa);font-size:15px;cursor:pointer}
.pvpgo-hero,.pvpgo-hero *{pointer-events:auto}.pvpgo-hero{touch-action:manipulation;-webkit-tap-highlight-color:transparent;z-index:40!important}.pvplvl-hero{touch-action:manipulation}
.nowcard-act .handmini{min-height:34px;padding:4px 10px;font-size:12px;gap:4px;border-radius:999px;width:auto;flex:0 0 auto}.nowcard-act .handmini .handswap{font-size:12px}

@media (orientation:landscape) and (max-height:560px){.pvpadv.alien{top:4px!important}.pvpadv:not(.online):not(.alien){top:50px!important}.pvpgo-hero{top:96px!important}.pvplvl-hero{top:144px!important}}
@media (orientation:landscape) and (max-height:360px){.pvpadv.alien{top:4px!important}.pvpadv:not(.online):not(.alien){top:42px!important}.pvpgo-hero{top:80px!important}.pvplvl-hero{top:122px!important}}
/* PvP lobby header: a Shop button left of the Game Power bar (owner, 2026-10-28) */
.pvpshop-hdr{margin-left:auto;margin-right:8px;flex:none;display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:999px;border:0;background:#d97757;color:#fff;font-family:var(--f-app);font-size:14px;font-weight:800;cursor:pointer;touch-action:manipulation;box-shadow:0 3px 10px -3px rgba(217,119,87,.7)}
.pvpshop-hdr:active{transform:scale(.95)}
.pvpshop-hdr+.gpbar-hdr{margin-left:0}
.gpbar-hdrp{flex:none;width:136px;height:40px;margin-bottom:2px;display:flex;align-items:center;margin-left:auto}.gpbar-hdrp .gpbar{position:static!important;width:100%!important}.gpbar-hdrp .gpbar{padding:0 8px 0 5px!important;gap:5px;border-radius:18px;height:38px!important;min-height:0;max-height:none;box-sizing:border-box;align-items:center;overflow:visible;box-shadow:0 3px 8px -4px #6a3dd8,0 0 10px -4px #38d6ff,inset 0 1px 0 rgba(255,255,255,.14)}.gpbar-hdrp .gpbar-main{gap:1px}.gpbar-hdrp .gpbar-v{line-height:1;display:flex;align-items:baseline;gap:2px}.gpbar-hdrp .gpbar-v u,.gpbar-hdrp .gpbar-k i{display:none!important}.gpbar-hdrp .gpbar-k{font-size:9px;letter-spacing:.3px;line-height:1;text-transform:none}.gpbar-hdrp .gpbar-ic{width:18px;height:18px;font-size:10px;flex:none}.gpbar-hdrp .gpbar-segs b{height:5px}.gpbar-hdrp .gpbar-v b{font-size:12px}.gpbar-hdrp .gpbar-v em{font-size:9px}
/* ═══ PvP graphics level: the gear, its card, and what Low / High switch off (pvp-gfx.ts, owner 2026-11-05) ═══ */
.pvpgfxbtn{width:44px;height:44px;flex:none;margin:-5px 0 -5px 2px;padding:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--hair2,rgba(255,255,255,.18));background:var(--gl2,rgba(255,255,255,.08));color:var(--ti1,#e8eefc);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.pvpgfxbtn:active{transform:scale(.94)}
.pvpgfxbtn.on,.pvpgfxbtn:hover{border-color:#d97757;color:#d97757}
.pvppage.land .pvpgfxbtn{background:rgba(255,255,255,.14);border-color:#ffffff2e;color:#e8eefc}
/* in the fight the header floats over the scene (light or dark), so the gear carries its own dark backing and stays readable on any of them */
.pvppage.fight .pvpgfxbtn{background:rgba(12,16,30,.66);color:#fff;border-color:rgba(255,255,255,.42);box-shadow:0 2px 10px rgba(0,0,0,.4)}
.pvppage.fight .pvpgfxbtn.on,.pvppage.fight .pvpgfxbtn:hover{border-color:#d97757;color:#ffb08a}
html:not([data-theme="dark"]) .pvppage:not(.x3) .pvpgfxbtn{background:var(--card2,#f3efe8);color:var(--text,#2b2620);border-color:var(--bd1,#d9d2c6)}
.pvpgfx-back{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(3,6,14,.64);animation:pvpgfxIn .14s ease}
@keyframes pvpgfxIn{from{opacity:0}to{opacity:1}}
.pvpgfx-card{width:min(380px,100%);max-height:calc(100vh - 20px);overflow:auto;box-sizing:border-box;border-radius:30px;padding:16px 14px 12px;background:#0f1626;color:#e8eefc;border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 50px -12px #000;font-family:var(--f-app,system-ui,sans-serif);display:flex;flex-direction:column;gap:9px}
.pvpgfx-h{font-size:17px;font-weight:800;text-align:center;letter-spacing:.2px}
.pvpgfx-rows{display:flex;flex-direction:column;gap:8px}
.pvpgfx-row{display:flex;align-items:center;gap:12px;min-height:62px;padding:9px 16px 9px 12px;border-radius:34px;border:2px solid rgba(255,255,255,.16);background:#18213a;color:inherit;text-align:left;cursor:pointer;font:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.pvpgfx-row.on{border-color:#d97757;background:rgba(217,119,87,.16)}
.pvpgfx-dot{width:28px;height:28px;flex:none;border-radius:50%;border:2px solid rgba(255,255,255,.3);display:inline-flex;align-items:center;justify-content:center;font-size:15px;font-weight:900;color:#fff}
.pvpgfx-row.on .pvpgfx-dot{background:#d97757;border-color:#d97757}
.pvpgfx-t{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}
.pvpgfx-t b{font-size:16px;font-weight:800}
.pvpgfx-t i{font-style:normal;font-size:12.5px;opacity:.78;line-height:1.25}
.pvpgfx-row u{text-decoration:none;flex:none;font-size:11px;font-weight:800;padding:3px 10px;border-radius:999px;background:#d97757;color:#fff}
.pvpgfx-auto{font-size:12.5px;text-align:center;color:#ffd9a8;background:rgba(217,119,87,.14);border-radius:18px;padding:8px 12px;line-height:1.3}
.pvpgfx-x{min-height:44px;border-radius:999px;border:0;background:#d97757;color:#fff;font:inherit;font-size:15px;font-weight:800;cursor:pointer;touch-action:manipulation}
.pvpgfx-toast{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:9000;max-width:min(92vw,420px);padding:9px 18px;border-radius:999px;background:rgba(15,22,38,.94);color:#ffd9a8;border:1px solid rgba(217,119,87,.6);font-size:13px;font-weight:700;text-align:center;pointer-events:none;box-shadow:0 8px 24px -8px #000}
@media (max-height:420px){.pvpgfx-card{gap:6px;padding:10px 12px 8px;border-radius:26px}.pvpgfx-row{min-height:50px;padding:6px 14px 6px 10px}.pvpgfx-t i{font-size:11.5px}.pvpgfx-x{min-height:40px}.pvpgfx-h{font-size:15px}}
/* hit-stop brightening and the round-two tone were a CSS filter on the whole stage, which made the 3D room, both canvases, both fighters and the HUD render through an offscreen surface for every frame it was on. They are a thin overlay now: only its opacity changes. */
.pvpstage .pvptone{position:absolute;inset:0;z-index:5;pointer-events:none;background:#000;opacity:0}
.pvpstage.r2 .pvptone{opacity:.07}
.pvpstage.hitstop .pvptone{background:#fff;opacity:.11}
.pvppage[data-gfx] .pvpstage.hitstop,.pvppage[data-gfx] .pvpstage.r2{filter:none!important}
/* Low: no shake of the whole stage, no endless glow animations on it, no blur anywhere */
.pvppage[data-gfx="low"] .pvpstage{animation:none!important}
.pvppage[data-gfx="low"] .pvpstage.od::after,.pvppage[data-gfx="low"] .pvpstage.comeback::before{animation:none!important}
.pvppage[data-gfx="low"] *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
/* High: the header and the pad keep their look without the blur layer behind each of them (nothing to see through over a dark stage) */
.pvppage[data-gfx="high"] .pvphdr,.pvppage[data-gfx="high"] .pvpdir,.pvppage[data-gfx="high"] .pvpact{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}

/* ══════════ language pickers with ten languages (owner 2026-11-13: a picker must never fall off the screen) ══════════
   One pattern in every picker: flag + native name (LANG_META in lang-extra.ts), and the LIST scrolls inside a max-height tied to the viewport, so on a 320 x 568 phone or a
   landscape phone it stays reachable instead of running past the bottom edge. The header flag menu and the Voice Tutor's menu are both .flagmenu; the settings row is
   .setlangs.setlangs-all (LanguageSettings.tsx), a two-column grid (three from 520 px) that scrolls inside its own max-height. The first-run chooser and the sign-in
   gate chooser (App.tsx, app-shell.tsx) carry the same max-height inline. */
.flagmenu,.tg .flagmenu{max-height:min(440px,calc(100vh - 130px));max-height:min(440px,calc(100dvh - 130px));overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;min-width:150px}
.flagitem{white-space:nowrap}
.flagitem .fn{overflow:hidden;text-overflow:ellipsis}
.setlangs.setlangs-all{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;max-height:min(264px,42vh);max-height:min(264px,42dvh);overflow-y:auto;overscroll-behavior:contain}
.setlangs-all .setlangbtn{flex:none;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:9px 8px}
@media (min-width:520px){.setlangs.setlangs-all{grid-template-columns:repeat(3,minmax(0,1fr))}}

/* ══════════ the language flag is never pushed off a phone (owner 2026-11-16: "I cannot change the language") ══════════
   On the home page the header holds up to seven things (menu, logo, PvP and profile shortcuts, the guest login pill, the Game Energy pill, the flag), about 540 px of them
   for a guest; on a phone the row is wider than the screen and the LAST item, the flag, was the one that fell off. On phones the flag is pinned to the header's end corner
   (the spot it has when everything fits: same 14 px edge, same gap) and the group of pills left of it is clipped instead, so the way to change the language is always on
   screen. The flag menu is inside .flagwrap, which is positioned against .hdr, so the clip of .hdr-r does not touch the drop-down. overflow-x:clip keeps the pills' glow
   (box-shadow) above and below. Logical properties: the same rule serves right-to-left. It used to stop at 520 px; a guest's header (the Login pill, 87-121 px, and the profile button) pushed the flag completely off the screen from 521 px and
   partly up to ~640 px (7-inch tablets, narrow windows, landscape phones), so the block now runs up to 699 px (the premium interface, ux2, takes the header over from 700 px; a member's header at those widths is unchanged: measured). */
@media (max-width:699px){
.tg .hdr .logo{flex:none}
.tg .hdr .hdr-r{flex:0 1 auto;min-width:0;margin-inline-start:auto;margin-inline-end:64px;overflow-x:clip}
.tg .hdr .flagwrap{position:absolute;top:50%;inset-inline-end:14px;transform:translateY(-50%);z-index:3}
.tg .hdr .flagbtn{background:var(--card,#fff)}
}

/* ══════════ the header on a phone: the Game Energy pill shrinks instead of being cut off (owner 2026-11-26, Step 1.3) ══════════
   On the Pathway the header held a 136 px Game Energy pill ("Game Energy · POWER", a nine-segment bar, "60/100") next to the guest's Login pill, in a group the rule above clips to what is left of a 390 px
   screen: the pill was cut off ("Ga" / "6"), and worse at 360 px. Up to 400 px only .gpbar-hdrp changes (the Game Energy pills of other pages, .gpbar-flow in My Class among them, keep their own look): it
   takes the width it needs and shows the bolt and the number (the long label, the bar and the "/100" go: the 104-114 px the group has left hold the Login pill and about 50 px), and the group and the flag take a little less room. */
@media (max-width:400px){
.tg .hdr .hdr-r{margin-inline-end:56px;gap:3px}
.tg .hdr .flagwrap{inset-inline-end:8px}
.gpbar-hdrp{flex:0 0 auto;width:auto;min-width:0}
.gpbar-hdrp .gpbar{width:auto!important;padding:0 5px 0 4px!important;gap:3px}
.gpbar-hdrp .gpbar-ic{width:22px;height:22px;font-size:12px}
.gpbar-hdrp .gpbar-k,.gpbar-hdrp .gpbar-segs,.gpbar-hdrp .gpbar-v em{display:none!important}
.gpbar-hdrp .gpbar-main{flex:none;width:auto}
.gpbar-hdrp .gpbar-v b{font-size:14px}
}
@media (max-width:370px){
.guestloginpill{padding-left:6px!important;padding-right:6px!important;font-size:11px!important}
.gpbar-hdrp .gpbar{padding:0 5px 0 3px!important;gap:2px}
.gpbar-hdrp .gpbar-ic{width:20px;height:20px;font-size:11px}
.gpbar-hdrp .gpbar-v b{font-size:13px}
.tg .hdr .lbox.lmark{padding:0 7px 0 6px}
}

/* ══════════ the guest's two inline strips above the lesson table (owner 2026-11-26, guest-strips.tsx) ══════════
   First children of .pathpage: they scroll away with the table, never cover it, and stay about 110 px on a phone. */
.ghero{position:relative;margin:8px 10px 6px;padding:9px 12px 8px;padding-inline-end:34px;border-radius:14px;border:1px solid #d9775755;background:var(--card2);color:var(--text2);display:flex;flex-direction:column;gap:6px}
.ghero-t{font-family:var(--f-app);font-size:13px;font-weight:700;line-height:1.3;color:var(--text,inherit);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ghero-act{display:flex;gap:8px}
.ghero-try,.ghero-trial{flex:1 1 0;min-width:0;min-height:36px;padding:0 8px;border-radius:12px;font-family:var(--f-app);font-size:13px;font-weight:700;line-height:1.15;cursor:pointer;white-space:normal;overflow-wrap:anywhere}
.ghero-try{background:#d97757;color:#fff;border:1.5px solid #d97757}
.gvalue{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:1250;width:min(440px,calc(100vw - 20px));box-sizing:border-box;padding:10px 12px;border-radius:14px;border:1px solid #d9775766;background:var(--card2);color:var(--text2);box-shadow:0 8px 28px rgba(0,0,0,.28);display:flex;flex-direction:column;gap:8px}
.gvalue-t{font-family:var(--f-app);font-size:13px;font-weight:700;line-height:1.35;color:var(--text,inherit);text-align:start}
.gvalue-act{display:flex;gap:8px}
.gvalue-go,.gvalue-x{flex:1 1 0;min-width:0;min-height:38px;padding:0 8px;border-radius:12px;font-family:var(--f-app);font-size:13px;font-weight:700;line-height:1.15;cursor:pointer;white-space:normal;overflow-wrap:anywhere}
.gvalue-go{background:#d97757;color:#fff;border:1.5px solid #d97757}
.gvalue-x{background:transparent;color:var(--text2);border:1.5px solid #d9775788}
.ghero-trial{background:transparent;color:#d97757;border:1.5px solid #d97757}
.ghero-fine{font-family:var(--f-app);font-size:11px;line-height:1.3;opacity:.75;text-align:center}
.ghero-x{position:absolute;top:0;inset-inline-end:0;width:34px;height:34px;display:flex;align-items:center;justify-content:center;background:none;border:none;color:inherit;opacity:.6;font-size:20px;line-height:1;cursor:pointer}
.ghero-x:hover{opacity:1}
.gnotice{margin:8px 10px 0;padding:8px 10px;border-radius:12px;background:var(--auWarnBg,#fff4e5);border:1px solid var(--auWarnBd,#f3d2a3);color:var(--auWarnT,#7a4a00);display:flex;flex-direction:column;gap:6px}
.gnotice-t{font-family:var(--f-app);font-size:12px;line-height:1.35}
.gnotice-act{display:flex;gap:8px}
.gnotice-b{flex:1 1 0;min-width:0;min-height:34px;padding:0 8px;border-radius:10px;border:1px solid var(--auWarnBd,#f3d2a3);background:rgba(255,255,255,.55);color:inherit;font-family:var(--f-app);font-size:12px;font-weight:700;cursor:pointer}
.gnotice-e{font-size:11.5px;line-height:1.3}


/* ══════════ the PvP arena header wraps on a phone (2026-11-16, found by the ten-language crawl) ══════════
   The header holds a back arrow, the title, the shop, the model class chip, the full-screen and the graphics buttons. That is wider than a phone in every language (the graphics button
   sat past the right edge at 360 px in English and Thai too), and a title that has no space to break at, Japanese "PvPアリーナ", was squeezed to one character per line (28 px wide,
   110 px tall). On phones the row now wraps, so nothing falls off and the title keeps its width. Wider screens and the landscape fight overlay (.pvppage.land, wider than 520 px) are untouched. */
@media (max-width:520px){.pvphdr{flex-wrap:wrap;row-gap:6px}}

/* the iOS "open in your browser" guide of the app (Step 2.1): a small closable sheet at the bottom, above the log-in cards, never over their form */
.egd{position:fixed;inset-inline:12px;bottom:12px;z-index:100002;padding:12px 14px;padding-inline-end:40px;border-radius:14px;background:var(--card,#fff);border:1px solid #d97757;box-shadow:0 8px 24px rgba(0,0,0,.25);font-family:var(--f-app);font-size:13px;line-height:1.45;color:var(--text,#2a211b)}
.egd-t{font-weight:700;margin-bottom:4px}
.egd-o{margin:0;padding-inline-start:18px}
.egd-x{position:absolute;top:2px;inset-inline-end:2px;width:36px;height:36px;border:0;background:none;color:inherit;font-size:22px;line-height:1;cursor:pointer;opacity:.7}

/* The corner Login pill is the only way in that stays on a guest's first screen (the full-screen wall is gone): in the long languages (es fr de hi ar) and on narrow phones its label was cut by the flag
   pinned to the header's end corner. The narrow-screen rule that was meant to drop the round "G" badge sat BEFORE the rule that shows it (same specificity), so it never applied. From 440 px
   down the badge goes (the label says what it is; 412 px phones are the common case). The pill itself never shrinks (the group of pills after it is what the header clips) but it never grows past the room
   it has either: a label that still does not fit ends in an ellipsis instead of being cut mid-letter. Measured in a second pass (2026-11-21, Chromium at 320 / 340 / 360 / 375 / 390 / 412 px, every language):
   with the badge gone and the short Spanish and Arabic labels (App.tsx) the label is whole from 360 px up in every language; at 320 and 340 px the long ones (fr de hi ru) can still end in an ellipsis.
   A guest's profile button after the pill (and the Game Power bar, hidden up to 430 px since before) is dropped up to 520 px: it was half cut by the flag corner (a 23-27 px sliver of a 35 px circle) and the drawer
   and the Pathway cards reach the same page. */
.tg .hdr .guestloginpill{flex:none;max-width:100%;min-width:0}
.tg .hdr .guestloginpill-tx{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media (max-width:440px){
.tg .hdr .guestloginpill .oauthico{display:none}
.tg .hdr .guestloginpill{padding-inline:10px!important}
}
@media (max-width:520px){.tg .hdr .guestloginpill ~ .hdrgo{display:none}}
@media (max-width:340px){.tg .hdr .guestloginpill{padding-inline:6px!important}}
/* Korean breaks lines at spaces, never inside a word (a two-syllable noun such as 피아노를 was split 피 | 아노를 in the invitation's headline and in the standard card's title at 320-390 px) */
:root:lang(ko) #tg-invite-t,:root:lang(ko) [data-login-wall] h1{word-break:keep-all}

/* ── SCALE-A: scale journey, round 2 (2026-12-11) ──
   The practice screen with the lights off, the turn at the top note, and the scale result's sentence, first-time reward and step.
   Nothing here moves an existing box: the turn pill floats over the small "play" label for one second, and the result's sentence
   stands where the three suggestion buttons stood. */
.practicenow{position:relative}
.practiceturn{position:absolute;left:50%;top:-8px;transform:translateX(-50%);z-index:2;white-space:nowrap;padding:5px 14px;border-radius:99px;background:var(--card,#fffdfa);border:1.5px solid #d97757;color:var(--clay-ink,#b5532f);font-family:var(--f-app);font-size:14px;font-weight:800;line-height:1.3;box-shadow:0 4px 14px rgba(0,0,0,.16);pointer-events:none;animation:fadein .15s}
html[data-theme="dark"] .practiceturn{color:#f0a184}
.practicetip.mem{font-family:var(--f-app);font-size:13px;font-weight:700;color:var(--text2)}
@media (max-height:640px){.practicetip.mem{display:block}.practicetip.mem .practicetip-more{display:none}}
.practiceoffer{font-family:var(--f-app);font-size:12px;font-weight:700;color:var(--clay-ink,#b5532f);white-space:nowrap}
html[data-theme="dark"] .practiceoffer{color:#f0a184}
.prscalebox{margin:2px 0 0}
.prscalebox .presultmsg{margin:0 8px 4px}
.prscale-sub{font-family:var(--f-app);font-size:13.5px;color:var(--text2);margin:0 10px 4px;line-height:1.4}
.prscale-rw{display:inline-block;margin:4px auto 0;padding:4px 12px;border-radius:99px;background:rgba(255,193,7,.16);border:1px solid rgba(217,154,26,.55);color:var(--text);font-family:var(--f-app);font-size:12.5px;font-weight:700;line-height:1.4}
.prbig .prscale-offer{display:block;margin-top:3px;font-size:11.5px;font-weight:700;letter-spacing:0;opacity:.85}
/* the result's buttons are flex items of a scrolling column and carry a fixed minimum height: without this a button with two lines is squeezed back to that minimum and its second line hangs out below it */
.presultwrap .prbig{flex-shrink:0}
/* a short phone (320x568 and the like): the result's top boxes (the "passed" banner, the ring, the bars) get compact so the owner's
   "Next: <card>" button stays on the first screen above the foot with the scale sentence under the bars (integration 2026-12-11).
   Same boxes, same order, smaller: the banner's icon sits beside its words, the ring is 64 px, the bars are tighter. */
@media (max-height:640px){
.presultwrap .punlock{flex-direction:row;flex-wrap:wrap;justify-content:center;column-gap:8px;row-gap:0;padding:8px 10px;margin-bottom:2px}
.presultwrap .punlock-ic{font-size:26px}
.presultwrap .punlock-tt{margin-top:0;font-size:15px}
.presultwrap .punlock-sub{flex-basis:100%;text-align:center}
.presultwrap .prhero{padding:6px 10px;margin-bottom:6px}
.presultwrap .prring{width:62px;height:62px}
.presultwrap .prring i{width:47px;height:47px;font-size:16px}
.presultwrap .prhero-tt{font-size:16px}
.presultwrap .prhero .presultstars{font-size:34px;margin:0}
.presultwrap .prbars{gap:3px;padding:6px 12px;margin-bottom:6px}
.presultwrap .prscalebox .presultmsg{margin-bottom:2px}
}

/* ── R1 (2026-12-13): chord practice you can see and finish ──
   .pkwin: a short drill (an interval, a triad) is looked at through a window of about one octave of the keyboard (PracticeOverlay
   shortKeyWindow): the keyboard inside is drawn wider and slid so the window's first white key sits at its left edge; no side padding,
   so the slide lands on a key's edge. A wrong key flashes red with a small cross, as Play Along's .wrongk does (the rule for the one key
   is written by PracticeOverlay; pk-wrong0 / pk-wrong1 alternate so two misses in a row both flash). Nothing here changes a long scale. */
.practiceov .pkwrap{position:relative;width:100%}
.practiceov .pkwin{overflow:hidden;width:100%;direction:ltr}   /* keys run C to B from the left in every language (Arabic too), as .kr does */
/* R1 review: at most about 72 px a white key (the window's key count is --vis, set by PracticeOverlay), centred: on a tablet the one octave
   used to fill the whole width, white keys 141 px wide and 78 px tall that no longer looked like a piano. A phone is narrower than the cap. */
.practiceov .pkwin{max-width:calc(var(--vis,7) * 72px);margin-left:auto;margin-right:auto}
.practiceov .pkwin .kr{max-width:none;padding-left:0;padding-right:0}
@keyframes pk-wrong0{0%,55%{box-shadow:inset 0 0 0 100px rgba(255,45,85,.78),0 0 14px rgba(255,45,85,.9)}100%{box-shadow:inset 0 0 0 100px rgba(255,45,85,0),0 0 0 rgba(255,45,85,0)}}
@keyframes pk-wrong1{0%,55%{box-shadow:inset 0 0 0 100px rgba(255,45,85,.78),0 0 14px rgba(255,45,85,.9)}100%{box-shadow:inset 0 0 0 100px rgba(255,45,85,0),0 0 0 rgba(255,45,85,0)}}
@media (prefers-reduced-motion:reduce){@keyframes pk-wrong0{0%,100%{box-shadow:inset 0 0 0 100px rgba(255,45,85,.6)}}@keyframes pk-wrong1{0%,100%{box-shadow:inset 0 0 0 100px rgba(255,45,85,.6)}}}

/* ══════════ RIGHT-TO-LEFT: Arabic (owner 2026-11-13). ONE BLOCK: keep it at the very end of this string, after every other rule ══════════
   <html dir="rtl"> is set by main.tsx (first paint, from tg_lang_hint) and by App.tsx (on every language change), both through dirOf() in lang-extra.ts. With it, ordinary pages flow
   right to left by themselves: flex rows and grids start on the right, text-align:start|end follows the direction, chat bubbles flip sides. This block does three things:
   (1) pins what is left-to-right BY NATURE to direction:ltr (pianos, staves, note lanes, game screens and canvases, progress bars, sliders, SVG) and isolates it for the
       bidi algorithm, so a row of keys is C D E F G A B from the left for everyone and a score like "12 / 40" is not reordered by the Arabic text around it;
   (2) mirrors UI chrome that was written with physical left / right (the drawer and where it slides in from, menus, close buttons, card corners, accent edges, list bullets,
       auto-margin pushes, text-align) , a curated list and NOT every pixel: what is not mirrored is listed in docs/agents-history.md;
   (3) makes "back" / "next" arrows point the other way (scaleX(-1) on the icon, never on a box that holds text).
   New rules use logical properties (margin-inline, inset-inline, text-align:start|end). Nothing here applies to a left-to-right language. */
html[dir="rtl"] :is(
  .kr,.kr-sm,.gpwrap,.gpscroll,.gprow,.prkeys,.pvpkeys,.noteheat-keys,.pathpiano,.pcardkeys,.loginpiano,.keygrid,.kshelf-key,.ost-kbwrap,.ost-kb,.ost-keywrap,.ost-keys,.nrv-keyswrap,.ah-piano,.ah-keys,.rs-piano,.adv-qpiano,
  .staffwrap,.staffsvg,.songstaffwrap,.pastaff,.nrv-staffwrap,.ost-staff,.tstaff,.vmstaff,.ah-staff,.songlanes,.songlane,.lane,.songcanvas,.camcanvas,.t-ranger,.clefsel,
  .expbar,.practicebar,.questbar,.tdbar,.cqbar,.wkbar,.pb-bar,.todaybar-track,.songprog,.beltprog-bar,.gpbar-segs,
  .songov,.adv,.ah-root,.ra-hub,.ra-load,.rs-root,.ost,.pvppage,.pvpstage,
  [class^="pvp"],[class*=" pvp"],[class^="adv-"],[class*=" adv-"],[class^="pl-"],[class*=" pl-"],[class^="ah-"],[class*=" ah-"],[class^="ra-"],[class*=" ra-"],[class^="rs-"],[class*=" rs-"],
  [class^="ost-"],[class*=" ost-"],[class^="ac-"],[class*=" ac-"],[class^="ac2-"],[class*=" ac2-"],[class^="fpv"],[class*=" fpv"],[class^="as-"],[class*=" as-"],[class^="ar-"],[class*=" ar-"],
  [class^="af-"],[class*=" af-"],[class^="sp3-"],[class*=" sp3-"]
){direction:ltr;unicode-bidi:isolate}
html[dir="rtl"] :is(svg,canvas,input[type="range"],progress,meter,input[type="email"],input[type="url"],input[type="tel"]){direction:ltr}
/* a back arrow inside a pinned left-to-right screen keeps pointing left */
html[dir="rtl"] :is(.songov,.adv,.ah-root,.ra-hub,.rs-root,.ost,.pvppage,.pvpstage) :is(.stgback,.vmback,.pet-back,.rtlflip){transform:none}

/* (2) chrome */
html[dir="rtl"] .drawer,html[dir="rtl"] .tg .drawer{left:auto;right:0;border-right:0;border-left:1px solid var(--bd2);box-shadow:-24px 0 60px -30px rgba(20,20,19,.5);transform:translateX(105%)}
html[dir="rtl"] .drawer.open,html[dir="rtl"] .tg .drawer.open{transform:translateX(0)}
html[dir="rtl"] :is(.flagmenu,.vmmenu){right:auto;left:0}
html[dir="rtl"] .vmmorewrap{right:auto;left:10px}
html[dir="rtl"] :is(.pcarddone,.pcardhere){right:auto;left:9px}
html[dir="rtl"] .pcardglow{right:auto;left:-30px}
html[dir="rtl"] :is(.apkpop-x,.notifevt .atpopup-x){right:auto;left:12px}
html[dir="rtl"] .prsheet-x{right:auto;left:10px}
html[dir="rtl"] .studioback{left:auto;right:12px}
html[dir="rtl"] .trial-expired{border-left:0;border-inline-start:3px solid #d97757}
html[dir="rtl"] :is(.draweritem,.mrec,.starterchip-tx,.vidsub-opt,.pcard,.nowcard,.nowcard-sub,.presultbars,.presultai,.shopintro,.songcard,.songanalysis,.songocbtn,.atpopup-step,.frsongpick,.dailyrec,.todaybar-btn,.resumebar,.wlc-tip,.pspot,.chhcard-main,.chhmove button,.extask,.iosinstall-warn,.iosinstall-steps,.iosinstall-benefits,.pathhero,.pathhero .pathh1,.battlecard-soon.as-btn){text-align:start}
html[dir="rtl"] :is(.fchart-notes,.presultbar-pct,.questcount,.statval,.anrow-hits,.camgame-num,.ps-n,.prbar b,.bspk-note,.bosshud-pct){text-align:end}
/* "push to the far end" auto margins: a physical margin-left:auto would push the element to the wrong side */
html[dir="rtl"] :is(.shopintro-x,.pcoach-btn,.songcard-pb,.songfiltbtn,.songocbtn-sub,.lbmine,.studio-max-unlock,.chhundo button,.tg .warmup-banner-btn){margin-inline:auto 0}
html[dir="rtl"] :is(.skt-ttl,.profpvp-b,.mdv-ttl,.shop-hdr-t){margin-inline:0 auto}
html[dir="rtl"] .chhbtns{margin-inline:auto 6px}
html[dir="rtl"] .octctl{margin-inline:auto 8px}
html[dir="rtl"] .tg .pgmentor{margin-inline:auto 0}
html[dir="rtl"] .tg .pgupgrade{margin-inline:auto 8px}
html[dir="rtl"] .tg .pgmentor+.pgupgrade{margin-inline-start:0}
html[dir="rtl"] :is(.readbest,.camstreak-badge){margin-inline:8px 0}
html[dir="rtl"] :is(.schoolrole-badge,.songfiltdot,.camrecap-tierup-tag){margin-inline:6px 0}
html[dir="rtl"] :is(.handtoggle .handswap,.combostat .comboflame,.clefbest){margin-inline:2px 0}
html[dir="rtl"] :is(.camgame-combo small,.chhcat i){margin-inline:4px 0}
html[dir="rtl"] .songcard-badge{margin-inline:7px 0}
html[dir="rtl"] .todaydone-acc em{margin-inline:5px 0}
html[dir="rtl"] .tg .hdr .hdr-pvp{margin-inline:8px 0}
html[dir="rtl"] .presultstars-lbl{margin-inline:0 8px}
html[dir="rtl"] .paychan-ic{margin-inline:0 3px}
html[dir="rtl"] .vmspeed-lbl{margin-inline:0 2px}
/* list bullets sit on the start side */
html[dir="rtl"] .pcoach-steps{padding-inline:20px 0}
html[dir="rtl"] .songanalysis-steps{padding-inline:18px 0}

/* (3) arrows: ← ‹ › → ▶ drawn as a glyph or a Lucide chevron point the other way. .rtlflip wraps a bare arrow glyph that sits next to text (JSX: <span className="rtlflip">←</span>) */
html[dir="rtl"] :is(.stgback,.vmback,.pet-back){transform:scaleX(-1)}
html[dir="rtl"] :is(.rtlflip,.todaydone-arrow,.senseiback span:first-child){display:inline-block;transform:scaleX(-1)}
html[dir="rtl"] .studioback .uxi{transform:scaleX(-1)}

/* ── Pathway doors round (2026-12-10) ──
   Practice and the Teacher page: the lit key shows which HAND plays, in the pair Play Along uses (music-engine HAND_HUE: right hand
   cyan-blue 198, left hand orange 28; the Piano sets --lit / --lit-h).
   2026-12-11 (owner's decision, revised after reading the skins): a key skin IS its lit colour and nothing else, so with a skin the
   player equipped the lit key keeps the skin and the hand moves to the key's front edge (a strip in the hand's colour) and to the
   finger badge. With the basic skin the whole key takes the hand's colour, as before. */
body[data-skin="aqua"] .kr.kr-hand .pk.w.lit,body[data-skin="aqua"] .kr.kr-hand .pk.b.lit,body:not([data-skin]) .kr.kr-hand .pk.w.lit,body:not([data-skin]) .kr.kr-hand .pk.b.lit{background:linear-gradient(180deg,rgba(255,255,255,.42),rgba(255,255,255,0) 62%),var(--lit,#d97757);background-size:auto;box-shadow:0 0 16px var(--lit,#d97757),0 0 38px hsla(var(--lit-h,14),100%,60%,.42)}
body[data-skin="aqua"] .kr.kr-hand .pk.b.lit,body:not([data-skin]) .kr.kr-hand .pk.b.lit{box-shadow:0 0 14px var(--lit,#d97757),0 0 28px hsla(var(--lit-h,14),100%,60%,.5)}
body[data-skin]:not([data-skin="aqua"]) .kr.kr-hand .pk.lit::after{content:"";position:absolute;left:-1px;right:-1px;bottom:-1px;height:10px;border-radius:0 0 4px 4px;background:var(--lit,#d97757);box-shadow:0 -1.5px 0 rgba(255,255,255,.9),0 0 10px var(--lit,#d97757);pointer-events:none}
body[data-skin]:not([data-skin="aqua"]) .kr.kr-hand .pk.b.lit::after{height:8px}
body[data-skin]:not([data-skin="aqua"]) .kr.kr-hand .pk.w.lit .kn{bottom:13px;color:rgba(0,0,0,.62)}
.kr.kr-hand .finger{background:hsl(var(--lit-h,0),85%,34%);box-shadow:0 0 8px hsla(var(--lit-h,0),100%,50%,.6)}
/* drill list (Play Along scales / chords): the stars of a key that has been played, a tick on it, one "start here" badge */
.drillcard-start{display:inline-block;margin-inline-start:8px;padding:2px 9px;border-radius:999px;background:#d97757;color:#fff;font-family:var(--f-app);font-size:11px;font-weight:700;line-height:1.5;vertical-align:middle;white-space:nowrap}
.songcard.drillcard.starthere{border-color:#d97757;box-shadow:0 0 0 2px rgba(217,119,87,.28)}
.songcard.drillcard.passed .songcard-ic{color:#2f9e6b;font-weight:800}
/* Teacher page, Hit Chords lesson: the second way to practise, the same chords in Play Along */
.nowcard-beat{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:46px;margin-top:10px;padding:0 14px;border-radius:14px;border:1.5px solid hsl(198,75%,42%);background:hsla(198,100%,50%,.1);color:hsl(198,90%,28%);font-family:var(--f-app);font-size:14.5px;font-weight:700;cursor:pointer}
html[data-theme="dark"] .nowcard-beat{color:hsl(198,100%,74%);border-color:hsl(198,80%,55%)}
/* practice result: the one way on */
.prbig.prnextcard{margin-top:4px}
.atpopup-ok.prbig.prquiet{background:transparent;background-image:none;color:var(--clay-ink,#b5532f);border:1.5px solid rgba(217,119,87,.55);box-shadow:none;font-weight:700}
html[data-theme="dark"] .atpopup-ok.prbig.prquiet{color:#f0a184}


/* PW2-BEGIN */
/* ══════════ Learning Pathway: one calm card system (owner 2026-12-10, "easier for ages 8-20, same theme, luxurious / minimal / premium") ══════════
   Everything is scoped to .tg .pathpage (and the Pathway's header controls), the palette is the one the theme already has (--clay*, --card, --bd*, --sh*), nothing is removed from the page.
   Spacing scale 4 / 8 / 12 / 16 / 24. One border (1px hairline), one radius (16px), one shadow scale (--sh1 at rest, --sh2 raised). One cue per state: done = a small tick (or the medal
   already earned), current = a clay outline and the tab "you are here", open = a clay outline. The filled gradient is kept for ONE thing on the screen (see --pw-go below). */
.tg .pathpage{--pw-go:linear-gradient(180deg,#b85632,#a34a2a);padding:8px 0 40px}
.tg .pathpage .pgroup.pisland{border:0;border-radius:0;padding:4px 16px 0;margin:0 auto 8px;max-width:920px;box-sizing:border-box}
.tg .pathpage .pgroup.pisland::before,.tg .pathpage .pgbar,.tg .pathpage .pcardglow,.tg .pathpage .pnode-connector,.tg .pathpage .ptrail>*{display:none}
.tg .pathpage .ptrail{height:16px}
.tg .pathpage .pgrouphdr{gap:12px;row-gap:8px;margin-bottom:8px;align-items:center}
.tg .pathpage .pginfo{min-width:6em}
.tg .pathpage .pgicon{width:40px;height:40px;border-radius:12px;background:var(--clay-t2);display:flex;align-items:center;justify-content:center;font-size:20px;line-height:1;flex:none}
.tg .pathpage .pglabel{font-size:17px;font-weight:700;letter-spacing:.04em;line-height:1.25;color:var(--text)}
.tg .pathpage .pgdesc{font-size:12.5px;line-height:1.4;margin-top:1px;color:var(--muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.tg .pathpage .pgstep{font-family:var(--f-app);font-size:11.5px;font-weight:500;letter-spacing:.04em;color:var(--muted)}
.tg .pathpage .pgmeter{display:flex;align-items:center;gap:8px;margin:0 0 12px}
.tg .pathpage .pgmeter-bar{flex:1;height:3px;border-radius:2px;background:var(--bd2);overflow:hidden}
.tg .pathpage .pgmeter-bar i{display:block;height:100%;border-radius:2px;background:var(--clay);transition:width .3s ease}
.tg .pathpage .pgmeter-n{font-family:var(--f-num);font-size:11px;line-height:1;color:var(--muted);font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate}
.tg .pathpage .pgmentor{position:relative;min-height:36px;padding:0 14px;font-size:13px;font-weight:700;box-shadow:0 1px 2px rgba(76,29,149,.22),0 8px 16px -10px rgba(124,58,237,.7);transition:transform .15s ease}
.tg .pathpage .pgmentor::after{content:"";position:absolute;inset:-4px 0}
@media (max-width:380px){.tg .pathpage .pgmentor{padding:0 12px;font-size:12.5px}.tg .pathpage .pgrouphdr{gap:8px}}
.tg .pathpage .pgrid{gap:12px!important}
.tg .pathpage .pisland .pcard{padding:11px 12px 9px}
.tg .pathpage .pisland .pcardicon{width:34px;height:34px;margin-bottom:7px}
.tg .pathpage .pisland .pcardicon svg{width:22px;height:22px}
.tg .pathpage .pisland .pcardsub{margin-bottom:4px}
.tg .pathpage .pisland .pgicon{width:36px;height:36px}
/* the card: a grid, so the icon, the tick and the number share one baseline row without touching the markup order */
.tg .pathpage .pcard{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-rows:auto auto 1fr auto;grid-template-areas:"icon badge level" "title title title" "sub sub sub" "keys keys keys";
  column-gap:8px;align-items:start;text-align:start;padding:14px 14px 12px;border:1px solid var(--bd2);border-radius:16px;background:var(--card);box-shadow:var(--sh1);overflow:visible;transform:none;
  transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.tg .pathpage .pcard.pcard-play{background:var(--card)}
.tg .pathpage .pcardicon{grid-area:icon;width:40px;height:40px;border-radius:12px;background:var(--clay-t1);color:var(--clay-ink);display:flex;align-items:center;justify-content:center;font-size:22px;line-height:1;margin:0 0 12px;filter:none;transform:none}
.tg .pathpage .pcardlevel{grid-area:level;font-family:var(--f-num);font-size:11px;font-weight:500;letter-spacing:.04em;line-height:20px;color:var(--muted);opacity:1;margin:0;font-variant-numeric:tabular-nums}
.tg .pathpage .pcarddone{grid-area:badge;position:static;justify-self:end;width:20px;height:20px;font-size:11px;line-height:1;background:var(--clay-ink);color:var(--card);box-shadow:none}
.tg .pathpage .pcard[class*="tier-"] .pcarddone{background:none;box-shadow:none;font-size:17px;width:auto}
.tg .pathpage .pcardhere{top:-9px;right:auto;left:auto;inset-inline-start:12px;max-width:calc(100% - 24px);box-sizing:border-box;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  font-size:10.5px;font-weight:700;letter-spacing:.02em;line-height:18px;padding:0 8px;border-radius:999px;background:#a8502f;color:#fff;animation:none}
.tg .pathpage .pcardtitle{grid-area:title;font-size:14.5px;font-weight:700;letter-spacing:0;line-height:1.35;margin:0 0 4px;color:var(--text);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.tg .pathpage .pcardsub{grid-area:sub;font-size:12px;line-height:1.45;min-height:2.9em;margin:0 0 8px;color:var(--muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;flex:none}
.tg .pathpage .pcardkeys{grid-area:keys;justify-self:start;font-size:11.5px;font-weight:600;line-height:1.3;color:var(--clay-ink);background:none;border:0;border-radius:0;padding:0;margin:0 0 8px}
/* states */
.tg .pathpage .pcard.done,.tg .pathpage .pcard[class*="tier-"]{border-color:var(--bd2);box-shadow:var(--sh1)}
.tg .pathpage .pcard.current{border-color:var(--clay);box-shadow:0 0 0 1px var(--clay),var(--sh2);animation:none}
.tg .pathpage .pcard.active{border-color:var(--clay);box-shadow:0 0 0 1px var(--clay),var(--sh1);transform:none}
.tg .pathpage .pcard:hover{transform:none;border-color:var(--bd2);box-shadow:var(--sh1)}
.tg .pathpage .pcard.current:hover,.tg .pathpage .pcard.active:hover{border-color:var(--clay)}
@media (hover:hover){
.tg .pathpage .pcard:hover{transform:translateY(-1px);border-color:var(--clay-ln);box-shadow:var(--sh2)}
.tg .pathpage .pcard.current:hover{box-shadow:0 0 0 1px var(--clay),var(--sh2)}
.tg .pathpage .pcont:hover{box-shadow:var(--sh2);border-color:var(--clay-ln)}
}
.tg .pathpage .pcard:active{transform:scale(.985);transition-duration:.08s}
.tg .pathpage .pcard:focus-visible,.tg .pathpage .pcont:focus-visible,.tg .pathpage .pgmentor:focus-visible,.tg .pathpage .pgupgrade:focus-visible,.tg .hdr :is(.hamb,.hdrgo,.guestloginpill,.flagbtn):focus-visible,.tg .hdr .gpbar-hdrp .gpbar:focus-visible{outline:2px solid var(--clay-ink);outline-offset:2px}
.tg .pathpage .pathfoot{font-family:var(--f-app);font-size:11.5px;letter-spacing:.02em;line-height:1.5;margin:16px auto 0;padding:16px 16px 0;max-width:888px;border-top:1px solid var(--bd2)}
/* "continue where you are": a member whose lesson is below the first group (PathwayPage). Inline, 56 px, scrolls away with the table. */
.tg .pathpage .pcont{display:flex;align-items:center;gap:12px;width:calc(100% - 32px);max-width:888px;box-sizing:border-box;margin:8px auto;min-height:56px;padding:8px;padding-inline-start:12px;border:1px solid var(--bd2);border-radius:16px;
  background:var(--card);box-shadow:var(--sh1);color:var(--text);font-family:var(--f-app);text-align:start;cursor:pointer;transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.tg .pathpage .pcont:active{transform:scale(.985)}
.tg .pathpage .pcont-ic{width:40px;height:40px;border-radius:12px;background:var(--clay-t1);color:var(--clay-ink);display:flex;align-items:center;justify-content:center;font-size:22px;line-height:1;flex:none}
.tg .pathpage .pcont-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.tg .pathpage .pcont-k{font-size:11.5px;font-weight:500;line-height:1.3;color:var(--muted)}
.tg .pathpage .pcont-t{font-size:15px;font-weight:700;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tg .pathpage .pcont-go{width:40px;height:40px;border-radius:50%;background:var(--pw-go);color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px;line-height:1;flex:none;box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 6px 12px -8px rgba(160,70,35,.8)}
html[dir="rtl"] .tg .pathpage .pcont-go{transform:scaleX(-1)}
/* the guest's strip keeps its place and size; its two buttons get a readable contrast (white on #d97757 was 3.1:1) and a 44 px touch height through a transparent margin */
.tg .pathpage .ghero{margin:8px 16px 4px;max-width:888px;border-color:var(--bd2);border-radius:16px;background:var(--card);box-shadow:var(--sh1)}
@media (min-width:920px){.tg .pathpage .ghero{margin-inline:auto}}
.tg .pathpage :is(.ghero-try,.ghero-trial){position:relative;transition:transform .15s ease}
.tg .pathpage :is(.ghero-try,.ghero-trial)::after{content:"";position:absolute;inset:-4px 0}
.tg .pathpage :is(.ghero-try,.ghero-trial,.pgmentor):active{transform:scale(.97)}
.tg .pathpage .ghero-try{background:var(--pw-go);border-color:transparent;box-shadow:inset 0 1px 0 rgba(255,255,255,.22)}
.tg .pathpage .ghero-trial{color:var(--clay-ink);border:1px solid var(--clay-ln)}
.tg .pathpage .ghero-x{width:44px;height:44px;top:-4px;inset-inline-end:-4px}
/* Latin capitals in the English labels read as shouting to a young reader: sentence case, for the four languages whose catalog labels are capitals and where sentence case is correct (German keeps its capitals: nouns) */
:root:is(:lang(en),:lang(fr),:lang(es),:lang(ru)) .tg .pathpage :is(.pglabel,.pgstep,.pcardhere){text-transform:lowercase}
:root:is(:lang(en),:lang(fr),:lang(es),:lang(ru)) .tg .pathpage :is(.pglabel,.pgstep,.pcardhere)::first-letter{text-transform:uppercase}
:root:is(:lang(en),:lang(fr),:lang(es),:lang(ru)) .tg .pathpage .pglabel{letter-spacing:.01em}
/* Devanagari and Arabic need the taller line box (marks above and below are cut by a clamp) */
:root:is(:lang(hi),:lang(ar)) .tg .pathpage :is(.pcardtitle,.pcardsub,.pgdesc,.pglabel,.pcont-t){line-height:1.65}
:root:is(:lang(hi),:lang(ar)) .tg .pathpage .pcardsub{min-height:3.3em}
:root:is(:lang(hi),:lang(ar)) .tg .pathpage .pcardhere{line-height:20px}
/* kid mode keeps its own rules: fewer words, a bigger title */
.tg.kid .pathpage .pcardtitle{font-size:18px;line-height:1.25}
.tg.kid .pathpage .pcardicon{transform:none}
.tg.kid .pathpage :is(.pcardsub,.pcardlevel){display:none}
/* a wide screen: the table is a column, not a wall */
@media (min-width:700px){
.tg .pathpage{padding-top:16px}
.tg .pathpage .pgrid{gap:16px!important}
.tg .pathpage .pcard{padding:16px 16px 14px}
.tg .pathpage .pcardtitle{font-size:15.5px}
.tg .pathpage .pcardsub{font-size:13px}
.tg .pathpage .pglabel{font-size:19px}
.tg .pathpage .ptrail{height:24px}
}
/* the header on the Pathway. (1) The Game Energy pill was still cut off between 401 and 540 px (a 412 px phone showed "Game / 60 /1"): the compact pill of the 400 px rule now holds up to 540 px.
   (2) Every control gets a 44 px touch area through a transparent margin; what is drawn keeps its size, so nothing is pushed out at 360 px (the rules are after (3)). */
@media (min-width:401px) and (max-width:540px){
.gpbar-hdrp{flex:0 0 auto;width:auto;min-width:0}
.gpbar-hdrp .gpbar{width:auto!important;padding:0 8px 0 5px!important;gap:4px}
.gpbar-hdrp .gpbar-ic{width:22px;height:22px;font-size:12px}
.gpbar-hdrp .gpbar-k,.gpbar-hdrp .gpbar-segs,.gpbar-hdrp .gpbar-v em{display:none!important}
.gpbar-hdrp .gpbar-main{flex:none;width:auto}
.gpbar-hdrp .gpbar-v b{font-size:14px}
}
/* (3) The name is ALWAYS the words "TIGA ALPHA", in every language and at every width (owner 2026-12-10; for one round fr / ja / de showed the piano mark alone up to 480 px). The room a long
   word for "Login" needs (French "Connexion", German "Anmelden", Japanese) comes from the spaces instead, the same in every language: the gaps of the row, the 8 px the PvP button kept
   to itself, the padding of the name pill, of the Login pill and (up to 400 px) of the flag, and the menu button moved out so its bars stand on the page's 16 px gutter. No type is
   smaller than before (only the name's letter-spacing, up to 400 px) and no control lost its touch area. Measured in Chromium at 320 / 340 / 360 / 375 / 390 / 412 / 430 px in all eleven languages: the name whole, the Login label whole,
   the Game Energy pill whole and clear of the flag (before, the pill was cut by 2-8 px in th / en / ru / es / ko at 412 px too). Two safety nets: if a phone's own font is wider than
   measured, the Login label ends in an ellipsis before the energy pill is cut (the pill is the one flexible thing in the group); and under 351 px, where nothing else fits, the PvP
   shortcut leaves the row (the drawer's "PvP Arena" opens the same page), which is what lets a 320 px phone show the name, Login and the energy pill at all. */
@media (max-width:480px){
.tg .hdr{gap:5px}
.tg .hdr .logo{gap:4px}
.tg .hdr .hamb{margin-inline-start:-8px}
.tg .hdr .hdr-pvp,html[dir="rtl"] .tg .hdr .hdr-pvp{margin-inline:0}
.tg .hdr .lbox.lmark{padding:0 8px}
.tg .hdr .hdr-r{gap:3px;margin-inline-end:60px}
.tg .hdr .guestloginpill{flex:0 1 auto;min-width:44px;padding-inline:9px!important}
}
@media (max-width:400px){
.tg .hdr{gap:4px}
.tg .hdr .flagbtn{padding:0 6px 0 8px}
.tg .hdr .hdr-r{margin-inline-end:47px}
.tg .hdr .lbox.lmark{padding:0 5px}
.tg .hdr .lmark-tx{letter-spacing:.03em;margin-right:-.03em}
.tg .hdr .guestloginpill{padding-inline:8px!important}
}
@media (max-width:370px){
.tg .hdr .hamb{margin-inline-start:0}
.tg .hdr .hdr-r{margin-inline-end:53px}
}
@media (max-width:350px){.tg .hdr .hdr-pvp{display:none}}
@media (max-width:340px){.tg .hdr .guestloginpill{padding-inline:6px!important}}
/* touch areas: 44 px and more, by hit test. The margin is measured from inside the 1 px border, so the bordered controls need 5 px (4 px gave 42); the name pill is 38 px tall under
   371 px and gets one too. The two round buttons keep their own edge over a neighbour (z-index). */
.tg .hdr :is(.hamb,.hdrgo,.guestloginpill,.flagbtn,.lbox.lmark){position:relative}
.tg .hdr :is(.hamb,.hdrgo)::after{content:"";position:absolute;inset:-5px -6px;z-index:1}
.tg .hdr :is(.guestloginpill,.flagbtn,.lbox.lmark)::after{content:"";position:absolute;inset:-5px 0}
/* a member's profile button leads the group the phone header clips (overflow-x:clip up to 699 px), so its margin was cut at the group's edge (38-39 px wide by hit test): it stands 9 px
   inside the group instead and takes its margin on that side (the Game Energy pill keeps its own edge on the other). The group is pushed to the end, so nothing moves on the screen. */
@media (max-width:699px){.tg .hdr .hdr-r>.hdrgo:first-child{margin-inline-start:9px}.tg .hdr .hdr-r>.hdrgo:first-child::after{inset-inline-start:-9px}}
.tg .hdr .gpbar-hdrp{position:relative}
.tg .hdr .gpbar-hdrp .gpbar::after{content:"";position:absolute;inset:-3px 0}
@media (prefers-reduced-motion:reduce){
.tg .pathpage :is(.pcard,.pcont,.pgmentor,.ghero-try,.ghero-trial),.tg .pathpage .pgmeter-bar i{transition:none}
.tg .pathpage :is(.pcard,.pcont,.pgmentor,.ghero-try,.ghero-trial):is(:hover,:active){transform:none}
}
/* PW2-END */
/* ══════════ the Auto Teaching card (AutoTeachCard.tsx; owner 2026-12-12: "make it simple and easy to understand") ══════════
   The Pathway / Mentor card language: one hairline, one 16 px radius, one shadow, the clay accent only on the ONE button.
   First sight = who is talking, what to practise (two lines at most), how long, why, the button and "Not now": it never needs
   scrolling on a 412x915 phone. "More about this" opens below the button and the card then scrolls inside itself.
   The button's clay is a step deeper than --clay-btn so its white label is 4.5:1 at the lightest stop (--clay-btn's top stop is 3.9:1). */
.tg .atpopup-card.atip{box-sizing:border-box;width:100%;max-width:420px;max-height:calc(100dvh - 36px);overflow-y:auto;overscroll-behavior:contain;
  background:var(--card);border:1px solid var(--bd2);border-radius:16px;padding:18px 18px 6px;box-shadow:var(--sh3);color:var(--text)}
.tg .atip-hd{display:flex;align-items:center;gap:10px;margin-bottom:14px}
.tg .atip-av{width:40px;height:40px;flex-shrink:0;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;line-height:1;background:var(--clay-t2)}
.tg .atip-who{display:flex;flex-direction:column;min-width:0;line-height:1.35}
.tg .atip-name{font-family:var(--f-app);font-size:15px;font-weight:600;color:var(--text)}
.tg .atip-sub{font-family:var(--f-app);font-size:13px;color:var(--muted)}
.tg .atpopup-card.atip .atip-what{font-family:var(--f-app);font-size:19px;font-weight:600;line-height:1.5;color:var(--text);margin:0 0 10px;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
:root:is(:lang(ar),:lang(hi)) .tg .atpopup-card.atip .atip-what{line-height:1.75}
.tg .atip-facts{list-style:none;margin:0 0 16px;padding:0;display:flex;flex-direction:column;gap:6px}
.tg .atip-facts li{display:flex;align-items:flex-start;gap:8px;font-family:var(--f-app);font-size:15px;line-height:1.5;color:var(--text2)}
.tg .atip-facts .atip-ic{width:20px;flex-shrink:0;text-align:center}
.tg .atip-facts .atip-measured{color:var(--text);font-weight:500}
.tg .atip-clamp{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.tg .atip-btns{display:flex;gap:8px;align-items:stretch}
.tg .atpopup-card.atip .atip-go{flex:1;width:auto;min-height:52px;border-radius:14px;padding:0 16px;display:flex;align-items:center;justify-content:center;gap:8px;
  background:linear-gradient(180deg,#b4532f,#a3482a);color:#fff;font-family:var(--f-app);font-size:16.5px;font-weight:600;letter-spacing:0;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 6px 14px -8px rgba(163,72,42,.8)}
.tg .atpopup-card.atip .atip-go:active{transform:translateY(1px)}
.tg .atpopup-card.atip .atip-later{width:auto;height:auto;min-height:52px;border-radius:14px;padding:0 14px;background:transparent;border:0;line-height:1.2;
  color:var(--text2);font-family:var(--f-app);font-size:15px;font-weight:500;white-space:nowrap}
.tg .atpopup-card.atip .atip-later:hover{background:var(--card2)}
.tg .atip-more{margin-top:10px;border-top:1px solid var(--bd2)}
.tg .atip-sum{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;cursor:pointer;font-family:var(--f-app);font-size:14px;color:var(--text2)}
.tg .atip-sum::-webkit-details-marker{display:none}
.tg .atip-chev{transition:transform .2s;color:var(--muted)}
.tg .atip-more[open] .atip-chev{transform:rotate(180deg)}
.tg .atip-body{display:flex;flex-direction:column;gap:14px;padding:2px 0 10px}
.tg .atip-lbl{font-family:var(--f-app);font-size:12.5px;font-weight:600;color:var(--muted);margin-bottom:6px}
.tg .atip-note{font-family:var(--f-app);font-size:14.5px;line-height:1.55;color:var(--text2)}
.tg .atip-visual{direction:ltr;border-radius:12px;overflow:hidden}
.tg .atpopup-card.atip .atip-steps{margin:0}
.tg .atip-fact{padding:12px 13px;border-radius:12px;background:var(--card2);border:1px solid var(--bd2);display:flex;flex-direction:column;gap:6px}
.tg .atip-fact-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;font-family:var(--f-app);font-size:13px}
.tg .atip-fact-hd b{color:var(--clay-ink);font-weight:600}
.tg .atip-fact-hd span{color:var(--muted);font-size:12px}
.tg .atip-concept{font-family:var(--f-app);font-size:14.5px;font-weight:600;line-height:1.5;color:var(--text)}
.tg .atip-why2{font-family:var(--f-app);font-size:13.5px;line-height:1.55;color:var(--text2)}
.tg .atip-quiz{margin-top:4px;width:100%;min-height:44px;border-radius:12px;border:1px solid var(--clay-ln);background:var(--card);color:var(--clay-ink);font-family:var(--f-app);font-size:14px;font-weight:600;cursor:pointer}
.tg .atip-q{display:flex;flex-direction:column;gap:6px;margin-top:4px}
.tg .atip-q-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;font-family:var(--f-app);font-size:13.5px;line-height:1.5;color:var(--text)}
.tg .atip-q-t{color:var(--muted);font-weight:600;font-size:12.5px;flex-shrink:0}
.tg .atip-q-list{display:flex;flex-direction:column;gap:6px}
.tg .atip-choice{text-align:start;min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--bd4);background:var(--card);color:var(--text);font-family:var(--f-app);font-size:13.5px;line-height:1.45;cursor:pointer}
.tg .atip-choice:disabled{cursor:default}
.tg .atip-choice.right{border-color:rgba(22,163,74,.6);background:rgba(34,197,94,.14);font-weight:600}
.tg .atip-choice.wrong{border-color:var(--clay-ln);background:var(--clay-t1)}
.tg .atip-q-res{font-family:var(--f-app);font-size:13.5px;font-weight:600;line-height:1.5}
.tg .atip-q-res.ok{color:#15803d}
.tg .atip-q-res.no{color:var(--clay-ink)}
html[data-theme="dark"] .tg .atip-q-res.ok{color:#4ade80}
.tg .atip-src{align-self:flex-start;font-family:var(--f-app);font-size:12px;color:var(--muted);text-decoration:underline;text-underline-offset:2px}
.tg .atip-mentor{align-self:flex-start;min-height:44px;padding:0;background:none;border:0;color:var(--clay-ink);font-family:var(--f-app);font-size:14px;font-weight:500;cursor:pointer}
html[dir="rtl"] .tg :is(.atip-mentor span,.atip-steps .atpopup-step-go){display:inline-block;transform:scaleX(-1)}
@media (prefers-reduced-motion:reduce){.tg .atip-chev{transition:none}}
/* the card takes the focus when it opens (a dialog), but it is not a control: no ring on the card itself; its buttons keep theirs */
.tg .atpopup-card.atip:focus{outline:none}
/* "More about this" open: WHAT is no longer clamped (the step shown there is not repeated in the list below it) */
.tg .atpopup-card.atip[data-open] .atip-what{display:block;-webkit-line-clamp:unset;overflow:visible}
`;export{D as CSS};
