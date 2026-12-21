/* ============================================================
   客户展示台首页 · 保障之家 3D 建筑剖面模型
   源文件；打包后输出到 public/board/assets/house3d.js
   打包：node scripts/build-board-3d.mjs
   ------------------------------------------------------------
   暖白石材 + 浅木地板 + 玻璃 + 香槟金属；正面剖开，像建筑模型的剖面。
   每个房间独立可点；房间标签用真实 HTML 按钮（叠在画布上），方便维护和无障碍。
   对外：window.BoardHouse.mount(stageEl, { rooms, onSelect, onHover })
   ============================================================ */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const H = 3.4, RH = 3.4; // 层高 / 屋顶高
const C = {
  stone: 0xEDE6DA, stoneDark: 0xD9CFBF, wall: 0xF5F0E7, plaster: 0xEFE9DE,
  wood: 0xC8A27C, woodDark: 0x9C7652, fabric: 0xE8E0D2, fabric2: 0xD9CBB5, sage: 0xC9CDB9,
  gold: 0xC9A96E, bronze: 0xB49A72, glass: 0xCFE1EA, lamp: 0xFFD9A3, screen: 0xBFD6EA
};

/* ---------------- 工具：几何 / 材质 ---------------- */
function mat(color, o = {}) {
  return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.82, metalness: 0 }, o));
}
const M = {
  stone: mat(C.stone, { roughness: 0.9 }),
  stoneDark: mat(C.stoneDark, { roughness: 0.92 }),
  wall: mat(C.wall, { roughness: 0.95 }),
  gold: mat(C.gold, { metalness: 0.85, roughness: 0.32 }),
  bronze: mat(0xCDB389, { metalness: 0.78, roughness: 0.3 }),
  glass: new THREE.MeshStandardMaterial({ color: C.glass, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.28, depthWrite: false }),
  glassDark: new THREE.MeshStandardMaterial({ color: 0x9DB4C4, roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.42, depthWrite: false }),
  tree: mat(0xEAE5D8, { roughness: 1 }),
  trunk: mat(0xB9A88E, { roughness: 1 }),
  sky: new THREE.MeshStandardMaterial({ color: 0xDCE7EE, emissive: 0xF3E6CC, emissiveIntensity: 0.35, roughness: 0.15, metalness: 0.1 }),
  hit: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
};

function woodTexture() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
  const g = cv.getContext('2d');
  g.fillStyle = '#C9A47E'; g.fillRect(0, 0, 512, 512);
  const rows = 12, h = 512 / rows;
  for (let r = 0; r < rows; r++) {
    let x = -((r * 137) % 256);
    while (x < 512) {
      const w = 220 + ((r * 53 + x) % 160);
      const t = 0.95 + ((r * 31 + x * 7) % 10) / 100;
      g.fillStyle = `rgb(${Math.round(201 * t)},${Math.round(164 * t)},${Math.round(126 * t)})`;
      g.fillRect(x + 1, r * h + 1, w - 2, h - 2);
      g.strokeStyle = 'rgba(120,85,50,.10)'; g.lineWidth = 1;
      for (let k = 0; k < 4; k++) { g.beginPath(); const yy = r * h + 6 + k * (h - 12) / 3; g.moveTo(x + 4, yy); g.bezierCurveTo(x + w * .3, yy + 2, x + w * .6, yy - 2, x + w - 4, yy + 1); g.stroke(); }
      x += w;
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
  return tex;
}

function box(w, h, d, m, x, y, z, parent, shadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = shadow; mesh.receiveShadow = true;
  if (parent) parent.add(mesh);
  return mesh;
}
// 以最小角坐标放盒子（更好算）
function boxA(x0, y0, z0, x1, y1, z1, m, parent, shadow = true) {
  return box(x1 - x0, y1 - y0, z1 - z0, m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, parent, shadow);
}
function cyl(r, h, m, x, y, z, parent, seg = 20) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
  parent.add(mesh); return mesh;
}
function woodFloor(x0, z0, x1, z1, y, m, parent) {
  const w = x1 - x0, d = z1 - z0;
  const geo = new THREE.PlaneGeometry(w, d);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 3.2, uv.getY(i) * d / 3.2);
  const mesh = new THREE.Mesh(geo, m);
  mesh.rotation.x = -Math.PI / 2; mesh.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function tree(x, z, y, s, parent) {
  const g = new THREE.Group();
  cyl(0.05 * s, 1.5 * s, M.trunk, 0, 0.75 * s, 0, g, 8);
  [[0, 1.75, 0, .62], [.32, 1.5, .12, .44], [-.28, 1.45, -.1, .46], [.05, 2.15, .02, .42]].forEach(p => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(p[3] * s, 2), M.tree);
    m.position.set(p[0] * s, p[1] * s, p[2] * s); m.castShadow = true; g.add(m);
  });
  g.position.set(x, y, z); parent.add(g); return g;
}

// 阁楼剖面：山墙内的三角形（离屋面留 d 的距离）
function atticShape(d) {
  const half = 6 - d * 1.9, top = RH - d * 2.2;
  const sh = new THREE.Shape(); sh.moveTo(-half, 0.02); sh.lineTo(half, 0.02); sh.lineTo(0, top); sh.closePath();
  return sh;
}

/* ---------------- 房间 ---------------- */
// 每个房间有自己的一套材质，才能单独提亮 / 弱化
function roomMats(woodTex) {
  return {
    floor: mat(0xffffff, { map: woodTex, roughness: 0.62 }),
    wall: mat(C.plaster, { roughness: 0.95 }),
    fabric: mat(C.fabric, { roughness: 0.95 }),
    fabric2: mat(C.fabric2, { roughness: 0.95 }),
    wood: mat(C.wood, { roughness: 0.6 }),
    woodDark: mat(C.woodDark, { roughness: 0.6 }),
    sage: mat(C.sage, { roughness: 1 }),
    gold: mat(C.gold, { metalness: 0.85, roughness: 0.32 }),
    lamp: new THREE.MeshStandardMaterial({ color: 0xFFF1DA, emissive: C.lamp, emissiveIntensity: 0.9, roughness: 0.5 }),
    screen: new THREE.MeshStandardMaterial({ color: 0x223344, emissive: C.screen, emissiveIntensity: 0.55, roughness: 0.3 })
  };
}

// 家具：抽象、克制，像建筑模型里的白模家具
const FURNISH = {
  hospital(g, m, b) { // 病床 + 床头柜 + 输液架
    const x = b.x0 + 1.9, z = b.z0 + 1.35, y = b.y0;
    boxA(x - 1.05, y, z - 0.55, x + 1.05, y + 0.42, z + 0.55, m.wood, g);
    boxA(x - 1.0, y + 0.42, z - 0.5, x + 1.0, y + 0.6, z + 0.5, m.fabric, g);
    boxA(x - 1.0, y + 0.6, z - 0.42, x - 0.6, y + 0.72, z + 0.42, m.fabric2, g);
    boxA(x - 1.12, y, z - 0.55, x - 1.05, y + 0.95, z + 0.55, m.woodDark, g);
    boxA(x - 1.75, y, z - 0.35, x - 1.25, y + 0.55, z + 0.15, m.wood, g);
    cyl(0.018, 1.7, m.gold, x + 1.35, y + 0.85, z - 0.55, g, 8);
    boxA(x + 1.27, y + 1.45, z - 0.6, x + 1.43, y + 1.68, z - 0.5, m.fabric, g);
    boxA(b.x1 - 1.9, y, z + 0.1, b.x1 - 0.5, y + 0.45, z + 0.8, m.fabric2, g); // 陪护沙发
  },
  accident(g, m, b) { // 玄关：长凳 + 墙上搁板 + 自行车
    const y = b.y0;
    boxA(b.x0 + 0.6, y, b.z0 + 0.35, b.x0 + 2.6, y + 0.42, b.z0 + 0.8, m.wood, g);
    boxA(b.x0 + 0.6, y + 1.5, b.z0 + 0.05, b.x0 + 2.6, y + 1.56, b.z0 + 0.4, m.wood, g);
    boxA(b.x0 + 0.9, y + 1.56, b.z0 + 0.12, b.x0 + 1.2, y + 1.78, b.z0 + 0.32, m.fabric2, g);
    const sph = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), m.gold);
    sph.position.set(b.x0 + 1.9, y + 1.56, b.z0 + 0.22); sph.castShadow = true; g.add(sph);
    const bx = b.x1 - 2.3, bz = b.z0 + 1.5, wr = 0.36;
    [bx - 0.55, bx + 0.55].forEach(wx => {
      const t = new THREE.Mesh(new THREE.TorusGeometry(wr, 0.025, 8, 40), m.woodDark);
      t.position.set(wx, y + wr + 0.02, bz); t.castShadow = true; g.add(t);
    });
    const bar = (x0, y0, x1, y1) => {
      const len = Math.hypot(x1 - x0, y1 - y0);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len, 8), m.gold);
      c.position.set((x0 + x1) / 2, (y0 + y1) / 2, bz); c.rotation.z = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2;
      c.castShadow = true; g.add(c);
    };
    const yy = y + wr + 0.02;
    bar(bx - 0.55, yy, bx - 0.05, yy + 0.45); bar(bx - 0.05, yy + 0.45, bx + 0.45, yy + 0.45);
    bar(bx + 0.55, yy, bx + 0.45, yy + 0.6); bar(bx - 0.55, yy, bx, yy); bar(bx, yy, bx - 0.05, yy + 0.45); bar(bx, yy, bx + 0.45, yy + 0.45);
    boxA(bx - 0.2, yy + 0.47, bz - 0.06, bx + 0.02, yy + 0.53, bz + 0.06, m.fabric2, g);
    boxA(b.x1 - 1.3, y, b.z0 + 0.1, b.x1 - 0.4, y + 1.1, b.z0 + 0.55, m.fabric, g); // 储物柜
  },
  life(g, m, b) { // 餐桌 + 四把椅子 + 吊灯（一家人）
    const cx = (b.x0 + b.x1) / 2, cz = b.z0 + 1.55, y = b.y0;
    boxA(cx - 0.8, y + 0.7, cz - 0.45, cx + 0.8, y + 0.76, cz + 0.45, m.wood, g);
    [[-0.7, -0.38], [0.7, -0.38], [-0.7, 0.38], [0.7, 0.38]].forEach(p => boxA(cx + p[0] - 0.03, y, cz + p[1] - 0.03, cx + p[0] + 0.03, y + 0.7, cz + p[1] + 0.03, m.woodDark, g));
    [[-0.4, -0.75, 0], [0.4, -0.75, 0], [-0.4, 0.75, 1], [0.4, 0.75, 1]].forEach(p => {
      const zz = cz + p[1];
      boxA(cx + p[0] - 0.2, y + 0.42, zz - 0.2, cx + p[0] + 0.2, y + 0.47, zz + 0.2, m.fabric, g);
      const bz = p[2] ? zz + 0.17 : zz - 0.2;
      boxA(cx + p[0] - 0.2, y + 0.47, bz, cx + p[0] + 0.2, y + 0.95, bz + 0.04, m.fabric, g);
      boxA(cx + p[0] - 0.03, y, zz - 0.03, cx + p[0] + 0.03, y + 0.42, zz + 0.03, m.woodDark, g);
    });
    cyl(0.008, 0.9, m.gold, cx, b.y1 - 0.45, cz, g, 6);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 0.22, 24, 1, true), m.lamp); sh.position.set(cx, b.y1 - 1.0, cz); g.add(sh);
  },
  ci(g, m, b) { // 单人沙发 + 落地灯 + 边几：休养
    const cx = (b.x0 + b.x1) / 2, cz = b.z0 + 1.35, y = b.y0;
    boxA(cx - 0.55, y + 0.1, cz - 0.45, cx + 0.55, y + 0.45, cz + 0.45, m.fabric2, g);
    boxA(cx - 0.55, y + 0.45, cz - 0.45, cx + 0.55, y + 1.0, cz - 0.25, m.fabric2, g);
    boxA(cx - 0.65, y + 0.1, cz - 0.45, cx - 0.5, y + 0.65, cz + 0.45, m.fabric2, g);
    boxA(cx + 0.5, y + 0.1, cz - 0.45, cx + 0.65, y + 0.65, cz + 0.45, m.fabric2, g);
    boxA(cx - 0.4, y, cz - 0.35, cx + 0.4, y + 0.1, cz + 0.35, m.woodDark, g);
    boxA(cx - 0.5, y + 0.002, cz + 0.6, cx + 0.5, y + 0.4, cz + 1.0, m.fabric, g); // 脚凳
    cyl(0.015, 1.55, m.gold, cx + 1.0, y + 0.78, cz - 0.3, g, 8);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.26, 24, 1, true), m.lamp); sh.position.set(cx + 1.0, y + 1.6, cz - 0.3); g.add(sh);
    cyl(0.22, 0.04, m.wood, cx - 1.0, y + 0.55, cz - 0.1, g); cyl(0.02, 0.55, m.gold, cx - 1.0, y + 0.27, cz - 0.1, g, 8);
  },
  disability(g, m, b) { // 书桌 + 椅子 + 屏幕：工作能力
    const cx = (b.x0 + b.x1) / 2, y = b.y0, z0 = b.z0 + 0.25;
    boxA(cx - 0.9, y + 0.72, z0, cx + 0.9, y + 0.77, z0 + 0.7, m.wood, g);
    boxA(cx - 0.88, y, z0 + 0.05, cx - 0.82, y + 0.72, z0 + 0.65, m.woodDark, g);
    boxA(cx + 0.82, y, z0 + 0.05, cx + 0.88, y + 0.72, z0 + 0.65, m.woodDark, g);
    boxA(cx - 0.35, y + 0.95, z0 + 0.12, cx + 0.35, y + 1.35, z0 + 0.15, m.screen, g);
    boxA(cx - 0.03, y + 0.77, z0 + 0.14, cx + 0.03, y + 0.95, z0 + 0.18, m.gold, g);
    const cz = z0 + 1.15;
    boxA(cx - 0.25, y + 0.45, cz - 0.25, cx + 0.25, y + 0.52, cz + 0.25, m.fabric2, g);
    boxA(cx - 0.25, y + 0.52, cz + 0.2, cx + 0.25, y + 1.05, cz + 0.25, m.fabric2, g);
    cyl(0.025, 0.45, m.gold, cx, y + 0.225, cz, g, 8);
    boxA(b.x0 + 0.25, y, b.z0 + 0.1, b.x0 + 0.75, y + 1.9, b.z0 + 0.45, m.wood, g); // 书架
  },
  care(g, m, b) { // 躺椅 + 墙上扶手 + 小推车：长期照护
    const cx = (b.x0 + b.x1) / 2, cz = b.z0 + 1.4, y = b.y0;
    boxA(cx - 0.45, y + 0.15, cz - 0.6, cx + 0.45, y + 0.45, cz + 0.55, m.fabric, g);
    const back = boxA(cx - 0.45, y + 0.45, cz - 0.7, cx + 0.45, y + 1.05, cz - 0.55, m.fabric, g);
    back.rotation.x = -0.25;
    boxA(cx - 0.4, y, cz - 0.5, cx + 0.4, y + 0.15, cz + 0.45, m.woodDark, g);
    cyl(0.025, 2.2, m.gold, (b.x0 + b.x1) / 2, y + 0.9, b.z0 + 0.12, g, 8).rotation.z = Math.PI / 2;
    boxA(cx + 0.75, y, cz - 0.2, cx + 1.15, y + 0.75, cz + 0.2, m.wood, g);
    boxA(cx + 0.75, y + 0.4, cz - 0.2, cx + 1.15, y + 0.43, cz + 0.2, m.fabric2, g);
    boxA(b.x0 + 0.3, y + 0.002, cz - 0.9, b.x0 + 1.0, y + 0.012, cz + 0.9, m.sage, g);
  },
  savings(g, m, b) { // 储物柜 + 收纳盒 + 小保险箱
    const y = b.y0, x0 = b.x0 + 0.4;
    boxA(x0, y, b.z0 + 0.08, x0 + 2.4, y + 1.9, b.z0 + 0.48, m.wood, g);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      boxA(x0 + 0.08 + c * 0.58, y + 0.12 + r * 0.6, b.z0 + 0.48, x0 + 0.58 + c * 0.58, y + 0.6 + r * 0.6, b.z0 + 0.5, (r + c) % 3 ? m.fabric : m.fabric2, g, false);
    }
    boxA(b.x1 - 1.4, y, b.z0 + 1.1, b.x1 - 0.8, y + 0.6, b.z0 + 1.7, m.gold, g);
    boxA(b.x1 - 1.22, y + 0.22, b.z0 + 1.7, b.x1 - 0.98, y + 0.38, b.z0 + 1.72, m.woodDark, g, false);
    boxA(b.x0 + 1.0, y + 0.002, b.z0 + 1.2, b.x0 + 2.6, y + 0.012, b.z0 + 2.6, m.fabric2, g);
  },
  invest(g, m, b) { // 双屏书桌：长期投资
    const cx = (b.x0 + b.x1) / 2, y = b.y0, z0 = b.z0 + 0.4;
    boxA(cx - 1.2, y + 0.72, z0, cx + 1.2, y + 0.77, z0 + 0.8, m.woodDark, g);
    boxA(cx - 1.15, y, z0 + 0.05, cx - 1.05, y + 0.72, z0 + 0.75, m.gold, g);
    boxA(cx + 1.05, y, z0 + 0.05, cx + 1.15, y + 0.72, z0 + 0.75, m.gold, g);
    [-0.45, 0.45].forEach(dx => {
      const s = boxA(cx + dx - 0.4, y + 0.97, z0 + 0.14, cx + dx + 0.4, y + 1.45, z0 + 0.17, m.screen, g);
      s.rotation.y = dx < 0 ? 0.18 : -0.18;
    });
    boxA(cx - 0.03, y + 0.77, z0 + 0.15, cx + 0.03, y + 0.97, z0 + 0.19, m.gold, g);
    const cz = z0 + 1.3;
    boxA(cx - 0.28, y + 0.45, cz - 0.28, cx + 0.28, y + 0.53, cz + 0.28, m.fabric2, g);
    boxA(cx - 0.28, y + 0.53, cz + 0.22, cx + 0.28, y + 1.15, cz + 0.28, m.fabric2, g);
    cyl(0.025, 0.45, m.gold, cx, y + 0.225, cz, g, 8);
    // 墙上的走势线（金色细条）
    const pts = [[-1.4, 1.6], [-0.8, 1.75], [-0.3, 1.68], [0.3, 1.95], [0.9, 1.9], [1.4, 2.2]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], len = Math.hypot(x1 - x0, y1 - y0);
      const c = new THREE.Mesh(new THREE.BoxGeometry(len, 0.03, 0.02), m.gold);
      c.position.set(cx + (x0 + x1) / 2, y + (y0 + y1) / 2, b.z0 + 0.04); c.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(c);
    }
  },
  retire(g, m, b) { // 躺椅 + 地毯 + 盆栽：退休生活
    const cx = (b.x0 + b.x1) / 2, cz = b.z0 + 1.5, y = b.y0;
    boxA(cx - 1.1, y + 0.002, cz - 0.9, cx + 1.1, y + 0.012, cz + 0.9, m.fabric2, g);
    const seat = boxA(cx - 0.35, y + 0.3, cz - 0.6, cx + 0.35, y + 0.42, cz + 0.5, m.fabric, g);
    const back = boxA(cx - 0.35, y + 0.42, cz - 0.85, cx + 0.35, y + 1.0, cz - 0.72, m.fabric, g); back.rotation.x = -0.45;
    boxA(cx - 0.38, y, cz - 0.55, cx - 0.33, y + 0.3, cz + 0.45, m.wood, g);
    boxA(cx + 0.33, y, cz - 0.55, cx + 0.38, y + 0.3, cz + 0.45, m.wood, g);
    void seat;
    cyl(0.2, 0.42, m.fabric2, b.x1 - 0.7, y + 0.21, b.z0 + 0.6, g);
    [[0, 0.75, 0, .32], [.15, .95, .05, .22], [-.12, 1.0, -.05, .2]].forEach(p => {
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(p[3], 1), m.sage);
      s.position.set(b.x1 - 0.7 + p[0], y + p[1], b.z0 + 0.6 + p[2]); s.castShadow = true; g.add(s);
    });
    cyl(0.25, 0.04, m.wood, cx + 0.85, y + 0.5, cz + 0.1, g); cyl(0.02, 0.5, m.gold, cx + 0.85, y + 0.25, cz + 0.1, g, 8);
  },
  legacy(g, m, b) { // 阁楼书房：长桌 + 白色小树 + 画框
    const cx = (b.x0 + b.x1) / 2, y = b.y0, cz = b.z0 + 1.6;
    boxA(cx - 1.3, y + 0.72, cz - 0.4, cx + 1.3, y + 0.78, cz + 0.4, m.wood, g);
    boxA(cx - 1.2, y, cz - 0.3, cx - 1.1, y + 0.72, cz + 0.3, m.woodDark, g);
    boxA(cx + 1.1, y, cz - 0.3, cx + 1.2, y + 0.72, cz + 0.3, m.woodDark, g);
    boxA(cx - 0.5, y + 0.78, cz - 0.15, cx - 0.1, y + 0.84, cz + 0.12, m.fabric2, g);
    cyl(0.32, 0.45, m.gold, cx + 2.1, y + 0.225, cz - 0.3, g, 24);
    tree(cx + 2.1, cz - 0.3, y + 0.42, 0.55, g);
    [[-1.0, 1.6], [0, 1.75], [1.0, 1.6]].forEach(p => {
      boxA(cx + p[0] - 0.32, y + p[1] - 0.25, b.z0 + 0.03, cx + p[0] + 0.32, y + p[1] + 0.25, b.z0 + 0.06, m.gold, g, false);
      boxA(cx + p[0] - 0.27, y + p[1] - 0.2, b.z0 + 0.06, cx + p[0] + 0.27, y + p[1] + 0.2, b.z0 + 0.07, m.fabric, g, false);
    });
  },
  gov(g, m, b) { // 地下：展廊长凳 + 三块墙板
    const y = b.y0;
    for (let i = 0; i < 3; i++) {
      const x = b.x0 + 2 + i * 4;
      boxA(x - 1.2, y + 0.15, b.z0 + 0.04, x + 1.2, y + 0.85, b.z0 + 0.08, m.fabric, g, false);
      boxA(x - 1.25, y + 0.1, b.z0 + 0.03, x + 1.25, y + 0.12, b.z0 + 0.1, m.gold, g, false);
    }
    boxA(b.x0 + 3, y, b.z0 + 1.4, b.x1 - 3, y + 0.35, b.z0 + 1.8, m.wood, g);
  }
};

/* ---------------- 搭建整栋建筑 ---------------- */
const NOWIN = { savings: 1, legacy: 1, gov: 1, accident: 1 }; // 这些房间后墙放家具，不开窗
function build(scene, rooms) {
  const woodTex = woodTexture();
  const R = {}; // id -> room record
  const root = new THREE.Group(); scene.add(root);

  const T = 0.3, W0 = -6, W1 = 6, Z0 = -3, Z1 = 3, WT = 0.22;

  // 平台（石材底座），里面嵌着地下展廊（政府基础保障）
  const PY = -1.85;
  boxA(-8.4, -0.3, -4.6, 15, 0, 5.6, M.stone, root);                        // 平台顶板（也是首层地面）
  boxA(-8.4, PY, -4.6, W0, -0.3, 5.6, M.stoneDark, root);                    // 左
  boxA(W1, PY, -4.6, 15, -0.3, 5.6, M.stoneDark, root);                       // 右
  boxA(W0, PY, -4.6, W1, -0.3, Z0, M.stoneDark, root);                        // 后
  boxA(W0, PY, Z0, W1, PY + 0.08, 5.6, M.stone, root);                        // 展廊地面
  boxA(-8.4, -0.04, 5.6, 15, 0.0, 5.66, M.gold, root, false);                 // 平台前沿金属收边
  boxA(W1 + 0.3, 0.001, 3.6, 8.6, 0.012, 4.4, M.bronze, root, false);         // 通往配楼的金色步道
  // 地面：只收阴影
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.32 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = PY; ground.receiveShadow = true; root.add(ground);
  if (/[?&]capture\b/.test(location.search)) ground.visible = false; // 导出封面图时不画地面阴影

  // 楼板：首层地面已由平台顶板代替；二、三层和阁楼地面
  [H, 2 * H, 3 * H].forEach(y => {
    boxA(W0 - 0.1, y - T, Z0, W1 + 0.1, y, Z1 + 0.12, M.stone, root);
    boxA(W0 - 0.1, y - T, Z1 + 0.12, W1 + 0.1, y - T + 0.05, Z1 + 0.16, M.gold, root, false);
  });
  // 外墙：后墙 + 两侧墙（右侧墙带窗）
  boxA(W0, 0, Z0, W1, 3 * H, Z0 + WT, M.wall, root);
  boxA(W0 - WT, 0, Z0, W0, 3 * H, Z1, M.wall, root);
  boxA(W1, 0, Z0, W1 + WT, 3 * H, Z1, M.wall, root);
  for (let f = 0; f < 3; f++) {
    const y0 = f * H + 0.9, y1 = f * H + 2.3;
    [[-2.2, -0.4], [0.6, 2.4]].forEach(([za, zb]) => {
      boxA(W1 + WT, y0, za, W1 + WT + 0.02, y1, zb, M.glassDark, root, false);
      boxA(W1 + WT, y0 - 0.05, za - 0.05, W1 + WT + 0.06, y0, zb + 0.05, M.gold, root, false);
      boxA(W1 + WT, y1, za - 0.05, W1 + WT + 0.06, y1 + 0.05, zb + 0.05, M.gold, root, false);
      boxA(W1 + WT, y0, (za + zb) / 2 - 0.02, W1 + WT + 0.05, y1, (za + zb) / 2 + 0.02, M.gold, root, false);
    });
  }
  // 房间隔墙（前沿一道香槟金属细线）
  [[0, 0], [1, -3], [1, 0], [1, 3], [2, -2], [2, 2]].forEach(([f, x]) => {
    const y0 = f * H, y1 = f * H + H - T;
    boxA(x - 0.07, y0, Z0 + WT, x + 0.07, y1, Z1, M.wall, root);
    boxA(x - 0.025, y0, Z1, x + 0.025, y1, Z1 + 0.04, M.gold, root, false);
  });
  // 楼层前沿的竖向细柱（香槟金属）
  [W0 - 0.1, W1 + 0.04].forEach(x => boxA(x, 0, Z1 + 0.06, x + 0.06, 3 * H, Z1 + 0.14, M.gold, root));

  // 坡屋顶：山墙朝前，正面剖开露出阁楼
  const RY = 3 * H, OV = 0.7, RT = 0.32;
  const half = (W1 - W0) / 2 + OV, slope = Math.atan2(RH, half - OV), len = Math.hypot(half, RH * half / (half - OV));
  [-1, 1].forEach(s => {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(len, RT, Z1 - Z0 + 0.9), M.bronze);
    roof.castShadow = true; roof.receiveShadow = true;
    roof.position.set(s * (half / 2 - 0.02), RY + RH / 2 + 0.1 - (OV * RH / (half - OV)) / 2, (Z0 + Z1) / 2 + 0.1);
    roof.rotation.z = -s * slope; root.add(roof);
  });
  const ridge = boxA(-0.08, RY + RH - 0.05, Z0 - 0.35, 0.08, RY + RH + 0.2, Z1 + 0.55, M.gold, root);
  void ridge;
  // 后山墙（三角形）
  const tri = new THREE.Shape(); tri.moveTo(W0, 0); tri.lineTo(W1, 0); tri.lineTo(0, RH); tri.closePath();
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: WT, bevelEnabled: false }), M.wall);
  gable.position.set(0, RY, Z0); gable.castShadow = true; gable.receiveShadow = true; root.add(gable);

  // 配楼：企业，玻璃幕墙办公楼
  const AX0 = 8.6, AX1 = 13.4, AZ0 = -2.4, AZ1 = 2.6, AH = 2.55, AF = 4;
  boxA(AX0, 0, AZ0, AX1, AF * AH, AZ0 + 0.3, M.wall, root);               // 核心筒 / 后墙
  for (let f = 0; f <= AF; f++) {
    const y = f * AH;
    boxA(AX0 - 0.1, y - 0.22, AZ0, AX1 + 0.1, y + (f === AF ? 0.3 : 0.0), AZ1 + 0.1, M.stone, root);
  }
  boxA(AX0 + 0.6, AF * AH + 0.3, AZ0 + 0.6, AX1 - 1.4, AF * AH + 0.9, AZ0 + 2.2, M.stoneDark, root); // 屋顶机房
  // 幕墙：正面 + 右侧，香槟金属竖梃
  boxA(AX0, 0, AZ1 + 0.02, AX1, AF * AH, AZ1 + 0.06, M.glass, root, false);
  boxA(AX1 + 0.02, 0, AZ0 + 0.3, AX1 + 0.06, AF * AH, AZ1, M.glass, root, false);
  boxA(AX0 - 0.22, 0, AZ0, AX0, AF * AH, AZ1 + 0.1, M.wall, root);
  for (let f = 0; f < AF; f++) {
    boxA(AX0 - 0.25, f * AH + 0.7, AZ0 + 0.8, AX0 - 0.22, f * AH + 2.0, AZ0 + 1.3, M.glassDark, root, false);
    boxA(AX0 - 0.25, f * AH + 0.7, AZ0 + 1.9, AX0 - 0.22, f * AH + 2.0, AZ0 + 2.4, M.glassDark, root, false);
  }
  for (let x = AX0; x <= AX1 + 0.01; x += 0.8) boxA(x - 0.03, 0, AZ1 + 0.04, x + 0.03, AF * AH, AZ1 + 0.12, M.gold, root, false);
  for (let z = AZ0 + 0.3; z <= AZ1 + 0.01; z += 0.8) boxA(AX1 + 0.04, 0, z - 0.03, AX1 + 0.12, AF * AH, z + 0.03, M.gold, root, false);
  // 楼层里的办公桌
  const corpM = roomMats(woodTex);
  const corp = new THREE.Group(); root.add(corp);
  for (let f = 0; f < AF; f++) {
    const y = f * AH;
    for (let k = 0; k < 2; k++) {
      boxA(AX0 + 0.6 + k * 2.1, y + 0.72, AZ0 + 1.1, AX0 + 2.2 + k * 2.1, y + 0.77, AZ0 + 1.9, corpM.wood, corp);
      boxA(AX0 + 0.8 + k * 2.1, y, AZ0 + 1.3, AX0 + 2.0 + k * 2.1, y + 0.72, AZ0 + 1.7, corpM.fabric, corp);
    }
    boxA(AX0 + 0.3, y + AH - 0.42, AZ0 + 0.5, AX1 - 0.3, y + AH - 0.38, AZ0 + 2.0, corpM.lamp, corp, false);
  }

  // 景观：建筑模型式的白色树
  tree(-7.5, 4.4, 0, 1.15, root); tree(-7.4, -3.7, 0, 0.95, root); tree(14.2, 4.6, 0, 1.0, root); tree(7.4, -3.6, 0, 0.8, root);

  /* ---- 各个房间 ---- */
  const LAYOUT = {
    hospital:   { x0: W0, x1: 0, f: 0 }, accident: { x0: 0, x1: W1, f: 0 },
    life:       { x0: W0, x1: -3, f: 1 }, ci: { x0: -3, x1: 0, f: 1 }, disability: { x0: 0, x1: 3, f: 1 }, care: { x0: 3, x1: W1, f: 1 },
    savings:    { x0: W0, x1: -2, f: 2 }, invest: { x0: -2, x1: 2, f: 2 }, retire: { x0: 2, x1: W1, f: 2 },
    legacy:     { x0: -5.4, x1: 5.4, f: 3, attic: true },
    gov:        { x0: W0, x1: W1, f: -1 },
    corporate:  { x0: AX0, x1: AX1, f: 0, corp: true }
  };
  Object.keys(LAYOUT).forEach(id => {
    const L = LAYOUT[id];
    let b;
    if (L.corp) b = { x0: AX0, x1: AX1, y0: 0, y1: AF * AH, z0: AZ0 + 0.3, z1: AZ1 + 0.1 };
    else if (L.f === -1) b = { x0: W0, x1: W1, y0: PY + 0.08, y1: -0.3, z0: Z0, z1: 5.6 };
    else if (L.attic) b = { x0: L.x0, x1: L.x1, y0: 3 * H, y1: 3 * H + 2.6, z0: Z0 + WT, z1: Z1 };
    else b = { x0: L.x0, x1: L.x1, y0: L.f * H, y1: L.f * H + H - T, z0: Z0 + WT, z1: Z1 };
    const g = new THREE.Group(); root.add(g);
    const m = L.corp ? corpM : roomMats(woodTex);
    if (!L.corp) {
      if (L.f >= 0) woodFloor(b.x0 + 0.06, b.z0, b.x1 - 0.06, b.z1, b.y0 + 0.004, m.floor, g);
      // 后墙饰面（每个房间自己的色板，可单独提亮）
      if (L.attic) {
        const wall = new THREE.Mesh(new THREE.ShapeGeometry(atticShape(0.25)), m.wall);
        wall.position.set(0, b.y0, b.z0 + 0.01); wall.receiveShadow = true; g.add(wall);
      } else boxA(b.x0 + 0.06, b.y0, b.z0, b.x1 - 0.06, b.y1, b.z0 + 0.02, m.wall, g, false);
      // 后墙的窗：柔和的天光 + 香槟金窗框
      if (L.f >= 0 && !L.attic && !NOWIN[id]) {
        const ww = Math.min(1.6, (b.x1 - b.x0) * 0.36), wx = b.x1 - 0.5 - ww / 2, wy0 = b.y0 + 0.95, wy1 = b.y1 - 0.45;
        boxA(wx - ww / 2, wy0, b.z0 + 0.02, wx + ww / 2, wy1, b.z0 + 0.035, M.sky, g, false);
        [[wx - ww / 2 - 0.04, wy0 - 0.04, wx + ww / 2 + 0.04, wy0], [wx - ww / 2 - 0.04, wy1, wx + ww / 2 + 0.04, wy1 + 0.04],
         [wx - ww / 2 - 0.04, wy0, wx - ww / 2, wy1], [wx + ww / 2, wy0, wx + ww / 2 + 0.04, wy1], [wx - 0.015, wy0, wx + 0.015, wy1]]
          .forEach(([x0, y0, x1, y1]) => boxA(x0, y0, b.z0 + 0.02, x1, y1, b.z0 + 0.06, m.gold, g, false));
      }
      // 天花灯带
      if (L.f >= 0 && !L.attic) boxA(b.x0 + 0.5, b.y1 - 0.05, b.z0 + 0.8, b.x1 - 0.5, b.y1 - 0.01, b.z0 + 1.0, m.lamp, g, false);
      if (L.f === -1) boxA(b.x0 + 0.5, b.y1 - 0.04, b.z0 + 0.3, b.x1 - 0.5, b.y1, b.z0 + 0.45, m.lamp, g, false);
      FURNISH[id] && FURNISH[id](g, m, b);
    }
    // 柔光：悬停 / 选中时亮起（加法混合的暖光面）
    const glowM = new THREE.MeshBasicMaterial({ color: 0xFFC983, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    let glow;
    if (L.attic) {
      glow = new THREE.Mesh(new THREE.ShapeGeometry(atticShape(0.4)), glowM);
      glow.position.set(0, b.y0, b.z0 + 0.05);
    } else {
      glow = new THREE.Mesh(new THREE.PlaneGeometry(b.x1 - b.x0 - 0.2, b.y1 - b.y0 - 0.1), glowM);
      glow.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, L.corp ? AZ1 + 0.14 : b.z0 + 0.05);
    }
    g.add(glow);
    // 选中框：正面开口的香槟金细框
    const frame = new THREE.Group(); frame.visible = false; g.add(frame);
    const fz = L.corp ? AZ1 + 0.18 : b.z1 + 0.02, ft = 0.05;
    const fy1 = L.attic ? b.y0 + 2.4 : b.y1;
    const fm = new THREE.MeshBasicMaterial({ color: 0xE6C27A, transparent: true, opacity: 1 });
    if (L.attic) {
      const pts = atticShape(0.12).getPoints();
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], c = pts[(i + 1) % pts.length], len = Math.hypot(c.x - a.x, c.y - a.y);
        if (len < 0.01) continue;
        const e = new THREE.Mesh(new THREE.BoxGeometry(len, ft, 0.03), fm);
        e.position.set((a.x + c.x) / 2, b.y0 + (a.y + c.y) / 2, fz + 0.4); e.rotation.z = Math.atan2(c.y - a.y, c.x - a.x); frame.add(e);
      }
    } else {
      [[b.x0, b.y0, b.x1, b.y0 + ft], [b.x0, fy1 - ft, b.x1, fy1], [b.x0, b.y0, b.x0 + ft, fy1], [b.x1 - ft, b.y0, b.x1, fy1]]
        .forEach(([x0, y0, x1, y1]) => boxA(x0, y0, fz, x1, y1, fz + 0.03, fm, frame, false));
    }
    // 点选区域
    const hit = boxA(b.x0, b.y0, b.z0, b.x1, b.y1, (L.corp ? AZ1 + 0.2 : b.z1) + 0.05, M.hit, g, false);
    hit.castShadow = false; hit.receiveShadow = false; hit.userData.room = id;
    // 标签锚点：开口上沿居中
    const anchor = new THREE.Vector3((b.x0 + b.x1) / 2, L.corp ? AF * AH + 0.9 : (L.f === -1 ? (b.y0 + b.y1) / 2 : b.y1 + T * 0.5), L.corp ? AZ1 + 0.2 : b.z1 + 0.15);
    if (id === 'legacy') anchor.y = b.y0 + 2.2;
    // 记录基础颜色，用于弱化
    const mats = Object.values(m).filter(x => x && x.color);
    mats.forEach(x => { x.userData.base = x.color.clone(); x.userData.baseE = x.emissiveIntensity || 0; });
    R[id] = { id, g, m, mats, glow, frame, hit, anchor, b, glowV: 0, glowT: 0, dimV: 0, dimT: 0 };
  });
  return R;
}

/* ---------------- 挂载 ---------------- */
const AZ = 0.32, EL = 0.21; // 相机方位角 / 仰角（弧度）：轻微等轴测，正面开口看得清
function mount(stage, opts) {
  opts = opts || {};
  const canvasWrap = stage.querySelector('[data-canvas]') || stage;
  const labelLayer = stage.querySelector('[data-labels]');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  if (!renderer.getContext()) return null;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);
  canvasWrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;

  scene.add(new THREE.HemisphereLight(0xFFF3E2, 0x22355C, 0.55));
  const sun = new THREE.DirectionalLight(0xFFEBD0, 2.1);
  sun.position.set(-12, 22, 16); sun.target.position.set(3, 3, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -14, near: 1, far: 70 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xCFE0FF, 0.35); fill.position.set(18, 10, 10); scene.add(fill);
  // 室内暖光：每层一盏，无阴影
  [[-1, H * 0.65, 1], [0, H * 1.65, 1], [0, H * 2.65, 1], [0, H * 3 + 1.6, 0.7], [0, -0.75, 0.6], [11, 5, 0.8]].forEach(([x, y, k]) => {
    const p = new THREE.PointLight(0xFFD7A0, 7 * k, 11, 1.6); p.position.set(x, y, 1.2); scene.add(p);
  });

  const R = build(scene, opts.rooms);
  const ids = Object.keys(R);
  const hits = ids.map(id => R[id].hit);

  // 正交相机：轻微等轴测
  const cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 200);
  const target = new THREE.Vector3(3.3, H * 1.5, 0.5);
  let az = AZ, el = EL, azT = az, elT = el, zoomT = 1, zoomV = 0.94;
  const box3 = new THREE.Box3(new THREE.Vector3(-8.4, -1.85, -4.6), new THREE.Vector3(15, 3 * H + RH + 0.35, 5.66));
  let fitW = 1, fitH = 1;
  function placeCam() {
    const d = 60;
    cam.position.set(target.x + d * Math.sin(az) * Math.cos(el), target.y + d * Math.sin(el), target.z + d * Math.cos(az) * Math.cos(el));
    cam.lookAt(target); cam.updateMatrixWorld();
  }
  function fit() {
    const w = canvasWrap.clientWidth || 1, h = canvasWrap.clientHeight || 1;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px';
    az = azT; el = elT; placeCam();
    // 用包围盒 8 个角在相机空间的投影来确定取景
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const v = new THREE.Vector3(), inv = cam.matrixWorldInverse;
    for (let i = 0; i < 8; i++) {
      v.set(i & 1 ? box3.max.x : box3.min.x, i & 2 ? box3.max.y : box3.min.y, i & 4 ? box3.max.z : box3.min.z).applyMatrix4(inv);
      minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x); minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
    }
    const bw = maxX - minX, bh = maxY - minY, cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    const pad = 1.03, aspect = w / h;
    fitH = Math.max(bh * pad, bw * pad / aspect); fitW = fitH * aspect;
    cam.userData.cx = cx; cam.userData.cy = cy;
    applyZoom();
    need = true;
  }
  function applyZoom() {
    const cx = cam.userData.cx || 0, cy = cam.userData.cy || 0, z = zoomV;
    cam.left = cx - fitW / 2 / z; cam.right = cx + fitW / 2 / z; cam.top = cy + fitH / 2 / z; cam.bottom = cy - fitH / 2 / z;
    cam.updateProjectionMatrix();
  }

  /* ---- 标签：真实 HTML 按钮 ---- */
  const labels = {};
  ids.forEach(id => {
    const r = (opts.rooms || {})[id] || { name: id };
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hl hl--' + id; b.setAttribute('data-room', id);
    b.innerHTML = '<i class="hl__n"></i><b class="hl__l">' + r.name + '</b><b class="hl__s">' + (r.short || r.name) + '</b>';
    b.addEventListener('click', e => { e.stopPropagation(); select(id, true); });
    b.addEventListener('pointerenter', () => hover(id));
    b.addEventListener('pointerleave', () => hover(null));
    labelLayer && labelLayer.appendChild(b);
    labels[id] = b;
  });
  const v3 = new THREE.Vector3();
  function placeLabels() {
    if (!labelLayer) return;
    const w = canvasWrap.clientWidth, h = canvasWrap.clientHeight;
    ids.forEach(id => {
      v3.copy(R[id].anchor).project(cam);
      labels[id].style.transform = 'translate(' + ((v3.x + 1) / 2 * w).toFixed(1) + 'px,' + ((1 - v3.y) / 2 * h).toFixed(1) + 'px) translate(-50%,-50%)';
    });
  }

  /* ---- 状态：悬停 / 选中 / 人生阶段依次点亮 ---- */
  let hovered = null, selected = null, seq = [], seqTimers = [];
  function refreshTargets() {
    const focus = selected ? [selected] : seq.length ? seq : null;
    ids.forEach(id => {
      const r = R[id];
      const lit = (focus && focus.indexOf(id) > -1 && (!seq.length || r.seqOn || selected)) || hovered === id;
      r.glowT = selected === id ? 1 : lit ? (hovered === id && !focus ? 0.55 : 0.8) : 0;
      r.dimT = focus && focus.indexOf(id) < 0 && hovered !== id ? 1 : 0;
      r.frame.visible = selected === id || (hovered === id);
      r.frame.children.forEach(c => { c.material.opacity = selected === id ? 1 : 0.55; });
      const L = labels[id];
      L.classList.toggle('is-sel', selected === id);
      L.classList.toggle('is-hover', hovered === id);
      L.classList.toggle('is-dim', r.dimT > 0);
      L.classList.toggle('is-lit', !!(seq.length && seq.indexOf(id) > -1 && r.seqOn));
      const n = seq.indexOf(id); L.querySelector('.hl__n').textContent = seq.length && n > -1 ? String(n + 1) : '';
    });
    kick();
  }
  function hover(id) {
    if (hovered === id) return;
    hovered = id; refreshTargets();
    canvasWrap.style.cursor = id ? 'pointer' : '';
    opts.onHover && opts.onHover(id);
  }
  function select(id, fromUser) {
    clearSeqTimers(); seq = []; ids.forEach(k => { R[k].seqOn = false; });
    selected = id && R[id] ? id : null;
    refreshTargets();
    if (fromUser && opts.onSelect) opts.onSelect(selected);
  }
  function clearSeqTimers() { seqTimers.forEach(clearTimeout); seqTimers = []; }
  function sequence(list) {
    clearSeqTimers(); selected = null;
    seq = (list || []).filter(id => R[id]);
    ids.forEach(k => { R[k].seqOn = false; });
    refreshTargets();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    seq.forEach((id, i) => seqTimers.push(setTimeout(() => { R[id].seqOn = true; refreshTargets(); }, reduce ? 0 : 260 + i * 420)));
  }

  /* ---- 指针：悬停、点选、轻微视差 ---- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(hits, false)[0];
    return hit ? hit.object.userData.room : null;
  }
  let downAt = null;
  renderer.domElement.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') {
      hover(pick(e));
      const r = renderer.domElement.getBoundingClientRect();
      azT = AZ + (((e.clientX - r.left) / r.width) - 0.5) * 0.07;
      elT = EL - (((e.clientY - r.top) / r.height) - 0.5) * 0.035;
      kick();
    }
  });
  renderer.domElement.addEventListener('pointerleave', () => { hover(null); azT = AZ; elT = EL; kick(); });
  renderer.domElement.addEventListener('pointerdown', e => {
    downAt = { x: e.clientX, y: e.clientY };
    if (e.pointerType !== 'mouse') hover(pick(e));
  });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 12) { downAt = null; return; }
    downAt = null;
    const id = pick(e);
    if (e.pointerType !== 'mouse') hover(null);
    select(id, true);
  });

  /* ---- 动画循环：只在有变化时渲染 ---- */
  let need = true, running = false;
  const tmp = new THREE.Color(), navy = new THREE.Color(0x203255);
  function kick() { need = true; if (!running) { running = true; requestAnimationFrame(loop); } }
  function step() {
    let moving = false;
    const ease = (a, b, k) => { const d = b - a; if (Math.abs(d) < 0.002) return b; moving = true; return a + d * k; };
    az = ease(az, azT, 0.08); el = ease(el, elT, 0.08); zoomV = ease(zoomV, zoomT, 0.06);
    ids.forEach(id => {
      const r = R[id];
      const g0 = r.glowV, d0 = r.dimV;
      r.glowV = ease(r.glowV, r.glowT, 0.14); r.dimV = ease(r.dimV, r.dimT, 0.12);
      if (g0 !== r.glowV || d0 !== r.dimV || need) {
        r.glow.material.opacity = r.glowV * 0.34;
        r.mats.forEach(m => {
          tmp.copy(m.userData.base).lerp(navy, r.dimV * 0.55);
          if (r.glowV > 0) tmp.lerp(new THREE.Color(0xFFE3B8), r.glowV * 0.18);
          m.color.copy(tmp);
          if (m.emissive) m.emissiveIntensity = (m.userData.baseE || 0) * (1 - r.dimV * 0.6) + r.glowV * 0.4;
        });
      }
    });
    return moving;
  }
  function loop() {
    const moving = step();
    if (moving || need) {
      placeCam(); applyZoom();
      renderer.render(scene, cam);
      placeLabels();
      need = false;
    }
    if (moving) requestAnimationFrame(loop); else running = false;
  }

  const ro = new ResizeObserver(() => fit());
  ro.observe(canvasWrap);
  fit(); kick();
  stage.classList.add('is-ready');

  return {
    select: id => select(id, false), sequence, hover, clear: () => select(null, false),
    snapshot: () => { renderer.render(scene, cam); return renderer.domElement.toDataURL('image/png'); }
  };
}

window.BoardHouse = { mount };
