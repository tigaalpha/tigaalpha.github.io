"""Offline anonymous grading of paired synthetic responses. No learner data or API calls."""
import csv, json, secrets, sys
from pathlib import Path
from collections import Counter

def read(path):
    with path.open(encoding='utf-8-sig') as f:
        rows=list(csv.DictReader(f))
    items={r['id']:r for r in rows}
    if len(items)!=500 or len(rows)!=500:
        raise ValueError('Expected 500 unique IDs')
    return items

def blind(exam,old,new,folder):
    bank=read(exam)
    pair=[read(old),read(new)]
    if any(set(p)!=set(bank) for p in pair):
        raise ValueError('Mismatched IDs')
    if any(r['status']!='approved' or not r['teacher'].strip() or not r['approved_answer'].strip() for r in bank.values()):
        raise ValueError('Teacher approval and answer required for every item')
    folder.mkdir(mode=0o700,exist_ok=False)
    order={}
    with (folder/'blind.csv').open('x',encoding='utf-8-sig') as f:
        w=csv.writer(f)
        w.writerow(['id','category','prompt','answer','A','B','gradeA','gradeB','reviewer'])
        for k,r in bank.items():
            a=order[k]=secrets.randbelow(2)
            w.writerow([k,r['category'],r['prompt'],r['approved_answer'],
                        *["'"+pair[i][k]['response'] for i in (a,1-a)],'','',''])
    (folder/'private-key.json').write_text(json.dumps(order))

def compare(folder):
    key=json.loads((folder/'private-key.json').read_text())
    grades=read(folder/'blind.csv')
    if set(key)!=set(grades):
        raise ValueError('Unpaired responses')
    counts=Counter()
    for k,r in grades.items():
        if not r['reviewer'].strip():
            raise ValueError('Missing reviewer')
        for side,version in zip('AB',(key[k],1-key[k])):
            score=r['grade'+side]
            if score not in ('correct','wrong','abstain','clarify','critical'):
                raise ValueError('Incomplete grade')
            counts[r['category'],('baseline','candidate')[version],score]+=1
    for labels,n in sorted(counts.items()):
        print(*labels,n)
    if any(v=='candidate' and g!='correct' for _,v,g in counts):
        raise SystemExit('Review candidate before release')

if __name__=='__main__':
    paths=list(map(Path,sys.argv[1:]))
    if any(Path(__file__).resolve().parents[1] in [p.resolve(),*p.resolve().parents] for p in paths):
        raise ValueError('Use private files outside the website')
    (compare if len(paths)==1 else blind)(*paths)
