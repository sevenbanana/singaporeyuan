"""把思源黑体可变字体切成页面实际用到的字,固定三个字重。改了中文文案后重跑:
   python fonts.py <@fontsource-variable/noto-sans-sc/files 目录>"""
import sys,glob,os,re,tempfile
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset,merge
src=sys.argv[1]; root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','supermart-exploded')
txt=''.join(open(f,encoding='utf8').read() for f in glob.glob(root+'/*.html')+glob.glob(root+'/assets/*.js'))
need={ord(c) for c in txt if ord(c)>0x2000}|{ord(c) for c in '\uff0c\u3002\u3001\uff1a\uff1b\uff1f\uff01\uff08\uff09\u300c\u300d\u2026\u00b7'}
tmp=tempfile.mkdtemp(); have=set(); parts=[]
for f in sorted(glob.glob(src+'/*wght-normal.woff2')):
    c=set(TTFont(f,lazy=True).getBestCmap())&need-have
    if c: parts.append((f,c)); have|=c
def opts():
    o=subset.Options(); o.layout_features=['*']; o.notdef_outline=True; return o
for w in(360,420,520):
    out=[]
    for i,(f,c) in enumerate(parts):
        t=TTFont(f); s=subset.Subsetter(opts()); s.populate(unicodes=c); s.subset(t); t=instantiateVariableFont(t,{'wght':w}); t.flavor=None
        for k in('GSUB','GPOS','GDEF','STAT','vhea','vmtx','VORG','BASE'): 
            if k in t: del t[k]
        p=f'{tmp}/{w}_{i}.ttf'; t.save(p); out.append(p)
    m=merge.Merger().merge(out); m.flavor='woff2'; p=f'{root}/assets/fonts/sc-{w}.woff2'; m.save(p); print(w,len(have),os.path.getsize(p)//1024,'KB')
print('missing',''.join(chr(c) for c in need-have))
