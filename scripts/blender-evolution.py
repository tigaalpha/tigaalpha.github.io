"""blender -b -t 2 -P scripts/blender-evolution.py -- public/evolution [form ...]"""
import bpy, math, sys, os
from mathutils import Vector as V, Matrix
args=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=24
scene.cycles.max_bounces=2
scene.cycles.use_denoising=False
scene.render.film_transparent=True
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.color_mode='RGBA'
scene.render.image_settings.quality=93
scene.render.resolution_x=6*256
scene.render.resolution_y=256
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
world=bpy.data.worlds.new('Hangar')
scene.world=world
world.color=(.20,.26,.39)
bpy.ops.object.camera_add(location=(5*1.34,-10,1.21),rotation=(math.pi/2,0,0))
scene.camera=bpy.context.object
scene.camera.data.type='ORTHO'
scene.camera.data.ortho_scale=6*2.68
for xyz,power,col in [((4,-6,7),4,(1,.93,.83)),((-3,-4,1),2,(.42,.63,.92)),((-4,4,5),6,(.45,.85,1)),((3,4,1),4,(1,.68,.46))]:
 bpy.ops.object.light_add(type='SUN')
 l=bpy.context.object
 l.rotation_euler=(-V(xyz)).to_track_quat('-Z','Y').to_euler()
 l.data.energy=power
 l.data.color=col
 l.data.angle=.35

def paint(name,col,lit=False):
 m=bpy.data.materials.new(name)
 m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=(*col,1)
 bs.inputs['Metallic'].default_value=.46
 bs.inputs['Roughness'].default_value=.28
 if lit:
  bs.inputs['Emission Color'].default_value=(*col,1)
  bs.inputs['Emission Strength'].default_value=1.9
 return m

white=paint('Porcelain',(.65,.76,.94))
black=paint('Carbon',(.009,.016,.034))
steel=paint('Titanium',(.19,.26,.36))
gold=paint('Aurum',(.94,.43,.04))
red=paint('Scarlet',(.68,.025,.009))
ice=paint('Glacier',(.13,.48,.98))
jade=paint('Jade',(.01,.24,.14))
violet=paint('Amethyst',(.25,.028,.52))
cyan=paint('Arc',(.001,.46,.94),True)
plasma=paint('Plasma',(.5,.018,1),True)
fire=paint('Flame',(1,.21,.005),True)

def rod(a,b,r,t,m,n=10,flat=1):
 a,b=V(a),V(b)
 rot=(b-a).to_track_quat('Z','Y').to_matrix()
 start=len(verts)
 for center,w in [(a,r),(a.lerp(b,.09),r*1.09),(a.lerp(b,.91),t*1.08),(b,t)]:
  for i in range(n):
   u=(i+.5)*2*math.pi/n
   verts.append(offset+yaw@(center+rot@V((w*math.cos(u),w*flat*math.sin(u),0))))
 faces.append(tuple(start+i for i in reversed(range(n))))
 for h in range(3):
  for i in range(n):
   j=start+n*h+i;k=start+n*h+(i+1)%n
   faces.append((j,k,k+n,j+n))
 faces.append(tuple(start+3*n+i for i in range(n)))
 if m not in mats:mats.append(m)
 indices.extend([mats.index(m)]*(3*n+2))

def shell(x,y,z,h,r,t,m,n=10,flat=1):
 rod((x,y,z),(x,y,z+h),r,t,m,n,flat)

def blade(a,b,r,m):
 # tapered four-sided lance with bevel at its base
 rod(a,b,r,.004,m,4,.58)

def build(k,pose):
 global yaw,offset
 offset=V((2.68*pose,0,0))
 yaw=Matrix.Rotation(.53 if pose==0 else .81,3,'Z')
 bulk=1.24 if k in (3,7,9) else .87 if k in (2,8) else 1
 coat=[white,white,white,white,black,red,ice,black,jade,white][k-1]
 trim=[steel,steel,steel,gold,steel,white,white,violet,gold,gold][k-1]
 light=plasma if k==8 else fire if k in (6,9) else cyan
 shell(0,0,1.01,.87,.16,.14,black)
 shell(0,0,1.01,.21,.20,.26,steel,8,.72)
 for i in range(3):
  shell(0,-.025,1.19+i*.1,.083,.16+i*.018,.2+i*.018,steel if i==1 else black,8,.83)
  for side in (-1,1):
   blade((side*(.145+i*.02),-.143,1.25+i*.1),(0,-.223,1.178+i*.1),.055,coat if i!=1 else trim)
 shell(0,0,1.45,.32,.24*bulk,.39*bulk,black,8,.65)
 shell(0,0,1.52,.26,.245*bulk,.4*bulk,coat,8,.66)
 shell(0,0,1.77,.04,.35*bulk,.28*bulk,trim,8,.68)
 for i,m in enumerate((black,trim,light)):
  rod((0,-.245-i*.018,1.64),(0,-.268-i*.018,1.64),.169-i*.034,.16-i*.034,m,3)
 # Brow, cheek stripes and a projecting feline muzzle
 shell(0,-.035,1.85,.17,.117,.221,black,10,.96)
 shell(0,-.03,2.02,.155,.22,.18,coat)
 shell(0,-.03,2.17,.066,.18,.092,coat)
 shell(0,-.21,1.887,.09,.069,.111,white,6,.75)
 shell(0,-.269,1.955,.05,.045,.064,black,6,.55)
 blade((0,-.196,2.20),(0,-.258,2.04),.056,trim)
 for s in (-1,1):
  blade((s*.129,0,2.14),(s*.211,.02,2.36),.11,coat)
  blade((s*.13,-.068,2.14),(s*.205,-.016,2.33),.06,black)
  rod((s*.037,-.277,2.014),(s*.183,-.198,2.078),.032,.036,light,6)
  blade((s*.17,-.155,2.119),(0,-.278,2.052),.068,coat)
  for j in range(2):
   blade((s*.164,-.127,2.004-j*.065),(s*.048,-.25,1.945-j*.056),.073,white if k!=5 else steel)
  blade((s*.156,-.113,2.11),(s*.057,-.203,2.189),.032,black)
  if k==10:blade((s*.081,-.152,2.144),(s*.108,-.136,2.38),.06,gold)
  blade((s*.31*bulk,-.137,1.762),(0,-.271,1.54),.114,trim)
  blade((s*.29*bulk,-.178,1.765),(0,-.291,1.59),.048,light)
  for z in (1.71,1.75):
   blade((s*.29,-.159,z),(s*.13,-.283,z-.079),.025,black)
  blade((s*.106,-.207,2.134),(s*.037,-.244,2.109),.03,black)
  blade((s*.12,-.157,2.164),(s*.019,-.225,2.13),.046,black)
  rod((s*.044,-.289,2.006),(s*.155,-.231,2.054),.018,.025,cyan if k!=8 else plasma)
  # Armoured hip, knee and boot along articulated legs
  stride=(0,.34,-.34,.16,.08,.05)[pose]*s
  knee=V((s*.21,-.055+stride,.65))
  foot=V((s*.245,stride*1.46,.17))
  if pose==3 and s==-1:knee.y=-.34;knee.z=.86;foot.z=.49
  if pose==5 and s==-1:knee=V((-.18,-.48,1.09));foot=V((-.21,-.93,1.14))
  hip=V((s*.142,0,1.10))
  rod(hip,knee,.139,.095,black)
  rod(hip.lerp(knee,.07),hip.lerp(knee,.74),.157,.116,coat,8)
  rod(foot,knee,.099,.135,black)
  rod(foot.lerp(knee,.12),foot.lerp(knee,.81),.116,.151,coat,8)
  blade(knee+V((0,-.104,.075)),foot+V((0,-.125,.06)),.102,trim)
  blade(knee+V((0,-.168,.032)),foot+V((0,-.15,.13)),.04,light)
  x,y,z=foot
  shell(x,y-.065,z-.147,.075,.148,.157,black,8,1.5)
  shell(x,y-.065,z-.075,.135,.153,.111,coat,8,1.55)
  shell(x,y-.204,z-.091,.029,.098,.098,light,8,.82)
  shoulder=V((s*.395*bulk,0,1.674))
  elbow=V((s*.485*bulk,-stride*.63,1.346))
  wrist=V((s*.568*bulk,-.187-stride,1.046))
  if pose==4 and s==-1:
   elbow=V((-.39,-.38,1.63));wrist=V((-.34,-.8,1.61))
  rod(shoulder,elbow,.126,.086,black)
  rod(elbow,wrist,.136*bulk,.097*bulk,trim)
  rod(elbow.lerp(wrist,.16),elbow.lerp(wrist,.79),.144*bulk,.123*bulk,coat)
  x=shoulder.x
  shell(x,0,1.58,.064,.203*bulk,.211*bulk,black)
  shell(x,0,1.65,.04,.205*bulk,.20*bulk,light)
  shell(x,0,1.69,.148,.222*bulk,.132*bulk,coat)
  blade((x,-.147*bulk,1.781),(x+s*.183,-.131*bulk,1.66),.049,black)
  blade((x,-.187*bulk,1.748),(x+s*.12,-.18*bulk,1.663),.035,black)
  blade((x,-.211*bulk,1.728),(x-s*.127,-.149*bulk,1.703),.033,trim)
  rod(elbow.lerp(wrist,.72),elbow.lerp(wrist,.85),.138,.13,black)
  rod(elbow.lerp(wrist,.84),elbow.lerp(wrist,.91),.133,.122,light)
  shell(*wrist,.123,.108,.106,black,8)
  if k==10:
   rod(foot.lerp(knee,.54),foot.lerp(knee,.67),.151,.156,gold)
   blade((s*.169,-.21,1.152),(s*.308,-.176,.77),.109,gold)
  if k==1:
   blade((s*.305,.175,1.61),(s*.43,.212,1.985),.096,steel)
   blade((s*.308,.084,1.65),(s*.43,.17,1.96),.052,light)
  if k in (1,3,9):
   axis=V((s*.24,-1,-.35 if k!=9 else -.94)).normalized()
   if pose==4 and s==-1:axis=V((0,-1,0))
   size=.18 if k in (3,9) else .115
   rod(wrist,wrist+axis*.22,size,size,coat)
   rod(wrist+axis*.19,wrist+axis*.23,size,size,light)
   if k==9:
    for j in range(5):
     rod(wrist+axis*(.23+j*.079),wrist+axis*(.32+j*.079),.18-j*.034,.142-j*.034,steel if j%2 else gold)
   else:
    for j in range(6):
     p=wrist+axis*.23+axis.to_track_quat('Z','Y')@V((math.cos(j*1.047)*size*.62,math.sin(j*1.047)*size*.62,0))
     rod(p,p+axis*.206,size*.304,size*.304,steel)
     rod(p+axis*.206,p+axis*.214,size*.21,size*.21,black)
  if k in (2,5,8):
   for j in ([-1,0,1] if k==5 else [0]):
    a=wrist+V((j*.064,-.059,0))
    blade(a,a+V((s*.18,-.32,-.47 if k==5 else -.78)),.042 if k==5 else .087,light)
  if k in (4,10):
   for j in range(3):
    a=(s*.275,.19,1.7-j*.115)
    b=V((s*(1.17-j*.072),.36,2.32-j*.46))
    blade(a,b,.177,white if k==4 else trim)
    blade((a[0],.024,a[2]),b-V((0,.12,.097)),.134,light if k==4 else gold)
    if k==10:
     blade((s*.27,.068,1.37),(s*.824,.26,.55),.18,gold)
     blade((s*.184,.01,1.2),(s*.532,.19,.344),.163,white)
  if k==6:
   a=V((s*.498,.11,1.94))
   rod(a+V((0,.28,0)),a-V((0,.17,0)),.244,.245,red,4)
   for j in (-1,1):
    for h in (-1,1):
     p=a+V((j*.085,-.18,h*.085))
     rod(p,p-V((0,.04,0)),.071,.071,black)
     rod(p-V((0,.041,0)),p-V((0,.05,0)),.05,.05,fire)
  if k==7:
   for j in range(3):blade(shoulder,(x+s*(.09+j*.117),.044,2.164-j*.094),.121,ice)
   blade(elbow+V((0,-.131,.14)),wrist+V((0,-.105,-.25)),.285,ice)
   blade(elbow+V((0,-.232,.082)),wrist+V((0,-.168,-.18)),.147,white)
 if k==5:
  a=V((0,.12,1.14))
  for j in range(14):
   b=a+V((-.046,.052,-.128*math.cos(.22*j)))
   rod(a,b,.047,.041,steel if j%2 else black)
   a=b
  blade(a,a+V((0,.09,.22)),.088,cyan)
 if k==8:
  shell(0,0,1.808,.097,.233,.209,violet)
  blade((0,.15,1.86),(-.65,.79,1.52),.179,violet)

for k in list(map(int,args[1:])) or range(1,11):
 verts=[];faces=[];indices=[];mats=[]
 for pose in range(6):build(k,pose)
 mesh=bpy.data.meshes.new('TIGA %02d'%k)
 mesh.from_pydata(verts,[],faces)
 for m in mats:mesh.materials.append(m)
 mesh.polygons.foreach_set('material_index',indices)
 mesh.update()
 obj=bpy.data.objects.new(mesh.name,mesh)
 scene.collection.objects.link(obj)
 scene.render.filepath=os.path.join(os.path.abspath(args[0]),'tiger-%02d.webp'%k)
 bpy.ops.render.render(write_still=True)
 obj.hide_render=True
