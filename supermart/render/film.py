"""一镜到底:芯片 → 整机组装 → 入柜 → 机房。u=0..1 是整段镜头的进度。
用法: python film.py --tex TEX --out OUT/f --n 181 [--part 0/2] [--us 0,.1,.5] --w 1600 --spp 32"""
import sys,os,json,argparse; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib; from lib import *; import server,studio,bmesh
p=argparse.ArgumentParser(); p.add_argument('--tex'); p.add_argument('--out'); p.add_argument('--n',type=int,default=181); p.add_argument('--part',default='0/1'); p.add_argument('--us'); p.add_argument('--w',type=int,default=1600); p.add_argument('--spp',type=int,default=32); p.add_argument('--meta',action='store_true'); p.add_argument('--mid',help='只渲染 a..b 帧之间的中间帧,如 84,130'); p.add_argument('--portrait',action='store_true'); a=p.parse_args(); lib.TEX=a.tex
reset(); mats(); C=bpy.context; D=bpy.data
sm=lambda x:(lambda t:t*t*t*(t*(6*t-15)+10))(min(1,max(0,x))); seg=lambda u,q,r:sm((u-q)/(r-q))
mat('floor',(.030,.036,.045),0,.14,coat=.5); mat('wall',(.02,.026,.036),0,.6); mat('led',(0,0,0),0,.4,emit=(.30,.72,1),power=4.5); mat('tim',(.02,.024,.03),0,.5,grain=.1); mat('hbm',(.03,.034,.042),0,.22,coat=.6)
def imgmat(name,f,metal,rough,mask=None,film=0):
    m=mat(name,(0,0,0),metal,rough); nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); t=nt.nodes.new('ShaderNodeTexImage'); t.image=D.images.load(f'{a.tex}/{f}.png'); nt.links.new(t.outputs[0],b.inputs['Base Color'])
    if mask: k=nt.nodes.new('ShaderNodeTexImage'); k.image=D.images.load(f'{a.tex}/{mask}.png'); k.image.colorspace_settings.name='Non-Color'; nt.links.new(k.outputs[0],b.inputs['Metallic'])
    if film: b.inputs['Thin Film Thickness'].default_value=film; b.inputs['Thin Film IOR'].default_value=1.45
    return m
def face(x,y,z,w,h,m,g):
    me=D.meshes.new('f'); me.from_pydata([(x-w/2,y-h/2,z),(x+w/2,y-h/2,z),(x+w/2,y+h/2,z),(x-w/2,y+h/2,z)],[],[(0,1,2,3)]); uv=me.uv_layers.new()
    for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=c
    return link(me,'f',m,g)
# ---- 主角服务器 ----
SL=4; ZS=.5+SL*1.80; P0=Vector((0,-13.5,ZS)); P1=Vector((0,-.40,ZS)); root=D.objects.new('S',None); C.collection.objects.link(root)
cx,cy=-1.04,-.72; g=server.build(bare=cx); g['chip']=G('chip'); K=g['chip']
face(cx,cy,.2312,.738,.978,imgmat('pkg','pkg',0,.30,'pkg_m'),K)
boxes([(cx+s*.352,cy,.241,.032,.978,.022) for s in(-1,1)]+[(cx,cy+s*.472,.241,.67,.032,.022) for s in(-1,1)],'steel',K,.004)
boxes([(cx,cy,.2345,.50,.64,.007)],'tim',K,.001); boxes([(cx,cy,.243,.262,.346,.010)],'chip',K,.0015); face(cx,cy,.2482,.258,.342,imgmat('die','die',1,.24,None,0),K)
for s in(-1,1):
    for i in(-1,0,1):
        boxes([(cx+s*.196,cy+i*.186,.2445,.104,.150,.013)],'hbm',K,.002); boxes([(cx+s*.196,cy+i*.186,.2395+q*.0024,.1046,.1506,.0006) for q in range(4)],'silver',K,0)
R=random.Random(2)
boxes([(cx+s*(.285+q*.022),cy-.40+i*.0258,.2355,.012,.007,.008) for s in(-1,1) for q in range(2) for i in range(32)]+[(cx-.23+i*.02,cy+s*(.365+q*.026),.2355,.007,.012,.008) for s in(-1,1) for q in range(3) for i in range(24)],'cap',K,.0012,1)
for q in g.values(): q.e.parent=root
g['cpu'].e
# 每个部件:起始位移、进场区间
FLY={'mem':((0,0,5.2),.115,.21),'cpu':((0,.0,7.5),.145,.25),'switch':((0,1.2,6.5),.175,.275),'gpu':((0,1.2,8.2),.20,.32),'fan':((0,-1,7.2),.235,.345),'ssd':((0,-4.6,0),.29,.40),'lid':((0,2.0,8.5),.33,.445)}
# ---- 机房 ----
def join(objs,name):
    dg=C.evaluated_depsgraph_get(); bm=bmesh.new(); sl=[]
    for o in objs:
        me=D.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); ix=[]
        for m in me.materials:
            if m not in sl: sl.append(m)
            ix.append(sl.index(m))
        for q in me.polygons: q.material_index=ix[min(q.material_index,len(ix)-1)] if ix else 0
        bm.from_mesh(me)
    out=D.meshes.new(name); bm.to_mesh(out); bm.free(); [out.materials.append(m) for m in sl]; return out
C.view_layer.update(); SV=join(g['tray'].objs+g['ssd'].objs+g['lid'].objs,'sv')
def place(me,x,y,z,rz=0): o=D.objects.new('i',me); o.location=(x,y,z); o.rotation_euler=(0,0,rz); C.collection.objects.link(o); return o
def once(f): q=G('tmp'); f(q); C.view_layer.update(); m=join(q.objs,'m'); [D.objects.remove(o) for o in q.objs]; return m
W,DD,H=6.0,10.0,20.6
def rk(q):
    boxes([(sx*(W/2-.12),sy*(DD/2-.12),H/2,.24,.24,H) for sx in(-1,1) for sy in(-1,1)]+[(0,0,H-.12,W,DD,.24),(0,0,.15,W,DD,.3)],'graph',q,.02); boxes([(sx*(W/2-.02),0,H/2,.03,DD-.4,H-.4) for sx in(-1,1)],'graph',q,.004)
    boxes([(sx*2.62,-4.30,H/2,.34,.08,H-.6) for sx in(-1,1)],'steel',q,.006); boxes([(W/2-.12,-DD/2-.012,H/2,.035,.02,H-1.2)],'led',q,0)
    cyls([(sx*2.62,-4.345,.6+i*.445,.03,.02) for sx in(-1,1) for i in range(43)],'black',q,'y',10)
def sw(q): boxes([(0,0,.22,4.4,5,.42)],'graph2',q,.01); boxes([(-1.9+i*.165+(i//6)*.06,-2.51,.13+r*.18,.14,.03,.11) for i in range(22) for r in range(2)],'black',q,.003); boxes([(-1.9+i*.165+(i//6)*.06,-2.52,.225,.04,.02,.012) for i in range(22) if i%4],'ice',q,0)
RK,SW=once(rk),once(sw); YB=-27.0
def rack(x,y,rz,skip=None):
    c=math.cos(rz); place(RK,x,y,0,rz)
    for i in range(10):
        if i!=skip: place(SV,x,y-.40*c,.5+i*1.80,rz)
    for i in range(2): place(SW,x,y-1.8*c,.55+18+i*.47,rz)
X0,X1=-4,16
for i in range(X0,X1): rack(i*6.06,0,0,SL if i==0 else None); rack(i*6.06,YB,math.pi)
e=G('rm'); XE=(X1-.5)*6.06+4
boxes([(i*6,j*6-1.5,-.05,5.96,5.96,.1) for i in range(-6,19) for j in range(-6,3)],'floor',e,.01); boxes([(36,-13.5,28,150,60,.2),(-34,-13.5,14,.2,60,28)],'wall',e,0)
boxes([(36,y,23,150,.12,.5) for y in(-6.5,-8,-19,-20.5)]+[(-30+i*3,y,22.8,.12,1.6,.12) for y in(-7.25,-19.75) for i in range(44)],'steel',e,.01)
mat('gate',(.02,.026,.036),0,.6,emit=(.93,.96,1),power=1); boxes([(XE,-13.5,14,.2,60,28)],'gate',e,0)
LA=[]
for i in range(X0,X1):
    m=mat(f'lamp{i}',(.8,.8,.8),0,.5,emit=(.80,.92,1),power=0); boxes([(i*6.06,y,26.4,5.2,.34,.1) for y in(-10.5,-16.5)],f'lamp{i}',e,.01); LA.append((i,m))
emis=lambda m,v:setattr(next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Emission Strength'],'default_value',v)
# ---- 灯 ----
studio.setup(a.w,a.w*9//16,a.spp,(.010,.017,.030),1); s=C.scene; s.render.film_transparent=False; s.view_settings.exposure=.55; s.cycles.max_bounces=5; s.cycles.glossy_bounces=4; s.cycles.diffuse_bounces=2; s.cycles.adaptive_threshold=.08
T=P0+Vector((0,0,1)); L={k:(studio.area(k,Vector(l)+P0,Vector(t)+P0,z,w,c,sy),w) for k,l,t,z,w,c,sy in [
 ('top',(-1,1,9.5),(0,0,1),6,1050,(.94,.97,1),7),('key',(-9,-5,5),(0,0,1),3,420,(.90,.95,1),7),('rimR',(9,4,3),(0,0,1.4),1.2,760,(.42,.78,1),9),('front',(4,-7.6,2),(0,-2,1),5,170,(.88,.94,1),2),
 ('mac',(cx+.75,cy+2.6,2.6),(cx,cy,.24),1.5,7,(.80,.90,1),.45),('mac2',(cx-1.9,cy-.2,1.1),(cx,cy,.24),.3,5,(.35,.70,1),1.6)]}
for o,_ in L.values(): o.parent=root; o.location=o.location-P0
# ---- 镜头:关键点做三次样条 ----
ch=P0+Vector((cx,cy,.24)); M_=P0+Vector((0,0,.9)); V=Vector
KEY=[ # u, 机位, 目标, 焦距, 画面偏移, 光圈
(0,ch+V((-.30,-.86,.62)),ch+V((0,.02,0)),74,-.15,2.2),(.05,ch+V((-.42,-1.10,.90)),ch+V((.02,.03,0)),66,-.16,2.4),(.12,ch+V((-1.4,-2.7,2.9)),ch+V((.5,.4,.1)),46,-.16,4),
(.22,M_+V((-6.4,-6.6,7.0)),M_+V((.2,-.2,.1)),36,-.14,7),(.33,M_+V((-9.0,-6.8,6.4)),M_+V((0,-.3,.3)),32,-.13,10),(.45,M_+V((-9.6,-7.6,3.4)),M_+V((0,-.5,-.1)),32,-.12,12),
(.52,M_+V((-9.8,-7.7,3.4)),V((0,-11,8.6)),29,-.12,14),(.60,V((-10.5,-20.6,11.0)),V((.4,-5,8.9)),28,-.11,16),(.68,V((-14,-19.4,10.6)),V((5,-6,9.4)),25,-.07,16),(.77,V((-9,-14.6,9.6)),V((14,-12.6,9.6)),24,0,16),(.87,V((22,-13.5,9.4)),V((46,-13.5,9.6)),24,0,16),(1,V((91,-13.5,9.6)),V((104,-13.5,9.8)),24,0,16)]
def spline(xs,ys):  # 单调三次(PCHIP),不会过冲
    n=len(xs); h=[xs[i+1]-xs[i] for i in range(n-1)]; d=[(ys[i+1]-ys[i])/h[i] for i in range(n-1)]; m=[0]*n
    for i in range(1,n-1):
        if d[i-1]*d[i]>0: w1,w2=2*h[i]+h[i-1],h[i]+2*h[i-1]; m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i])
    m[-1]=d[-1]
    def f(x):
        i=max(0,min(n-2,next((k for k in range(n-1) if x<=xs[k+1]),n-2))); t=(x-xs[i])/h[i]; return (2*t**3-3*t*t+1)*ys[i]+(t**3-2*t*t+t)*h[i]*m[i]+(3*t*t-2*t**3)*ys[i+1]+(t**3-t*t)*h[i]*m[i+1]
    return f
U=[k[0] for k in KEY]; F=[spline(U,[k[1][i] for k in KEY]) for i in range(3)]+[spline(U,[k[2][i] for k in KEY]) for i in range(3)]+[spline(U,[k[j] for k in KEY]) for j in(3,4,5)]
cd=D.cameras.new('c'); cd.clip_start=.02; cd.clip_end=400; cam=D.objects.new('c',cd); C.collection.objects.link(cam); s.camera=cam; cd.sensor_fit='HORIZONTAL'
if a.portrait: s.render.resolution_y=a.w*16//9
cd.dof.use_dof=True
def pose(u):
    v=[f(u) for f in F]; q=V(v[:3]); t=V(v[3:6]); cam.location=q; cam.rotation_euler=(t-q).to_track_quat('-Z','Y').to_euler(); cd.lens=v[6]; cd.shift_x=v[7]; dist=(t-q).length; cd.dof.focus_distance=dist; cd.dof.aperture_fstop=v[8]
    if a.portrait:   # 竖版:主体居中偏上,机房段收窄视角
        cd.shift_x=0; cd.shift_y=-.26*(1-seg(u,.60,.76)); cd.lens=v[6]*(.92+.20*(1-seg(u,.05,.18))+.62*seg(u,.52,.76))
    root.location=P0.lerp(P1,seg(u,.485,.60))
    for k,(o,b,c) in FLY.items():
        w=1-seg(u,b,c); g[k].e.location=V(o)*w
        for ob in g[k].objs: ob.hide_render=w>.999
    dim=1-.97*seg(u,.51,.61); mc=1-seg(u,.06,.16)
    for k,(o,w) in L.items(): o.data.energy=w*(mc if k[:3]=='mac' else dim*(.10+.90*seg(u,.03,.17)))
    for i,m in LA: d=abs(i*6.06)/6.06; emis(m,30*seg(u,.53+d*.014,.575+d*.014))
    emis(M['gate'],.012+.05*seg(u,.70,.88)+9.7*seg(u,.885,.985))
    return dist*36/cd.lens
us=[float(x) for x in a.us.split(',')] if a.us else [i/(a.n-1) for i in range(a.n)]; k,n=map(int,a.part.split('/'))
if a.meta: json.dump([round(pose(u),3) for u in us],open(a.out+'.json','w')); sys.exit()
if a.mid: lo,hi=map(int,a.mid.split(',')); us=[(i+.5)/(a.n-1) for i in range(a.n-1)]
order=sorted(range(len(us)),key=lambda i:(-math.gcd(i,16) if i else -99,i))   # 先粗后细
for i in order:
    if a.mid and not lo<=i<hi: continue
    u=us[i]
    fn=f'{a.out}_{i:03d}.png'
    if i%n!=k or os.path.exists(fn): continue
    pose(u); s.cycles.samples=a.spp; s.render.image_settings.color_mode='RGB'; s.render.filepath=fn; bpy.ops.render.render(write_still=True)
