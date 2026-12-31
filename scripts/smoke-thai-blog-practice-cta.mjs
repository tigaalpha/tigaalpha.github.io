import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ctaHref, TH_PRACTICE_CTA } from './blog-cta-map.mjs';
import { ctaHtml, patchArticle } from './blog-gate.mjs';
import { articleHtml } from './build-blog-pages.mjs';

const block = /<!--tg-cta:v1--><aside class="tg-cta" data-cta="(mid|end)">[\s\S]*?<\/aside><!--\/tg-cta-->/g;
const label = 'เปิดเส้นทางเรียนเปียโน เลือกแบบฝึกได้โดยไม่ต้องสมัคร';
const fixture = { lang:'th', published:true, title:'บทความตัวอย่าง', category:'tips', body:'เนื้อหาเดิมสำหรับการฝึกเปียโน\n\n## วิธีฝึก\n\nเนื้อหาที่ต้องรักษาไว้', created_at:'2026-12-01T00:00:00Z' };
assert.equal(TH_PRACTICE_CTA.length,15);
assert.equal(new Set(TH_PRACTICE_CTA).size,15);
let kept=0;
for (const slug of TH_PRACTICE_CTA) {
  const href=ctaHref('th',slug), u=new URL(href);
  assert.equal(u.origin,'https://www.tigaalpha.com');
  assert.equal(u.pathname,'/');
  assert.equal(u.hash,'#pathway');
  assert.equal(u.searchParams.get('aid'),'th.'+slug);
  assert.equal(u.searchParams.get('utm_source'),'blog');
  assert.equal(u.searchParams.get('utm_medium'),'seo');
  assert.equal(u.searchParams.get('utm_campaign'),slug);
  assert.equal(u.searchParams.get('lg'),'th');
  assert.ok(!u.searchParams.has('song'));
  const p={...fixture,slug};
  const h=articleHtml(p,{th:p});
  const matches=[...h.matchAll(block)];
  assert.ok(matches.length>=1);
  for(const m of matches) assert.equal(m[0],ctaHtml('th',href,m[1]));
  assert.ok(h.includes(label) && h.includes('เนื้อหาที่ต้องรักษาไว้'));
  const rendered=patchArticle(h,{lang:'th',href}).html;
  assert.ok(rendered.includes(label));
  assert.equal(patchArticle(rendered,{lang:'th',href}).html,rendered);
  assert.notEqual(new URL(ctaHref('en',slug)).hash,'#pathway');
  const file=new URL('../blog/th/'+slug+'.html',import.meta.url);
  if(fs.existsSync(file)){
    kept++;
    const old=fs.readFileSync(file,'utf8');
    assert.ok([...old.matchAll(block)].length>=1);
    const next=old.replace(block,(_,where)=>ctaHtml('th',href,where));
    assert.equal(old.replace(block,''),next.replace(block,''),'only CTA blocks change: '+slug);
    if(process.argv.includes('--patch-kept'))fs.writeFileSync(file,next);
    else assert.equal(next,old,slug);
  }
}
for(const slug of ['adult-beginner-piano-first-weeks','learn-piano-online-first-30-days','tiga-alpha-start-piano-at-fifty','adult-first-month-piano-goals'])assert.equal(new URL(ctaHref('th',slug)).searchParams.get('song'),'twinkle');
assert.equal(new URL(ctaHref('th','tiga-alpha-scale-accent-rotation-practice')).searchParams.get('song'),'scale');
assert.ok(!ctaHtml('en',ctaHref('en','tiga-alpha-left-hand-leaps-piano'),'end').includes(label));
assert.ok(!ctaHtml('th',ctaHref('th','unrelated'),'end').includes(label));
console.log(`Thai practice CTA: 15 exact dynamic articles, ${kept} kept static pages, 5 unchanged controls passed`);
