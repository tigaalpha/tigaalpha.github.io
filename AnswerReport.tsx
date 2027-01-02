import { useState } from "react";

// Explicit local export only. Never collect identity, chat history or microphone input.
export function AnswerReport({
  answer,
  lang,
}: {
  answer: string;
  lang: string;
}) {
  const [reason, setReason] = useState("theory");
  const th = lang === "th";
  const save = () => {
    const file = new Blob(
      [JSON.stringify({ format: "tiga-review-1", reason, answer }, null, 2)],
      { type: "application/json" }
    );
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "tiga-answer-review.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  };
  return (
    <details style={{ fontSize: 12, color: "#b8dded", margin: "6px 0" }}>
      <summary style={{ cursor: "pointer", padding: "4px 0" }}>
        {th ? "⚑ รายงานคำตอบผิด" : "⚑ Report an answer"}
      </summary>
      <p>
        {th
          ? "ไฟล์มีเฉพาะคำตอบนี้และประเภทปัญหา บันทึกไว้ในเครื่อง ไม่มีการส่งอัตโนมัติ"
          : "Saves this answer and category on this device. Nothing is sent automatically."}
      </p>
      <select
        style={{ background: "#09233d", color: "white", padding: 6 }}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        aria-label={th ? "ประเภทปัญหา" : "Issue type"}
      >
        <option value="theory">{th ? "ทฤษฎีผิด" : "Theory"}</option>
        <option value="demo">
          {th ? "เสียงหรือคีย์ไม่ตรง" : "Demo or keys"}
        </option>
        <option value="teaching">{th ? "สอนไม่ชัดเจน" : "Explanation"}</option>
        <option value="missing">{th ? "ตอบไม่ครบ" : "Incomplete"}</option>
      </select>
      <button type="button" className="actbtn" onClick={save}>
        {th ? "บันทึกรายงาน" : "Save report"}
      </button>
    </details>
  );
}
