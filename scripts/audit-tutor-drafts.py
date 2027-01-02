"""Audit generated examples and merge teacher decisions into a separate candidate file."""
import csv, gzip, json, sys
from pathlib import Path
from collections import Counter
root=Path(sys.argv[1])
owners={}
prompts=set()
ids=set()
counts=Counter()
with (root/"review.csv").open(encoding="utf-8-sig") as f:
    review={int(x["id"]):x for x in csv.DictReader(f)}
passed=[]
for split in ("train","validation","test"):
    with gzip.open(root/(split+".jsonl.gz"),"rt",encoding="utf8") as f:
        for line in f:
            row=json.loads(line)
            messages=row["messages"]
            q=tuple(m["content"] for m in messages if m["role"]=="user")
            i=row["id"]
            if not q or i in ids or q in prompts or not messages[-1]["content"].strip():
                raise ValueError(f"Missing or repeated item {i}")
            prompts.add(q);ids.add(i)
            if owners.setdefault(row["family"],split)!=split:
                raise ValueError(f"Split leakage {i}")
            counts[split,row["subject"]]+=1
            if i in review:
                r=review[i]
                if split!="train" or r["question"]!=q[-1] or r["context"]!=(q[0] if len(q)>1 else "") or r["draft"]!=messages[-1]["content"]:
                    raise ValueError(f"Review mismatch {i}")
                if r["status"]=="approved" and r["teacher"].strip():
                    passed.append(dict(messages=messages))
if len(ids)!=200000 or set(review)-ids:raise ValueError("Incomplete dataset")
with (root/"reviewed-candidates.jsonl").open("w",encoding="utf8") as f:
    for row in passed:print(json.dumps(row,ensure_ascii=False),file=f)
print(len(ids),"unique prompt contexts;",len(owners),"disjoint groups;",len(passed),"teacher approvals recorded")
