"""长镜头 PNG → 网页帧。用法: python filmpack.py OUT public/supermart-exploded(目录里有 F_*.png 横版、V_*.png 竖版、HD_000.png、film.json)"""
import sys,os,glob,json,hashlib; from PIL import Image; from concurrent.futures import ThreadPoolExecutor
r,site=sys.argv[1:3]; A=site+'/assets/film'; N=145; tot=0
def enc(q): f,o=q; Image.open(f).convert('RGB').save(o,quality=76,method=5); return os.path.getsize(o)
for k,d in(('F','l'),('V','p')):
    os.makedirs(f'{A}/{d}',exist_ok=True); fs=sorted(glob.glob(f'{r}/{k}_*.png')); have={int(f[-7:-4]):f for f in fs if os.path.getsize(f)>1000}
    if have: print(d,len(have),sum(ThreadPoolExecutor(4).map(enc,[(f,f'{A}/{d}/{i:03d}.webp') for i,f in have.items()]))//1024,'KB')
for s,o,q in((f'{r}/HD_000.png','poster',84),(f'{r}/V_000.png','poster-p',84)):
    if os.path.exists(s): Image.open(s).convert('RGB').save(f'{A}/{o}.webp',quality=q,method=6)
m=json.load(open(r+'/film.json')); x=list(range(0,N,4)); v=hashlib.md5(b''.join(open(f,'rb').read() for f in sorted(glob.glob(A+'/l/*.webp')))).hexdigest()[:6]
open(A+'/film.js','w').write('/* 由 supermart/render/filmpack.py 生成:x 帧号,w 画面宽度(×100 mm) */\nwindow.SM_FILM='+json.dumps({'n':N,'v':v,'x':x,'w':[round(m[i],2) for i in x]},separators=(',',':'))+';\n')
