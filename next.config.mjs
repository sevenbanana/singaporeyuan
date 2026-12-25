import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./lib/i18n.ts');

// Nourra 站点(nourra.ai,以及原来的 nourra.singaporeyuan.com):静态文件放在 public/nourra/
//   主页 = 诺元算汇(算力业务):public/nourra/compute/
//   /AIDC = 诺元控股(智算中心运营):public/nourra/index.html、en/index.html
const NOURRA_HOST = [{ type: 'host', value: '(?:nourra\\.singaporeyuan\\.com|nourra\\.ai|www\\.nourra\\.ai)' }];

// 客户展示台 board.singaporeyuan.com：页面在 public/board/，登录由 middleware.ts 把关
// 页面之间的链接写文件路径 /board/xxx.html，这样在 Vercel 预览地址下也能用
const BOARD_HOST = [{ type: 'host', value: 'board\\.singaporeyuan\\.com' }];

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    // 展示台不被搜索引擎收录
    return [
      { source: '/board/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/:path*', has: BOARD_HOST, headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      // 卓迅科技首页改版设计稿(public/supermart/):只凭链接看,不被搜索引擎收录
      { source: '/supermart/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/supermart-exploded/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
  async redirects() {
    // 页面里的链接写的是文件路径(这样在 Vercel 预览地址下也能用);在 Nourra 域名下跳到干净地址
    const to = (source, destination) => ({ source, has: NOURRA_HOST, destination, permanent: false });
    return [
      to('/nourra/compute/index.html', '/'),
      to('/nourra/compute/en/index.html', '/en'),
      to('/nourra/compute/privacy.html', '/privacy'),
      to('/nourra/compute/en/privacy.html', '/en/privacy'),
      to('/nourra/index.html', '/AIDC'),
      to('/nourra/en/index.html', '/AIDC/en'),
      // 之前预览用过的 /compute 地址
      to('/compute', '/'),
      to('/compute/en', '/en'),
      to('/compute/privacy', '/privacy'),
      to('/compute/en/privacy', '/en/privacy'),
      // 卓迅科技设计稿的短地址:页面资源用相对路径,所以跳到文件路径,不用 rewrite
      { source: '/supermart', destination: '/supermart/index.html', permanent: false },
      { source: '/supermart-exploded', destination: '/supermart-exploded/index.html', permanent: false },
    ];
  },
  async rewrites() {
    return {
      // 按域名分流必须在 beforeFiles 里做,否则子域名的 / 和 /en 会先命中本站的页面
      // 页面资源写的是 /nourra/assets/…,两个域名下都能直接取到
      beforeFiles: [
        // 展示台首页
        { source: '/', has: BOARD_HOST, destination: '/board/index.html' },
        { source: '/', has: NOURRA_HOST, destination: '/nourra/compute/index.html' },
        { source: '/en', has: NOURRA_HOST, destination: '/nourra/compute/en/index.html' },
        { source: '/privacy', has: NOURRA_HOST, destination: '/nourra/compute/privacy.html' },
        { source: '/en/privacy', has: NOURRA_HOST, destination: '/nourra/compute/en/privacy.html' },
        { source: '/AIDC', has: NOURRA_HOST, destination: '/nourra/index.html' },
        { source: '/AIDC/en', has: NOURRA_HOST, destination: '/nourra/en/index.html' },
        // 其余路径(页面资源等)指到 /nourra/ 下;api/ 留给询价接口 /api/nourra/inquiry
        { source: '/:path((?!nourra/|api/).+)', has: NOURRA_HOST, destination: '/nourra/:path' },
      ],
      afterFiles: [
        // 展示台在主域名 / 预览地址下的入口
        { source: '/board', destination: '/board/index.html' },
        { source: '/board/', destination: '/board/index.html' },

        // Bufan 的英语学习工具:静态单文件放在 public/gaobufan/english.html,
        // 这里把干净地址 /gaobufan/english 指过去(public/ 不做目录索引,不加这条会 404)
        { source: '/gaobufan/english', destination: '/gaobufan/english.html' },
        { source: '/gaobufan/english/', destination: '/gaobufan/english.html' },

        // 老公的生日惊喜页:静态单文件 public/birthday.html
        { source: '/birthday', destination: '/birthday.html' },
        { source: '/birthday/', destination: '/birthday.html' },

        // 客户专属页:静态单文件放在 public/clients/**,这里把干净地址映射过去
        // (public/ 不做目录索引,不加这条会 404);页面自带独立访问密码
        { source: '/clients/:path*', destination: '/clients/:path*.html' },
      ],
    };
  },
};

export default withNextIntl(nextConfig);
