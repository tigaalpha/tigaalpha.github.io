// Hand-curated educational Shorts from TIGA's verified @tiga.studio channel.
// No videos are downloaded or hosted here; no runtime API, database or AI calls.
// Each clip is a supplementary resource, not a claim that the page is a video watch page.
const videos = {
  "tiga-alpha-left-hand-melody-practice": {
    id: "aoM25MM2DOU", title: "เทคนิคให้มือซ้ายแม่นเท่ามือขวาสำหรับผู้ฝึกเปียโน",
    prompt: "หลังดูคลิป ลองเล่นทำนองง่าย ๆ ด้วยมือซ้ายเพียงข้างเดียวในจังหวะที่สบาย ฟังว่าแต่ละโน้ตออกเสียงสม่ำเสมอหรือไม่ แล้วจึงลองด้วยมือขวาเพื่อเปรียบเทียบ",
  },
  "tiga-alpha-five-minute-warm-up-routine": {
    id: "BWoDMdNg_E8", title: "วิธีแก้นิ้วติดแข็งขณะเล่นเปียโน",
    prompt: "ก่อนเพิ่มความเร็ว ลองเล่นโน้ตห้าตัวติดกันเบา ๆ ช้า ๆ โดยหยุดพักเมื่อมือเริ่มเกร็ง สังเกตว่าข้อมือยังเคลื่อนไหวได้อย่างสบายหรือไม่",
  },
  "tiga-alpha-five-finger-position-c-g": {
    id: "zE5Z0GTYQSE", title: "วิธีวางนิ้วให้โค้งโดยไม่เมื่อยบนเปียโน",
    prompt: "ลองวางนิ้วบนคีย์ห้าตัวใกล้กัน ให้มืออยู่ในรูปทรงธรรมชาติ ไม่บังคับนิ้วให้โค้งมากเกินไป กดทีละตัวแล้วปล่อยโดยไม่เกร็งนิ้วที่ยังไม่ได้เล่น",
  },
  "tiga-alpha-controlling-pianissimo-touch": {
    id: "DBgt6MhO-1Y", title: "วิธีฝึกคุมน้ำหนักโน้ตแรงเบา",
    prompt: "เลือกโน้ตเดียวแล้วลองกดให้เบา ปานกลาง และดังอย่างควบคุมได้ ฟังความแตกต่าง จากนั้นลองทำให้โน้ตติดกันสามตัวมีระดับเสียงใกล้เคียงกัน",
  },
  "tiga-alpha-scale-accent-rotation-practice": {
    id: "WVeHYz-oPRw", title: "ทำอย่างไรเมื่อนิ้ว 4-5 อ่อนแรง",
    prompt: "ฝึกสเกลสั้น ๆ ด้วยความเร็วต่ำ สลับตำแหน่งเสียงเน้นอย่างเบามือ สังเกตนิ้วนางและนิ้วก้อยเป็นพิเศษ โดยไม่ฝืนแรงหรือเกร็งข้อมือ",
  },
  "tiga-alpha-left-hand-leaps-piano": {
    id: "eI2t8h7tqbY", title: "แก้ปัญหานิ้วเล่นเปียโนกระโดดผิด",
    prompt: "เลือกระยะกระโดดง่าย ๆ สองตำแหน่ง เตรียมมือก่อนลงคีย์เป้าหมายให้ถูก แล้วค่อยทำซ้ำด้วยจังหวะช้า เพิ่มความเร็วเมื่อแม่นจริง",
  },
  "tiga-alpha-slow-practice-with-purpose": {
    id: "XbJOE1_lQOo", title: "วิธีแก้ไขปัญหานิ้วลื่นเวลากดเร็ว",
    prompt: "เลือกท่อนที่นิ้วพลาดเวลาเล่นเร็ว แยกซ้อมเพียงสองหรือสามโน้ตอย่างช้า ๆ ให้ตำแหน่งนิ้วแน่นอนก่อนเพิ่มความเร็วทีละน้อย",
  },
};
export const TEACHER_VIDEO_SLUGS = Object.freeze(Object.keys(videos));
const MARK = "<!--tg-teacher-video:v1-->", END = "<!--/tg-teacher-video-->";
export const stripTeacherVideo = html => html.replace(/<!--tg-teacher-video:v\d+-->[\s\S]*?<!--\/tg-teacher-video-->/g, "");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function patchTeacherVideo(html, lang, slug) {
  if (lang !== "th" || !Object.hasOwn(videos, slug)) return html;
  const { id, title, prompt } = videos[slug];
  const clean = stripTeacherVideo(html);
  const clip = `${MARK}<section aria-label="คลิปเสริมจาก TIGA Studio" style="margin:24px 0;padding:16px;border:1px solid #eadfd4;border-radius:14px;background:#fff7f1"><h2 style="margin-top:0">คลิปความรู้จาก TIGA Studio: ${esc(title)}</h2><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${esc(title)} — TIGA Studio" loading="lazy" width="216" height="384" style="display:block;width:100%;max-width:216px;aspect-ratio:9/16;height:auto;border:0;border-radius:8px;margin:12px auto" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe><p><a href="https://www.youtube.com/shorts/${id}">ดูคลิปต้นฉบับบน YouTube</a> · <a href="https://www.youtube.com/@tiga.studio">ช่อง TIGA | สอนเปียโนออนไลน์</a></p><p><strong>ลองฝึกต่อ:</strong> ${esc(prompt)}</p></section>${END}`;
  // Keep metadata, cover, initial paragraph, existing CTA/FAQ and related articles intact.
  return clean.replace(/(<article>[\s\S]*?<\/time><\/p>(?:<img[^>]*>)?<p>[\s\S]*?<\/p>)/, m => m + clip);
}
