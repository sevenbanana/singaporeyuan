# 卓迅科技 Supermart 官网重构 · 第一阶段

静态页面,不依赖框架。首页只做品牌展示(少文字、大画面),业务细节和表单在内页。页面在 `public/supermart-exploded/`,供审阅,地址 `/supermart-exploded/index.html`(公开、不被搜索引擎收录);本目录放模型和脚本。

```
public/supermart-exploded/     可直接部署的页面
  index.html          首页:一镜到底(芯片 → 组装 → 入柜 → 机房)→ 产品 → 联系
  services.html       服务内页(四项业务详情,#source #integrate #optimize #recover)
  contact.html        需求表单(?w=0–4 预选需求类型)
  assets/content.js   产品、业务、表单文案和链接、表单设置(改内容只动这里)
  assets/site.css     设计系统(颜色、字体、间距在 :root)
  assets/site.js      首页:长镜头播放引擎(后台解码、相邻帧融合)、滚动时间线、产品
  assets/inner.js     内页:业务展开、表单
  assets/film/        长镜头画面(l 横版 / p 手机竖版 / film.js 帧位置)
  assets/seq/         服务页右侧的拆解图序列(l 桌面 / s 手机)
render/               三维模型与渲染(Blender Python,Cycles)
scripts/fonts.py      中文字体按用字裁切
```

本地预览:`cd public/supermart-exploded && python3 -m http.server 8102`

## 接表单后台

`content.js` 的 `form.endpoint` 留空时,提交会打开访客的邮件程序。填入接口地址后改为 POST JSON;接口返回 2xx 才显示成功。

## 改了中文文案

重跑 `scripts/fonts.py`,否则新出现的字会退回系统字体:

    npm pack @fontsource-variable/noto-sans-sc   # 解压后把 files 目录传给脚本
    pip install fonttools brotli
    python supermart/scripts/fonts.py <files 目录>

## 重新渲染

    pip install bpy pillow numpy fonttools
    cd supermart/render
    python textures.py TEX && python chiptex.py TEX

首页长镜头(4 核 CPU 约 3 小时;可中断,重跑会跳过已完成的帧):

    python film.py --tex TEX --out OUT/film --n 145 --meta
    python film.py --tex TEX --out OUT/F  --n 145 --w 1344 --spp 12
    python film.py --tex TEX --out OUT/HD --us 0  --w 2400 --spp 40
    python film.py --tex TEX --out OUT/V  --n 145 --w 630  --spp 12 --portrait
    python film.py --tex TEX --out OUT/FM --n 145 --w 1344 --spp 12 --mid 84,130
    python film.py --tex TEX --out OUT/VM --n 145 --w 630  --spp 12 --mid 84,130 --portrait
    python filmpack.py OUT ../../public/supermart-exploded

镜头路线、部件进场和灯光都在 `film.py` 里按进度 u(0–1)写;先用 `--us 0,.2,.5 --w 640 --spp 10` 出草图。
产品图用 `products.py`,服务页拆解图用 `hero.py`,由 `pack.py` 打包。
