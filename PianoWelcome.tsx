import React from "react";
import { Piano, Hand, Music, ChevronRight } from "lucide-react";

const topics = [
  ["รู้จักคีย์เปียโน", "Explore the piano keys", "认识琴键"],
  ["วางมือและใช้นิ้ว", "Hand position and fingering", "手型与指法"],
  ["อ่านโน้ตเบื้องต้น", "Read your first notes", "认识音符"],
  ["นับจังหวะ", "Count the beat", "数节拍"],
  ["เล่นคอร์ดแรก", "Play your first chord", "弹奏第一个和弦"],
];
const icons = [
  <Piano />, <Hand />,
  <svg viewBox="0 0 24 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d="M11 21c-6-5 6-10 7-3 2 8-13 9-13 0C5 12 20 8 13 1 7 7 17 26 13 29Q10 32 8 28"/>
    <circle cx="9" cy="27" r="1.2" fill="currentColor"/>
  </svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <path d="M3 22 10 2h4l7 20ZM5 18h14M12 15l7-11M14 7l4 2"/>
  </svg>, <Music />,
];

export default function PianoWelcome({ lang, ask }) {
  const i = lang === "th" ? 0 : lang === "zh" ? 2 : 1;
  return <section className="piano-welcome">
    <header>
      <img alt="" src={new URL("./titanium-red.webp", import.meta.url).href}/>
      <h2>{["วันนี้เรียนเปียโนเรื่องอะไรดี ", "What shall we learn today ", "今天想学什么钢琴知识？"][i]}
        <span>{["กับ TIGA", "with TIGA?", "和 TIGA 一起学"][i]}</span>
      </h2>
    </header>
    {topics.map((topic, n) => <button key={topic[1]} onClick={() => ask(topic[i])}>
      <b aria-hidden="true" style={{color:["#ff60ab","#00ffff","#ffdb48","#ff66bd","#70ff95"][n]}}>{icons[n]}</b>
      {topic[i]}<ChevronRight aria-hidden="true"/>
    </button>)}
  </section>;
}
