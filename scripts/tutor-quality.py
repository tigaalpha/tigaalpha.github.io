"""Offline template audit. Output to a private directory outside the site."""
import collections, csv, json, pathlib, re, sys, unicodedata

def template(q):
    text = unicodedata.normalize("NFKC", q).casefold()
    return re.sub(r"\s+", " ", re.sub(r"\d+(?:\.\d+)?", "#", text)).strip()

def audit(source, output):
    groups = collections.defaultdict(collections.Counter)
    examples = {}
    for split in ("train", "validation", "test"):
        with (source / (split + ".jsonl")).open() as rows:
            for row in rows:
                item = json.loads(row)
                key = item["subject"], template(" ".join(
                    m["content"] for m in item["messages"] if m["role"] == "user"))
                groups[key][split] += 1
                examples.setdefault(key, (split, item["id"]))
    with output.open("x", encoding="utf-8-sig") as report:
        writer = csv.writer(report)
        writer.writerow(["subject","split","example_id","count","splits","teacher_notes"])
        for key, counts in sorted(groups.items(), key=lambda pair: -sum(pair[1].values())):
            writer.writerow([key[0], *examples[key], sum(counts.values()), len(counts), ""])
    print("rows", sum(sum(g.values()) for g in groups.values()), "templates", len(groups),
          "cross-split templates", sum(len(g)>1 for g in groups.values()))

if __name__ == "__main__":
    audit(*map(pathlib.Path, sys.argv[1:]))
