"""blender -b -t 2 --python-exit-code 1 -P scripts/blender-orbit.py"""
import bpy as b
from pathlib import Path
from math import sin, cos, tau

out = Path(__file__).resolve().parents[1] / "assets"
ops = b.ops
ops.wm.read_factory_settings(use_empty=True)
for name, sides, palette in [
    ("lunar", 12, "292837 e8dfcd ffb332 22334e d68936"),
    ("neon", 6, "17182c 484068 00ffff 145a87 ff169e"),
    ("solar", 16, "226264 fff4db ffcc43 169ba8 86cb31"),
]:
    mats = []
    for i, color in enumerate(palette.split()):
        mat = b.data.materials.new(f"{name}_{i}")
        mat.use_nodes = True
        p = mat.node_tree.nodes.get("Principled BSDF").inputs
        rgba = [float(int(color[k:k+2],16)/255)**2.2 for k in (0,2,4)] + [1]
        p["Base Color"].default_value = rgba
        p["Metallic"].default_value = .58 if i in (0,1) else .18
        p["Roughness"].default_value = .18 if i == 3 else .35
        if i in (2,4):
            p["Emission Color"].default_value = rgba
            p["Emission Strength"].default_value = .9 if i == 2 else .35
        mats.append(mat)

    def shell(z,h,r,t,slot,x=0,y=0,n=sides):
        ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=t,depth=h,location=(x,y,z+h/2))
        obj = b.context.object
        obj.data.materials.append(mats[slot])
        bevel = obj.modifiers.new("Edge highlights","BEVEL")
        bevel.width = min(.009,h*.12,r*.1)
        ops.object.modifier_apply(modifier=bevel.name)

    def save(kind):
        ops.object.select_all(action="SELECT")
        ops.object.join()
        obj = b.context.object
        obj.name = obj.data.name = kind+"_"+name
        ops.object.origin_set(type="ORIGIN_CURSOR")
        ops.export_scene.gltf(filepath=str(out/f"orbit-{kind}-{name}.glb"),export_format="GLB")
        ops.object.delete()

    shell(0,.11,.46,.41,0)
    shell(.11,.04,.41,.41,2)
    for j in range(2):
        z = .15+j*.29
        shell(z,.07,.44,.41,1)
        shell(z+.07,.17,.383,.383,3)
        shell(z+.24,.05,.41,.44,4)
        for k in range(sides):
            a = tau*k/sides
            shell(z+.06,.19,.025,.025,1,.38*cos(a),.38*sin(a),6)
    shell(.73,.11,.44,.29,1)
    shell(.84,.05,.26,.26,0)
    shell(.89,.04,.23,.18,2)
    shell(.93,.16,.022,.012,0)
    shell(1.09,.03,.024,.02,4)
    save("hub")

    shell(0,.33,.21,.14,0)
    shell(.33,.13,.22,.28,2)
    shell(.46,1.28,.28,.28,1)
    shell(1.74,.18,.29,.29,4)
    shell(1.92,.75,.28,.25,1)
    shell(2.67,.21,.25,.22,3)
    shell(2.88,.09,.22,.20,2)
    shell(2.97,.63,.2,.01,1)
    for k in range(3):
        a = tau*k/3
        x,y = .33*cos(a),.33*sin(a)
        for z,h,r,t,i in [(.04,.2,.115,.08,0),(.24,.1,.11,.11,2),(.34,.87,.11,.11,0),(1.21,.42,.11,.005,4)]:
            shell(z,h,r,t,i,x,y,8)
    save("ship")
