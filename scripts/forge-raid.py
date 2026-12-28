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
for i,(name,col,trim,light) in enumerate([
 ('vanguard','d4e2ff','39638d','00dcff'),('sentinel','262e44','fc8727','ff7104'),
 ('reaper','28283a','81052e','ff002b'),('aurora','9571dd','ff9bdd','ff30ee'),('magnus','45516a','e0a555','00ffef')]):
    armor=material(name+' alloy',col,.58,.24)
    edge=material(name+' trim',trim,.65,.25)
    neon=material(name+' plasma',light,0,.24,True)
    size=[1,.84,.96,.83,1.37][i]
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
        if i in (0,3):
            for a,h in ([(37,1.89),(52,1.31)] if i==0 else [(142,1.68),(106,1.17),(37,1.95)]):
                x=s*(.34+math.sin(math.radians(a))*h*.5);z=2.76-math.cos(math.radians(a))*h*.5
                blade(armor,x,-.54,z,.31,h,s*a)
                blade(neon,x,-.451,z,.085,h*.94,s*a)
    ball(dark,0,0,3.19,.4,.4,.45)
    head=joint('head'+str(i),0,0,3.23,root)
    ball(armor,0,0,3.6,.84,.8,.86)
    plate(dark,0,-.31,3.57,.56,.19,.38,0,.69)
    for k in range(3):plate(neon if k==2 else rim,0,-.415,3.47+k*.086,.23+k*.042,.041,.029)
    plate(armor,0,.11,3.45,.68,.52,.49,0,.58)
    if i==1:
        ball(glass,0,.19,3.62,.88,.59,.54)
        for j in range(-6,7):
            for k in range([2,3,5,3,2,4,6][abs(j)]):
                plate(neon,j*.056,.491-.12*(j/6)**2,3.535+k*.036,.036,.032,.028)
        plate(neon,0,0,3.99,.054,.39,.085)
    else:
        plate(glass,0,.295,3.61,.77,.25,.36,0,.75)
        for s in [-1,1]:
            plate(armor,s*.235,.36,3.824,.435,.21,.22,-s*28,.69)
            plate(edge,s*.298,.328,3.443,.136,.17,.41,s*28,.77)
            if i!=2:plate(neon,s*.176,.434,3.62,.23 if i==4 else .29,.042,.067,-s*22,.72)
            if i==3:blade(edge,s*.543,0,3.838,.238,.814,s*126)
            if i in (0,2):
                # Swept ear vanes with a recessed plasma stripe.
                blade(armor,s*.473,-.052,3.858,.211,.803,s*147)
                blade(neon,s*.47,.023,3.86,.051,.688,s*147)
                plate(armor,s*.254,.293,3.485,.137,.255,.344,s*23,.44)
                for n in range(3):
                    plate(rim,s*.132,.429,3.39+n*.041,.087,.027,.017,-s*18)
                blade(armor,s*.368,-.245,3.798,.143,.625,s*128)
        if i==2:
            ball(edge,0,.42,3.62,.308,.13,.308);ball(neon,0,.481,3.62,.196,.1,.196)
        if i==3:blade(armor,0,.421,3.89,.37,.61,180)
        plate(armor,0,.373,3.362,.33,.14,.21,0,.62)
        plate(neon,0,.454,3.36,.123,.03,.025)
    for s in [-1,1]:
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
        if i==4:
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
        plate(dark,x,0,2.6,.288*size,.37,.52)
        plate(rim,x,.156,2.634,.19,.076,.35)
        ball(dark,x,0,2.33,.37,.37,.37)
        fore=joint('fore'+t,x,0,2.33,root)
        plate(armor,x,0,2.035,.436*size,.46,.535,0,.8)
        plate(edge,x,.221,2.049,.274*size,.071,.38,0,.37)
        plate(neon,x,.265,2.094,.048,.035,.237)
        plate(dark,x,0,1.643,.378*size,.398,.309)
        for j in [-1,0,1]:plate(rim,x+j*.102*size,.189,1.638,.088*size,.102,.203)
        if i==2: blade(neon,x+s*.268,.067,1.53,.16,1.225,s*9)
        x=s*.245*size
        thigh=joint('leg'+t,x,0,1.91,root)
        plate(dark,x,0,1.54,.408*size,.42,.8)
        plate(armor,x,.098,1.576,.452*size,.42,.622,0,.68)
        plate(edge,x,.304,1.649,.093,.04,.357)
        plate(armor,x+s*.175*size,.03,1.79,.188,.54,.372,-s*19,.67)
        shin=joint('shin'+t,x,0,1.083,root)
        ball(dark,x,0,1.08,.433,.486,.45)
        plate(edge,x,.219,1.102,.31,.18,.325,0,.6)
        plate(armor,x,0,.65,.463*size,.521,.734,0,.636)
        plate(dark,x,.263,.68,.196,.073,.512,0,.51)
        plate(neon,x,.304,.732,.044,.043,.28)
        for k in range(3):
            plate(rim,x,-.27,.54+k*.108,.182+k*.042,.038,.044)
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
