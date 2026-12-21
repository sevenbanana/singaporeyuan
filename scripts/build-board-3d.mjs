// 打包首页 3D 建筑模型：scripts/board/house3d.js → public/board/assets/house3d.js
// 用法：node scripts/build-board-3d.mjs（需要先 npm install，three / esbuild 在 devDependencies）
import { build } from 'esbuild';

await build({
  entryPoints: ['scripts/board/house3d.js'],
  outfile: 'public/board/assets/house3d.js',
  bundle: true, minify: true, format: 'iife', target: ['es2019', 'safari14'],
  legalComments: 'inline',
  banner: { js: '/* 客户展示台 · 保障之家 3D 模型（打包文件，源码见 scripts/board/house3d.js）。含 three.js，MIT License © 2010-2026 three.js authors */' }
});
console.log('built public/board/assets/house3d.js');
