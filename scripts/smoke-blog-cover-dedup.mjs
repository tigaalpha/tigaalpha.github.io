#!/usr/bin/env node
/* smoke-blog-cover-dedup.mjs — content-addressed blog image paths.
   Same final bytes must share one storage path; different bytes get different paths.
   A second upload of the same bytes with upsert:false is treated as success (409 / Duplicate).
   No live Supabase calls.
     node scripts/smoke-blog-cover-dedup.mjs */
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const mod = await import(pathToFileURL(path.join(root, "blog-cover-path.ts")).href);
const { blogImageExt, sha256Hex, blogImageStoragePath, isStorageObjectExistsError } = mod;

let failed = 0;
function ok(name, cond) {
  if (cond) console.log("ok  " + name);
  else { failed++; console.log("FAIL  " + name); }
}

const a = new Uint8Array([1, 2, 3, 4, 137, 80, 78, 71]).buffer;
const aCopy = new Uint8Array([1, 2, 3, 4, 137, 80, 78, 71]).buffer;
const b = new Uint8Array([1, 2, 3, 4, 137, 80, 78, 72]).buffer;

const pathA1 = await blogImageStoragePath(a, "image/webp");
const pathA2 = await blogImageStoragePath(aCopy, "image/webp");
const pathB = await blogImageStoragePath(b, "image/webp");
const pathJpeg = await blogImageStoragePath(a, "image/jpeg");
const pathPng = await blogImageStoragePath(a, "image/png");
const pathGif = await blogImageStoragePath(a, "image/gif");

const hexA = await sha256Hex(a);
const nodeHexA = createHash("sha256").update(Buffer.from(a)).digest("hex");

ok("SHA-256 matches node:crypto", hexA === nodeHexA);
ok("same bytes -> same path", pathA1 === pathA2);
ok("different bytes -> different path", pathA1 !== pathB);
ok("path is covers/<64-hex>.ext", /^covers\/[0-9a-f]{64}\.webp$/.test(pathA1));
ok("webp extension from mime", blogImageExt("image/webp") === "webp" && pathA1.endsWith(".webp"));
ok("jpeg becomes .jpg", blogImageExt("image/jpeg") === "jpg" && pathJpeg === `covers/${hexA}.jpg`);
ok("png / gif keep subtype", pathPng.endsWith(".png") && pathGif.endsWith(".gif"));
ok("same bytes, different mime -> same hash, different ext", pathA1.startsWith(`covers/${hexA}.`) && pathJpeg.startsWith(`covers/${hexA}.`) && pathA1 !== pathJpeg);

ok("409 is exists", isStorageObjectExistsError({ statusCode: "409", message: "The resource already exists" }));
ok("numeric 409 is exists", isStorageObjectExistsError({ status: 409 }));
ok("Duplicate message is exists", isStorageObjectExistsError({ message: "Duplicate", error: "Duplicate" }));
ok("already exists message is exists", isStorageObjectExistsError({ message: "The resource already exists" }));
ok("bucket-not-found is not exists", !isStorageObjectExistsError({ message: "Bucket not found", statusCode: "400" }));
ok("quota / 402 is not exists", !isStorageObjectExistsError({ status: 402, message: "exceeded the storage quota" }));
ok("null / empty is not exists", !isStorageObjectExistsError(null) && !isStorageObjectExistsError({}));

// Simulate the AdminBlog upload wrapper against an in-memory bucket (no network).
const store = new Map();
const PUBLIC = "https://example.supabase.co/storage/v1/object/public/blog-images/";
async function uploadLikeAdmin(file) {
  const bytes = await file.arrayBuffer();
  const objectPath = await blogImageStoragePath(bytes, file.type);
  const existing = store.has(objectPath);
  const error = existing
    ? { statusCode: "409", status: 409, error: "Duplicate", message: "The resource already exists" }
    : null;
  if (!existing) store.set(objectPath, bytes);
  if (error && !isStorageObjectExistsError(error)) throw new Error(error.message);
  return PUBLIC + objectPath;
}

const fileA = { type: "image/webp", arrayBuffer: async () => a };
const fileA2 = { type: "image/webp", arrayBuffer: async () => aCopy };
const fileB = { type: "image/webp", arrayBuffer: async () => b };
const url1 = await uploadLikeAdmin(fileA);
const url2 = await uploadLikeAdmin(fileA2);
ok("two articles, same cover bytes -> one file, identical cover_url", url1 === url2 && store.size === 1);
const url3 = await uploadLikeAdmin(fileB);
ok("different cover bytes -> second file and different url", url3 !== url1 && store.size === 2);
ok("public url uses the content-addressed path", url1 === PUBLIC + pathA1 && url3 === PUBLIC + pathB);

if (failed) {
  console.error(failed + " check(s) failed");
  process.exit(1);
}
console.log("all checks passed");
