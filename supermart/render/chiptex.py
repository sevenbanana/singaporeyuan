"""芯片特写贴图(裸晶版图、封装基板走线)。用法: python chiptex.py TEX"""
import sys,random,math; from PIL import Image,ImageDraw,ImageFilter
o=sys.argv[1]; R=random.Random(11)
W,H=2600,3400; d=Image.new('RGB',(W,H),(70,84,104)); D=ImageDraw.Draw(d)
def cell(x,y,w,h,c):   # 一个功能块:细密的行/列
    D.rectangle((x,y,x+w,y+h),fill=c); k=R.choice((0,1,2)); s=R.choice((6,8,10,14)); e=tuple(int(v*R.uniform(.62,.82)) for v in c)
    if k!=1:
        for i in range(int(y)+3,int(y+h),s): D.line((x+3,i,x+w-3,i),fill=e,width=max(1,s//4))
    if k!=0:
        for i in range(int(x)+3,int(x+w),s*2): D.line((i,y+3,i,y+h-3),fill=e,width=max(1,s//4))
    D.rectangle((x,y,x+w,y+h),outline=(28,34,46),width=4)
def split(x,y,w,h,n):
    if n==0 or min(w,h)<46: cell(x+3,y+3,w-6,h-6,R.choice([(92,108,130),(112,124,142),(78,94,118),(128,136,148),(86,100,120),(104,112,128),(140,132,118)])); return
    q=R.uniform(.3,.7)
    if w>h*.9: split(x,y,w*q,h,n-1); split(x+w*q,y,w*(1-q),h,n-1)
    else: split(x,y,w,h*q,n-1); split(x,y+h*q,w,h*(1-q),n-1)
cw,ch=(W-360)//4,(H-560)//6
T=[(i,)for i in range(3)]
for i in range(4):
    for j in range(6):
        R.seed(5+(j%2)); x,y=180+i*cw,280+j*ch; split(x+12,y+12,cw-24,ch-24,6)   # 计算阵列:重复单元
R.seed(9)
for x in range(60,W-60,88):
    for y in(50,H-210): cell(x,y,76,160,(112,124,140))
for y in range(300,H-300,120):
    for x in(30,W-150): cell(x,y,116,104,(104,118,138))
d.save(o+'/die.png')
W,H=2220,2940; b=Image.new('RGB',(W,H),(9,15,20)); m=Image.new('L',(W,H),0); B=ImageDraw.Draw(b); M=ImageDraw.Draw(m); R.seed(3)
def ln(p,w=3,c=(26,42,50)): B.line(p,fill=c,width=w,joint='curve')
for s in(-1,1):
    for i in range(150):   # 扇出走线
        u=(i-75)/75; x0,y0=W/2+u*620,H/2+s*920; x1=W/2+u*1040; ln([(x0,y0),(x0,y0+s*60),(x1,y0+s*(60+abs(x1-x0))),(x1,H/2+s*1440)])
    for i in range(190):
        u=(i-95)/95; y0,x0=H/2+u*880,W/2+s*720; y1=H/2+u*1380; ln([(x0,y0),(x0+s*40,y0),(x0+s*(40+abs(y1-y0)*.5),y1),(W/2+s*1090,y1)])
for _ in range(900):
    x,y=R.uniform(20,W-20),R.uniform(20,H-20); r=R.choice((5,6,8))
    if abs(x-W/2)>720 or abs(y-H/2)>930: B.ellipse((x-r,y-r,x+r,y+r),fill=(190,140,72)); M.ellipse((x-r,y-r,x+r,y+r),fill=255)
for i in range(60):
    for s in(0,1):
        x=60+i*35.6; y=26 if s==0 else H-44; B.rectangle((x,y,x+20,y+18),fill=(200,150,80)); M.rectangle((x,y,x+20,y+18),fill=255)
b.save(o+'/pkg.png'); m.save(o+'/pkg_m.png')
