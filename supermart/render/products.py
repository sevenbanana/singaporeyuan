"""九类产品,同一机位、同一灯光、同一画幅。"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib; from lib import *; import server,studio,argparse
p=argparse.ArgumentParser(); p.add_argument('--tex'); p.add_argument('--out'); p.add_argument('--w',type=int,default=700); p.add_argument('--spp',type=int,default=48); p.add_argument('--only',default=''); a=p.parse_args(); lib.TEX=a.tex
def rot(g,rx=0,ry=0,rz=0,loc=(0,0,0),s=1): g.e.rotation_euler=[math.radians(q) for q in(rx,ry,rz)]; g.e.location=loc; g.e.scale=(s,)*3
def bga(g,x,y,z,w,d,h=.012*10,label=(),dots=True,balls=False):
    boxes([(x,y,z+.02,w,d,.04)],'substrate',g,.004); boxes([(x,y,z+.04+h/2,w*.985,d*.985,h)],'chip',g,.012,3)
    T=z+.04+h
    for i,s in enumerate(label): text(s,(x-w*.40,y+d*.30-i*w*.13,T+.0005),w*(.105 if i==0 else .075),'mark',g,align='LEFT')
    cyls([(x-w*.40,y-d*.40,T+.0004,w*.025,.001)],'mark',g)
    if balls:
        n=14; cyls([(x+(i-n/2+.5)*w/n*.9,y+(j-n/2+.5)*d/n*.9,z-.02,w*.022,.04) for i in range(n) for j in range(n) if not(4<=i<=9 and 4<=j<=9)],'silver',g,'z',12)
def srv():
    g=server.build(); server.pose(g,0); return (0,0,.8),9.6
def acc():
    g=G('a'); gpu(0,0,0,g,'01',.40,2.67,1.11); rot(g,0,-90,0,(0,0,.2)); g2=G('b'); gpu(0,0,0,g2,'02',.40,2.67,1.11); rot(g2,0,0,0,(.95,.55,-.2)); return (.1,.25,.35),4.0
def disk():
    g=G('s'); boxes([(0,0,.075,.70,1.0,.15)],'alu',g,.012,3); boxes([(0,-.02,.151,.58,.74,.003)],'graph2',g,0); text('NVMe SSD',(-.24,.24,.1535),.072,'white',g,align='LEFT'); text('U.2  2.5"',(-.24,.13,.1535),.045,'mark',g,align='LEFT')
    boxes([(-.24+w/2,-.10-i*.05,.1535,w,.012,.001) for i,w in enumerate((.40,.30,.44,.22))],'mark',g,0); cyls([(sx*.31,sy*.46,.151,.016,.006) for sx in(-1,1) for sy in(-1,1)],'silver',g,'z',20); boxes([(0,-.505,.06,.40,.03,.06)],'black',g,.004); boxes([(-.17+i*.02,-.522,.06,.009,.004,.03) for i in range(18)],'gold',g,0); rot(g,0,0,0,(-.62,-.35,0))
    h=G('h'); boxes([(0,0,.03,1.016,1.47,.06)],'steel',h,.010); boxes([(s*.493,0,.14,.03,1.47,.24) for s in(-1,1)]+[(0,s*.72,.14,1.016,.03,.24) for s in(-1,1)],'alux',h,.010,3)
    cyls([(0,.21,.13+i*.035,.47,.012) for i in range(3)],'silver',h,'z',128,.002); cyls([(0,.21,.20,.13,.05)],'alux',h,'z',64,.008); cyls([(.10*math.cos(k*math.pi/3),.21+.10*math.sin(k*math.pi/3),.228,.013,.008) for k in range(6)],'steel',h,'z',16)
    ar=boxes([(0,.34,0,.10,.62,.018),(0,.66,0,.045,.10,.012)],'alu',h,.006); ar.location=(.30,-.52,.225); ar.rotation_euler=(0,0,math.radians(24)); cyls([(.30,-.52,.20,.085,.07)],'silver',h,'z',40,.008); boxes([(.12,-.55,.12,.46,.24,.10)],'graph2',h,.012); boxes([(-.30,-.53,.10,.30,.26,.05)],'black',h,.01)
    rot(h,0,0,0,(.50,.28,0)); return (.02,0,.05),2.75
def mem():
    for i in range(4):
        g=G('m'); dimm(0,0,0,g); rot(g,0,0,-68,(-.32+i*.24,.42-i*.30,0),1.35)
    return (.02,0,.20),2.45
def nand():
    Z=[(-.78,.10,0),(.62,.62,0),(-.20,-.52,0),(.52,-.30,0)]
    for i,(x,y,z) in enumerate(Z):
        g=G('n'); L=('3D NAND','TLC') if i<2 else ('3D NAND','QLC'); bga(g,0,0,0,.52,.68,.05,L); rot(g,0,0,0,(x,y,0))
    g=G('st'); 
    for k in range(9): boxes([(k*.012*(1 if k<5 else -1)+(0 if k<5 else .108)-.04,0,.062+k*.030,.40,.52,.020)],'silver' if k%2 else 'wafer',g,.002)
    rot(g,0,0,0,(-.12,.42,0),1.15); boxes([(0,0,.025,.52,.66,.05)],'substrate',g,.004)
    return (0,0,.10),2.55
def emb():
    g=G('e'); bga(g,0,0,0,.70,.80,.06,('UFS',)); rot(g,0,0,0,(-.42,-.18,0))
    g=G('e2'); bga(g,0,0,0,.70,.80,.06,(),balls=True); rot(g,0,180,0,(.52,.30,.12))
    g=G('e3'); bga(g,0,0,0,.42,.50,.05,('eMMC',)); rot(g,0,0,0,(.36,-.52,0)); g=G('e4'); bga(g,0,0,0,.42,.50,.05,('eMCP',)); rot(g,0,0,0,(-.36,.62,0)); return (0,0,.03),2.6
def wafer():
    # 晶圆:每颗 die 单独的薄片,颜色随位置轻微偏移,边缘缺口
    g=G('w'); cyls([(0,0,0,1.5,.012)],'silver',g,'z',256,.003); n=24; p=3.0/n; D={0:[],1:[],2:[]}
    for i in range(n):
        for j in range(n):
            x,y=-1.5+(i+.5)*p,-1.5+(j+.5)*p
            if max(math.hypot(x+sx*p/2,y+sy*p/2) for sx in(-1,1) for sy in(-1,1))<1.47: D[(i+j)%3].append((x,y))
    for q,L in D.items():
        boxes([(x,y,.007,p*.94,p*.94,.002) for x,y in L],'die%d'%q,g,0); boxes([(x-p*.18,y+p*.12,.0085,p*.42,p*.48,.001) for x,y in L]+[(x+p*.26,y,.0085,p*.24,p*.74,.001) for x,y in L],'dieb',g,0)
    rot(g,30,0,-14,(0,0,.45)); return (0,0,.40),4.0
def net():
    g=G('sw'); W,Dp,H=4.4,3.6,.44; boxes([(0,0,H/2,W,Dp,H)],'graph2',g,.012,3); boxes([(0,-Dp/2-.02,H/2,W+.42,.04,H)],'graph',g,.010,3)
    for r in range(2):
        for i in range(16): 
            x=-1.92+i*.205+(i//4)*.05; z=.125+r*.185; boxes([(x,-Dp/2-.045,z,.185,.03,.115)],'silver',g,.004); boxes([(x,-Dp/2-.058,z,.160,.02,.085)],'black',g,.003); boxes([(x,-Dp/2-.066,z-.02,.10,.01,.012)],'gold',g,0)
    boxes([(-1.92+i*.205+(i//4)*.05,-Dp/2-.045,.222,.05,.012,.010) for i in range(16) if i%5],'ice',g,0)
    boxes([(1.88,-Dp/2-.045,.30,.24,.02,.14),(1.88,-Dp/2-.045,.12,.24,.02,.12)],'silver',g,.004); boxes([(1.88,-Dp/2-.056,.30,.17,.012,.09),(1.88,-Dp/2-.056,.12,.17,.012,.07)],'black',g,.002)
    perf(0,.75,H+.004,3.6,1.5,.09,.030,'graph',g,'xy',.01); cyls([(s*2.0,y,H+.003,.03,.008) for s in(-1,1) for y in(-1.6,0,1.6)],'silver',g,'z',20)
    # QSFP 光模块与跳线
    for i,x in enumerate((-1.92,-1.715,-1.51)):
        boxes([(x,-Dp/2-.22,.31,.165,.34,.085)],'silver',g,.008); boxes([(x,-Dp/2-.44,.31,.12,.14,.05)],'blue',g,.01); tube([(x,-Dp/2-.5,.31),(x-.05,-Dp/2-.95,.24-.02*i),(x-.55,-Dp/2-1.35,-.05),(x-3.2,-Dp/2-1.5+.12*i,-.10)],.022,'blue',g)
    return (-.15,-.35,.15),6.0
def comp():
    R=random.Random(2); g=G('c')
    def soic(x,y,w,d,n,lab,rz=0):
        q=G('q'); boxes([(0,0,.09,w,d,.13)],'chip',q,.014,3); 
        boxes([(-w/2+(i+.5)*w/n,s*(d/2+.03),.085,w/n*.42,.07,.018) for i in range(n) for s in(-1,1)]+[(-w/2+(i+.5)*w/n,s*(d/2+.065),.05,w/n*.42,.018,.085) for i in range(n) for s in(-1,1)]+[(-w/2+(i+.5)*w/n,s*(d/2+.095),.010,w/n*.42,.07,.018) for i in range(n) for s in(-1,1)],'silver',q,.002)
        text(lab,(0,0,.1555),d*.20,'mark',q); cyls([(-w*.40,-d*.32,.1555,.018,.001)],'mark',q); rot(q,0,0,rz,(x,y,0))
    def qfp(x,y,w,n,lab):
        q=G('q'); boxes([(0,0,.08,w,w,.11)],'chip',q,.014,3); L=[]
        for i in range(n):
            o=-w/2+w*.06+(i+.5)*w*.88/n; b=w*.88/n*.45
            for s in(-1,1): L+=[(o,s*(w/2+.03),.07,b,.06,.014),(o,s*(w/2+.055),.04,b,.014,.07),(o,s*(w/2+.085),.008,b,.07,.014),(s*(w/2+.03),o,.07,.06,b,.014),(s*(w/2+.055),o,.04,.014,b,.07),(s*(w/2+.085),o,.008,.07,b,.014)]
        boxes(L,'silver',q,0); text(lab,(0,.04,.1355),w*.13,'mark',q); cyls([(-w*.38,-w*.38,.1355,.022,.001)],'mark',q); q.e.location=(x,y,0)
    qfp(-.28,.12,.78,22,'MCU'); soic(.62,.42,.62,.36,8,'PMIC'); soic(.55,-.62,.46,.34,4,'LDO')
    for x,y,h in((.30,-.18,.34),(.56,-.14,.34),(1.05,-.18,.24)): cyls([(x,y,.03+h/2,.105,h)],'silver',g,'z',48); boxes([(x,y,.02,.23,.23,.04)],'black',g,.01); boxes([(x+.05,y,.0305+h,.05,.13,.001)],'black',g,0)
    for x,y in((-.98,.42),(-.98,.05)): boxes([(x,y,.11,.30,.30,.20)],'graph',g,.03,3); boxes([(x+s*.13,y,.03,.06,.2,.05) for s in(-1,1)],'silver',g,.004); text('1R0',(x,y,.2105),.075,'mark',g)
    P=[(-.9+i*.13,-.62+(i%2)*.0) for i in range(9)]+[(-.9+i*.13,-.44) for i in range(6)]
    boxes([(x,y,.03,.046,.052,.052) for x,y in P],'cap',g,.004); boxes([(x+s*.033,y,.03,.022,.056,.056) for x,y in P for s in(-1,1)],'silver',g,.005)
    boxes([(-.9+i*.13,.80,.02,.05,.05,.022) for i in range(12)],'black',g,.002); boxes([(-.9+i*.13+s*.034,.80,.02,.02,.054,.026) for i in range(12) for s in(-1,1)],'silver',g,.003)
    boxes([(.98,-.62,.05,.24,.18,.08)],'silver',g,.02,3); boxes([(1.12,.42,.05,.16,.24,.08)],'silver',g,.02,3)
    return (.05,0,.06),3.0
ALL={'server':srv,'gpu':acc,'disk':disk,'memory':mem,'nand':nand,'embedded':emb,'wafer':wafer,'network':net,'components':comp}
for k,f in ALL.items():
    if a.only and k not in a.only.split(','): continue
    reset(); mats(); mat('wafer',(.30,.36,.42),1,.2); 
    for q,c in enumerate(((.10,.16,.34),(.20,.15,.34),(.08,.24,.34))): mat('die%d'%q,c,1,.24)
    mat('dieb',(.36,.30,.42),1,.25)
    T,wd=f(); studio.setup(a.w,a.w*4//5,a.spp,(.55,.60,.66),.55); s=bpy.context.scene; s.view_settings.exposure=.1
    # 浅色棚拍:大柔光顶灯 + 侧光条,物体尺寸归一
    K=wd/3; c=Vector(T)
    def A(n,l,sz,pw,col,sy=None): studio.area(n,c+Vector(l)*K,c,sz*K,pw*K*K,col,sy and sy*K)
    A('top',(-1,1.5,6),4.5,260,(.97,.98,1),4.5); A('key',(-5,-4,3.5),2,150,(1,1,1),4); A('rim',(5,3,2),.8,170,(.75,.88,1),4); A('front',(2,-6,1.2),3,45,(1,1,1),1)
    bpy.ops.mesh.primitive_plane_add(size=60*K,location=(c.x,c.y,{'server':-.02,'network':-.14,'wafer':-.75}.get(k,-.012 if k!='gpu' else -.36))); bpy.context.object.is_shadow_catcher=True
    studio.camera(34,24,wd*5,T,36/2/ (1/ (2*5)) *.92/1.0)
    s.render.filepath=f'{a.out}_{k}.png'; bpy.ops.render.render(write_still=True)
