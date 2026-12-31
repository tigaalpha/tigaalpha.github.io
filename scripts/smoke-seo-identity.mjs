// Keep machine-readable identity consistent across first-party pages without adding claims.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../', import.meta.url);
const site = 'https://www.tigaalpha.com/';
const studio = 'https://www.tigastudio.net/';
const app = site+'#app', org=site+'#org', teacher=site+'#teacher-aum';
const guides=['learn-piano-online','piano-course-online','piano-teaching-online'];
const paths=['index.template.html','landing/index.template.html','public/about/index.html', ...fs.readdirSync(new URL('scripts/seo/',root)).filter(f=>f.endsWith('.jsonld')).map(f=>'scripts/seo/'+f), ...[...guides,'faq','compare/simply-piano','compare/flowkey'].flatMap(p=>['','en/','zh/'].map(l=>`public/${p}/${l}index.html`))];
for(const path of paths){
 const html=fs.readFileSync(new URL(path,root),'utf8');
 const data=JSON.parse(path.endsWith('.jsonld')?html:html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 const raw=JSON.stringify(data);
 assert.ok(!raw.includes(site+'landing/#tiga-ai'),path);
 assert.ok(!raw.includes(studio+'#teacher-aum'),path);
 for(const n of data['@graph']??[data]){
  if(n['@id']===org)assert.ok(!n.sameAs?.some(s=>s.replace(/\/$/,'')===studio.slice(0,-1)),path);
  if(n['@id']===teacher&&n['@type']==='Person')assert.equal(n.url,site+'about/#teacher-aum',path);
  if(n['@id']===app&&JSON.stringify(n['@type']).includes('Application')){assert.equal(n.url,site,path); assert.notEqual(n.publisher?.['@id'],studio+'#organization',path);}
 }
 if(guides.some(p=>path.startsWith('public/'+p+'/'))){const img=html.match(/<img src="\/img\/kru-aum-tiga\.jpg"[^>]*>/)[0];assert.ok(img.includes('loading="lazy"')&&img.includes('decoding="async"')&&img.includes('width="1080" height="1042"'),path);}
}
console.log(`SEO identity and mobile portrait attributes: ${paths.length} sources passed`);
