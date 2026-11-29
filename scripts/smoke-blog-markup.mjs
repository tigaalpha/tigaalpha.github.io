// {{IMG:…}} placeholders are editor tokens, not pictures. They must disappear from rendered blog text
// without touching a real markdown image. This file only imports the page builder; it writes nothing.
import { articleHtml, hideBlogImgTokens } from "./build-blog-pages.mjs";

const fail = (name, detail) => {
  console.error("FAIL " + name + (detail ? ": " + detail : ""));
  process.exit(1);
};

const mid = hideBlogImgTokens("bass notes. {{IMG:piano-future-2.webp}} Zone 3 starts here.");
if (mid !== "bass notes. Zone 3 starts here.") fail("mid-paragraph token", JSON.stringify(mid));

const standalone = hideBlogImgTokens("{{IMG:piano b 4.webp}}\n## Next");
if (standalone.split("\n").some((ln) => ln.includes("{{IMG:"))) fail("standalone token line still present", JSON.stringify(standalone));
if (!standalone.includes("## Next")) fail("heading lost", JSON.stringify(standalone));

const image = hideBlogImgTokens("![a piano](https://example.com/p.webp)");
if (image !== "![a piano](https://example.com/p.webp)") fail("markdown image changed", JSON.stringify(image));

const post = {
  lang: "en", slug: "img-token-smoke", published: true, category: "tips",
  title: "Hello", excerpt: "", body: "Hello.\n\n{{IMG:piano-1.webp}}\n\nWorld.",
  created_at: "2026-11-29T00:00:00.000Z", updated_at: "2026-11-29T00:00:00.000Z", cover_url: "",
};
const html = articleHtml(post, { en: post });
if (html.includes("{{IMG:")) fail("articleHtml still contains an IMG token");
if (!html.includes("<p>Hello.</p>")) fail("articleHtml missing Hello paragraph");
if (!html.includes("<p>World.</p>")) fail("articleHtml missing World paragraph");

console.log("smoke-blog-markup: ok");
