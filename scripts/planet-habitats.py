# Run from the project root with blender -b -P scripts/planet-habitats.py
import bpy, math, json
from math import sin,cos,pi
b=bpy.ops
b.wm.read_factory_settings(use_empty=True)
models={}
for theme in ('lunar','neon','solar'):
    pieces=models[theme]={}
    def save(color):
        obj=bpy.context.object
        mesh=obj.data
        mesh.calc_loop_triangles()
        verts,indices=pieces.setdefault(color, [[],[]])
        offset=len(verts)//3
        for v in mesh.vertices:
            x,y,z=obj.matrix_world @ v.co
            verts.extend(round(k*1000) for k in (x,z,-y))
        for t in mesh.loop_triangles:
            indices.extend(i+offset for i in t.vertices)
    def drum(r,z,h,c,x=0,y=0,n=24):
        b.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=(x,y,z))
        save(c)
    def box(x,y,z,w,d,h,a,c):
        b.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=(0,0,a),scale=(w,d,h))
        save(c)
    drum(.47,.05,.10,0)
    drum(.44,.115,.03,2)
    if theme=='lunar':
        drum(.32,.38,.5,1,n=8)
        drum(.33,.48,.09,3,n=8)
        drum(.35,.63,.06,0,n=8)
        drum(.22,.68,.05,1,n=8)
        for i in range(8):
            a=i*pi/4
            box(.35*cos(a),.35*sin(a),.31,.17,.13,.36,a,1)
            box(.435*cos(a),.435*sin(a),.34,.014,.08,.07,a,2)
        for x in [-.14,.14]:
            drum(.012,.82,.29,0,x,n=6)
            drum(.02,.97,.04,2,x,n=6)
    elif theme=='neon':
        for i in range(3):
            a=i*2*pi/3
            x,y=.2*cos(a),.2*sin(a)
            h=.68+.22*i
            drum(.19,h/2+.13,h,3,x,y,6)
            for j in range(5):
                drum(.202,.14+j*h/4,.038,1,x,y,6)
                drum(.204,.164+j*h/4,.012,2 if j%2 else 4,x,y,6)
            drum(.16,h+.18,.065,0,x,y,6)
            drum(.012,h+.30,.21,2,x,y,6)
    else:
        for i in range(3):
            r=.43-.07*i
            z=.15+.19*i
            drum(r,z,.05,1)
            drum(r-.014,z+.04,.036,4)
            drum(r-.08,z+.118,.12,3)
            for j in range(9):
                a=2*pi*j/9+i*.26
                drum(.015,z+.1,.19,1,(r-.065)*cos(a),(r-.065)*sin(a),6)
        b.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.24,location=(0,0,.68))
        save(3)
        drum(.26,.70,.04,1)
        drum(.085,.92,.025,2)
with open('planet-habitats.json','w') as f:json.dump(models,f,separators=(',',':'))
