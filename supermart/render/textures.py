"""PCB 走线贴图(颜色 + 金属遮罩)。纯程序生成,不含任何品牌标识。"""
import random, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
def pcb(path, w, h, seed=1, base=(9,12,15), trace=(21,30,36)):
    R=random.Random(seed); im=Image.new('RGB',(w,h),base); d=ImageDraw.Draw(im)
    m=Image.new('L',(w,h),0); dm=ImageDraw.Draw(m)
    for _ in range(int(w*h/42000)):
        x,y=R.randrange(w),R.randrange(h); n=R.randrange(3,14); p=R.choice([7,8,10])
        L1,L2,L3=[R.randrange(60,420) for _ in range(3)]; hor=R.random()<.5; s=R.choice([-1,1])
        for i in range(n):
            o=i*p
            if hor: pts=[(x,y+o),(x+L1-o*s*.41,y+o),(x+L1+L2-o*s*.41,y+o+s*L2),(x+L1+L2+L3,y+o+s*L2)]
            else:   pts=[(x+o,y),(x+o,y+L1-o*s*.41),(x+o+s*L2,y+L1+L2-o*s*.41),(x+o+s*L2,y+L1+L2+L3)]
            d.line(pts,fill=trace,width=3)
            for q in (pts[0],pts[-1]):
                dm.ellipse([q[0]-4,q[1]-4,q[0]+4,q[1]+4],fill=255); d.ellipse([q[0]-4,q[1]-4,q[0]+4,q[1]+4],fill=(150,112,56)); d.ellipse([q[0]-2,q[1]-2,q[0]+2,q[1]+2],fill=(5,6,8))
    f=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf',20)
    for i in range(int(w*h/90000)):
        x,y=R.randrange(w),R.randrange(h); t=R.choice('RCUJLQ')+str(R.randrange(10,999))
        d.text((x,y),t,font=f,fill=(120,130,138))
        if R.random()<.5: d.rectangle([x-4,y+26,x+R.randrange(30,90),y+26+R.randrange(20,50)],outline=(105,114,122),width=2)
    im.save(path+'.png'); m.save(path+'_m.png')
if __name__=='__main__':
    o=sys.argv[1]
    pcb(o+'/pcb_main',4096,2600,3); pcb(o+'/pcb_gpu',4096,2800,8); pcb(o+'/pcb_small',2048,1024,5)
