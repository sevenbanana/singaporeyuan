"""建模与材质库。单位:1 = 100 mm。x 宽,y 深(-y 为正面),z 高。"""
import bpy, math, random
from mathutils import Vector, Matrix
TEX=''
FONT='/usr/share/fonts/opentype/inter/Inter-Medium.otf'
M={}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); M.clear()
def mat(name,col,metal=0,rough=.4,**k):
    if name in M: return M[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    if 'coat' in k: b.inputs['Coat Weight'].default_value=k['coat']; b.inputs['Coat Roughness'].default_value=.12
    if 'emit' in k: b.inputs['Emission Color'].default_value=(*k['emit'],1); b.inputs['Emission Strength'].default_value=k.get('power',4)
    if k.get('brush') is not None:       # 拉丝:沿一个轴拉伸的噪波同时驱动粗糙度和微凹凸
        tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); s=[140,140,140]; s[k['brush']]=1.2; mp.inputs['Scale'].default_value=s
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Detail'].default_value=3
        r=nt.nodes.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=rough-.1; r.inputs['To Max'].default_value=rough+.14
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.05; bp.inputs['Distance'].default_value=.01
        L=nt.links.new; L(tc.outputs['Object'],mp.inputs[0]); L(mp.outputs[0],n.inputs['Vector']); L(n.outputs[0],r.inputs[0]); L(r.outputs[0],b.inputs['Roughness']); L(n.outputs[0],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal'])
    elif k.get('grain'):                 # 喷砂阳极氧化
        tc=nt.nodes.new('ShaderNodeTexCoord'); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=160
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=k['grain']; bp.inputs['Distance'].default_value=.004
        nt.links.new(tc.outputs['Object'],n.inputs['Vector']); nt.links.new(n.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
    M[name]=m; return m
def pcbmat(tex):
    if tex in M: return M[tex]
    m=mat(tex,(0,0,0),0,.42,coat=.35); nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    a=nt.nodes.new('ShaderNodeTexImage'); a.image=bpy.data.images.load(f'{TEX}/{tex}.png')
    g=nt.nodes.new('ShaderNodeTexImage'); g.image=bpy.data.images.load(f'{TEX}/{tex}_m.png'); g.image.colorspace_settings.name='Non-Color'
    bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.12; bp.inputs['Distance'].default_value=.01
    L=nt.links.new; L(a.outputs[0],b.inputs['Base Color']); L(g.outputs[0],b.inputs['Metallic']); L(a.outputs[0],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal']); return m
def mats():
    mat('alu',(.60,.63,.67),1,.30,brush=1); mat('alux',(.60,.63,.67),1,.30,brush=0); mat('aluz',(.62,.65,.69),1,.27,brush=2)
    mat('fin',(.66,.69,.73),1,.26); mat('steel',(.36,.39,.43),1,.36,brush=1); mat('graph',(.115,.125,.145),1,.34,grain=.2); mat('graph2',(.17,.185,.21),1,.30,brush=1)
    mat('black',(.012,.013,.016),0,.45); mat('chip',(.016,.017,.02),0,.38,grain=.15); mat('gold',(.85,.58,.25),1,.25); mat('copper',(.80,.40,.24),1,.22)
    mat('white',(.72,.75,.78),0,.5); mat('label',(.55,.58,.62),0,.55); mat('cap',(.42,.36,.28),0,.4); mat('silver',(.75,.77,.8),1,.2); mat('mark',(.34,.37,.41),0,.6)
    mat('ice',(.05,.3,.4),0,.4,emit=(.22,.72,1),power=5); mat('blue',(.02,.09,.32),0,.35); mat('substrate',(.03,.10,.075),0,.35,coat=.4)
class G:
    """一个部件组:空物体做父级,动画只移动父级。"""
    def __init__(s,name): s.e=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(s.e); s.name=name; s.objs=[]
    def add(s,o): o.parent=s.e; s.objs.append(o); return o
def link(me,name,m,g=None,bevel=0,seg=2,smooth=False):
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(M[m] if isinstance(m,str) else m)
    if bevel:
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=.6; b.harden_normals=False
    if smooth: me.shade_smooth()
    if g: g.add(o)
    return o
def boxes(L,m,g=None,bevel=.006,seg=2,name='bx'):
    """L: [(cx,cy,cz,sx,sy,sz)...] 合并成一个网格"""
    v=[];f=[]
    for cx,cy,cz,sx,sy,sz in L:
        i=len(v)
        for dz in(-.5,.5):
            for dx,dy in((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)): v.append((cx+dx*sx,cy+dy*sy,cz+dz*sz))
        f+=[(i+3,i+2,i+1,i),(i+4,i+5,i+6,i+7),(i,i+1,i+5,i+4),(i+1,i+2,i+6,i+5),(i+2,i+3,i+7,i+6),(i+3,i,i+4,i+7)]
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.update(); return link(me,name,m,g,bevel,seg)
def cyls(L,m,g=None,axis='z',n=24,bevel=0,name='cy'):
    """L: [(cx,cy,cz,r,h)...]"""
    v=[];f=[]
    for cx,cy,cz,r,h in L:
        i=len(v)
        for s in(-.5,.5):
            for k in range(n):
                a=2*math.pi*k/n; p=(r*math.cos(a),r*math.sin(a),s*h)
                if axis=='y': p=(p[0],-p[2],p[1])
                if axis=='x': p=(p[2],p[0],p[1])
                v.append((cx+p[0],cy+p[1],cz+p[2]))
        f.append(tuple(range(i+n-1,i-1,-1))); f.append(tuple(range(i+n,i+2*n)))
        f+=[(i+k,i+(k+1)%n,i+n+(k+1)%n,i+n+k) for k in range(n)]
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.update(); o=link(me,name,m,g,bevel)
    for p in me.polygons: p.use_smooth=len(p.vertices)==4
    return o
def pcb(cx,cy,cz,sx,sy,t,tex,g):
    boxes([(cx,cy,cz-t/2,sx,sy,t)],'black',g,.004)
    me=bpy.data.meshes.new('pcbtop'); a,b=sx/2-.006,sy/2-.006
    me.from_pydata([(cx-a,cy-b,cz+.0008),(cx+a,cy-b,cz+.0008),(cx+a,cy+b,cz+.0008),(cx-a,cy+b,cz+.0008)],[],[(0,1,2,3)])
    uv=me.uv_layers.new(); 
    for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=c
    return link(me,'pcbtop',pcbmat(tex),g)
def perf(cx,cy,cz,w,h,pitch,r,m,g,plane='xy',t=.012,rim=.04):
    """真实冲孔板:每格一个 16 边孔,错排不做,四周留边"""
    nx,ny=int((w-2*rim)/pitch),int((h-2*rim)/pitch); W,H=nx*pitch,ny*pitch; v=[];f=[]
    def P(x,y): 
        return {'xy':(cx+x,cy+y,cz),'xz':(cx+x,cy,cz+y),'yz':(cx,cy+x,cz+y)}[plane]
    A=[2*math.pi*k/16 for k in range(16)]
    for i in range(nx):
        for j in range(ny):
            x0,y0=-W/2+(i+.5)*pitch,-H/2+(j+.5)*pitch; b=len(v)
            for a in A:
                c,s=math.cos(a),math.sin(a); q=pitch/2/max(abs(c),abs(s)); v.append(P(x0+c*q,y0+s*q)); v.append(P(x0+c*r,y0+s*r))
            for k in range(16):
                n=(k+1)%16; f.append((b+2*k,b+2*n,b+2*n+1,b+2*k+1))
    b=len(v)
    for x,y in((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2),(-W/2,-H/2),(W/2,-H/2),(W/2,H/2),(-W/2,H/2)): v.append(P(x,y))
    for k in range(4): n=(k+1)%4; f.append((b+k,b+n,b+4+n,b+4+k))
    me=bpy.data.meshes.new('perf'); me.from_pydata(v,[],f); me.update(); o=link(me,'perf',m,g)
    s=o.modifiers.new('s','SOLIDIFY'); s.thickness=t; s.offset=0; return o
def text(s,loc,size,m,g,rot=(0,0,0),align='CENTER'):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.size=size; c.align_x=align; c.align_y='CENTER'; c.extrude=.0012
    c.font=bpy.data.fonts.get('Inter Medium') or bpy.data.fonts.load(FONT,check_existing=True); c.materials.append(M[m])
    o=bpy.data.objects.new('t',c); o.location=loc; o.rotation_euler=rot; bpy.context.collection.objects.link(o); g.add(o); return o
def tube(pts,r,m,g):
    c=bpy.data.curves.new('tb','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=5; s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for b,p in zip(s.bezier_points,pts): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
    c.materials.append(M[m]); o=bpy.data.objects.new('tb',c); bpy.context.collection.objects.link(o); g.add(o); return o
def dup(o,loc,g=None):
    n=o.copy(); n.location=Vector(o.location)+Vector(loc); bpy.context.collection.objects.link(n)
    if g: g.add(n)
    return n
def dupset(objs,loc,g): return [dup(o,loc,g) for o in objs]

# ---------- 部件 ----------
def fan(cx,cy,cz,s,g):
    """80 mm 热插拔风扇模组,朝 -y"""
    d=.36; h=s/2; n=48; v=[];f=[]; R=h*.92
    for y in(cy-d/2,cy+d/2):
        for k in range(n):
            a=2*math.pi*k/n; c,q=math.cos(a),math.sin(a); e=h/max(abs(c),abs(q)); e=min(e,h*1.30)
            v.append((cx+c*e,y,cz+q*e)); v.append((cx+c*R,y,cz+q*R))
    for k in range(n):
        a,b=2*k,2*((k+1)%n); o=2*n
        f+=[(a,a+1,b+1,b),(o+a,o+b,o+b+1,o+a+1),(a,b,o+b,o+a),(a+1,o+a+1,o+b+1,b+1)]
    me=bpy.data.meshes.new('fr'); me.from_pydata(v,[],f); me.update(); link(me,'fr','black',g,.006)
    v=[];f=[]; rh=h*.38
    for b in range(9):
        a0=2*math.pi*b/9; i=len(v); K=8
        for j in range(K+1):
            r=rh*.95+(R*.96-rh*.95)*j/K; tw=.55-.25*j/K; sw=.28*(j/K)**1.4
            for u in range(6):
                q=(u/5-.5); a=a0+sw+q*.62; v.append((cx+r*math.cos(a),cy-.06+q*tw*.42+.03*math.sin(u/5*math.pi),cz+r*math.sin(a)))
        for j in range(K):
            for u in range(5): p=i+j*6+u; f.append((p,p+1,p+7,p+6))
    me=bpy.data.meshes.new('bl'); me.from_pydata(v,[],f); me.update(); o=link(me,'bl','graph2',g,0,2,True); o.modifiers.new('s','SOLIDIFY').thickness=.012
    cyls([(cx,cy-.06,cz,rh,.2)],'black',g,'y',40,.012); cyls([(cx,cy-.165,cz,rh*.72,.006)],'alux',g,'y',40)
    # 护网:同心环 + 辐条
    for r in(.34,.52,.70,.88):
        bpy.ops.mesh.primitive_torus_add(major_radius=h*r*1.02,minor_radius=.0065,major_segments=56,minor_segments=8,location=(cx,cy-d/2-.012,cz),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.data.materials.append(M['steel']); o.data.shade_smooth(); g.add(o)
    for a in(math.pi/4,3*math.pi/4):
        o=cyls([(0,0,0,.0065,h*2.3)],'steel',g,'x',8); o.location=(cx,cy-d/2-.012,cz); o.rotation_euler=(0,a,0)
def dimm(x,y,z,g,L=1.33):
    """RDIMM:竖插,长边沿 y"""
    t=.013; boxes([(x,y,z+.156,t,L,.312)],'black',g,.002)
    boxes([(x+s*(t/2+.005),y-L/2+.10+i*(L-.2)/9,z+.185,.010,.095,.13) for s in(-1,1) for i in range(10)],'chip',g,.002)
    boxes([(x+s*(t/2+.004),y,z+.06,.008,.10,.05) for s in(-1,1)],'chip',g,.002)
    boxes([(x+s*(t/2+.0008),y+o,z+.018,.0015,w,.036) for s in(-1,1) for o,w in((-.20,.80),(.42,.42))],'gold',g,0)
def heatsink(x,y,z,g,w=.80,d=1.02,h=1.02):
    boxes([(x,y,z+.03,w,d,.06)],'copper',g,.006)
    boxes([(x,y,z+.17+i*.030,w,d,.006) for i in range(int((h-.17)/.030))],'fin',g,0)
    top=z+.17+int((h-.17)/.030)*.030; boxes([(x,y,top,w,d,.014)],'aluz' if 0 else 'alu',g,.004)
    P=[(x+a*w*.30,y+b*d*.33) for a in(-1,0,1) for b in(-1,1)]
    cyls([(px,py,z+(top-z)/2+.03,.034,top-z+.02) for px,py in P],'copper',g,'z',24,.008)
    boxes([(x+s*(w/2-.02),y+q*(d/2+.045),z+.05,.10,.10,.03) for s in(-1,1) for q in(-1,1)],'steel',g,.005)
    cyls([(x+s*(w/2-.02),y+q*(d/2+.055),z+.09,.026,.07) for s in(-1,1) for q in(-1,1)],'silver',g,'z',20,.004)
def gpu(x,y,z,g,idx='01',w=.39,L=2.62,H=1.06):
    """双宽被动散热加速卡,竖插;正面 -y 端为进风格栅"""
    zc=z+H/2+.05
    boxes([(x+s*(w/2-.012),y,zc,.024,L,H) for s in(-1,1)],'graph',g,.008,3)
    boxes([(x,y,z+H+.05-.012,w,L,.024),(x,y,z+.05+.012,w,L,.024)],'graph',g,.008,3)
    boxes([(x,y+.06,zc+0,.004,L-.16,H-.06)]+[(x-w/2+.036+i*.0165,y+.02,zc,.0045,L-.10,H-.07) for i in range(20)],'fin',g,0)
    # 顶面:嵌入拉丝条 + 刻字
    boxes([(x,y+.10,z+H+.054,w*.56,L*.70,.012)],'alu',g,.003)
    boxes([(x,y-L*.30,z+H+.053,w*.56,.012,.012)],'ice',g,0)
    text(idx,(x,y-L*.37,z+H+.0515),.13,'label',g,(0,0,math.pi/2))
    cyls([(x+a*w*.40,y+b*L*.475,z+H+.052,.018,.008) for a in(-1,1) for b in(-1,1)],'silver',g,'z',16)
    # 侧面:大切角面板与散热槽
    for s in(-1,1):
        boxes([(x+s*(w/2+.003),y+.12,zc+.02,.010,L*.74,H*.66)],'graph2',g,.004)
        boxes([(x+s*(w/2+.009),y-L*.20+i*.05,zc+.02,.004,.014,H*.46) for i in range(18)],'black',g,0)
        boxes([(x+s*(w/2+.010),y+L*.33,zc+.02,.004,.012,H*.5)],'silver',g,0)
    # 进风端边框 + 供电口
    boxes([(x,y-L/2-.006,z+H+.03,w,.03,.05),(x,y-L/2-.006,z+.07,w,.03,.05)]+[(x+s*(w/2-.014),y-L/2-.006,zc,.03,.03,H) for s in(-1,1)],'aluz',g,.005)
    boxes([(x,y-.10,z+.018,.016,.90,.075)],'black',g,.002); boxes([(x+s*.009,y-.10,z+.010,.0015,.86,.05) for s in(-1,1)],'gold',g,0)
def ssd(x,y,z,g,h=.72,w=.158):
    """竖插 2.5 英寸热插拔盘:铝壳 + 托架面板"""
    boxes([(x,y+.06,z,w*.86,1.0,h*.94)],'alu',g,.008)
    boxes([(x-w*.435,y+.14,z,.004,.62,h*.66),(x+w*.435,y+.14,z,.004,.62,h*.66)],'label',g,0)
    boxes([(x+s*w*.44,y+.14,z+.12-i*.055,.003,.5-(i%3)*.12,.014) for s in(-1,1) for i in range(5)],'black',g,0)
    boxes([(x,y-.475,z,w,.07,h)],'graph',g,.010,3)
    boxes([(x,y-.517,z+.055,w*.56,.022,h*.60)],'graph2',g,.008,3)
    boxes([(x,y-.529,z-.14+i*.044,w*.36,.008,.018) for i in range(9)],'black',g,.002)
    boxes([(x,y-.518,z-h*.36,w*.50,.024,.07)],'alux',g,.006,3)
    boxes([(x-w*.22,y-.514,z+h*.435,.016,.012,.016)],'ice',g,0)
def psu(x,y,z,g,w=.80,L=2.5,h=.40):
    boxes([(x,y,z,w,L,h)],'steel',g,.010,3)
    boxes([(x-.05,y-.3,z+h/2+.001,w*.62,.9,.003)],'label',g,0)
    boxes([(x-.10+(i%2)*.02,y-.02-i*.07,z+h/2+.003,w*.42-(i%3)*.09,.016,.002) for i in range(9)],'black',g,0)
    boxes([(x+i*.052-.23,y+.75,z+h/2+.001,.022,.5,.004) for i in range(10)],'black',g,.001)
    boxes([(x,y-L/2-.05,z-.05,w*.62,.12,.03)],'gold',g,.002)
    fan_y=y+L/2; boxes([(x,fan_y+.03,z,w,.06,h)],'graph',g,.008); boxes([(x+w*.3,fan_y+.14,z,.05,.18,.24)],'graph2',g,.012,3)
