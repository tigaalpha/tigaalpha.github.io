// Six existing Thai articles with verified purchase/learning intent. No I/O.
const TOPICS = Object.freeze({
  "best-piano-app-comparison": {
    title: "ก่อนเลือกแอปเรียนเปียโน ลองอะไรบ้าง",
    answer: "เริ่มจากกิจกรรมพื้นฐานหนึ่งครั้ง ลองอ่านโน้ตหรือฝึกจังหวะหนึ่งครั้ง และลองแบบฝึกที่ตรงกับระดับของคุณอีกหนึ่งครั้ง แล้วดูว่าคำอธิบายเข้าใจง่าย อุปกรณ์ใช้งานได้ และอยากกลับมาฝึกต่อหรือไม่",
  },
  "tiga-alpha-free-trial-subscription-music-apps": {
    title: "ทดลองใช้ฟรีกับ TIGA ALPHA ต้องจ่ายเงินทันทีไหม",
    answer: "ไม่จำเป็นต้องตัดสินใจจ่ายเงินเพื่อเริ่มทดลอง ดูเมนูและเริ่มกิจกรรมเรียนหรือเล่นก่อนสมัครได้ เมื่อสมัครบัญชีใหม่ที่มีสิทธิ์ คุณจึงทดลอง Premium โดยไม่ต้องผูกบัตร ตรวจราคาและสิทธิ์ในบัญชีของตัวเองก่อนเลือกสมัครต่อ",
  },
  "tiga-alpha-online-trial-lesson-before-visiting-studio": {
    title: "อยากลองเรียนก่อนเดินทางไปสตูดิโอ",
    answer: "ใช้ TIGA ALPHA ทดลองแบบฝึกพื้นฐานด้วยตนเองในเบราว์เซอร์หรือให้ผู้ปกครองช่วยสังเกตว่าเด็กเข้าใจคำอธิบายและรู้สึกสบายกับอุปกรณ์หรือไม่ การทดลองกับครู AI นี้ไม่ใช่การนัดคาบสดกับครูที่สตูดิโอ",
  },
  "tiga-alpha-start-piano-at-fifty": {
    title: "เริ่มลองเรียนเปียโนตอนอายุ 50 อย่างไร",
    answer: "ไม่ต้องซื้อเครื่องใหม่หรือสมัครคอร์สก่อน ลองเริ่มจากหาตำแหน่งคีย์บนหน้าจอ ฝึกจังหวะสั้น ๆ และเลือกแบบฝึกง่ายตามกำลังของตัวเอง หยุดพักเมื่อมือหรือข้อมือไม่สบาย ใช้ความสม่ำเสมอและความผ่อนคลายเป็นเกณฑ์",
  },
  "tiga-alpha-touchscreen-piano-apps-how-far-practice": {
    title: "ทดลองฝึกเปียโนบนแท็บเล็ตได้เลยไหม",
    answer: "ได้ในส่วนการจำตำแหน่งคีย์ จังหวะ และการฟังเสียง แต่คีย์บนจอไม่แทนแรงสัมผัสและกลไกของเปียโนจริง ลองกิจกรรมบนหน้าจอก่อน แล้วเลือกฝึกเทคนิคมือกับเครื่องจริงเมื่อมีอุปกรณ์ที่เหมาะสม",
  },
  "practice-15-minutes-5-methods": {
    title: "มีเวลา 15 นาที จะลองใช้แอปฝึกอย่างไร",
    answer: "เลือกกิจกรรมที่แก้ปัญหาที่ติดอยู่หนึ่งเรื่อง เช่น การนับจังหวะหรือการอ่านโน้ต ลองฝึกช้า ๆ ในเวลาที่มี แล้วบันทึกว่าทำได้ต่อเนื่องกี่รอบ ใช้แผน 15 นาทีในบทความนี้ร่วมกับเส้นทางเรียนรู้ที่มีอยู่ได้",
  },
});
const PRICE = "ผู้สมัครบัญชีใหม่ที่มีสิทธิ์ทดลอง Premium ฟรี 7 วันโดยไม่ต้องผูกบัตร หากเลือกสมัครต่อราคาในประเทศไทย 799 บาทต่อเดือน";
const PREVIEW = "เปิดดูเมนูฟรี เริ่มกิจกรรมเรียนหรือเล่นได้ 3 ครั้งต่อเบราว์เซอร์ก่อนสมัคร";
const PLAIN_REPLACEMENTS = [
  ["ทุกคนใช้แพ็กเกจพรีเมียมฟรี 7 วัน แล้วต่อเดือนละ 799 บาท", PRICE],
  ["ทุกคนที่สมัคร ใช้แพ็กเกจ Premium ได้ ฟรี 7 วัน ก่อน หลังจากนั้นเดือนละ 799 บาท ลองได้เต็มระบบก่อนตัดสินใจ", PRICE],
  ["สอนได้ 10 ภาษา ไทย อังกฤษ จีนกลาง อาหรับ ญี่ปุ่น รัสเซีย สเปน ฝรั่งเศส ฮินดี และเกาหลี", "สอนได้ 11 ภาษา ไทย อังกฤษ จีนกลาง อาหรับ ญี่ปุ่น รัสเซีย สเปน ฝรั่งเศส ฮินดี เกาหลี และเยอรมัน"],
  ["ภาษาไทย อังกฤษ จีนกลาง อาหรับ ญี่ปุ่น รัสเซีย สเปน ฝรั่งเศส ฮินดี และเกาหลี รวม 10 ภาษา", "ภาษาไทย อังกฤษ จีนกลาง อาหรับ ญี่ปุ่น รัสเซีย สเปน ฝรั่งเศส ฮินดี เกาหลี และเยอรมัน รวม 11 ภาษา"],
  ["ลองได้เลยโดยไม่เสียเงินก่อน: เริ่มทดลองฟรี 7 วัน", "ลองกิจกรรมก่อนสมัคร: ดูวิธีเริ่มต้น"],
  ["อยากให้แอปช่วยตรวจและบอกว่าต้องฝึกอะไร ลองได้ฟรี 7 วัน:", "อยากให้แอปช่วยตรวจและบอกว่าต้องฝึกอะไร ลองกิจกรรมก่อนสมัคร:"],
];
const HTML_REPLACEMENTS = [
  ...PLAIN_REPLACEMENTS,
  ["ทุกคนที่สมัคร ใช้แพ็กเกจ Premium ได้ <strong>ฟรี 7 วัน</strong> ก่อน หลังจากนั้นเดือนละ 799 บาท ลองได้เต็มระบบก่อนตัดสินใจ", PRICE],
  ['ลองได้เลยโดยไม่เสียเงินก่อน: <a href="https://www.tigaalpha.com/landing/" rel="noopener">เริ่มทดลองฟรี 7 วัน</a>', 'ลองกิจกรรมก่อนสมัคร: <a href="https://www.tigaalpha.com/landing/" rel="noopener">ดูวิธีเริ่มต้น</a>'],
];
const replaceTexts = (s, list) => list.reduce((out, [from, to]) => out.split(from).join(to), s);
const MARK = "<!--tg-th-intent:v1-->", END = "<!--/tg-th-intent-->";
export const INTENT_SLUGS = Object.freeze(Object.keys(TOPICS));
export const stripThaiIntent = html => html.replace(/<!--tg-th-intent:v\d+-->[\s\S]*?<!--\/tg-th-intent-->/g, "");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function patchThaiIntent(html, lang, slug, site = "https://www.tigaalpha.com") {
  if (lang !== "th" || !Object.hasOwn(TOPICS, slug)) return html;
  const t = TOPICS[slug], root = site.replace(/\/+$/, "");
  const clean = stripThaiIntent(html);
  const corrected = clean.replace(/<article>[\s\S]*?<\/article>/, s => replaceTexts(s, HTML_REPLACEMENTS))
    .replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (all, open, json, close) => {
      try {
        const ld = JSON.parse(json);
        const blog = (ld["@graph"] || []).find(n => n["@type"] === "BlogPosting");
        if (!blog || typeof blog.articleBody !== "string") return all;
        const b = replaceTexts(blog.articleBody, PLAIN_REPLACEMENTS);
        if (b === blog.articleBody) return all;
        blog.articleBody = b;
        blog.wordCount = b.split(/\s+/).filter(Boolean).length;
        return open + JSON.stringify(ld).replace(/</g, "\\u003c") + close;
      } catch { return all; }
    });
  const href = root + "/?utm_source=blog&utm_medium=seo&utm_campaign=" + encodeURIComponent(slug) + "&lg=th&aid=th." + encodeURIComponent(slug) + "#pathway";
  const block = MARK + '<aside aria-label="ทดลองใช้ TIGA ALPHA ก่อนสมัคร" style="margin:16px 0;padding:14px;border:1px solid #eadfd4;border-radius:12px;background:#fff"><h2 style="margin-top:0">' + esc(t.title) + '</h2><p>' + esc(t.answer) + '</p><p>' + esc(PREVIEW) + ' · ' + esc(PRICE) + '</p><p><a href="' + esc(href) + '">เปิดเส้นทางเรียนรู้และเลือกกิจกรรม</a> · <a href="' + root + '/piano-course-online/#pricing">ดูราคาและเงื่อนไข</a></p></aside>' + END;
  return corrected.replace(/(<article>[\s\S]*?<\/time><\/p>(?:<img[^>]*>)?<p>[\s\S]*?<\/p>)/, m => m + block);
}
const HUB = [
  ["เลือกแอปและตรวจเงื่อนไขก่อนจ่าย", [
    ["best-piano-app-comparison", "เช็กลิสต์เลือกแอปเรียนเปียโน"],
    ["tiga-alpha-free-trial-subscription-music-apps", "ตรวจสิทธิทดลองฟรีและรายเดือน"],
  ]],
  ["เริ่มเรียนที่บ้านและเลือกอุปกรณ์", [
    ["tiga-alpha-start-piano-at-fifty", "เริ่มเรียนเปียโนวัยผู้ใหญ่"],
    ["tiga-alpha-touchscreen-piano-apps-how-far-practice", "ฝึกด้วยคีย์บอร์ดบนแท็บเล็ต"],
  ]],
  ["ฝึกต่อเนื่องก่อนตัดสินใจสมัคร", [
    ["practice-15-minutes-5-methods", "แบบฝึกวันละ 15 นาที"],
    ["tiga-alpha-online-trial-lesson-before-visiting-studio", "ทำความเข้าใจการทดลองเรียนออนไลน์"],
  ]],
];
export function renderThaiIntentHub(lang, page, category, site = "https://www.tigaalpha.com") {
  if (lang !== "th" || page !== 1 || category) return "";
  return '<nav aria-label="เรื่องแนะนำก่อนเริ่มเรียนเปียโน" style="margin:12px 0 24px;padding:14px;border:1px solid #eadfd4;border-radius:12px;background:#fff"><h2 style="margin-top:0">เริ่มเรียนเปียโน: เลือกอ่านตามสิ่งที่ต้องการ</h2>' +
    HUB.map(([title, links]) => '<p><strong>' + esc(title) + '</strong><br>' + links.map(([slug, label]) => '<a href="' + site.replace(/\/+$/, "") + '/blog/th/' + slug + '.html">' + esc(label) + '</a>').join(" · ") + '</p>').join("") +
    '</nav>';
}
