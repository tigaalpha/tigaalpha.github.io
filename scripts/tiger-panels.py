"""Blender: model articulated relief armour from the approved front-view design.
blender -b -t 2 -P scripts/tiger-panels.py -- lineup.png output-directory
One row per form: helmet and torso, near arm, far arm, near leg, far leg, accessories.
"""
import bpy, math, os, sys
from mathutils import Vector
path,out=sys.argv[sys.argv.index('--')+1:]
# Coordinates in the approved 1312 x 1199 art, in cyclic order.
plates=[
(163,495,[
'132 192 144 179 140 158 141 137 153 145 181 142 192 153 191 179 180 191 211 201 211 238 202 258 196 288 181 309 142 303 114 236 127 181',
'139 205 118 191 94 202 82 222 92 228 83 256 72 270 66 298 36 320 43 341 54 344 88 326 107 304 119 252 131 226',
'191 201 213 188 231 207 237 234 227 238 249 278 249 302 269 318 258 343 214 322 207 285 198 248',
'131 281 160 296 148 332 133 373 131 394 109 435 111 462 105 492 62 494 66 450 78 430 77 393 102 358 108 320',
'159 302 196 293 210 337 205 356 214 377 207 421 220 459 240 480 241 490 170 482 174 448 155 393 172 369 160 344',
'91 192 93 160 108 166 116 194']),
(396,495,[
'357 204 373 192 359 144 389 158 401 145 419 165 421 188 410 203 431 219 413 280 419 302 392 322 352 289 361 265 336 215',
'326 199 368 210 349 238 335 257 330 290 329 326 274 418 296 332 294 316 305 298 303 269 318 247 327 248 342 220 326 217',
'406 206 431 215 428 253 449 277 465 322 494 417 451 337 436 314 416 269',
'368 283 393 292 374 354 363 384 336 413 322 461 325 491 293 494 302 448 314 431 318 382 341 358 349 311',
'391 298 412 279 438 336 432 348 438 364 429 394 440 446 469 487 409 484 407 439 396 386 401 369 407 362 394 335']),
(638,491,[
'583 200 604 180 603 136 617 144 644 137 659 146 664 173 675 193 687 150 700 157 704 191 738 222 694 282 676 314 605 321 565 241 577 150 594 149',
'609 210 558 177 529 184 510 201 504 232 522 241 509 269 491 274 480 319 487 349 501 374 530 378 560 351 563 299 579 248 590 232',
'688 196 727 191 745 211 750 243 744 253 758 271 770 274 785 329 772 357 740 366 710 343 693 287 683 244',
'599 278 640 311 619 370 605 403 594 456 589 493 525 493 530 462 523 455 541 416 539 384 576 353 581 313',
'638 308 682 290 715 349 726 367 718 395 728 444 756 475 756 487 642 485 648 461 667 432 642 394 660 369 647 356']),
(904,492,[
'865 202 892 187 885 130 901 136 922 134 944 166 938 191 955 211 953 266 964 291 930 309 901 273 912 241',
'886 197 917 219 878 247 872 267 871 315 845 321 840 285 843 259 862 242',
'943 202 974 192 980 245 996 262 1010 306 994 324 979 314 962 265 954 234',
'901 270 940 290 912 375 879 439 876 491 841 495 844 454 856 405 838 397 849 374 879 348 880 303',
'933 287 971 269 979 315 973 340 983 377 978 402 994 449 1020 487 950 483 954 450 933 396 935 370 945 355',
'851 195 800 161 764 102 860 166 887 200 947 195 994 140 1058 99 1011 161 978 195 1034 172 1060 142 1035 188 989 204 1055 188 1031 207 987 214 1035 245 992 232 1036 319 988 253 959 218 912 222 873 211 816 318 842 245 785 310 816 228 778 247 815 210 784 210 761 187 817 199 780 181 751 132 803 178']),
(1169,492,[
'1111 208 1141 188 1133 139 1160 153 1179 142 1204 168 1205 186 1190 203 1211 229 1224 251 1228 288 1208 321 1172 325 1132 295 1150 267',
'1157 220 1118 191 1099 202 1089 232 1107 232 1094 244 1071 285 1068 317 1085 352 1096 357 1077 320 1094 339 1111 350 1093 310 1114 321 1117 281 1132 255',
'1191 204 1224 203 1248 234 1240 242 1274 279 1291 323 1284 371 1275 337 1256 378 1261 326 1244 314 1217 264 1201 249',
'1153 283 1197 303 1167 377 1129 428 1120 459 1125 494 1077 494 1087 449 1107 424 1101 382 1123 351 1138 307',
'1191 299 1224 286 1246 340 1254 362 1235 414 1244 450 1280 488 1204 484 1206 456 1191 390 1202 368',
'1139 306 1123 349 1090 372 1048 380 1031 405 1051 414 1076 442 1034 433 1020 410 1027 381 1056 367 1090 359 1114 332']),
(149,1094,[
'99 778 121 761 119 717 136 724 161 719 179 733 175 759 190 779 214 789 191 867 192 902 169 926 122 904 100 864',
'110 774 81 771 49 792 44 809 60 810 42 826 25 858 47 901 55 916 85 924 97 895 85 863 94 823 119 806',
'187 787 217 777 246 794 242 821 267 874 277 920 259 940 232 933 216 893 201 849',
'119 858 166 885 138 973 141 989 114 1046 112 1093 53 1093 50 1052 68 1024 65 976 81 948 95 945 103 891',
'166 888 208 875 237 944 227 1008 236 1041 262 1078 262 1088 169 1087 172 1040 178 1019 157 976 176 951',
'37 795 17 769 23 723 60 699 99 710 118 771 178 782 192 727 234 715 267 741 267 783 242 807 197 786 106 784']),
(396,1096,[
'351 783 376 761 363 716 382 725 397 716 420 735 423 757 410 773 432 799 435 856 442 887 406 915 370 888 379 855',
'372 784 341 742 334 761 316 753 323 781 304 778 329 812 355 805 335 841 302 817 284 865 319 1017 353 896 347 850 380 805',
'430 781 457 751 460 772 485 760 471 802 464 815 479 839 491 816 514 870 487 1012 458 895 469 866 442 837',
'382 857 412 880 396 944 361 1004 346 1048 350 1090 314 1093 325 1042 338 1015 336 977 357 944 359 908',
'409 886 442 864 453 930 462 957 448 992 462 1050 496 1088 420 1087 420 1044 405 978 424 943']),
(641,1094,[
'582 778 611 757 600 709 629 724 646 712 665 730 659 762 686 781 671 830 666 855 701 949 661 921 647 960 624 911 568 950 600 862',
'612 785 571 776 541 809 552 820 531 864 535 917 544 931 494 1049 526 1018 566 936 564 906 574 868 590 819',
'662 783 703 782 713 809 708 821 733 886 729 925 788 1048 755 1015 710 945 698 902 688 853',
'609 897 643 918 623 985 592 1036 587 1094 554 1094 557 1068 578 1031 571 987 587 947',
'651 903 686 904 703 956 689 1004 707 1056 739 1088 665 1087 666 1046 653 986 666 951',
'636 765 704 756 733 734 760 738 726 760 706 779 757 778 771 799 708 785 741 817 678 796']),
(901,1095,[
'848 768 868 753 866 707 882 716 909 704 933 722 936 751 958 775 970 819 939 860 954 892 900 921 849 892 826 813',
'863 773 827 750 791 768 783 803 805 806 791 829 762 844 751 871 771 910 827 1007 844 916 849 877 832 838 850 809',
'940 770 969 759 993 787 989 807 979 812 1001 831 1031 838 1039 907 1027 935 1035 991 969 919 963 879 946 842 963 811',
'871 863 904 890 893 948 900 972 887 1021 885 1093 810 1093 805 1061 829 1015 857 931 850 916',
'900 895 950 871 965 929 978 995 987 1032 1021 1088 901 1085 908 1017 900 969 919 944']),
(1166,1096,[
'1111 773 1147 748 1135 695 1155 711 1172 680 1195 716 1199 741 1184 765 1224 784 1194 860 1238 1002 1199 970 1165 1054 1128 976 1052 1058 1128 850',
'1148 777 1122 753 1085 782 1104 789 1082 826 1064 845 1076 900 1091 918 1113 901 1105 876 1116 831',
'1203 775 1238 779 1260 803 1248 815 1267 850 1279 907 1268 919 1255 914 1238 875 1213 814',
'1145 906 1183 915 1157 994 1135 1057 1139 1092 1100 1094 1104 1054 1119 984',
'1201 902 1231 925 1258 1016 1255 1044 1287 1091 1212 1091 1204 1037 1183 981'])
]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=3
scene.cycles.max_bounces=0
scene.cycles.use_denoising=False
scene.render.film_transparent=True
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.color_mode='RGBA'
scene.render.image_settings.quality=96
scene.render.resolution_x=6*288
scene.render.resolution_y=288
scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard'
bpy.ops.object.camera_add(location=(0,-10,1.145),rotation=(math.pi/2,0,0))
cam=scene.camera=bpy.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=6*2.48
im=bpy.data.images.load(os.path.abspath(path))
assert tuple(im.size)==(1312,1199)
im.pack()
skin=bpy.data.materials.new('Tiger enamel')
skin.use_nodes=True
nodes=skin.node_tree.nodes
tex=nodes.new('ShaderNodeTexImage')
tex.image=im
bs=nodes.get('Principled BSDF')
skin.node_tree.links.new(tex.outputs[0],bs.inputs['Base Color'])
skin.node_tree.links.new(tex.outputs[0],bs.inputs['Emission Color'])
bs.inputs['Emission Strength'].default_value=1
edge=bpy.data.materials.new('Carbon rim')
edge.diffuse_color=(.03,.05,.08,1)
def panel(name,pts,pivot,depth):
 x0,z0=pivot
 verts=[((x-x0)/180,y,(z0-z)/180) for y in (0,depth) for x,z in pts]
 n=len(pts)
 faces=[tuple(range(n)),tuple(reversed(range(n,n*2)))]
 for i in range(n):
  j=(i+1)%n
  faces.append((i,n+i,n+j,j))
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata(verts,[],faces)
 mesh.materials.append(skin);mesh.materials.append(edge)
 if mesh.polygons[0].normal.y>0:mesh.flip_normals()
 uv=mesh.uv_layers.new()
 for f in mesh.polygons:
  if f.index>1:f.material_index=1
  for j in f.loop_indices:
   x,z=pts[mesh.loops[j].vertex_index%n]
   uv.data[j].uv=(x/1312,1-z/1199)
 mesh.update()
 obj=bpy.data.objects.new(name,mesh)
 scene.collection.objects.link(obj)
 return obj
for k,(cx,foot,parts) in enumerate(plates,1):
 group=[]
 for j,part in enumerate(parts):
  a=list(map(int,part.split()))
  pts=list(zip(a[::2],a[1::2]))
  px=cx+[0,-64,59,-26,26,0][j]
  py=foot-[202,279,279,190,190,262][j]
  obj=panel('Tiger_%02d_'%k+['Torso','Arm_R','Arm_L','Leg_R','Leg_L','Back'][j],pts,(px,py),[.26,.13,.14,.16,.16,.11][j])
  obj.location=((px-cx)/180,[0,-.04,.06,.11,.16,.31][j],(foot-py)/180)
  group.append(obj)
 if k==10:
  def point(i,r):
   a=math.radians(i)
   return (1164+math.cos(a)*r,789+math.sin(a)*r)
  for i in range(180,360,5):
   obj=panel('Corona', [point(i,88),point(i,98),point(i+5,98),point(i+5,88)],(cx,foot),.03)
   obj.location.y=.34;group.append(obj)
  for i in (189,216,243,295,318,351):
   obj=panel('Ray',[point(i-2,99),point(i-2,130),point(i+2,130),point(i+2,99)],(cx,foot),.03)
   obj.location.y=.32;group.append(obj)
 for o in group:o["form"]=k
 for j,obj in enumerate(group):
  obj.location.x-=2.48*2.5
  for f in range(1,6):
   o=obj.copy()
   scene.collection.objects.link(o)
   o.location.x+=f*2.48
   if j in (1,2,3,4):
    sign=1 if j in (1,4) else -1
    angle=[0,13,-13,19,0,0][f]*sign
    if f==4 and j==2:angle=-60 if k not in (2,8) else -18
    if f==5 and j==4:angle=-52
    if j<3 and k in (2,5,8,9):angle*=.45
    o.rotation_euler[1]=math.radians(angle)
    o.rotation_euler[0]=math.radians(sign*([0,9,-9,12,0,0][f]))
    if f==3 and j>=3:o.location.z+=.17
 scene.render.filepath=os.path.abspath(os.path.join(out,'tiger-%02d.webp'%k))
 bpy.ops.render.render(write_still=True)
 for ob in list(scene.objects):
  if ob.type=='MESH' and ob not in group and not ob.hide_render:bpy.data.objects.remove(ob,do_unlink=True)
 for ob in group:
  ob.hide_render=True
  ob.location.x+=2.48*2.5+((k-1)%5-2)*2.25
  if k<=5:ob.location.z+=2.55
for ob in scene.objects:ob.hide_render=False
cam.location.z=2.3
cam.data.ortho_scale=11.5
scene.render.resolution_x=2300
scene.render.resolution_y=1000
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(out+'/TIGA.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath(out+'/TIGA.glb'),export_format='GLB')

# UE imports one static mesh per form, with its origin at the feet.
for k in range(1,11):
 bpy.ops.object.select_all(action='DESELECT')
 for ob in scene.objects:
  if ob.get("form")==k:
   ob.location.x-=((k-1)%5-2)*2.25
   if k<=5:ob.location.z-=2.55
   ob.select_set(True)
 bpy.ops.export_scene.fbx(filepath=os.path.abspath(out+'/TIGA_%02d.fbx'%k),use_selection=True,object_types={'MESH'},path_mode='COPY',embed_textures=True,bake_anim=False,axis_forward='-Y',axis_up='Z')
