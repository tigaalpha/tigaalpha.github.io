import assert from "node:assert/strict";
import fs from "node:fs";
import { ARTICLE_META, INDEX_META, patchArticleMeta } from "./blog-meta-20261231.mjs";
import { articleHtml, indexHtml } from "./build-blog-pages.mjs";
const meta = h => h.match(/<meta name="description" content="([^"]*)"/)?.[1];
const schema = h => JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
assert.equal(Object.keys(ARTICLE_META).length,15);
assert.equal(Object.keys(INDEX_META).length,3);
assert.equal(new Set([...Object.values(ARTICLE_META),...Object.values(INDEX_META)]).size,18);
for(const [path,desc] of Object.entries(ARTICLE_META)){
  const [lang,slug]=path.split("/");
  const post={lang,slug,published:true,title:"Test",excerpt:"Old description",body:"Original body",created_at:"2026-12-01"};
  const fresh=articleHtml(post,{[lang]:post});
  assert.equal(meta(fresh),desc,path);
  assert.equal(schema(fresh)["@graph"].find(x=>x["@type"]==="BlogPosting").description,desc,path);
  assert.ok(fresh.includes("Original body"));
  const kept=fs.readFileSync(new URL("../blog/"+path+".html",import.meta.url),"utf8");
  assert.equal(meta(kept),desc,path);
  assert.equal(patchArticleMeta(kept,lang,slug),kept,path);
  assert.equal(schema(kept)["@graph"].find(x=>x["@type"]==="BlogPosting").description,desc,path);
}
for(const [lang,desc] of Object.entries(INDEX_META)){
 assert.equal(meta(indexHtml(lang,[])),desc,lang);
 const posts=Array.from({length:49},(_,i)=>({lang,slug:"no-"+i,title:"Test "+i,created_at:"2026-12-01",category:"tips"}));
 assert.notEqual(meta(indexHtml(lang,posts,2)),desc);
}
assert.notEqual(meta(indexHtml("th",[],1,{category:"tips"})),INDEX_META.th);
assert.equal(meta(articleHtml({lang:"en",slug:"other",title:"Test",excerpt:"Unchanged excerpt",body:"Original body",created_at:"2026-12-01"},{})),"Unchanged excerpt");
const src=fs.readFileSync(new URL("./landing-locales.mjs",import.meta.url),"utf8");
const ko=src.match(/ko: \{[\s\S]*?desc: "([^"]+)"/)[1];
for(const file of ["landing-ko/index.html","landing-ko.html"]) assert.equal(meta(fs.readFileSync(new URL("../"+file,import.meta.url),"utf8")),ko,file);
console.log("Bing 19: 15 article meta/OG/schema, 3 live index metadata, 1 Korean landing (both files); non-target scope unchanged");
