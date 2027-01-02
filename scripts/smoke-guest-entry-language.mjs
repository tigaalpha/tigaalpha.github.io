import assert from "node:assert/strict";
import { selectBlogEntryLanguage, readBlogEntryLanguage } from "../local-identity.ts";
const langs=["th","en","zh","ja","ko","ru","hi","es","fr","ar","de"];
const entry=(lg,slug="test-article")=>"?utm_source=blog&utm_medium=seo&utm_campaign="+slug+"&lg="+lg+"&aid="+lg+"."+slug;
let count=0;
for (const lang of langs) {
  assert.equal(selectBlogEntryLanguage(entry(lang),null,null),lang); count++;
  assert.equal(selectBlogEntryLanguage(entry(lang),JSON.stringify({lang:"en"}),null),null); count++;
  assert.equal(selectBlogEntryLanguage(entry(lang),null,"th"),"th"); count++;
}
for (const q of ["","?lg=zh","?utm_source=blog&utm_medium=seo&utm_campaign=x&lg=zh&aid=en.x",entry("invalid"),entry("constructor"),entry("en","../wrong"),entry("es").replace("utm_medium=seo","utm_medium=paid"),entry("de").replace("utm_source=blog","utm_source=other")]) {
  assert.equal(selectBlogEntryLanguage(q,null,null),null); count++;
}
assert.equal(selectBlogEntryLanguage(entry("fr"),"{}",null),null); count++;
assert.equal(selectBlogEntryLanguage(entry("fr"),null,"fr"),"fr"); count++;
globalThis.window={location:{search:entry("zh")}};
globalThis.localStorage={getItem:()=>null};
assert.equal(readBlogEntryLanguage(),"zh");count++;
globalThis.localStorage={getItem:k=>k==="tg_guest_profile"?'{"lang":"es"}':null};
assert.equal(readBlogEntryLanguage(),null);count++;
globalThis.localStorage={getItem:()=>{throw Error("storage unavailable")}};
assert.equal(readBlogEntryLanguage(),null);count++;
for (const source of ["learn-piano-online","piano-course-online","piano-teaching-online"]) {
  for (const lang of ["en","zh"]) {
    const q = "?utm_source="+source+"&utm_medium=organic&utm_campaign="+lang+"&lg="+lang+"&aid="+lang+"."+source;
    assert.equal(selectBlogEntryLanguage(q,null,null),lang); count++;
    assert.equal(selectBlogEntryLanguage(q,"{}",null),null); count++;
    assert.equal(selectBlogEntryLanguage(q,null,"th"),"th"); count++;
    for (const invalid of [q.replace("utm_medium=organic","utm_medium=paid"),q.replace("utm_campaign="+lang,"utm_campaign=wrong"),q.replace("aid="+lang+"."+source,"aid=invalid"),q.replace("utm_source="+source,"utm_source=other")]) {
      assert.equal(selectBlogEntryLanguage(invalid,null,null),null); count++;
    }
  }
}
console.log("guest-entry-language: "+count+" checks passed");
