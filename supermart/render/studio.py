from lib import *
def area(name,loc,target,size,power,col,sy=None):
    l=bpy.data.lights.new(name,'AREA'); l.energy=power; l.color=col; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new(name,l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def camera(az,el,dist,target,lens):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; aim(o,az,el,dist,target); return o
def aim(o,az,el,dist,target):
    a,e=math.radians(az),math.radians(el); T=Vector(target); p=T+dist*Vector((-math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e))); o.location=p; o.rotation_euler=(T-p).to_track_quat('-Z','Y').to_euler()
def setup(w,h,spp,world=(.010,.016,.028),ws=1):
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.samples=spp; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.adaptive_threshold=.03
    c.max_bounces=8; c.glossy_bounces=5; c.diffuse_bounces=3; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=4
    s.render.film_transparent=True; s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; s.render.use_persistent_data=True
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='AgX'
    try: s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e: print(e)
    s.view_settings.exposure=.45
    W=bpy.data.worlds.new('w'); s.world=W; W.use_nodes=True; n=next(x for x in W.node_tree.nodes if x.type=='BACKGROUND'); n.inputs[0].default_value=(*world,1); n.inputs[1].default_value=ws
def dark(tz=2):
    T=(0,0,tz); L={}
    L['top']=area('top',(-2,3,14),T,8,2300,(.94,.97,1),8)
    L['key']=area('key',(-10,-7,6),T,4,560,(.90,.95,1),8)
    L['rimR']=area('rimR',(10,5,3.5),T,1.4,1300,(.42,.78,1),10)
    L['rimL']=area('rimL',(-9,9,3),T,1.2,520,(.50,.80,1),10)
    L['front']=area('front',(5,-14,4),T,7,620,(.88,.94,1),3)
    L['edge']=area('edge',(-14,-2,1.0),T,.5,260,(.80,.92,1),12)
    return L
