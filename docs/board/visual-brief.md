# 保障之家 v3 · 视觉方向与生图需求

用途：board.singaporeyuan.com 首页改版。主视觉改成两张高质量 2.5D 建筑剖面渲染图（家庭 / 企业各一张），
前端在图上叠加可点击热区、文字标签和动效。图里**不能有任何文字、数字、logo、按钮**。

配套文件（都在本目录）：

| 文件 | 用途 |
| --- | --- |
| `ref-family-layout.svg` / `ref-business-layout.svg` | 带中文标注的房间布局，给人看 |
| `ref-family-layout-plain.png` / `ref-business-layout-plain.png` | 无字布局图，生图时作为构图参考上传 |
| `ref-family-blockout.png` | 家庭房子的白模（房间位置已对），生图时作为构图参考上传 |
| 高保真设计稿 | `/board/design-v3.html`（要先登录展示台） |

---

## 1. 视觉方向

一句话：**私人银行展厅里的一座建筑模型，灯光打在剖开的房子上，每个房间里正在发生一段真实的生活。**

- 参考气质：高端建筑事务所的剖面渲染图（section perspective）、博物馆里的精制微缩建筑模型、私人银行接待厅。
- 视角：固定的斜俯视等距剖面，正面墙体整面剖开，能同时看到每层每个房间；轻微透视，不要鱼眼。
- 色彩：
  - 背景 深海军蓝 `#0B1A30`（图片背景要纯净、可无缝接到网页背景）
  - 建筑 暖象牙白石材 `#EFE7DA`、浅胡桃木地板和家具 `#B98A5E`
  - 点缀 香槟金金属线脚 `#D6B77E`
  - 室内灯光 暖色 2700–3000K，窗外/环境 冷蓝月光，形成冷暖对比
- 材质：真实石材纹理、木纹、亚麻布艺、磨砂玻璃、拉丝香槟金属；柔和的环境光遮蔽和接触阴影。
- 人物：微缩比例、写实但不突出面部，衣着素雅（米白、驼色、海军蓝），姿态自然，有互动；
  全家多代、东亚面孔为主，符合新加坡家庭。不要表情夸张、不要卡通。
- 禁忌：低多边形、玩具感、卡通积木、乐高感、粘土风、儿童绘本风、霓虹、强烈饱和色、
  大面积玻璃拟态、文字/数字/标识、水印、画框边。

## 2. 资产清单

| 编号 | 资产 | 尺寸（像素） | 格式 | 说明 |
| --- | --- | --- | --- | --- |
| F1 | 家庭建筑剖面主图 | 3200 × 2200（≈16:11），至少 2400 宽 | PNG | 首页 Family House 主视觉，前端会放大 1.6–2 倍聚焦单个房间，所以要高清 |
| B1 | 企业办公楼剖面主图 | 3200 × 2200 | PNG | 首页 Business House 主视觉，与 F1 同一视角、同一光线、同一背景 |
| F1-night（可选） | F1 的夜景版 | 同 F1 | PNG | 房间灯更亮、外部更暗，可用于选中时的过渡，不是必需 |
| R1–R11（第二阶段，可选） | 每个房间的特写 | 1600 × 1000 | PNG | 专题面板顶部的场景图；可以从 F1 放大裁切代替，先不做 |

交付后由我转成 webp、调色统一、精确标定每个房间的热区坐标。

## 3. 房间布局（必须遵守，热区按这个位置对）

### F1 家庭（从上到下）

| 层 | 房间（从左到右） | 画面内容（让客户有代入感） |
| --- | --- | --- |
| 屋顶阁楼 | **传承** | 斜屋顶下的阁楼：祖父母和孙辈坐在长木桌边翻家族相册，墙上挂几代人的合影框，一棵室内盆栽小树（象征家族树） |
| 财富规划层 | **储蓄** | 书房：孩子在书桌前写作业，书架、地球仪、墙上挂毕业帽（教育金） |
| | **投资** | 家庭办公室：一对夫妻坐在桌前看笔记本电脑和平板，旁边有绿植，窗外城市夜景 |
| | **退休** | 带落地窗的阳光客厅 / 露台：一对白发夫妻坐在躺椅上喝茶，旁边有钢琴或画架 |
| 家庭保障层 | **人寿** | 餐厅：一家三代围着餐桌吃饭，暖色吊灯 |
| | **重疾** | 卧室：一位家人靠在床上休养，伴侣端水陪伴，床头有花（温和，不出现医疗器械特写） |
| | **重残** | 无障碍书房：坐轮椅的人在升降桌前专注工作，宽门、扶手（有尊严、积极） |
| | **长期护理** | 长辈房：年长的母亲坐在躺椅上，看护在旁边陪伴，墙边有扶手 |
| 底层 | **住院** | 儿童房：孩子发烧躺在床上，父母坐在床边照顾，床头有水杯和体温计 |
| | **意外** | 玄关 / 车库：自行车、运动包、滑板车，一个孩子膝盖贴着创可贴，父亲蹲下查看 |
| 地基 | **政府基础保障** | 建筑下方厚重的石材基座，内嵌一排柔光灯槽，稳固、安静，没有家具 |

两侧：右侧外墙可见窗户；地面平台上有两三棵写实修剪的小树。整栋房子居中，四周留白约 6%。

### B1 企业（从上到下）

| 层 | 区域（从左到右） | 画面内容 | 对应业务 |
| --- | --- | --- | --- |
| 顶层 | 管理层 | 董事长办公室 + 小型董事会议室，三位管理层在讨论 | **关键人物与股东保障**（iCare） |
| 4 层 | 会议室 + 出发区 | 玻璃会议室里在开会；门口一位员工拉着行李箱出发，墙上有几只世界时钟（不要数字） | **商务差旅**（iCare） |
| | 机房 | 整齐的服务器机柜、冷蓝指示灯 | 预留：网络风险 |
| 3 层 | 开放办公区 | 一排排木质工位，员工在协作，绿植 | **团体寿险与重疾** |
| 2 层 | 员工休息区 / 健康角 | 茶水吧台、沙发、一位员工在健康角量血压 | **团体医疗** |
| 1 层 | 大堂前台 | 石材前台、接待访客、等候沙发 | 预留：财产与营业中断 |
| | 仓储 / 工坊 | 货架、推车、戴安全帽的员工在搬运纸箱 | **工伤**（iCare） |

外观：现代办公楼，玻璃幕墙配香槟金竖向线条，正面整面剖开；与 F1 同一视角、同一光线。

## 4. 生图提示词

推荐工具（按出图可控性排序）：ChatGPT 生图（GPT-image）、Gemini（Nano Banana）、Midjourney v7。
前两个能上传参考图、能按文字局部修改，最适合这种“房间位置要准”的图。

### 4.1 通用风格段（每次都附上）

```
Architectural section-perspective rendering of a miniature building model, displayed in a private-bank
gallery. Fixed three-quarter isometric view from slightly above, the entire front facade cut away so every
room on every floor is visible at once. Warm ivory stone walls, light walnut wood floors and furniture,
thin brushed champagne-gold trim lines at every floor slab edge, linen textiles, frosted glass.
Warm 2700K interior lighting in every room, cool moonlit navy ambience outside, soft ambient occlusion,
gentle contact shadows, shallow depth of field kept very subtle so all rooms stay sharp.
Tiny realistic people at model scale, natural poses, understated clothing in ivory, camel and navy,
East Asian families. Photorealistic, high-end architectural visualisation, calm, elegant, premium.
Background: seamless solid deep navy #0B1A30 with a very soft vignette, no floor horizon line.
Centered composition with ~6% empty margin on all sides.
Absolutely no text, no letters, no numbers, no signage, no logos, no UI, no watermark, no frame.
```

### 4.2 F1 家庭（接在通用段后面）

```
Subject: a refined modern three-storey family house with a gabled roof and a stone foundation podium.
Exact layout, front cut-away, from top to bottom:
- Attic under the gabled roof (one room): grandparents and a grandchild at a long wooden table looking
  at a family photo album, framed family photos on the wall, a small indoor tree.
- Third floor, three equal rooms left to right: (1) a study, a child doing homework at a desk, bookshelf,
  globe, a graduation cap on the shelf; (2) a home office, a couple reviewing a laptop and tablet together,
  plants; (3) a sunlit lounge with floor-to-ceiling windows, an elderly couple on lounge chairs drinking tea.
- Second floor, four equal rooms left to right: (1) dining room, three generations having dinner under a
  warm pendant lamp; (2) bedroom, a family member resting in bed while their partner brings water, flowers
  on the nightstand; (3) an accessible study, a person in a wheelchair working at a height-adjustable desk;
  (4) an elder's room, an elderly mother in a recliner with a caregiver beside her, a wall handrail.
- Ground floor, two equal rooms left to right: (1) a child's bedroom, a child resting in bed with a mild
  fever, parents sitting beside the bed; (2) an entrance hall / garage with a bicycle, sports bag and
  scooter, a father kneeling to check a child's bandaged knee.
- Below ground: a thick solid stone foundation podium with a row of softly glowing recessed light niches,
  no furniture.
Thin interior partition walls separate every room clearly; each room is evenly lit and readable.
Two or three realistic clipped trees on the base platform.
```

上传参考：`ref-family-blockout.png`（或 `ref-family-layout-plain.png`），并加一句：
`Use the attached image only as the exact layout and camera reference; keep every room in the same position and proportion, re-render it photorealistically in the style above.`

### 4.3 B1 企业（接在通用段后面）

```
Subject: a modern five-storey corporate office building, glass curtain wall with slim vertical
champagne-gold fins, the entire front cut away. Exact layout, from top to bottom:
- Top floor (one wide space): a chairman's office with a walnut desk and a small boardroom, three
  executives in discussion.
- Fourth floor, two spaces left to right: (1) a glass-walled meeting room in session, and near its door an
  employee leaving with a rolling suitcase, a row of world clocks on the wall without any numerals;
  (2) a tidy server room with dark racks and cool blue indicator lights.
- Third floor (one wide space): an open-plan office with rows of walnut workstations, colleagues
  collaborating, plants.
- Second floor (one wide space): an employee lounge with a pantry bar, sofas and a wellness corner where
  an employee checks blood pressure.
- Ground floor, two spaces left to right: (1) a stone reception desk receiving a visitor, a waiting sofa;
  (2) a warehouse / workshop with shelving, a trolley, workers in hard hats carrying boxes.
Same camera, lighting, materials and navy background as the family house image.
```

上传参考：`ref-business-layout-plain.png`，同样加上面那句英文说明；
**最好同时上传已经满意的 F1**，加一句 `Match the exact rendering style, lighting and colour of the second attached image.`

### 4.4 负面提示（Midjourney 用 `--no`，其他工具写进正文“Avoid: …”）

```
text, letters, numbers, signage, logo, watermark, UI, buttons, labels, low poly, toy, lego, clay,
cartoon, children's illustration, isometric game art, neon, oversaturated, glassmorphism, fisheye,
cluttered, dark rooms, cropped building, people facing camera, exaggerated expressions
```

Midjourney 参数建议：`--ar 16:11 --style raw --stylize 150 --v 7`，用 `--cref`/`--sref` 引用满意的 F1 保持一致。

## 5. 出图流程建议

1. 先出 F1：上传白模参考 → 出 4 张 → 挑房间位置最准、质感最好的一张。
2. 局部修：哪个房间不对，就框选那个房间重新生成（“只改这个房间：…”），不要整张重来。
3. 再出 B1：上传企业布局图 + 满意的 F1，保持同一风格。
4. 放大到 3200 宽以上（工具自带放大即可）。
5. 交付：放进 Google Drive 一个文件夹，告诉我文件夹名，我来下载、转 webp、标热区。

## 6. 验收清单

- [ ] 图里没有任何文字、数字、标识
- [ ] 房间数量和位置与第 3 节一致，隔墙清楚，每间都亮
- [ ] 不像玩具、不像游戏、不卡通；材质和光线真实
- [ ] 背景是纯净的深海军蓝，边缘没有地平线或画框
- [ ] 人物比例统一、动作自然、没有畸形手脚
- [ ] F1 和 B1 视角、光线、色调一致
- [ ] 放大 2 倍看单个房间依然清晰
