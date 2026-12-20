"""From repo root: blender -b -t 2 -P scripts/blender-redline.py
Export small indexed mesh buffers. Blender Z up becomes Y up, except for the portal in XY.
Materials, animation and placement are supplied by the host scene.
"""
import bpy as b, bmesh, math, random, struct, base64, json
from math import sin, cos, pi
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
out={}
def box(x,y,z,w,d,h,bevel=.025,angle=0):
    b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
    obj=b.context.object
    obj.dimensions=(w,d,h)
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    obj.rotation_euler.z=angle
    if bevel:
        m=obj.modifiers.new("Edge highlights","BEVEL")
        m.width=bevel
        m.segments=1
        b.ops.object.modifier_apply(modifier=m.name)
def lathe(profile,n=16):
    bm=bmesh.new()
    for j,(r,h) in enumerate(profile):
        ring=[bm.verts.new((r*cos(i*2*pi/n),r*sin(i*2*pi/n),h)) for i in range(n)]
        if j:
            for i in range(n):bm.faces.new((prev[i-1],prev[i],ring[i],ring[i-1]))
        else:bm.faces.new(ring[::-1])
        prev=ring
    bm.faces.new(prev)
    mesh=b.data.meshes.new("turned")
    bm.to_mesh(mesh);bm.free()
    obj=b.data.objects.new("turned",mesh);b.context.collection.objects.link(obj)
def export(name,portal=False):
    b.context.view_layer.update()
    verts={};idx=[]
    for ob in b.context.scene.objects:
        ob.data.calc_loop_triangles()
        for tri in ob.data.loop_triangles:
            for ix in tri.vertices:
                x,y,z=ob.matrix_world@ob.data.vertices[ix].co
                v=(x,y,z) if portal else (x,z,-y)
                key=tuple(round(f*12000) for f in v)
                idx.append(verts.setdefault(key,len(verts)))
    binary=struct.pack('<H',len(verts))+b''.join(struct.pack('<hhh',*v) for v in verts)+struct.pack('<%dH'%len(idx),*idx)
    out[name]=base64.b64encode(binary).decode()
    print(name,len(verts),len(idx)//3)
    for ob in list(b.context.scene.objects):b.data.objects.remove(ob,do_unlink=True)
# Segmented pressure ring with bolted radial clamps and a continuous inner rail.
b.ops.mesh.primitive_torus_add(major_radius=1,minor_radius=.016,major_segments=72,minor_segments=8)
for i in range(24):
    a=i*pi/12
    box(cos(a),sin(a),0,.060 if i%3 else .10,.237,.062,.011,a)
    if i%3==0:box(1.03*cos(a),1.03*sin(a),.032,.091,.083,.064,.012,a)
export("portal",True)
# Hexagonal power cell with suspended bands and a double cut crown.
lathe([(.14,-1),(.6,-.45),(.58,-.32),(.51,-.29),(.57,.35),(.64,.39),(.61,.55),(.29,.93),(.19,1)],8)
for i in range(6):
    a=i*pi/3
    box(.69*cos(a),.69*sin(a),0,.13,.25,.7,.045,a)
export("cell")
# Twin impellers with a bevelled fuselage, stabiliser blades and rear struts.
box(0,0,.03,.82,1.25,.59,.18)
box(0,-.42,.19,.58,.56,.33,.11)
for k in [-1,1]:
    box(.67*k,.07,.04,.85,.24,.14,.035)
    b.ops.mesh.primitive_torus_add(location=(k*.91,.09,.12),major_radius=.4,minor_radius=.082,major_segments=20,minor_segments=6)
    for a in [0,pi/2]:box(k*.91,.09,.12,.76,.075,.04,0,a)
    box(.29*k,.54,.31,.086,.45,.45,.034)
export("drone")
lathe([(.83,-.5),(.99,-.45),(.99,-.34),(.83,-.31),(.71,-.23),(.64,.21),(.83,.27),(.83,.32),(.72,.35),(.72,.46),(.64,.5)],16)
for i in range(8):
    a=i*pi/4
    box(.69*cos(a),.69*sin(a),0,.19,.16,.65,.04,a)
export("tower")
lathe([(.82,-.5),(1,-.47),(1,-.42),(.94,-.41),(.94,.34),(.99,.37),(.99,.39),(.94,.41),(.94,.49),(.87,.5)],24)
for i in range(4):
    a=i*pi/2
    box(.94*cos(a),.94*sin(a),-.2,.21,.1,.48,.025,a)
export("booster")
box(0,0,0,1,1,1,.095)
export("panel")
random.seed(962)
b.ops.mesh.primitive_ico_sphere_add(subdivisions=2)
for v in b.context.object.data.vertices:
    v.co*=random.uniform(.77,1.12)
    v.co.z=min(.77,v.co.z)
    v.co.y*=.84
export("rock")
open("redline-meshes.json","w").write(json.dumps(out,indent=2)+"\n")
