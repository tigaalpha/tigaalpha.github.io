// Pilot: existing Thai equivalents of high-citation articles in Bing AI Performance, 2026-12-31.
// Exact, verified public paths only. No database writes, new URLs or external services.
const topics = {
  "piano-trills-even-technique": {
    foreign: ["ja/piano-trills-even-technique", "en/piano-trills-even-technique"],
    title: "ทริล (Trill) คืออะไร และฝึกอย่างไรให้สม่ำเสมอ",
    answer: "ทริลคือการสลับโน้ตหลักกับโน้ตที่อยู่ถัดขึ้นไปอย่างรวดเร็วตามบริบทของเพลง จุดเริ่มต้นที่ดีคือความสม่ำเสมอและความผ่อนคลาย ไม่ใช่ความเร็วสูงสุด",
    exercise: "ลองสลับคีย์ที่อยู่ติดกันสองตัวช้า ๆ ให้แต่ละเสียงชัดเท่ากัน หยุดพักเมื่อมือเริ่มตึง แล้วลองใหม่โดยเพิ่มความเร็วทีละน้อย",
    related: "tiga-alpha-slow-practice-with-purpose", relatedTitle: "วิธีซ้อมช้าแบบมีเป้าหมายพร้อมคลิปสอน",
    guide: "learn-piano-online",
  },
  "alberti-bass-even-accompaniment": {
    foreign: ["zh/alberti-bass-even-accompaniment-zh"],
    title: "อัลเบอร์ตีเบส (Alberti bass) ฝึกมือซ้ายอย่างไร",
    answer: "อัลเบอร์ตีเบสคือการแยกเสียงคอร์ดในรูปต่ำ–สูง–กลาง–สูงซ้ำ ๆ เพื่อสร้างแนวคลอที่ไหลต่อเนื่อง ให้มือซ้ายเล่นเบากว่าทำนองเมื่อเหมาะกับเพลง",
    exercise: "ลองใช้โน้ตในคอร์ด C เมเจอร์หนึ่งคอร์ด ฝึกลำดับต่ำ–สูง–กลาง–สูงช้า ๆ ด้วยมือซ้าย ฟังให้เสียงสม่ำเสมอโดยไม่ฝืนข้อมือ แล้วค่อยเพิ่มความเร็ว",
    related: "tiga-alpha-left-hand-melody-practice", relatedTitle: "ฝึกความแม่นยำมือซ้ายพร้อมคลิปสอน",
    guide: "learn-piano-online",
  },
  "sequence-melody-repeated-at-new-pitch": {
    foreign: ["zh/sequence-melody-repeated-at-new-pitch-zh"],
    title: "ซีเควนซ์ทำนอง (Melodic sequence) คืออะไร",
    answer: "ซีเควนซ์คือการนำรูปแบบสั้น ๆ ของทำนองมาเล่นซ้ำที่ระดับเสียงสูงขึ้นหรือต่ำลง โดยยังรักษาแนวการเคลื่อนที่ของทำนอง การสังเกตรูปแบบนี้ช่วยอ่านและจำโน้ตเป็นกลุ่มได้",
    exercise: "ลองสร้างแบบฝึกสั้น ๆ จากคีย์ขาวสามตัวที่อยู่ติดกัน แล้วเริ่มรูปเดิมจากคีย์ถัดไป ฟังว่ารูปแบบคล้ายกันแต่ระดับเสียงเปลี่ยนไปอย่างไร ไม่จำเป็นต้องเล่นเพลงจริง",
    related: "tiga-alpha-five-finger-position-c-g", relatedTitle: "พื้นฐานการวางนิ้วพร้อมคลิปสอน",
    guide: "piano-course-online",
  },
  "wired-usb-and-wireless-midi-connection": {
    foreign: ["ja/wired-usb-and-wireless-midi-connection-ja"],
    title: "ต่อเปียโนไฟฟ้ากับแอปเรียนเปียโน ใช้ USB หรือ MIDI ไร้สาย",
    answer: "MIDI ส่งข้อมูลการกดคีย์และข้อมูลการเล่น ไม่ใช่เสียงเปียโนที่บันทึกจากไมโครโฟน หากอุปกรณ์รองรับ การต่อสาย USB มักเป็นทางเลือกที่ตรงไปตรงมา ส่วน MIDI ไร้สายต้องตรวจความเข้ากันได้และความหน่วง",
    exercise: "ตรวจว่าคีย์บอร์ดและอุปกรณ์ที่ใช้เรียนรองรับ MIDI แบบใด จากนั้นเชื่อมต่อและอนุญาตสิทธิ์ตามที่เบราว์เซอร์ร้องขอ ลองกดคีย์หนึ่งตัวก่อนเริ่มฝึกจริง หากไม่รองรับให้เริ่มจากคีย์บนหน้าจอได้",
    related: "microphone-vs-midi-how-an-app-hears-piano", relatedTitle: "ทำความเข้าใจการใช้ไมโครโฟนและ MIDI",
    guide: "learn-piano-online",
  },
  "dynamics-markings-pp-to-ff-reading": {
    foreign: ["zh/dynamics-markings-pp-to-ff-reading-zh"],
    title: "pp, p, mp, mf, f และ ff ในโน้ตเปียโนหมายถึงอะไร",
    answer: "สัญลักษณ์เหล่านี้แสดงระดับความดังเบาโดยเปรียบเทียบ ตั้งแต่ pp (เบามาก) ไปถึง ff (ดังมาก) ไม่ใช่ตัวเลขความดังตายตัว ระดับที่เหมาะสมขึ้นอยู่กับบริบทของเพลงและเครื่องดนตรี",
    exercise: "บนเปียโนจริงหรือคีย์บอร์ดที่รองรับน้ำหนักการกด ลองกดคีย์เดียวที่ระดับเบา ปานกลาง และดัง ฟังความต่างโดยไม่เกร็งมือ หากหน้าจอไม่รองรับน้ำหนักการกด ให้ใช้เครื่องดนตรีจริงฝึกส่วนนี้",
    related: "tiga-alpha-controlling-pianissimo-touch", relatedTitle: "เทคนิคคุมน้ำหนักเสียงพร้อมคลิปสอน",
    guide: "piano-teaching-online",
  },
};
export const GEO_TH_SLUGS = Object.freeze(Object.keys(topics));
const foreignToThai = new Map(Object.entries(topics).flatMap(([slug, t]) => t.foreign.map(p => [p, slug])));
export const GEO_FOREIGN_PATHS = Object.freeze([...foreignToThai.keys()]);
export const stripGeoThBridge = html => html.replace(/<!--tg-geo-th:v\d+-->[\s\S]*?<!--\/tg-geo-th-->/g, "");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const wrap = content => '<!--tg-geo-th:v1-->' + content + '<!--/tg-geo-th-->';
export function patchGeoThBridge(html, lang, slug, site = "https://www.tigaalpha.com") {
  const root = site.replace(/\/+$/, "");
  if (lang === "th" && Object.hasOwn(topics, slug)) {
    const t = topics[slug];
    const clean = stripGeoThBridge(html);
    const block = wrap('<section aria-label="สรุปสำหรับผู้ฝึกเปียโน" style="margin:24px 0;padding:16px;border:1px solid #eadfd4;border-radius:14px;background:#fff7f1"><h2 style="margin-top:0">'+esc(t.title)+'</h2><p>'+esc(t.answer)+'</p><p><strong>ลองฝึก:</strong> '+esc(t.exercise)+'</p><p><a href="'+root+'/blog/th/'+t.related+'.html">'+esc(t.relatedTitle)+'</a> · <a href="'+root+'/'+t.guide+'/">เลือกวิธีเรียนเปียโนออนไลน์ที่เหมาะกับคุณ</a></p><p><a href="'+root+'/?aid=th.'+slug+'">ลองฝึกกับ TIGA ALPHA</a> ก่อนสมัครได้ 3 กิจกรรมต่อเบราว์เซอร์</p></section>');
    // Supplementary public summary; preserve the existing preview gate and original body.
    return clean.replace(/(<article>[\s\S]*?<\/time><\/p>(?:<img[^>]*>)?<p>[\s\S]*?<\/p>)/, m => m + block);
  }
  const th = foreignToThai.get(lang + "/" + slug);
  if (!th) return html;
  const url = root + "/blog/th/" + th + ".html";
  let clean = stripGeoThBridge(html);
  // Thai is a verified, canonical counterpart, but these previously kept static pages lack its reciprocal hreflang.
  const tag = '<link rel="alternate" hreflang="th" href="' + url + '">';
  if (!clean.includes(tag)) {
    // Never overwrite an existing alternate for another Thai URL.
    if (!/<link\s+[^>]*hreflang="th"[^>]*>/i.test(clean))
      clean = clean.replace(/(<link rel="alternate" hreflang="x-default")/, tag + "$1");
  }
  const link = wrap('<p class="meta"><a lang="th" hreflang="th" href="'+url+'">อ่านฉบับภาษาไทย / Thai version</a></p>');
  return clean.replace(/(<article>[\s\S]*?<\/time><\/p>(?:<img[^>]*>)?<p>[\s\S]*?<\/p>)/, m => m + link);
}
