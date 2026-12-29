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
dark=material('carbon','10131f',.72,.43)
rim=material('titanium','59617a')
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

def carapace(mat,x,y,z,side,outline,relief):
    # Forged shield with a raised keel, undercut sides and a chamfered rim.
    n=len(outline)
    u=sum(a for a,c in outline)/n
    v=sum(c for a,c in outline)/n
    verts=[]
    for scale,height in [(.84,-.12),(1,0),(.91,.035),(.32,relief)]:
        for a,c in outline:
            verts.append((x+side*(u+(a-u)*scale),-y-height,z+v+(c-v)*scale))
    faces=[tuple(range(n)),tuple(range(3*n,4*n))]
    for k in range(3):
        for j in range(n):
            a=k*n+j;c=k*n+(j+1)%n
            faces.append((a,c,c+n,a+n))
    mesh=b.data.meshes.new('forged');mesh.from_pydata(verts,[],faces)
    import bmesh
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh);bm.free()
    o=b.data.objects.new('mantle',mesh);b.context.collection.objects.link(o)
    bevel=o.modifiers.new('rolled edge','BEVEL')
    bevel.width=.015;bevel.segments=2;bevel.harden_normals=True
    attach(o,mat)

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
        carapace(armor,0,.55,2.88,s,[(.08*size,.19),(.59*size,.34),(.68*size,.17),(.31*size,-.21),(.14*size,-.09)],.128)
        carapace(edge,0,.49,2.55,s,[(.12,.09),(.47*size,.2),(.34*size,-.05),(.07,-.18)],.08)
        for j in range(3):
            carapace(dark if j==1 else armor,0,.425,2.38-j*.139,s,[(.018,.03),(.35,.15),(.22,-.025),(.03,-.098)],.067)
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
        for j in range(12):
            a=j*math.pi/6
            plate(rim,.227*math.sin(a),.726,2.82+.227*math.cos(a),.028,.037,.071,math.degrees(a))
        for r,y,m in [(.55,.60,dark),(.47,.65,edge),(.41,.69,glass),(.33,.74,neon),(.26,.77,edge),(.175,.825,neon)]:
            ball(m,0,y,2.82,r,.13,r)
    ball(dark,0,0,3.19,.4,.4,.45)
    head=joint('head'+str(i),0,0,3.23,root)
    ball(armor,0,0,3.6,.84,.8,.86)
    plate(dark,0,-.31,3.57,.56,.19,.38,0,.69)
    for k in range(3):plate(neon if k==2 else rim,0,-.415,3.47+k*.086,.23+k*.042,.041,.029)
    plate(armor,0,.11,3.45,.68,.52,.49,0,.58)
    plate(glass,0,.316,3.6,.79,.25,.385,0,.68)
    carapace(dark,0,.469,3.47,1,[(-.235,.09),(0,.16),(.235,.09),(.126,-.153),(0,-.23),(-.126,-.153)],.118)
    for j in range(3):
        plate(rim,0,.591,3.44-j*.042,.19-j*.034,.029,.012)
    for s in [-1,1]:
        carapace(armor,0,.517,3.77,s,[(0,.16),(.37,.247),(.453,.115),(.042,-.117)],.098)
        carapace(armor,0,.47,3.44,s,[(.145,.09),(.405,.198),(.32,-.039),(.12,-.196)],.052)
        if i==0: blade(armor,s*.36,-.08,4.013,.196,.88,s*162)
        plate(armor,s*.21,.37,3.812,.45,.225,.205,-s*30,.67)
        plate(neon,s*.179,.528,3.593,.295,.04,.049,-s*24,.76)
        blade(armor,s*.28,.369,3.467,.151,.385,-s*20)
        plate(edge,s*.24,.484,3.72,.405,.041,.035,-s*28)
        if i==0:
            blade(armor,s*.36,-.09,3.897,.212,.707,s*157)
            blade(glass,s*.365,.003,3.921,.115,.51,s*157)
            for j in range(3): blade(armor,s*(.49-j*.043),-.18,3.76-j*.132,.17,.48,s*105)
        if i==4:
            crest(edge,[(s*x,y,z,r) for x,y,z,r in [(.27,.09,3.76,.145),(.51,.12,3.88,.116),(.844,.14,4.14,.142),(.592,.21,4.57,.004)]])
            blade(armor,s*.423,-.14,3.69,.17,.62,s*122)
            for j in range(3):plate(rim,s*.09,.511,3.42+j*.041,.096,.028,.019,-s*20)
        if i==3:
            crest(edge,[(s*x,.516,z,r) for x,z,r in [(0,3.808,.088),(.24,3.84,.087),(.46,3.938,.06),(.8,4.38,.003)]])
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
        heavy=i==4
        w=1.24 if heavy else 1
        ball(armor,x,0,3.025,.79*w,.83,.64)
        for j in range(3):
            outline=[(-.395,.098),(-.084,.356),(.355,.21),(.656,-.267),(.12,-.053),(-.23,-.18)]
            if i==3: outline=[(-.33,.17),(-.04,.325),(.364,.25),(.564,-.07),(.17,-.192),(-.29,-.082)]
            scale=w*(1-j*.185)
            shape=[(a*scale,c*w*.91) for a,c in outline]
            carapace(edge if i==3 else dark,x+s*.096*j,.38-j*.054,3.006-j*.174,s,shape,.113)
            carapace(armor,x+s*.096*j,.397-j*.054,3.055-j*.174,s,shape,.128)
        for j in range(3):
            plate(rim,x+s*(.12+j*.082),.469,2.934-j*.15,.26,.028,.029,s*14)
            plate(neon,x+s*(.055+j*.09),.543,3.112-j*.034,.045,.022,.091,s*23)
        if heavy:
            for j in range(3):
                blade(armor,x+s*(.173+j*.148),0,3.37-j*.108,.223,.78,s*(148-j*17))
        for k in [-1,1]:
            plate(rim,x+s*.14,k*.148,2.595,.091,.108,.41,-s*9)
        plate(dark,x,0,2.6,.288*size,.37,.52)
        plate(rim,x,.156,2.634,.19,.076,.35)
        ball(dark,x,0,2.33,.37,.37,.37)
        fore=joint('fore'+t,x,0,2.33,root)
        plate(armor,x,0,2.035,.436*size,.46,.535,0,.8)
        plate(edge,x,.221,2.049,.274*size,.071,.38,0,.37)
        plate(neon,x,.265,2.094,.048,.035,.237)
        plate(dark,x,0,1.643,.378*size,.398,.309)
        for j in [-1,0,1]:plate(rim,x+j*.102*size,.189,1.638,.088*size,.102,.203)
        for k in range(2):
            carapace(armor,x,.316 if not heavy else .416,2.043-k*.195,s,
                [(-.201,.10),(.21,.26),(.40,.401),(.31,-.098),(.021,-.253),(-.178,-.103)],.096)
        for j in range(4):
            for k in range(2):
                plate(dark,x+(j-1.5)*.106*size,.224+k*.021,1.697-.109*k,.098*size,.136,.093)
        if i==0:
            for mat,y,r in [(edge,.05,.123),(neon,.085,.091)]:
                crest(mat,[(x+s*dx,y,z,w) for dx,z,w in [(.18,2.2,r),(.35,1.87,r),(.43,1.44,r*.69),(.39,.78,.003)]])
        if i==4:
            plate(armor,x,0,1.907,.73,.76,.779,0,.84)
            for j in range(3):
                carapace(armor,x,.534,2.107-j*.15,s,[(-.266,.055),(.209,.186),(.412,.23),(.322,-.025),(-.201,-.115)],.092)
            for j in range(4):
                plate(rim,x+s*(.26-j*.155),.447,1.54,.15,.12,.256,0,.83)
                plate(dark,x+s*(.26-j*.155),.497,1.54,.121,.067,.221,0,.83)
            for j in range(4):
                plate(dark,x+s*(.26-j*.155),.247,1.54,.156,.415,.4)
                plate(neon,x+s*(.26-j*.155),.536,1.57,.045,.017,.098)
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
        for j in range(2):
            plate(rim,x+s*(.057+j*.074),.421,1.677,.024,.022,.111,-s*26)
        if i==4:plate(armor,x+s*.18,.16,1.57,.42,.432,.64,-s*18,.6)
        if i!=3:
            carapace(armor,x,.292,1.59,s,[(-.15,.13),(.12,.29),(.329,.29),(.204,-.25),(-.061,-.31)],.119)
        shin=joint('shin'+t,x,0,1.083,root)
        for j in range(3):
            plate(edge,x,.236,.482+j*.089,.271,.087,.044,-s*13)
        ball(dark,x,0,1.08,.433,.486,.45)
        plate(edge,x,.219,1.102,.31,.18,.325,0,.6)
        for j in range(3):
            plate(rim,x+s*.17,.327,.588+j*.071,.148,.042,.027,-s*28)
        plate(armor,x,0,.65,.463*size,.521,.734,0,.636)
        plate(dark,x,.263,.68,.196,.073,.512,0,.51)
        plate(neon,x,.304,.732,.044,.043,.28)
        carapace(armor,x,.30,.70,s,[(-.175,.34),(.20,.33),(.31,.16),(.058,-.43),(-.115,-.25)],.122)
        carapace(edge,x,.34,1.056,s,[(-.145,.09),(.199,.257),(.225,.015),(.012,-.242),(-.161,-.062)],.117)
        plate(neon,x,.468,1.062,.044,.023,.15,s*19)
        for j in range(2):plate(armor,x+s*.205*size,.094,.799-j*.24,.18,.46,.37,s*15,.51)
        for k in range(3):
            plate(rim,x,-.27,.54+k*.108,.182+k*.042,.038,.044)
        for n in range(3):plate(armor,x+(n-1)*.15,.478,.134,.136,.26,.17,0,1.06)
        plate(dark,x,.105,.117,.492*size,.855,.229)
        carapace(armor,x,.469,.261,s,[(-.206,.11),(.075,.19),(.257,.103),(.174,-.074),(-.144,-.09)],.089)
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
