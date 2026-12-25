"""机房场景:四个镜头对应四类方案。用法: python hall.py --tex TEX --out OUT/H [--only ai,dc,gov,edge]"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib; from lib import *; import server,studio,argparse
p=argparse.ArgumentParser(); p.add_argument('--tex'); p.add_argument('--out'); p.add_argument('--w',type=int,default=2000); p.add_argument('--spp',type=int,default=64); p.add_argument('--only',default='ai,dc,gov,edge'); a=p.parse_args(); lib.TEX=a.tex
reset(); mats(); C=bpy.context
mat('floor',(.035,.042,.052),0,.16,coat=.5); mat('wall',(.02,.026,.036),0,.6); mat('lamp',(1,1,1),0,.5,emit=(.80,.92,1),power=34); mat('led',(0,0,0),0,.4,emit=(.25,.75,1),power=9)
g=server.build(); server.pose(g,0); C.view_layer.update()
def join(objs,name):
    dg=C.evaluated_depsgraph_get(); ms=[]
    import bmesh; bm=bmesh.new(); slots=[]
    for o in objs:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); idx=[]
        for m in me.materials:
            if m not in slots: slots.append(m)
            idx.append(slots.index(m))
        for q in me.polygons: q.material_index=idx[min(q.material_index,len(idx)-1)] if idx else 0
        bm.from_mesh(me)
    out=bpy.data.meshes.new(name); bm.to_mesh(out); bm.free()
    for m in slots: out.materials.append(m)
    return out
SV=join(g['tray'].objs+g['ssd'].objs+g['lid'].objs,'sv')
for q in g.values():
    for o in q.objs: bpy.data.objects.remove(o)
def place(me,x,y,z,rz=0):
    o=bpy.data.objects.new('i',me); o.location=(x,y,z); o.rotation_euler=(0,0,rz); C.collection.objects.link(o); return o
R0=G('rack'); W,D,H=6.0,10.0,20.6
boxes([(sx*(W/2-.12),sy*(D/2-.12),H/2,.24,.24,H) for sx in(-1,1) for sy in(-1,1)]+[(0,0,H-.12,W,D,.24),(0,0,.15,W,D,.3)],'graph',R0,.02)
boxes([(sx*(W/2-.02),0,H/2,.03,D-.4,H-.4) for sx in(-1,1)],'graph',R0,.004); boxes([(sx*2.62,-4.30,H/2,.34,.08,H-.6) for sx in(-1,1)],'steel',R0,.006)
boxes([(0,-D/2-.01,H-.13,1.5,.02,.05)],'led',R0,0)
cyls([(sx*2.62,-4.345,.6+i*.445,.03,.02) for sx in(-1,1) for i in range(43)],'black',R0,'y',10)
RK=join(R0.objs,'rk')
for o in R0.objs: bpy.data.objects.remove(o)
SW=G('sw'); boxes([(0,0,.22,4.4,5,.42)],'graph2',SW,.01); boxes([(-1.9+i*.165+(i//6)*.06,-2.51,.13+r*.18,.14,.03,.11) for i in range(22) for r in range(2)],'black',SW,.003); boxes([(-1.9+i*.165+(i//6)*.06,-2.52,.225,.04,.02,.012) for i in range(22) if i%4],'ice',SW,0)
SWM=join(SW.objs,'swm'); [bpy.data.objects.remove(o) for o in SW.objs]
def rack(x,y,rz,n=10):
    place(RK,x,y,0,rz); c,s=math.cos(rz),math.sin(rz)
    for i in range(n): place(SV,x+.40*s,y-.40*c,.5+i*1.80,rz)
    for i in range(2 if n==10 else 1): place(SWM,x+1.8*s,y-1.8*c,.55+n*1.80+i*.47,rz)
def clear():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
def room(lamps,half=40):
    e=G('rm'); boxes([(i*6,j*6,-.05,5.96,5.96,.1) for i in range(-6,7) for j in range(-8,16)],'floor',e,.01); return e
def look(loc,tgt,lens):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.clip_end=500; c.dof.use_dof=False; o=bpy.data.objects.new('c',c); C.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); C.scene.camera=o
def aisle(rows=11):
    e=room(0)
    for i in range(rows): 
        y=-14+i*6.06; rack(-11,y,math.pi/2); rack(11,y,-math.pi/2)
    boxes([(x,20,26.5,.35,90,.10) for x in(-3.2,3.2)],'lamp',e,.01); boxes([(0,20,28,60,100,.2)],'wall',e,0); boxes([(0,60,14,60,.2,28)],'wall',e,0)
    boxes([(x,20,23,.12,90,.5) for x in(-8,-6.4,6.4,8)]+[(x,-15+i*3,22.8,1.7,.12,.12) for x in(-7.2,7.2) for i in range(26)],'steel',e,.01)
    studio.area('fill',(0,-24,16),(0,10,8),12,5200,(.8,.9,1))
def ai(): aisle(); look((0,-19,9.2),(0,30,8.6),30)
def dc(): aisle(); look((3.6,-15.5,7),(-7.5,2,8.8),34)
def gov():
    e=room(0)
    for i in range(5): rack(-12+i*6.06,0,0)
    boxes([(0,60,14,120,.2,60)],'wall',e,0)
    studio.area('top',(-4,-9,30),(0,0,10),14,7000,(.92,.96,1),4); studio.area('r',(24,-20,14),(2,-4,10),7,2600,(.9,.95,1),14); studio.area('l',(-28,-12,12),(-4,-4,10),2,2200,(.45,.80,1),22)
    look((13,-30,8),(-2.5,0,10.2),44)
def edge():
    e=room(0); K=G('k'); w,d,h=6.4,10.4,11.4
    boxes([(sx*w/2,0,h/2+.6,.12,d,h) for sx in(-1,1)]+[(0,0,h+.6,w,d,.14),(0,0,.6,w,d,.14),(0,d/2,h/2+.6,w,.12,h)],'graph',K,.03); boxes([(sx*2.6,sy*4.4,.28,.5,.5,.56) for sx in(-1,1) for sy in(-1,1)],'steel',K,.03)
    boxes([(sx*2.62,-4.30,h/2+.6,.34,.08,h-.3) for sx in(-1,1)],'steel',K,.006); boxes([(0,-d/2-.02,h+.45,w-.4,.03,.05)],'led',K,0)
    for i in range(5): place(SV,0,-.4,.8+i*1.80)
    for i in range(2): place(SWM,0,-1.8,.9+9+i*.5)
    studio.area('top',(-3,-6,24),(0,0,6),9,3400,(.92,.96,1),5); studio.area('r',(16,2,8),(0,0,6),1.6,2600,(.45,.80,1),16); studio.area('l',(-18,-14,9),(0,0,6),5,3600,(.9,.95,1),10)
    look((-16,-25,10.5),(-3.4,0,6.2),42)
for k in a.only.split(','):
    clear(); {'ai':ai,'dc':dc,'gov':gov,'edge':edge}[k](); studio.setup(a.w,a.w*9//16,a.spp,(.010,.017,.030),1); s=C.scene; s.render.film_transparent=False; s.view_settings.exposure=.6; s.cycles.max_bounces=6
    s.render.filepath=f'{a.out}_{k}.png'; bpy.ops.render.render(write_still=True)
