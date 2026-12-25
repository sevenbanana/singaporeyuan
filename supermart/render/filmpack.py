"""长镜头 PNG → 网页帧。用法: python filmpack.py OUT public/supermart-exploded
OUT 里:F_*.png 横版、V_*.png 竖版(各 145 张),FM_*.png / VM_*.png 机房段中间帧(film.py --mid),HD_000.png 首屏高清,film.json 画面宽度"""
import sys,os,glob,json,hashlib,shutil; from PIL import Image; from concurrent.futures import ThreadPoolExecutor
r,site=sys.argv[1:3]; A=site+'/assets/film'; N=145; shutil.rmtree(A,ignore_errors=True)
G=lambda k:{int(f[-7:-4]):f for f in glob.glob(f'{r}/{k}_[0-9]*.png') if os.path.getsize(f)>1000}
F,V,FM,VM=map(G,('F','V','FM','VM')); assert len(F)==N; mid=set(FM)&(set(VM) if len(V)==N else set(FM))
P=sorted([(i,F[i],V.get(i)) for i in range(N)]+[(i+.5,FM[i],VM.get(i)) for i in mid]); h=hashlib.md5()
def enc(q): f,o,c=q; Image.open(f).convert('RGB').save(o,quality=c,method=5); return os.path.getsize(o)
for d,k in(('l',1),('p',2)):
    if d=='p' and len(V)<N: print('竖版未齐,跳过'); continue
    os.makedirs(f'{A}/{d}'); print(d,len(P),sum(ThreadPoolExecutor(4).map(enc,[(q[k],f'{A}/{d}/{i:03d}.webp',74) for i,q in enumerate(P)]))//1024,'KB')
    for f in sorted(glob.glob(f'{A}/{d}/*.webp')): h.update(open(f,'rb').read())
enc((f'{r}/HD_000.png',A+'/poster.webp',84)); enc((F[112],A+'/end.webp',82)); p0=Image.open(V[0] if len(V)==N else r+'/HD_000.png').convert('RGB'); w,k=p0.size; p0=p0 if len(V)==N else p0.crop((int((w-k*.5625)*.64),0,int((w-k*.5625)*.64+k*.5625),k)); p0.save(A+'/poster-p.webp',quality=86,method=6)
m=json.load(open(r+'/film.json')); x=range(0,N,4)
open(A+'/film.js','w').write('/* 由 supermart/render/filmpack.py 生成:u 每帧在镜头中的位置,x/w 画面宽度(×100 mm) */\nwindow.SM_FILM='+json.dumps({'v':h.hexdigest()[:6],'p':int(len(V)==N),'u':[round(q[0]/(N-1),5) for q in P],'x':[round(i/(N-1),4) for i in x],'w':[round(m[i],2) for i in x]},separators=(',',':'))+';\n')
