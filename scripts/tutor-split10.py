"""Repartition v8 drafts without sharing numeric templates or families."""
import csv, gzip, json, runpy, sys
from collections import Counter
from pathlib import Path
from contextlib import ExitStack

template = runpy.run_path(str(Path(__file__).with_name('tutor-quality.py')))['template']
src, out = map(Path, sys.argv[1:])
if Path(__file__).resolve().parents[1] in (out.resolve(), *out.resolve().parents):
    raise ValueError('Use a private output directory')
out.mkdir(mode=0o700, exist_ok=False)
splits = ('train','validation','test')
parent = {}
def find(k):
    parent.setdefault(k,k)
    while parent[k]!=k:
        parent[k]=parent[parent[k]]
        k=parent[k]
    return k

def stream():
    for s in splits:
        with gzip.open(src/(s+'.jsonl.gz'),'rt',encoding='utf8') as f:
            for line in f:
                r=json.loads(line)
                q=[m['content'] for m in r['messages'] if m['role']=='user']
                yield r,q,template(' '.join(q)),line

for r,q,t,line in stream():
    parent[find('f:'+r['family'])]=find('t:'+t)
sizes=Counter(find(k) for k in parent if k.startswith('t:'))
counts=Counter()
groups={}
for g in sorted(sizes,key=lambda g:(-sizes[g],g)):
    s=min(splits,key=lambda s:counts[s]/(8 if s=='train' else 1))
    groups[g]=s
    counts[s]+=sizes[g]
seen=set()
totals=Counter()
reviewed=set()
with ExitStack() as stack:
    files={s:stack.enter_context(gzip.open(out/(s+'.jsonl.gz'),'wt',encoding='utf8')) for s in splits}
    review=csv.writer(stack.enter_context((out/'review.csv').open('w',encoding='utf-8-sig')))
    review.writerow(['id','topic','context','question','draft','status','teacher','notes'])
    for r,q,t,line in stream():
        s=groups[find('t:'+t)]
        assert s==groups[find('f:'+r['family'])]
        files[s].write(line)
        totals[s]+=1
        if s=='train' and t not in reviewed:
            review.writerow([r['id'],r['subject'],q[0] if len(q)>1 else '',q[-1],r['messages'][-1]['content'],'pending','',''])
            reviewed.add(t)
        seen.add(t)
print('rows',totals,'templates',counts,'review',len(reviewed))
