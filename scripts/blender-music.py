"""Run blender -b -t 2 -P scripts/blender-music.py in the project root.
Original models for MusicWorld. Positive Y is forward. The fourth vertex
component is a palette index so the renderer can tint the same mesh in one draw.
"""
import base64
import json
import struct

import bmesh
import bpy
from math import sin, cos, tau

bpy.ops.wm.read_factory_settings(use_empty=True)
models = {}
parts = []
# Palette: ivory, carbon, gold, glass, lights, paint, crystal, shadow.
def solid(vertices, faces, color, bevel=0):
    bm = bmesh.new()
    v = [bm.verts.new(p) for p in vertices]
    for indices in faces:
        bm.faces.new([v[i] for i in indices])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], affect='EDGES', offset=bevel,
                        segments=1, clamp_overlap=True)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    parts.append((bm, color))

def loft(profile, color, n=8, x=0, vertical=False):
    pts, faces = [], []
    for j, (y, z, w, h) in enumerate(profile):
        for i in range(n):
            a = tau * (i+.5)/n
            q = (x + w*cos(a), y, z + h*sin(a))
            pts.append((q[0], q[2], q[1]) if vertical else q)
            if j > 0:
                p = n*j+i
                r = n*j+(i+1)%n
                faces.append([p-n, r-n, r, p])
    faces.extend([list(range(n)), list(range(len(pts)-n,len(pts)))])
    solid(pts,faces,color)

def blade(outline, thickness, color, bevel=.01, axis=2):
    n = len(outline)
    pts=[]
    for sign in (-.5,.5):
        for p in outline:
            a=list(p)
            a[axis]+=thickness*sign
            pts.append(a)
    faces=[list(range(n)),list(range(n,n*2))]
    for i in range(n):
        j=(i+1)%n
        faces.append([i,j,j+n,i+n])
    solid(pts,faces,color,bevel)

def export(name):
    vertices,indices={},[]
    for bm,color in parts:
        for face in bm.faces:
            for vertex in face.verts:
                x,y,z=vertex.co
                key=tuple(round(i*10000) for i in (x,z,-y))+(color,)
                indices.append(vertices.setdefault(key,len(vertices)))
        bm.free()
    packed=struct.pack('<H',len(vertices))
    packed+=b''.join(struct.pack('<hhhH',*v) for v in vertices)
    packed+=struct.pack('<%dH'%len(indices),*indices)
    models[name]=base64.b64encode(packed).decode()
    print(name, len(indices)//3, 'triangles')
    parts.clear()

# Swept gull wings, flared thrusters, raised canopy, paired dorsal stabilisers.
loft([(-.84,0,.22,.145),(-.45,0,.34,.19),(.22,0,.30,.20),
      (1.14,0,.10,.08),(1.45,0,.016,.018)],0)
loft([(-.4,.13,.116,.067),(-.12,.17,.177,.19),(.21,.17,.16,.16),(.71,.087,.06,.052)],3,12)
loft([(-.92,.06,.11,.082),(-.54,.071,.15,.13),(-.15,.20,.02,.031)],2)
for s in (-1,1):
    blade([(.2*s,.69,0),(1.62*s,-.79,.084),(1.63*s,-1.01,.102),
           (.67*s,-.57,0),(.19*s,-.71,0)],.104,0,.024)
    blade([(.52*s,.33,.059),(1.61*s,-.79,.14),(1.62*s,-.91,.15),
           (.51*s,.13,.059)],.013,2,0)
    blade([(.5*s,-.1,.07),(1.19*s,-.62,.113),(.47*s,-.39,.072)],.013,5,0)
    blade([(1.55*s,-.64,.1),(1.78*s,-1.06,.31),(1.72*s,-1.11,.26),
           (1.53*s,-1.0,.09)],.047,5,.009,0)
    blade([(.41*s,-.067,.070),(.62*s,-.86,.62),(.63*s,-.96,.61),
           (.47*s,-.69,.07)],.051,5,.011,0)
    loft([(-.9,0,.15,.145),(-.55,0,.178,.181),(.16,0,.141,.147),(.6,0,.04,.041)],0,10,.404*s)
    loft([(-1.01,0,.152,.152),(-.94,0,.139,.139),(-.91,0,.162,.162),(-.76,0,.157,.157)],1,10,.404*s)
    loft([(-1.026,0,.104,.104),(-.995,0,.104,.104)],4,10,.404*s)
    loft([(-.88,0,.174,.174),(-.816,0,.173,.173)],2,10,.404*s)
    loft([(-1.04,.12,.042,.042),(-.68,.12,.03,.03)],4,6,1.577*s)
export('falcon')

# Aerodynamic electric coupe.
loft([(-1.16,.24,.88,.18),(-.91,.24,.99,.27),(.58,.23,.92,.247),(1.25,.20,.74,.141)],5)
loft([(-1.19,.117,.86,.09),(-1.02,.117,.94,.1),(.94,.117,.84,.10)],1)
loft([(-.94,.421,.67,.026),(-.25,.471,.68,.233),(.22,.451,.636,.23),(.81,.39,.72,.029)],3)
loft([(-.25,.658,.51,.045),(.09,.672,.52,.021)],5)
for s in (-1,1):
    for y in (-.755,.741):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=.258, depth=.251,
            rotation=(0,tau/4,0),location=(.77*s,y,.195))
        obj=bpy.context.object
        bm=bmesh.new()
        bm.from_mesh(obj.data)
        bm.transform(obj.matrix_world)
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        parts.append((bm,1))
    blade([(.58*s,-1.09,.32),(.6*s,-.87,.33),(.74*s,-1.05,.55),(.72*s,-1.17,.55)],.05,1,.01,0)
    loft([(-1.187,.291,.353,.042),(-1.11,.291,.354,.043)],4,6,.446*s)
    loft([(-1.197,.107,.102,.059),(-1.14,.107,.105,.062)],2,8,.57*s)
    loft([(-1.21,.107,.07,.045),(-1.16,.107,.06,.046)],4,8,.57*s)
blade([(-.982,-1.24,.556),(-.94,-1.01,.55),(.94,-1.01,.55),(.982,-1.24,.556)],.057,1,.012)
export('coupe')

# A brilliant cut floating jewel with staggered crown and pavilion facets.
n=8
pts=[(0,0,-1)]
faces=[]
for j,(r,z) in enumerate(((.58,-.29),(.611,.28),(.36,.72),(.077,.992))):
    for i in range(n):
        a=tau*(i+(j%2)*.5)/n
        pts.append((cos(a)*r,sin(a)*r,z))
        p=j*n+1+i
        q=j*n+1+(i+1)%n
        if j==0:
            faces.append([0,p,q])
        else:
            faces.extend([[p,q,p-n if j%2==0 else q-n],[p-n,q-n,q if j%2==0 else p]])
faces.append(list(range(3*n+1,4*n+1)))
solid(pts,faces,6)
export('prism')
# Gothic crown and armoured visor of the sentinel.
loft([(-.89,0,.12,.13),(-.43,0,.64,.47),(.4,0,.78,.50),(.81,0,.43,.27)],1,8,vertical=True)
for s in (-1,1):
    def cheek(outline,color):
        blade([(s*x,y,z) for x,y,z in outline],.1,color,.019,1)
    cheek([(.066,-.45,-.34),(.69,-.32,.08),(.89,-.26,.51),(.64,-.28,-.41),(.15,-.44,-.86)],0)
    cheek([(.082,-.52,-.04),(.79,-.38,.254),(.57,-.46,-.033),(.144,-.54,-.16)],4)
    cheek([(0,-.54,.12),(.13,-.54,.66),(.65,-.35,.55),(1.17,-.23,1.38),(.86,-.38,.36),(.086,-.57,.029)],2)
    cheek([(.47,-.16,.34),(.95,-.14,.41),(1.46,-.06,.84),(1.017,-.16,.036),(.69,-.17,-.19)],5)
    cheek([(.58,-.18,-.031),(1.19,-.15,.19),(.84,-.19,-.43),(.46,-.29,-.61)],2)
blade([(0,-.58,1.35),(.166,-.59,.58),(0,-.641,-.66),(-.166,-.59,.58)],.14,5,.022,1)
export('sentinel')
# Each guardian shares a visor. A separate silhouette keeps the four upgrades
# small and reusable, even on a device that can only draw the low detail scene.
for s in (-1, 1):
    for i in range(3):
        x = s*(1.05 + i*.23)
        z = .98 - i*.23
        loft([(-.63,z,.115,.115),(-.59,z,.158,.158),(-.33,z,.17,.17),
              (.07,z,.135,.135)], 3, 8, x)
        loft([(-.66,z,.085,.085),(-.63,z,.12,.12)], 4, 8, x)
    for j in range(3):
        blade([(s*x,-.06,z-j*.23) for x,z in
               [(.68,.23),(1.77,.56-j*.19),(1.28,.05-j*.17),(.78,-.23)]],.09,0 if j==1 else 5,.02,1)
export('echo')
for s in (-1,1):
    for j in range(3):
        x=s*(1.01+j*.35)
        base=-.41+j*.33
        loft([(base,0,.13,.17),(base+.29,0,.28,.32),(base+1,0,.28,.32),
              (base+1.05,0,.17,.22)], 5, 6, x, True)
        loft([(base+.59,0,.29,.34),(base+.68,0,.29,.34)], 4,6,x,True)
    blade([(s*x,-.18,z) for x,z in [(.1,-.28),(.62,-.36),(.85,-.15),
            (.73,-.78),(.24,-1.13)]],.39,3,.066,1)
    blade([(s*x,-.4,z) for x,z in [(.26,-.69),(.64,-.53),(.56,-.67),(.24,-.8)]],.06,4,.012,1)
export('titan')
for s in (-1,1):
    for j in range(3):
        blade([(s*x,-.06,z-j*.36) for x,z in
            [(.52,.43),(1.85-j*.13,1.18),(1.52-j*.13,.63),(1.87-j*.15,.72),
             (1.12,.05),(.71,-.08)]],.13,2 if j==0 else 5,.025,1)
    blade([(s*x,-.57,z) for x,z in [(.08,-.27),(.23,-.34),(.137,-.91)]],.1,0,.014,1)
    blade([(s*x,-.37,z) for x,z in [(.56,-.5),(1.13,-.39),(1.48,-.89),
            (1.23,-1.18),(1.26,-.86),(.99,-.61)]],.14,2,.018,1)
export('dragon')
for s in (-1,1):
    for j in range(4):
        x=.29+.35*j
        tip=1.45-(j%2)*.29
        blade([(s*u,-.09,z) for u,z in [(x-.2,.31),(x+.19,tip),
            (x+.28,.68),(x+.13,.24)]],.16,2,.018,1)
        loft([(-.24,tip+.06,.065,.064),(-.13,tip+.06,.144,.14),(-.09,tip+.06,.08,.08)],6,4,s*(x+.19))
    for j in range(4):
        blade([(s*x,.11+j*.08,z-j*.28) for x,z in [(.64,.37),(2.-j*.1,.95),
               (1.69-j*.1,.46),(.81,-.06)]],.09,0 if j%2 else 2,.024,1)
loft([(-.88,.51,.084,.13),(-.72,.51,.16,.27),(-.61,.51,.13,.26)],6,6)
export('emperor')
# Observatory medal with a star-cut centre and stepped gold rim.
loft([(-.18,0,.93,.93),(-.11,0,1.,1.),(.11,0,1.,1.),(.18,0,.93,.93)],2,40)
loft([(-.21,0,.78,.78),(-.19,0,.84,.84),(.19,0,.84,.84),(.21,0,.78,.78)],1,32)
for s in (-1,1):
    for i in range(24):
        a=tau*i/24
        x,z=.862*cos(a),.862*sin(a)
        loft([(.17*s,z,.024,.024),(.21*s,z,.024,.024)],0,4,x)
    star=[]
    for i in range(10):
        r=.77 if i%2==0 else .438
        star.append((r*sin(tau*i/10),s*.24,r*cos(tau*i/10)))
    blade(star,.152,0,.049,1)
    loft([(.31*s,0,.285,.285),(.35*s,0,.24,.24),(.45*s,0,.13,.13)],6,8)
export('medal')
with open('music-world-models.json','w',encoding='utf-8') as out:
    json.dump(models,out,indent=2)
    out.write('\n')
