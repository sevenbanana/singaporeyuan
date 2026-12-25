import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib; from lib import *; import server,studio
from bpy_extras.object_utils import world_to_camera_view
import json,argparse
p=argparse.ArgumentParser(); p.add_argument('--tex'); p.add_argument('--out'); p.add_argument('--t',default='1'); p.add_argument('--w',type=int,default=800); p.add_argument('--spp',type=int,default=32); p.add_argument('--relit',action='store_true'); p.add_argument('--meta',action='store_true'); p.add_argument('--masks',action='store_true'); a=p.parse_args()
lib.TEX=a.tex; reset(); mats(); g=server.build(); studio.setup(a.w,a.w,a.spp); L=studio.dark(2.2); cam=studio.camera(38,27,40,(0,0,2.2),115)
if a.relit:
    L['top'].data.energy*=.25; L['key'].data.energy*=.1; L['front'].data.energy*=2.5; L['rimR'].data.energy*=1.8; L['rimL'].data.energy*=1.6
    studio.area('sweep',(-13,-3,4),(0,0,2.6),1.2,2600,(.80,.92,1),9)
AN={'lid':(2.15,-2.2,1.78),'gpu':(2.0,.95,.95),'cpu':(1.44,-.95,1.25),'fan':(2.13,-2.56,1.45),'ssd':(2.03,-3.86,.70),
    'f_gpu':(0,1.7,1.2),'f_mem':(0,-.72,.36),'f_ssd':(0,-3.3,.5)}
def cama(t):
    # 拆解后半程上盖升得最快,镜头随之略微拉远并上移,避免出画
    k=math.sin(math.pi*(t-.5)*2)**2 if t>.5 else 0
    studio.aim(cam,34+7*t,24+5*t,40,(0,-.15+.25*t,.85+1.75*t+.25*k)); cam.data.lens=150-55*t-9*k
meta=[]
if a.t.startswith('seq'): n=int(a.t[3:]); ts=[i/(n-1) for i in range(n)]
else: ts=[float(x) for x in a.t.split(',')]
sc=bpy.context.scene
for i,t in enumerate(ts):
    server.pose(g,t); cama(t); bpy.context.view_layer.update()
    P={k:[round(q,4) for q in (lambda c:(c.x,1-c.y))(world_to_camera_view(sc,cam,g[{'f_gpu':'gpu','f_mem':'mem','f_ssd':'ssd'}.get(k,k)].e.matrix_world@Vector(v)))] for k,v in AN.items()}; meta.append({'t':round(t,4),'p':P})
    fn=f'{a.out}_{i:03d}.png'
    if not os.path.exists(fn) and not a.masks and not a.meta: sc.render.filepath=fn; bpy.ops.render.render(write_still=True)
json.dump(meta,open(a.out+'.json','w'))
if a.masks:
    # 部件遮罩:目标组白色自发光,其余黑色,保留遮挡关系
    def em(n,v): 
        m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); e=nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(v,v,v,1); o=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0],o.inputs[0]); return m
    wh,bl=em('w1',1),em('b0',0); sc.cycles.samples=16; sc.cycles.use_denoising=False; sc.view_settings.view_transform='Raw'; sc.view_settings.look='None'
    for k,S in {'gpu':['gpu','switch'],'cpu':['cpu'],'mem':['mem'],'ssd':['ssd'],'fan':['fan'],'psu':['psu'],'board':['board'],'tray':['tray','lid']}.items():
        for n,G_ in g.items():
            for o in G_.objs:
                for s in o.material_slots: s.link='OBJECT'; s.material=wh if n in S else bl
        sc.render.filepath=f'{a.out}_mask_{k}.png'; bpy.ops.render.render(write_still=True)
