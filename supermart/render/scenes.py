"""机房渲染 PNG → 网页图(横版 + 手机竖版裁切)。用法: python scenes.py <PNG 前缀> <页面目录>"""
import sys,os; from PIL import Image
pre,site=sys.argv[1:3]; o=site+'/assets/scenes'; os.makedirs(o,exist_ok=True)
for k,cx in(('ai',.80),('dc',.72),('gov',.62),('edge',.74)):
    m=Image.open(f'{pre}_{k}.png').convert('RGB'); m=m.resize((2000,1125),Image.LANCZOS) if m.width!=2000 else m
    m.save(f'{o}/{k}.webp',quality=80,method=6); w=700; x=int(min(max(m.width*cx-w/2,0),m.width-w)); m.crop((x,0,x+w,m.height)).save(f'{o}/{k}-m.webp',quality=80,method=6)
    print(k,os.path.getsize(f'{o}/{k}.webp')//1024,os.path.getsize(f'{o}/{k}-m.webp')//1024,'KB')
