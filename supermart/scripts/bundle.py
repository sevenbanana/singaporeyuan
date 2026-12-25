"""把 public/supermart-exploded/ 打成一个可双击打开的 HTML(仅供审阅): python bundle.py 输出.html"""
import base64,glob,mimetypes,os,re,sys,json
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','supermart-exploded'); rd=lambda p:open(f'{S}/{p}',encoding='utf8').read()
def uri(p): m='font/woff2' if p.endswith('woff2') else 'image/webp' if p.endswith('webp') else mimetypes.guess_type(p)[0]; return f'data:{m};base64,'+base64.b64encode(open(f'{S}/{p}','rb').read()).decode()
css=re.sub(r'url\(([^)]+)\)',lambda m:f'url({uri("assets/"+m[1])})',rd('assets/site.css'))
js=rd('assets/site.js').replace('`assets/seq/mask-${k}.webp`','SM_A["mask-"+k]').replace("'assets/seq/full.webp'",'SM_A.full').replace('src="assets/products/${p.k}.webp"','src="${SM_A[p.k]}"')
A={os.path.basename(p)[:-5]:uri(os.path.relpath(p,S)) for p in glob.glob(S+'/assets/products/*.webp')+glob.glob(S+'/assets/seq/*.webp')}
F=[uri(f'assets/seq/l/{i:03d}.webp') for i in range(len(glob.glob(S+'/assets/seq/l/*.webp')))]
h=rd('index.html'); h=re.sub(r'<link rel="preload"[^>]*>\n','',h).replace('<link rel="stylesheet" href="assets/site.css">','<style>'+css+'</style>')
h=re.sub(r'(src|href)="(assets/[^"]+\.(?:webp|png))"',lambda m:f'{m[1]}="{uri(m[2])}"',h)
h=h.replace('<script src="assets/content.js"></script>','<script>'+rd('assets/content.js')+'</script>').replace('<script src="assets/seq.js"></script>','<script>'+rd('assets/seq.js')+f'window.SM_FILES={json.dumps(F)};window.SM_A={json.dumps(A)};</script>').replace('<script src="assets/site.js"></script>','<script>'+js+'</script>')
assert '"assets/' not in re.sub(r'dir=.*?;','',h.split('window.SM_FILES')[0]); open(sys.argv[1],'w',encoding='utf8').write(h); print(len(h)//2**20,'MB')
