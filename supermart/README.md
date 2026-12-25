# 卓迅科技 Supermart 官网重构 · 第一阶段

静态首页,不依赖框架。这个目录不在 `public/` 下,不会随 singaporeyuan.com 发布。

```
site/                 可直接部署的页面
  assets/content.js   文案、链接、表单设置(改内容只动这里)
  assets/site.css     设计系统(颜色、字体、间距在 :root)
  assets/site.js      滚动时间线、产品目录、表单
  assets/seq/         服务器拆解序列帧(l 桌面 / s 手机 / full 高清特写 / mask 部件遮罩)
render/               三维模型与渲染(Blender Python,Cycles)
scripts/fonts.py      中文字体按用字裁切
```

本地预览:`cd site && python3 -m http.server 8102`

## 接表单后台

`content.js` 的 `form.endpoint` 留空时,提交会打开访客的邮件程序。填入接口地址后改为 POST JSON;接口返回 2xx 才显示成功。

## 改了中文文案

重跑 `scripts/fonts.py`,否则新出现的字会退回系统字体:

    npm pack @fontsource-variable/noto-sans-sc   # 解压后把 files 目录传给脚本
    pip install fonttools brotli
    python scripts/fonts.py <files 目录>

## 重新渲染

    pip install bpy pillow numpy fonttools
    python render/textures.py TEX
    python render/hero.py --tex TEX --out OUT/seq   --t seq41 --w 1500 --spp 48
    python render/hero.py --tex TEX --out OUT/relit --t 0.5   --w 1500 --spp 64 --relit
    python render/hero.py --tex TEX --out OUT/m     --t 1     --w 1500 --masks
    python render/hero.py --tex TEX --out OUT/full  --t 1     --w 2400 --spp 48
    python render/hero.py --tex TEX --out OUT/meta  --t seq41 --w 200 --meta
    python render/products.py --tex TEX --out OUT/P --w 1400 --spp 64
    python render/pack.py OUT site

标注线和特写焦点由三维相机投影导出(`meta.json`),改模型或机位后会自动对齐。
