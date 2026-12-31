"""Bake indexed Blender meshes into one vertex-coloured draw per prop."""
import bmesh, math, random, struct, base64
from mathutils import Vector, Matrix
from math import sin, cos, pi
random.seed(153)
data=bytearray()

def begin():
    global bm, shades
    bm=bmesh.new()
    shades={}

def piece(shape,c,p,size,a=0,tilt=0):
    transform=Matrix.Translation(p) @ Matrix.Rotation(a,4,'Z') @ Matrix.Rotation(tilt,4,'X') @ Matrix.Diagonal((*size,1))
    if shape=='box':
        op=bmesh.ops.create_cube(bm,size=2,matrix=transform)
    elif shape=='leaf':
        op=bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1,matrix=transform)
    else:
        op=bmesh.ops.create_cone(bm,cap_ends=True,segments=shape,radius1=1,radius2=1,depth=2,matrix=transform)
    for v in op['verts']: shades[v]=bytes.fromhex(c)

def save(name):
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    bm.verts.index_update()
    data.extend(struct.pack('<12sHH',name.encode(),len(bm.verts),len(bm.faces)))
    for v in bm.verts:
        x,y,z=v.co
        data.extend(struct.pack('<hhh',*(round(k*10000) for k in (x,z,-y)))+shades[v])
    for f in bm.faces: data.extend(struct.pack('<HHH',*(v.index for v in f.verts)))
    bm.free()

begin()
steel,black,white,gold='52667a','132439','e6edf1','ffad35'
for z,r,h,c in [(.07,.46,.07,steel),(.15,.43,.03,white),(.29,.39,.12,black),(.43,.432,.04,white),(.48,.416,.014,gold),(.525,.36,.04,steel),(.579,.28,.025,white),(.61,.17,.02,black)]:
    piece(32,c,(0,0,z),(r,r,h))
for i in range(24):
    a=i*pi/12
    piece('box',white,(.39*cos(a),.39*sin(a),.29),(.026,.012,.112),a)
    piece('box',gold if i%3 else '6eeeff',(.391*cos(a+.13),.391*sin(a+.13),.321),(.012,.031,.032),a+.13)
    if i%4==0:
        piece('box',white,(.423*cos(a),.423*sin(a),.236),(.045,.05,.18),a)
for x in [-.19,.19]:
    piece(10,steel,(x,0,.71),(.009,.009,.17))
    piece('leaf',gold,(x,0,.88),(.024,.024,.026))
for c,y,w,h in [(white,-.414,.132,.129),(black,-.48,.096,.095),(gold,-.49,.065,.071)]:
    piece('box',c,(0,y,h),(w,.062,h))
save('hab')
begin()
for x in (-.243,.243):
    piece(10,steel,(x,0,.18),(.035,.035,.18))
    piece(12,black,(x,0,.035),(.13,.13,.035))
    for y in [-.23,.23]:
        piece('box',white,(x,y,.32),(.23,.222,.016),0,.35)
        for u in range(5):
            for v in range(5):
                d=(v-2)*.084
                piece('box',['14357a','2355a0','152d68'][(v+u)%3],(x+(u-2)*.089,y+d*cos(.35)-.008,.342+d*sin(.35)),(.043,.04,.005),0,.35)
save('solar')
begin()
piece(9,'704128',(0,0,.47),(.069,.069,.47))
for i in range(13):
    a=i*2.4
    z=.87+i*.054
    r=.39-i*.024
    piece(6,'805238',(-sin(a)*r/2,cos(a)*r/2,z-.16),(.025,.025,math.hypot(r,.32)/2),a,-math.atan2(r,.32))
    for j in range(17):
        x=-sin(a)*r+random.uniform(-.19,.19)
        y=cos(a)*r+random.uniform(-.19,.19)
        h=z+random.uniform(-.15,.15)
        piece('leaf',random.choice(['24642c','649536','48812f','94b739']),(x,y,h),(.105,.156,.087),j,j*.4)
        if j%3==0: piece('leaf',random.choice(['ffe7cf','f995ab','fffbec']),(x,y,h+.086),(.085,.071,.073),a)
save('tree')
for crop in ['carrot','corn','tomato','pumpkin']:
    begin()
    h=dict(carrot=.15,corn=.49,tomato=.32,pumpkin=.13)[crop]
    piece(6,'4c8a27',(0,0,h/2),(.011,.011,h/2))
    for i in range(9):
        a=i*2.4
        z=h*(.33+.072*i)
        piece('leaf',['367421','68a32d','90bb38'][i%3],(-sin(a)*.065,cos(a)*.065,z+.04),(.028,.108,.013),a,.32+i*.08)
        if crop=='tomato' and i%2:
            piece('leaf','ee3312',(-sin(a)*.089,cos(a)*.089,z),(.054,.054,.052))
        if crop=='pumpkin':
            piece('leaf','ff8714',(.068*sin(a),.068*cos(a),.086),(.062,.062,.083),a)
    if crop=='carrot': piece('leaf','ff7411',(0,0,.045),(.068,.068,.092))
    if crop=='corn': piece('leaf','ffcb34',(.034,0,.32),(.045,.043,.105))
    save(crop)
open('assets/outpost.b64','wb').write(base64.b64encode(data))
