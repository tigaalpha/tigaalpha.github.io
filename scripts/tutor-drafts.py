"""Generate private synthetic candidate examples, never production training data.
Run python3 scripts/tutor-drafts.py /private/new-folder. No learner records or external text.
"""
import sys,json,gzip,hashlib,csv
from pathlib import Path
from collections import Counter
out=Path(sys.argv[1]).resolve()
if Path(__file__).resolve().parents[1] in [out,*out.parents]:raise SystemExit("Choose a private folder outside this repository")
out.mkdir(mode=0o700,parents=True,exist_ok=False)
splits={s:gzip.open(out/(s+'.jsonl.gz'),'wt',encoding='utf8') for s in ('train','validation','test')}
counts=Counter()
seen=set()
examples=[]
def emit(group,key,q,a,prior=None):
    assert q and a and (q,prior) not in seen,(q,prior)
    seen.add((q,prior))
    digest=hashlib.sha256(key.encode()).hexdigest()
    split=('train','validation','test')[min(2,max(0,int(digest[:8],16)%10-7))]
    messages=[] if prior is None else [dict(role='user',content=prior),dict(role='assistant',content='ได้ครับ ลองนับหนึ่งโน้ตต่อจังหวะก่อน แล้วบอกจุดที่ติดขัด')]
    messages.extend([dict(role='user',content=q),dict(role='assistant',content=a)])
    row=dict(id=len(seen),subject=group,family=key,source='TIGA synthetic v8',review='pending',messages=messages)
    print(json.dumps(row,ensure_ascii=False),file=splits[split])
    if split=='train' and counts[group,split] in (0,111,777):examples.append([row["id"],group,prior or "",q,a,"pending","",""])
    counts[group,split]+=1
notes="C C# D D# E F F# G G# A A# B".split()
note=lambda p:notes[p%12]+str(p//12-1)
for i in range(30000):
    tempo,n=40+i%200,1+i//200
    emit("theory",f"time/{tempo}/{n}",f"ที่ {tempo} BPM รวม {n} จังหวะกี่วินาที",f"ประมาณ {60*n/tempo:.3f} วินาที ใช้ 60 × {n} ÷ {tempo}")
letters='CDEFGAB'
pitches=[0,2,4,5,7,9,11]
roots="C Db D Eb E F Gb G Ab A Bb B C# F# G#".split()
def spell(r,diatonic,delta):
    pos=letters.index(r[0])
    octs,j=divmod(pos+diatonic,7)
    acc=pitches[pos]+r.count('#')-r.count('b')+delta-pitches[j]-12*octs
    return letters[j]+('b' if acc<0 else '#')*abs(acc)
modes={'major':[0,2,4,5,7,9,11],'natural minor':[0,2,3,5,7,8,10],'harmonic minor':[0,2,3,5,7,8,11],'dorian':[0,2,3,5,7,9,10],'mixolydian':[0,2,4,5,7,9,10],'lydian':[0,2,4,6,7,9,11],'phrygian':[0,1,3,5,7,8,10],'locrian':[0,1,3,5,6,8,10]}
for i in range(20000):
    r=roots[i%15];m=list(modes)[i//15%8];d=i//120%14+1;e=(d+i//1680)%14+1
    scale=[spell(r,j,x) for j,x in enumerate(modes[m])]
    emit("scales",f"scale/{r}/{m}",f"ชื่อโน้ตขั้น {d} และ {e} ใน {r} {m} คืออะไร",f"ขั้น {d} = {scale[(d-1)%7]} และขั้น {e} = {scale[(e-1)%7]} นับวนจากชุด {' '.join(scale)} โดยขั้น 8 เริ่มรอบใหม่")
shapes={'major':[0,4,7],'minor':[0,3,7],'dim':[0,3,6],'aug':[0,4,8],'7':[0,4,7,10],'maj7':[0,4,7,11],'m7':[0,3,7,10],'m7b5':[0,3,6,10],'dim7':[0,3,6,9],'mMaj7':[0,3,7,11],'9':[0,4,7,10,14],'maj9':[0,4,7,11,14],'m9':[0,3,7,10,14],'7b9':[0,4,7,10,13],'7#9':[0,4,7,10,15]}
for i in range(45000):
    r=roots[i%15];m=list(shapes)[i//15%15];tones=[spell(r,2*j,x) for j,x in enumerate(shapes[m])]
    t=i//225%3;b=40+i//675%67
    task="เรียงเสียงแบบชิด" if len(tones)<=4 else "เรียงเสียงรากก่อนแล้วหมุนลำดับชื่อโน้ต"
    group='chords' if i<30000 else 'jazz'
    if group=='jazz':
        m=list(shapes)[5+i%10];r=roots[i//10%15];tones=[spell(r,2*j,x) for j,x in enumerate(shapes[m])]
        t=i//150%3;b=40+(i-30000)//450
    rotated=tones[t:]+tones[:t]
    question=f"{r} {m} เลื่อนชื่อโน้ตต้นชุดไปท้าย {t} ตัว ฝึกที่ {b} BPM"
    if group=='jazz':question="แจ๊ส ฝึกอาร์เปจจิโอ "+question
    emit(group,f"chord/{r}/{m}",question,f"ชื่อโน้ตเริ่มจาก {' '.join(tones)} ลำดับฝึกคือ {' '.join(rotated)} เล่นทีละตัวจากต่ำไปสูง ห่างกันประมาณ {60000/b:.1f} ms ไม่ต้องกางมือกดพร้อมกัน")
for i in range(20000):
    bpm=40+i%100;ms=400+i//100*6;err=ms-60000/bpm
    emit("technique",f"gap/{bpm}/{ms}",f"ตั้ง {bpm} BPM เล่นโน้ตละจังหวะ ระยะกดห่างกัน {ms} ms เป็นอย่างไร",f"เป้าหมาย {60000/bpm:.1f} ms คลาด {abs(err):.1f} ms "+("ห่างเกินไป" if err>0 else "ถี่เกินไป" if err<0 else "ตรงจังหวะ")+" ลองตบมือตามเครื่องนับจังหวะ ข้อมูลนี้ระบุนิ้วที่ใช้ไม่ได้")
for i in range(10000):
    a=21+i%64;d=1+i//64%12;b=40+i//768
    emit("ear",f"ear/{a}/{d}",f"ฝึกฟัง {note(a)} ไป {note(a+d)} ทีละตัวที่ {b} BPM ตรวจระยะอย่างไร",f"เล่นห่างกันประมาณ {60000/b:.1f} ms แล้วร้องตาม จากนั้นตรวจบนเปียโน ห่างกัน {d} ครึ่งเสียง")
    line=i%9;clef=i//9%2;tempo=40+i//18%140;beats=1+i//2520
    pitch=('E4 F4 G4 A4 B4 C5 D5 E5 F5','G2 A2 B2 C3 D3 E3 F3 G3 A3')[clef].split()[line]
    emit("reading",f"staff/{clef}/{line}",f"กุญแจ{['ซอล','ฟา'][clef]} {['เส้น','ช่อง'][line%2]}ที่ {line//2+1} นับจากล่าง ไม่มีเครื่องหมายแปลงเสียง เล่น {beats} จังหวะที่ {tempo} BPM",f"อ่านได้ {pitch} ยาวประมาณ {beats*60/tempo:.2f} วินาที")
for i in range(30000):
    n=note(36+i%48);hand=['ซ้าย','ขวา'][i//48%2];b=40+i//96%100;err=1+i//9600
    emit('dialogue',f"drill/{n}/{hand}",f"พลาด {n} ไป {err} ครั้ง ขอวิธีฝึก",f"มือ{hand} ลองช่วงก่อนถึง {n} และตัวถัดไป 3 รอบ ที่ {max(40,b-10)} BPM เมื่อถูกสม่ำเสมอจึงเพิ่มทีละ 5 BPM",f"ฝึกมือ{hand} ที่ {b} BPM")
for i in range(20000):
    b=40+i%160;n=1+i//160
    emit('thai',f"time/{b}/{n}",f"ครูครับ {n} บีต เทมโป {b} ใช้กี่วิอะ",f"ถ้าเทมโป {b} BPM ใช้ประมาณ {n*60/b:.3f} วินาที")
for i in range(15000):
    a=21+i%64;d=1+i//64%24;bad=d+1+i//1536
    emit('correction',f"ear/{a}/{d}",f"{note(a)} ถึง {note(a+d)} ห่าง {bad} ครึ่งเสียงใช่ไหม",f"ห่าง {d} ครึ่งเสียง จาก MIDI {a} ไป {a+d} ลองนับทุกคีย์รวมคีย์ดำด้วย")
for f in splits.values():f.close()
assert len(seen)==200000
with (out/"review.csv").open("w",encoding="utf-8-sig") as f:
    w=csv.writer(f);w.writerow(["id","topic","context","question","draft","status","teacher","notes"]);w.writerows(examples)
with (out/"counts.csv").open("w") as f:
    w=csv.writer(f);w.writerow(["topic",*splits]);w.writerows([[g]+[counts[g,x] for x in splits] for g in sorted(set(g for g,x in counts))])
print(len(seen),{s:sum(n for (g,x),n in counts.items() if x==s) for s in splits})
