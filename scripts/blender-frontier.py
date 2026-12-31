"""Run from project root with blender -b -t 2 -P scripts/blender-frontier.py."""
import bpy as b
from mathutils import Vector, noise
from math import sin, cos, pi, exp
import os, random
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=4
s.cycles.max_bounces=1
s.cycles.use_denoising=False
s.render.film_transparent=True
s.render.resolution_x,s.render.resolution_y=2048,512
s.render.image_settings.file_format='WEBP'
s.render.image_settings.color_mode='RGBA'
s.render.image_settings.quality=93
s.world=b.data.worlds.new('Bounce')
s.world.color=(.24,.28,.39)
b.ops.object.camera_add(location=(0,-14,3.8))
s.camera=b.context.object
s.camera.rotation_euler=(1.42,0,0)
s.camera.data.type='ORTHO'
s.camera.data.ortho_scale=20
b.ops.object.light_add(type='SUN')
sun=b.context.object
sun.rotation_euler=Vector((6,-1,2)).to_track_quat('Z','Y').to_euler()
sun.data.energy=6
sun.data.angle=.055
for mars in [False,True]:
    random.seed(251+mars)
    sun.data.color=(1,.57,.32) if mars else (1,.96,.87)
    s.world.color=(.5,.24,.17) if mars else (.24,.28,.39)
    for row in range(3):
        verts=[]
        faces=[]
        n=420
        for j in range(91):
            for i in range(n+1):
                x=(i/n-.5)*20.1
                y=j/12-4
                q=Vector((x*.55,y*.66,row*7+mars*36))
                f=noise.fractal(q,.85,2,6)
                height=(1.22-row*.36)*exp(-y*y*.43)
                z=height*(1+f*.89)+.09*f
                if mars:
                    z=min(z*1.5,height*(1+.28*sin(x*1.8+row)))+.075*f
                verts.append((x,y+6-row*4,z-.13*row))
                if i and j:
                    a=len(verts)-1
                    faces.append((a-n-2,a-n-1,a,a-1))
        mesh=b.data.meshes.new('Ridge')
        mesh.from_pydata(verts,[],faces)
        o=b.data.objects.new('Ridge',mesh)
        s.collection.objects.link(o)
        m=b.data.materials.new('Regolith')
        m.use_nodes=True
        p=m.node_tree.nodes.get('Principled BSDF')
        color=(.42,.135,.059) if mars else (.22,.24,.3)
        p.inputs['Base Color'].default_value=(*color,1)
        p.inputs['Emission Color'].default_value=(*color,1)
        p.inputs['Emission Strength'].default_value=(2-row)*.24
        mesh.materials.append(m)
    s.render.filepath=os.path.abspath('assets/ridge-'+('mars' if mars else 'moon')+'.webp')
    b.ops.render.render(write_still=True)
    for o in list(s.objects):
        if o.type=='MESH': b.data.objects.remove(o,do_unlink=True)
