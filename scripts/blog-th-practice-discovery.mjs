// Scoped Thai discovery pilot: original editorial guidance and verified existing paths only.
const MARK = "<!--tg-th-practice-discovery:v1-->";
const END = "<!--/tg-th-practice-discovery-->";
const SCALE_LINK = "/songs/th/scale.html";
const TARGETS = new Set(["scale-practice-purpose-routine", "tiga-alpha-scale-accent-rotation-practice"]);
export function renderThaiPracticeDiscovery(lang, slug, site) {
  if (lang !== "th") return "";
  let content = "";
  if (slug === "best-piano-app-comparison") {
    content = `<section aria-label="เช็กลิสต์เลือกแอปเรียนเปียโน"><h2>เช็กลิสต์ก่อนเลือกแอปเรียนเปียโน</h2>
<p>ก่อนสมัคร ให้ทดลองกับเครื่องและอุปกรณ์ที่คุณใช้งานจริง แล้วพิจารณา 4 เรื่องต่อไปนี้</p>
<ol>
<li><strong>อุปกรณ์:</strong> เปิดแอปหรือเบราว์เซอร์บนมือถือ แท็บเล็ต หรือคอมพิวเตอร์ที่จะใช้เป็นประจำ ทดสอบว่าเห็นคีย์และปุ่มควบคุมชัดเจน รวมถึงการตอบสนองเมื่อกดคีย์</li>
<li><strong>การตรวจเสียง:</strong> ไมโครโฟนรับสัญญาณเสียงจริงจากเปียโนและสิ่งแวดล้อม ส่วน MIDI ส่งข้อมูลการกดและปล่อยคีย์ จึงควรเลือกให้เหมาะกับเครื่องดนตรีและทดสอบความแม่นยำ ดู <a href="${site}/blog/th/microphone-vs-midi-how-an-app-hears-piano.html">ความแตกต่างระหว่างไมโครโฟนกับ MIDI</a></li>
<li><strong>การเชื่อมต่อ:</strong> ตรวจว่าพอร์ตของเครื่องรองรับ MIDI หรือไม่ ใช้สาย USB ที่ส่งข้อมูลได้และอะแดปเตอร์ตามที่อุปกรณ์รองรับ เช็กสิทธิ์ในเบราว์เซอร์และทดลองกดคีย์จริงก่อนซื้ออุปกรณ์เพิ่ม ศึกษา <a href="${site}/blog/th/wired-usb-and-wireless-midi-connection.html">วิธีเชื่อมต่อ MIDI แบบมีสายและไร้สาย</a></li>
<li><strong>จอสัมผัส:</strong> ใช้ฝึกจำตำแหน่งคีย์ อ่านโน้ตและฝึกจังหวะเบื้องต้นได้ แต่ไม่ทดแทนสัมผัสและแรงกดของคีย์เปียโนจริง ดู <a href="${site}/blog/th/tiga-alpha-touchscreen-piano-apps-how-far-practice.html">ขอบเขตการฝึกเปียโนบนจอสัมผัส</a></li>
</ol>
<p>เลือกวิธีที่ให้คุณฝึกสม่ำเสมอและตรงกับเป้าหมายจริง ไม่ใช่เลือกจากจำนวนฟีเจอร์เพียงอย่างเดียว ความเข้ากันได้และคุณภาพการตรวจเสียงขึ้นกับอุปกรณ์และสภาพแวดล้อม</p></section>`;
  } else if (TARGETS.has(slug)) {
    content = `<p>ลองนำแนวทางนี้ไปใช้กับ <a href="${site}${SCALE_LINK}">แบบฝึกสเกล C เมเจอร์บนเปียโนออนไลน์</a> ซึ่งมีคำแนะนำการฝึกและทางเข้าเล่นตามบน TIGA ALPHA</p>`;
  }
  return content ? MARK + content + END : "";
}
export const stripThaiPracticeDiscovery = html => html.replace(/<!--tg-th-practice-discovery:v\d+-->[\s\S]*?<!--\/tg-th-practice-discovery-->/g, "");
export function patchThaiPracticeDiscovery(html, lang, slug, site) {
  const section = renderThaiPracticeDiscovery(lang, slug, site);
  if (!section) return html;
  const clean = stripThaiPracticeDiscovery(html);
  return clean.replace(/<\/article>(?![\s\S]*<\/article>)/, () => section + "</article>");
}
