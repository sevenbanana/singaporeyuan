# 新加坡小圆姐网站 · 协作约定

## 指南 / 专题页的呈现方式

- `public/guides/` 下新做的指南、政策解读、专题页,一律用**互动滚动式**呈现,
  参照 `public/guides/wealth-across-cycles.html`(线上 `/guides/wealth-across-cycles.html`):
  深色海军蓝场景、背景色随章节变化、手绘插画视差、章节开篇大编号、滚动时淡入 / 图表绘制 / 数字滚动、
  右侧章节导航点、可点可拖的互动模块(按钮切换、滑块测算、点开卡片),结尾是联系卡和免责声明。
  `public/guides/outbound-investment.html` 是按这套做法写的政策速读示例。
- 不再做 `tax-savings.html`、`healthcare.html` 那种米白底长文卡片版式。
- 深色背景上的浅色卡片 / 图表框用**冷色冰蓝白**(`#F1F5FA → #DFE7F1` 渐变,
  细边 `rgba(141,185,226,.45)`),标题用深海军蓝、图标保留金色;
  不用暖米色(`#F4EEE1`),它和深海军蓝背景不协调。
- 卡片、要点配手绘线稿图标(64×64,与插画同一 `rough-s` 滤镜),
  流程、分类关系能画就画成可点击的示意图。
- 头像、微信二维码直接引用 `/avatar-round.png`、`/wechat-qr.png`,不要内嵌 base64。
- 静态 `.html` 不经过站点密码中间件(见 `middleware.ts` 的 matcher),默认公开;
  需要密码的页面要单独处理。
- 新指南在资源中心 `app/[locale]/resources/page.tsx` 加卡片(中英文案),
  封面插画加在 `ResourceArt.tsx`。

## 客户保单总结页 (`public/proposals/policy-summary-*.html`)

- 这类页面自带访问密码,客户资料(姓名、保单号、保费)用密码加密后放在页面里的
  `<script id="enc">`,仓库里没有明文。加解密见 `scripts/policy-summary-crypt.mjs`。
- **访问密码一律不写进仓库**(仓库是公开的)。密码统一放在小圆姐 Google Drive 里、
  名为「客户保单页访问密码」的表格(按页面文件名一行一条)。
  要改某页资料时,先从那张表读对应密码,再 decrypt → 改 → encrypt。
- 新建同类页面时,密码也只填进那张表,不要出现在代码、提交信息或 PR 里。

## 客户展示台 board.singaporeyuan.com (`public/board/`)

- 给客户当面讲解用的私人展示台(iPad 横屏、可装到主屏幕),整站要登录:
  密码只放 Vercel 环境变量 `BOARD_PASSWORD`,不进仓库。`middleware.ts` 对 board 域名和
  任何域名下的 `/board/` 都拦截(连静态 `.html` 也拦),公开的只有登录页、扫码留资页 `lead.html`、
  `assets/` 下的 css/js 和 PWA 图标(见 `lib/board-auth.ts`)。
- 首页是 House of Protection 房子:地基 住院 / 意外,四面墙 人寿 / 重疾 / 重残 / 残疾护理,
  理财层 储蓄 / 投资 / 退休,屋顶 传承,地下 政府基础保障,配楼 企业。
  企业板块里工伤、商务差旅、关键人物与股东保障写明「由集团旗下 iCare General Insurance 提供方案」。
- 视觉(2026-12 首页重设计后):
  - **首页**(v3)是深海军蓝底上的 2.5D 建筑渲染图,顶部切换 Family House 家庭 / Business House 企业两个场景,
    左约 60% 主图、右约 40% 咨询面板(默认选人生阶段 / 企业议题,点房间后高亮 + 其余变暗 + 平移缩放聚焦,
    面板按「风险 → 已有保障 → 缺口 → 方案 → 预算 → 注意」六步组织)。主图是 AI 生成的渲染图
    `assets/v3-family.webp`、`assets/v3-business.webp`,图里不能有文字;房间热区、标签位置、场景和专题内容
    都在 `assets/v3.js`(坐标用图片像素),换图后要重新标定热区。生图需求和提示词见 `docs/board/visual-brief.md`。
    旧的 three.js 3D 首页留在 `house-3d.html`(源码 `scripts/board/house3d.js`)。
  - **专题页**:顶栏、封面页和章节开篇页用深海军蓝底,封面图是模型对应房间的透明渲染
    (`assets/cover-*.webp`,页面加 `?capture` 可去掉地面阴影后截图);正文内容页保持浅色
    (米白 `#FBF6EC`、卡片 `#FFFDF8` + 细边 `#E6D9C2`、海军蓝字 `#1E2A5E`、金色 `#B07A26`)方便阅读。
  - 深色上的点缀用香槟金 `#D6B77E`、暖白 `#F3EDE2`。指南页的约定不变。
- 每个板块一份演示稿,固定结构:
  封面 → 为什么需要 → 你已经有什么 → 怎么赔 / 什么不赔 → 配置原则 → 方案对比 → 算一算 → 配置案例 → 今日小结 + 留资。
  **默认网页模式**(竖向滚动,右侧章节点);右下角「PPT 讲解模式」或按 P 切到整屏左右翻页
  (底部翻页条:目录 / 上一页 / 下一页 / 全屏 / 回网页模式),模式记在 sessionStorage `board_mode`。
  页面只写 `.deck > .track > .slide`(章节开篇加 `data-ch`,每页 `data-title`、`data-bg` 浅色底),两种模式都由 `assets/board.js` 处理。
  价格类数字加 `class="num"`,配合「隐藏数字」按钮。
- **讲解内容和产品数据分开**:讲解写成通用内容;具体产品名、费率、案例数字只放
  `public/board/assets/products.js`,换保险公司或年度调价只改这个文件。案例只用已脱敏、真实做过的方案,
  不替客户编造决定理由。
- 报价 / 测算工具不复制,统一在 `assets/board.js` 的 `TOOLS` 里登记,用全屏窗口打开 `/proposals/` 下的原页面。
- 留资:客户扫码在 `lead.html` 填表 → `/api/board/lead` → 环境变量 `BOARD_LEAD_ENDPOINT`(Formspree,收件邮箱在
  Formspree 后台设置,不写进仓库)→ 邮件标题固定以 `[Board 留资]` 开头,desk 工作台用 Gmail 搜索这个标题收进来。
