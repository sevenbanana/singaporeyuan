"""渲染 PNG → 网页素材。用法: python pack.py <渲染目录> <site 目录>"""
import sys,json,glob,os
from PIL import Image
import numpy as np
r,site=sys.argv[1:3]; A=site+'/assets'; HERO=20
for d in('seq/l','seq/s','products'): os.makedirs(f'{A}/{d}',exist_ok=True)
fs=sorted(glob.glob(r+'/seq_*.png'))
def bb(im): a=np.asarray(im.getchannel('A'))>235; y,x=np.where(a); h,w=a.shape; return [round(float(v),4) for v in(x.min()/w,y.min()/h,(x.max()+1)/w,(y.max()+1)/h)]
def enc(q):
    i,f=q
    im=Image.open(f); im.resize((1400,1400),3).save(f'{A}/seq/l/{i:03d}.webp',quality=80,alpha_quality=80,method=5); im.resize((820,820),3).save(f'{A}/seq/s/{i:03d}.webp',quality=74,alpha_quality=70,method=5)
    if i==HERO: im.save(A+'/hero.webp',quality=88,method=6)
from concurrent.futures import ThreadPoolExecutor
list(ThreadPoolExecutor(4).map(enc,enumerate(fs)))
if os.path.exists(r+'/relit_000.png'): Image.open(r+'/relit_000.png').save(A+'/hero-lit.webp',quality=82,method=6)
for k in('gpu','mem','ssd'):
    f=f'{r}/m_mask_{k}.png'
    if os.path.exists(f):
        m=Image.open(f); l=m.convert('RGB').convert('L'); a=np.asarray(l).astype(float)*np.asarray(m.getchannel('A'))/255; o=Image.new('RGBA',l.size,(255,255,255,0)); o.putalpha(Image.fromarray(a.astype('uint8'))); o.resize((900,900),3).save(f'{A}/seq/mask-{k}.webp',quality=60,alpha_quality=85)
def feather(im):   # 淡出画幅四周(主要是投影),避免图片边缘出现硬线
    a=np.asarray(im).astype(float).copy(); h,w=a.shape[:2]; u=lambda n,p:np.clip(np.minimum(np.arange(n),np.arange(n)[::-1])/(n*p),0,1)
    m=np.minimum.outer(u(h,.16),u(w,.12)); m=m*m*(3-2*m); a[...,3]*=m; return Image.fromarray(a.astype('uint8'))
for f in glob.glob(r+'/P_*.png'): feather(Image.open(f)).save(f'{A}/products/'+os.path.basename(f)[2:-4]+'.webp',quality=86,method=6)
if os.path.exists(r+'/full_000.png'): Image.open(r+'/full_000.png').save(A+'/seq/full.webp',quality=80,method=6)
m=json.load(open(r+'/meta.json')); srv=r+'/P_server.png'
J={'n':len(fs),'hero':HERO,'nx':985,'f':[{'t':x['t'],'p':x['p']} if i==HERO else {'t':x['t']} for i,x in enumerate(m)],'focus':{k:m[-1]['p']['f_'+k] for k in('gpu','mem','ssd')},'land':{'seq':bb(Image.open(fs[0])),'img':bb(Image.open(srv)) if os.path.exists(srv) else [.1,.1,.9,.9]}}
open(A+'/seq.js','w').write('/* 由 render/pack.py 生成 */\nwindow.SM_SEQ='+json.dumps(J,separators=(',',':'))+';\n'); print(len(fs),J['land'],J['focus'])
