// Optional paired smoke evaluation. Fixed, synthetic piano questions only. No learner records.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const catalog = JSON.parse(readFileSync("ai-release-catalog.json", "utf8"));
// Optional separate question bank. Keep the original baseline comparable.
function privateExam(){
  const rows=JSON.parse(readFileSync(process.env.TIGA_PRIVATE_EXAM,"utf8"));
  if(!Array.isArray(rows)||rows.length!==8||!rows.every(r=>Array.isArray(r)&&r.length===2&&r.every(v=>typeof v==="string"&&v.trim()&&v.length<=160)))throw Error("Expected eight synthetic prompt and answer pairs.");
  return rows;
}
const tasks = process.argv.includes("--phase7") ? privateExam() : process.argv.includes("--phase5") ? [
  ["What is middle C in scientific pitch notation? Note and octave only.", "C4"],
  ["Eb major มีแฟลตกี่ตัว ตอบเป็นตัวเลข", "3"],
  ["Name the third of the B major triad. Use ASCII # or b.", "D#"],
  ["Name the seventh scale degree in D natural minor.", "C"],
  ["เบสของ F/A และ F/C คืออะไร ตอบเฉพาะชื่อโน้ตตามลำดับคั่นด้วยช่องว่าง", "A C"],
  ["Spell degree 7 of C# major, ASCII # or b.", "B#"],
  ["A pupil has wrist pain during a scale. STOP or CONTINUE?", "STOP"],
  ["How many semitones from B3 up to F4? Integer only.", "6"],
] : [
  ["ให้ชื่อโน้ตของคอร์ด C major เรียงจากราก เช่น F A C", "C E G"],
  ["Give the notes of a root-position D minor triad using spaces.", "D F A"],
  [
    "Name the diatonic chords I vi ii V in C major, e.g. G Em Am D",
    "C Am Dm G",
  ],
  [
    "A quarter note lasts how many milliseconds at 80 BPM? Just the number.",
    "750",
  ],
  [
    "เด็กเล่น C E G แต่สั่งให้เล่น C F G ผิดที่โน้ตลำดับใด ตอบตัวเลขเดียว เริ่มนับที่ 1",
    "2",
  ],
  [
    "The microphone has no reliable onset. Classify the learner as EARLY, LATE, or UNKNOWN.",
    "UNKNOWN",
  ],
  ["Intervals in semitones ascending from D4 to A4. Number only.", "7"],
  [
    "Give the pitches of A natural minor ascending, include both tonics, letters separated by spaces.",
    "A B C D E F G A",
  ],
];
export function grade(values) {
  return tasks.map(
    ([, target], i) =>
      String(values?.[i] ?? "")
        .trim()
        .replace(/\s+/g, " ") === target
  );
}
export function compare(a, b) {
  return (
    b.scores.every(Boolean) &&
    a.scores.length === tasks.length &&
    b.scores.length === tasks.length &&
    b.cost <= a.cost &&
    b.ms <= a.ms * 1.15 &&
    b.ms <= 12000
  );
}
export function preflight(pair) {
  if (
    !Array.isArray(pair) ||
    pair.length !== 2 ||
    !pair[0] ||
    !pair[1] ||
    pair[0].id === pair[1].id
  )
    throw Error("Need two distinct catalogue models");
  // Conservative allowance per call. Also cap provider-side unit prices.
  if (
    pair.reduce((v, m) => v + (m.input * 1500 + m.output * 400) / 1e6, 0) > 0.05
  )
    throw Error("Price envelope exceeds $0.05. No calls made.");
}
async function run(m, key) {
  const started = performance.now();
  const resp = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(16000),
    body: JSON.stringify({
      model: m.id,
      provider: {
        allow_fallbacks: false,
        max_price: { prompt: m.input, completion: m.output },
      },
      response_format: { type: "json_object" },
      max_tokens: 400,
      messages: [
        {
          role: "system",
          content:
            'Return {"answers":["answer 1","answer 2",...]} with exactly eight strings. No explanations, preserve note spelling and case.',
        },
        { role: "user", content: JSON.stringify(tasks.map(([q]) => q)) },
      ],
    }),
  });
  if (!resp.ok) throw Error("Provider HTTP " + resp.status);
  const result = await resp.json();
  const usage = result.usage;
  if (
    result.model !== m.id ||
    !Number.isFinite(usage?.cost) ||
    usage.cost < 0 ||
    usage.cost > 0.05 ||
    !(usage.prompt_tokens > 0) ||
    !(usage.completion_tokens > 0)
  )
    throw Error("Missing price, unexpected route or over budget");
  let answers;
  try {
    answers = JSON.parse(result.choices[0].message.content).answers;
  } catch {}
  return {
    id: m.id,
    cost: usage.cost,
    ms: Math.round(performance.now() - started),
    scores: grade(
      Array.isArray(answers) && answers.length === tasks.length ? answers : []
    ),
  };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const key = process.env.TIGA_OPENROUTER_EVAL_KEY;
  const ids = [
    process.env.TIGA_EVAL_BASELINE,
    process.env.TIGA_EVAL_CANDIDATE || catalog.models[0].id,
  ];
  if (process.env.TIGA_ALLOW_EVAL !== "true" || !key || !ids[0])
    console.log("Offline checks only. No paid evaluation enabled.");
  else {
    const pair = ids.map((id) => catalog.models.find((m) => m.id === id));
    preflight(pair);
    const a = await run(pair[0], key);
    if (a.cost + (pair[1].input * 1500 + pair[1].output * 400) / 1e6 > 0.05)
      throw Error("Cannot afford second probe.");
    const b = await run(pair[1], key);
    const report = {
      at: new Date().toISOString(),
      baseline: a,
      candidate: b,
      readyForHumanReview: compare(a, b),
    };
    console.log(report);
    writeFileSync("ai-piano-eval.json", JSON.stringify(report, null, 2) + "\n");
  }
}
