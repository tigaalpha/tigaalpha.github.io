"""blender -b -t 2 -P scripts/forge-raid.py (from project root)."""
import bpy, math, os
from mathutils import Vector
b=bpy
b.ops.wm.read_factory_settings(use_empty=True)
def material(name,color,metal=.72,rough=.32,lit=False):
    m=b.data.materials.new(name);m.use_nodes=True
    rgb=tuple((v/255)**2.2 for v in bytes.fromhex(color))+(1,)
    p=m.node_tree.nodes.get('Principled BSDF').inputs
    for k,v in [('Base Color',rgb),('Metallic',metal),('Roughness',rough)]:
        p[k].default_value=v
    if lit:
        p['Emission Color'].default_value=rgb;p['Emission Strength'].default_value=1.8
    return m
dark=material('carbon','192039')
rim=material('titanium','8899b3')
glass=material('obsidian','070a16',.36,.16)
def joint(name,x,y,z,parent=None):
    global part
    part=b.data.objects.new(name,None);b.context.collection.objects.link(part)
    part.location=(x,-y,z)
    if parent:
        part.parent=parent;part.location-=parent.location
    return part
def attach(o,m):
    o.data.materials.append(m);o.parent=part
    o.location-=part.location
    return o
def plate(m,x,y,z,w,d,h,angle=0,taper=1,cut=.22):
    vs=[]
    for k in [-1,1]:
        for a,c in [(-1+cut,-1),(1-cut,-1),(1,-1+cut),(1,1-cut),(1-cut,1),(-1+cut,1),(-1,1-cut),(-1,-1+cut)]:
            vs.append((a*w*.5*(taper if k==-1 else 1),c*d*.5,k*h*.5))
    faces=[tuple(reversed(range(8))),tuple(range(8,16))]+[(i,(i+1)%8,(i+1)%8+8,i+8) for i in range(8)]
    mesh=b.data.meshes.new('facet');mesh.from_pydata(vs,[],faces)
    o=b.data.objects.new('panel',mesh);b.context.collection.objects.link(o)
    o.location=(x,-y,z);o.rotation_euler.y=math.radians(angle)
    if min(w,d,h)<.058: return attach(o,m)
    mod=o.modifiers.new('machined edge','BEVEL');mod.width=min(.027,min(w,d,h)*.12);mod.segments=1
    return attach(o,m)
def ball(m,x,y,z,w,d,h):
    b.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,location=(x,-y,z))
    o=attach(b.context.object,m);o.scale=(w/2,d/2,h/2)
    for f in o.data.polygons:f.use_smooth=True
def blade(m,x,y,z,w,h,a):
    plate(m,x,y,z,w,.13,h,-a,.015,.49)
def crest(m,points):
    # Tapered ridges follow a curved centreline in the frontal plane.
    verts=[]
    for x,y,z,r in points:
        verts.extend([(x-r,-y,z),(x,-y-r,z),(x+r,-y,z),(x,-y+r,z)])
    faces=[]
    for k in range(0,len(verts)-4,4):
        for j in range(4):
            a=k+j;c=k+(j+1)%4
            faces.append((a,c,c+4,a+4))
    mesh=b.data.meshes.new('ridge');mesh.from_pydata(verts,[],faces)
    o=b.data.objects.new('crest',mesh);b.context.collection.objects.link(o);attach(o,m)

for i,name,col,trim,light in [
 (0,'vanguard','eff6ff','6286b5','00ebff'),
 (4,'magnus','292234','92233b','ff0a21'),
 (3,'aurora','55258c','ffbd51','d72aff')]:
    armor=material(name+' alloy',col,.58,.24)
    edge=material(name+' trim',trim,.65,.25)
    neon=material(name+' plasma',light,0,.24,True)
    size={0:.96,3:.9,4:1.38}[i]
    root=joint(name,0,0,0)
    torso=joint('core'+str(i),0,0,2,root)
    plate(dark,0,0,2.51,.94*size,.58,1,0,.57)
    plate(armor,0,0,2.85,1.22*size,.72,.55,0,.69)
    for j in range(3):
        plate(armor if j!=1 else edge,0,.23,2.15+j*.139,.56*size,.24,.13,0,.79)
    plate(dark,0,0,1.96,.79*size,.58,.35,0,.65)
    plate(edge,0,.315,1.99,.34,.12,.22,0,.46)
    plate(neon,0,.38,2,.17,.03,.052)
    # Layered gorget with a recessed, tapered reactor and swept clavicle armour.
    plate(dark,0,.347,2.825,1.14*size,.165,.49,0,.62)
    plate(rim,0,.439,2.813,.417*size,.124,.425,0,.19)
    plate(glass,0,.507,2.835,.358*size,.064,.381,0,.14)
    plate(neon,0,.545,2.855,.237*size,.03,.236,0,.085)
    plate(dark,0,.564,2.923,.153*size,.021,.059,0,.4)
    rake=[24,30,35,32,16][i]
    for s in [-1,1]:
        plate(edge,s*.305*size,.414,2.694,.51*size,.152,.127,-s*rake,.72)
        plate(armor,s*.334*size,.435,2.943,.54*size,.185,.199,-s*rake,.77)
        plate(rim,s*.349*size,.529,2.996,.422*size,.027,.035,-s*rake,.61)
        plate(glass,s*.343*size,.478,2.825,.408*size,.066,.103,-s*rake,.75)
        plate(neon,s*.342*size,.516,2.83,.339*size,.021,.032,-s*rake,.74)
        plate(armor,s*.416*size,.415,2.735,.218*size,.133,.118,-s*rake,.47)
        plate(dark,s*.29,-.36,2.78,.26,.35,.69)
        for j in range(3): plate(neon,s*.29,-.55,2.65+j*.12,.16,.03,.038)
        for j in range(3):
            plate(armor,s*(.205+j*.03),.37,2.13+j*.14,.32,.16,.135,-s*24,.65)
        if i==4:
            for j in range(3):
                plate(edge,s*.49,.515,2.7+j*.105,.29,.06,.045,-s*22)
    if i==4:
        for r,y,m in [(.67,.53,dark),(.55,.59,edge),(.47,.64,glass),(.38,.69,neon),(.28,.74,edge),(.2,.79,neon)]:
            ball(m,0,y,2.82,r,.13,r)
    ball(dark,0,0,3.19,.4,.4,.45)
    head=joint('head'+str(i),0,0,3.23,root)
    ball(armor,0,0,3.6,.84,.8,.86)
    plate(dark,0,-.31,3.57,.56,.19,.38,0,.69)
    for k in range(3):plate(neon if k==2 else rim,0,-.415,3.47+k*.086,.23+k*.042,.041,.029)
    plate(armor,0,.11,3.45,.68,.52,.49,0,.58)
    plate(glass,0,.316,3.6,.79,.25,.385,0,.68)
    plate(armor,0,.417,3.42,.36,.175,.32,0,.32)
    for s in [-1,1]:
        blade(armor,s*.095,.491,3.82,.18,.43,-s*16)
        plate(armor,s*.21,.37,3.812,.45,.225,.205,-s*30,.67)
        plate(neon,s*.168,.451,3.622,.279,.04,.062,-s*24,.76)
        blade(armor,s*.28,.369,3.467,.151,.385,-s*20)
        plate(edge,s*.24,.484,3.72,.405,.041,.035,-s*28)
        if i==0:
            blade(armor,s*.36,-.09,3.897,.212,.707,s*157)
            blade(glass,s*.365,.003,3.921,.115,.51,s*157)
            for j in range(3): blade(armor,s*(.49-j*.043),-.18,3.76-j*.132,.17,.48,s*105)
        if i==4:
            crest(edge,[(s*x,y,z,r) for x,y,z,r in [(.27,.09,3.76,.145),(.51,.12,3.88,.116),(.66,.14,4.01,.082),(.51,.21,4.24,.003)]])
            blade(armor,s*.423,-.14,3.69,.17,.62,s*122)
            for j in range(3):plate(rim,s*.09,.511,3.42+j*.041,.096,.028,.019,-s*20)
        if i==3:
            crest(edge,[(s*x,.516,z,r) for x,z,r in [(0,3.808,.088),(.24,3.84,.087),(.46,3.938,.06),(.59,4.16,.003)]])
            for j in range(3):
                plate(armor,s*(.39+j*.04),0,3.62-j*.12,.153,.62,.171,-s*19)
                plate(edge,s*(.39+j*.04),0,3.56-j*.12,.164,.63,.025,-s*19)
    for s in [-1,1]:
        part=head
        ball(edge,s*.415,0,3.594,.17,.38,.39)
        ball(neon,s*.5,0,3.594,.036,.21,.21)
        t=str(i)+('L' if s<0 else 'R')
        x=s*.675*size
        arm=joint('arm'+t,x,0,2.98,root)
        ball(dark,x,0,2.95,.52*size,.51,.52)
        plate(armor,x,0,3,.56*size,.69,.34,-s*14,1.22)
        plate(armor,x+s*.145*size,0,3.11,.49*size,.71,.17,-s*18,1.28)
        plate(edge,x+s*.145*size,-.356,3.108,.39*size,.026,.052,-s*18)
        plate(dark,x+s*.21*size,0,2.86,.239*size,.51,.30,s*13,.69)
        plate(neon,x+s*.312*size,0,2.879,.036,.315,.062,s*13)
        if i==3:
            for j in range(3):
                xx=x+s*(.15+.07*j)
                plate(armor,xx,0,3.15-.15*j,.59,.79,.19,-s*22)
                plate(edge,xx,0,3.09-.15*j,.61,.805,.039,-s*22)
        if i==4:
            ball(armor,x,0,3,.99,.95,.79)
            for j in range(3):
                blade(armor,x+s*(.22+j*.135),0,3.32-j*.091,.25,.6,s*(151-j*17))
                plate(armor,x+s*(.18+j*.105),.26,3.04-j*.151,.46,.573,.303,-s*31,.55)
            plate(edge,x,0,3.21,.186,.73,.14)
            plate(armor,x+s*.303,0,3.01,.305,.79,.423)
        plate(edge,x,.352,2.99,.48*size,.055,.088,s*14)
        plate(neon,x,.386,3.018,.29*size,.03,.029,s*14)
        if i in (0,2):
            ball(armor,x+s*.107,0,3.078,.781,.82,.465)
            for layer in range(2):
                plate(armor,x+s*(.305+layer*.07),.056,3.04-layer*.117,.312,.69,.291,-s*39,.3)
            plate(dark,x+s*.146,.391,3.072,.315,.067,.124,-s*26)
            plate(neon,x+s*.146,.432,3.072,.248,.025,.039,-s*26)
            ball(rim,x+s*.34,.33,2.89,.133,.107,.133)
        for j in range(3):
            plate(edge if j==0 else armor,x+s*(.1+j*.073),.245,2.989-j*.089,.36,.24,.167,-s*29,.59)
        plate(dark,x,0,2.6,.288*size,.37,.52)
        plate(rim,x,.156,2.634,.19,.076,.35)
        ball(dark,x,0,2.33,.37,.37,.37)
        fore=joint('fore'+t,x,0,2.33,root)
        plate(armor,x,0,2.035,.436*size,.46,.535,0,.8)
        plate(edge,x,.221,2.049,.274*size,.071,.38,0,.37)
        plate(neon,x,.265,2.094,.048,.035,.237)
        plate(dark,x,0,1.643,.378*size,.398,.309)
        for j in [-1,0,1]:plate(rim,x+j*.102*size,.189,1.638,.088*size,.102,.203)
        if i==0:
            for mat,y,r in [(edge,.05,.123),(neon,.085,.091)]:
                crest(mat,[(x+s*dx,y,z,w) for dx,z,w in [(.18,2.2,r),(.35,1.87,r),(.43,1.44,r*.69),(.39,.78,.003)]])
        if i==4:
            plate(armor,x,0,1.907,.73,.76,.779,0,.84)
            for j in range(4):
                plate(dark,x+s*(.26-j*.155),.247,1.54,.156,.415,.4)
                plate(neon,x+s*(.26-j*.155),.462,1.57,.077,.028,.164)
            for j in range(3):plate(neon,x,.392,1.925+j*.11,.44,.037,.044,s*12)
        for n in range(3):
            plate(rim,x,.195,1.785+n*.051,.36*size,.032,.019)
        if i==3 and s==1:
            plate(dark,x,.28,1.65,.09,.38,.1)
            plate(edge,x,.48,1.65,.29,.16,.25)
            crest(neon,[(x,.49,1.65,.071),(x+.72,.69,.97,.064),(x+1.32,.88,.15,.003)])
        x=s*.245*size
        thigh=joint('leg'+t,x,0,1.91,root)
        plate(dark,x,0,1.54,.408*size,.42,.8)
        plate(armor,x,.098,1.576,.452*size,.42,.622,0,.68)
        plate(edge,x,.304,1.649,.093,.04,.357)
        plate(armor,x+s*.175*size,.03,1.79,.188,.54,.372,-s*19,.67)
        if i==3:
            for j in range(4):
                xx=x+s*(.172+j*.062)
                plate(armor,xx,.134,1.89-j*.177,.42,.623,.233,s*17,1.12)
                plate(edge,xx,.141,1.815-j*.177,.446,.63,.034,s*17)
        if i==4:plate(armor,x+s*.18,.16,1.57,.42,.432,.64,-s*18,.6)
        shin=joint('shin'+t,x,0,1.083,root)
        for j in range(3):
            plate(edge,x,.236,.482+j*.089,.271,.087,.044,-s*13)
        ball(dark,x,0,1.08,.433,.486,.45)
        plate(edge,x,.219,1.102,.31,.18,.325,0,.6)
        plate(armor,x,0,.65,.463*size,.521,.734,0,.636)
        plate(dark,x,.263,.68,.196,.073,.512,0,.51)
        plate(neon,x,.304,.732,.044,.043,.28)
        blade(armor,x,.326,1.04,.36,.581,180)
        for j in range(2):plate(armor,x+s*.205*size,.094,.799-j*.24,.18,.46,.37,s*15,.51)
        for k in range(3):
            plate(rim,x,-.27,.54+k*.108,.182+k*.042,.038,.044)
        for n in range(3):plate(armor,x+(n-1)*.15,.478,.134,.136,.26,.17,0,1.06)
        plate(dark,x,.105,.117,.492*size,.855,.229)
        plate(armor,x,.129,.241,.438*size,.766,.25,0,1.1)
        plate(neon,x,.537,.128,.305*size,.028,.043)
# Bake bevels and batch rigid components per hinge.
b.ops.object.select_all(action='DESELECT')
for o in [obj for obj in b.context.scene.objects if obj.type=='EMPTY']:
    if o.type!='EMPTY':continue
    meshes=[c for c in o.children if c.type=='MESH']
    if not meshes:continue
    for c in meshes:c.select_set(True)
    b.context.view_layer.objects.active=meshes[0]
    b.ops.object.convert(target='MESH')
    b.ops.object.join()
    b.ops.object.select_all(action='DESELECT')
if os.getenv('RAID_BLEND'): b.ops.wm.save_as_mainfile(filepath=os.environ['RAID_BLEND'],compress=True)
b.ops.export_scene.gltf(filepath=os.path.abspath('assets/raid.glb'),export_format='GLB')
