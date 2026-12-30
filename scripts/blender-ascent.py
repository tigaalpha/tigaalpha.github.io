"""Run blender -b -t 2 -P scripts/blender-ascent.py from the project root."""
import bpy as b
import math
import os
from mathutils import Vector, noise, Matrix

b.ops.wm.read_factory_settings(use_empty=True)
s = b.context.scene
s.render.engine = 'CYCLES'
s.cycles.samples = 8
s.cycles.max_bounces = 2
s.cycles.use_denoising = False
s.render.film_transparent = True
s.render.image_settings.file_format = 'WEBP'
s.render.image_settings.quality = 95
s.render.image_settings.color_mode = 'RGBA'
s.world = b.data.worlds.new('Space')
s.world.color = (.16,.21,.32)
b.ops.object.camera_add(location=(0,0,20))
s.camera = b.context.object
s.camera.data.type = 'ORTHO'
for pos, power, color in [((4,6,5),1100,(1,.84,.66)),((-4,-5,1),950,(.22,.53,1)),((-3,3,-2),1300,(.5,.8,1))]:
    b.ops.object.light_add(type='AREA',location=pos)
    lamp = b.context.object
    lamp.data.energy = power
    lamp.data.size = 4
    lamp.data.color = color
    lamp.rotation_euler = Vector(pos).to_track_quat('Z','Y').to_euler()

def render(name,w,h,scale):
    s.camera.data.ortho_scale = scale
    s.render.resolution_x, s.render.resolution_y = w,h
    s.render.filepath = os.path.abspath('assets/ascent-'+name+'.webp')
    b.ops.render.render(write_still=True)

def mat(name,rgb,metal=.55,rough=.32):
    m=b.data.materials.new(name)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*rgb,1)
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    return m

ice=mat('Ceramic',(.78,.84,.95))
gun=mat('Titanium',(.09,.13,.2))
dark=mat('Carbon',(.012,.025,.05))
red=mat('Rescue orange',(.98,.11,.015))
glass=mat('Canopy',(.01,.17,.29),.68,.14)
light=mat('Plasma',(0,.65,1))
p=light.node_tree.nodes.get('Principled BSDF')
p.inputs['Emission Color'].default_value=(.02,.72,1,1)
p.inputs['Emission Strength'].default_value=5

def finish(o,m):
    o.data.materials.append(m)
    bevel=o.modifiers.new('Machined edge','BEVEL')
    bevel.width=.035
    bevel.segments=3

def tube(a,c,y,z,r,t,m):
    b.ops.mesh.primitive_cone_add(vertices=40,radius1=r,radius2=t,depth=c-a,
        location=((a+c)/2,y,z),rotation=(0,math.pi/2,0))
    finish(b.context.object,m)

def plate(points,z,m):
    mesh=b.data.meshes.new('Panel')
    n=len(points)
    mesh.from_pydata([(x,y,h) for h in (z-.16,z) for x,y in points],[],
        [list(reversed(range(n))),list(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
    o=b.data.objects.new('Wing',mesh)
    s.collection.objects.link(o)
    finish(o,m)

for side in [-1,1]:
    def wing(coords,z,m):
        plate([(x,y*side) for x,y in coords[::side]],z,m)
    wing([(-3.2,0),(2.6,.4),(-2.8,3.1),(-3.8,3)],0,gun)
    wing([(-2.9,.4),(2,.45),(-2.86,2.92),(-3.45,2.92)],.09,ice)
    wing([(-3.45,2.62),(-2.25,2.62),(-2.77,2.9),(-3.45,2.9)],.13,red)
    wing([(-2,.65),(.7,.65),(-2.6,2.3)],.16,gun)
    for a,c,r,t,m in [(-4.35,-3.7,.41,.29,gun),(-3.74,-3.58,.36,.36,light),(-3.58,-2.6,.42,.5,dark),(-2.6,-2.34,.51,.5,red),(-2.34,-.5,.5,.41,ice),(-.5,.78,.41,.04,gun)]:
        tube(a,c,side*1.02,.24,r,t,m)
    for i in range(5):
        tube(-2.26+i*.18,-2.18+i*.18,side*1.02,.72,.095,.095,dark)
    tube(-3.95,-2.16,side*2.91,.08,.115,.06,gun)
    tube(-2.2,-2,side*2.91,.08,.06,.02,light)
tube(-4,-3,0,0,.58,.45,gun)
tube(-3.1,1.5,0,0,.71,.66,ice)
tube(1.5,4.34,0,0,.66,.07,ice)
for x,m in [(-3.4,light),(-3,dark),(-2.7,red),(-1.26,gun),(-.98,gun)]:
    tube(x,x+.13,0,0,.725,.725,m)
for x,z,r,m in [(1.19,.48,.56,dark),(1.24,.56,.47,glass)]:
    b.ops.mesh.primitive_uv_sphere_add(location=(x,0,z))
    o=b.context.object
    o.scale=(1.25,r,r*.9)
    o.data.materials.append(m)
tube(-3.56,-.94,0,.69,.18,.06,gun)
tube(-2.9,-1.2,0,.84,.05,.035,light)
for o in s.objects:
    if o.type=='MESH':
        o.location.rotate(Matrix.Rotation(.53,3,'X'))
        o.rotation_euler.rotate(Matrix.Rotation(.53,3,'X'))
render('ship',640,416,9)
for o in list(s.objects):
    if o.type=='MESH':
        b.data.objects.remove(o,do_unlink=True)

stone=mat('Basalt',(.21,.17,.15),.08,.84)
nodes=stone.node_tree.nodes
links=stone.node_tree.links
tex=nodes.new('ShaderNodeTexNoise')
tex.inputs['Scale'].default_value=24
tex.inputs['Detail'].default_value=7
bump=nodes.new('ShaderNodeBump')
bump.inputs['Distance'].default_value=.12
links.new(tex.outputs[0],bump.inputs['Height'])
links.new(bump.outputs[0],nodes.get('Principled BSDF').inputs['Normal'])
for i in range(4):
    b.ops.mesh.primitive_ico_sphere_add(subdivisions=6,location=((i%2-.5)*3,(i//2-.5)*3,0))
    o=b.context.object
    o.data.materials.append(stone)
    for v in o.data.vertices:
        q=v.co*1.7+Vector((i*7,4,1))
        v.co*=.93+.36*noise.fractal(q, .78,2,6)
render('rocks',512,512,6)

for o in list(s.objects):
    if o.type=='MESH':
        b.data.objects.remove(o,do_unlink=True)
b.ops.mesh.primitive_uv_sphere_add(segments=384,ring_count=192,radius=10,location=(0,-10.9,0))
b.ops.object.shade_smooth()
earth=mat('Atmosphere',(.02,.08,.3),.04,.55)
b.context.object.data.materials.append(earth)
nodes=earth.node_tree.nodes
links=earth.node_tree.links
p=nodes.get('Principled BSDF')
cloud=nodes.new('ShaderNodeTexNoise')
cloud.inputs['Scale'].default_value=26
cloud.inputs['Detail'].default_value=10
cloud.inputs['Roughness'].default_value=.65
cloud.inputs['Distortion'].default_value=.38
def ramp(source,stops):
    r=nodes.new('ShaderNodeValToRGB')
    a=r.color_ramp.elements
    a.remove(a[1])
    for i,(at,c) in enumerate(stops):
        e=a.new(at) if i else a[0]
        e.position=at
        e.color=(*c,1)
    links.new(source,r.inputs[0])
    return r.outputs[0]
sea=ramp(cloud.outputs[0],[(.33,(.004,.018,.08)),(.49,(.015,.09,.25)),(.56,(.25,.35,.54)),(.65,(.8,.82,.88))])
links.new(sea,p.inputs['Base Color'])
rim=ramp(nodes.new('ShaderNodeLayerWeight').outputs['Facing'],[(.53,(0,.005,.03)),(.81,(.03,.22,.8)),(.98,(.6,1,2))])
links.new(rim,p.inputs['Emission Color'])
p.inputs['Emission Strength'].default_value=1.6
s.camera.location.y=-2.05
s.cycles.samples=3
render('earth',1600,520,10)
