import assert from "node:assert/strict";
import fs from "node:fs";
import { patchTeacherVideo, stripTeacherVideo, TEACHER_VIDEO_SLUGS } from "./blog-teacher-videos.mjs";
const ids = new Set();
for (const slug of TEACHER_VIDEO_SLUGS) {
  const path = new URL("../blog/th/" + slug + ".html", import.meta.url);
  const html = fs.readFileSync(path, "utf8");
  const original = stripTeacherVideo(html);
  const patched = patchTeacherVideo(original, "th", slug);
  assert.notEqual(patched, original, slug + ": insert");
  assert.equal(stripTeacherVideo(patched), original, slug + ": preserve original content");
  assert.equal(patchTeacherVideo(patched, "th", slug), patched, slug + ": idempotent");
  const id = /youtube-nocookie\.com\/embed\/([\w-]{11})/.exec(patched)?.[1];
  assert.ok(id && !ids.has(id), "unique clip ID");
  ids.add(id);
  assert.equal((patched.match(/<!--tg-teacher-video:v1-->/g) || []).length, 1);
  assert.ok(patched.includes("https://www.youtube.com/shorts/" + id));
  assert.ok(patched.includes('loading="lazy"') && patched.includes('aspect-ratio:9/16'));
  assert.equal(patchTeacherVideo(original, "en", slug), original, "leave non-Thai pages alone");
  assert.equal(patchTeacherVideo(original, "th", "unrelated"), original, "leave other topics alone");
}
assert.equal(ids.size, 7);
console.log("Teacher videos: 7 unique Thai articles, original text intact, idempotent");
