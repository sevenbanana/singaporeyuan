// board.singaporeyuan.com（客户展示台）的登录工具
// 密码只放在 Vercel 环境变量 BOARD_PASSWORD 里，不进仓库；cookie 里只存派生哈希

export const BOARD_HOST = 'board.singaporeyuan.com';
export const BOARD_COOKIE = 'board-auth';
export const BOARD_COOKIE_MAX_AGE = 60 * 60 * 24 * 180; // 180 天：iPad 上登录一次长期有效

export async function boardToken(password: string): Promise<string> {
  const data = new TextEncoder().encode(`singaporeyuan-board:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// 不用登录就能访问的路径：登录页、客户扫码留资页、静态样式脚本、PWA 图标
const PUBLIC_PATHS = [
  /^\/board\/login\.html$/,
  /^\/board\/lead\.html$/,
  /^\/board\/assets\/[\w.-]+\.(css|js)$/,
  /^\/board\/manifest\.webmanifest$/,
  /^\/board\/icon-[\w-]+\.png$/,
  /^\/api\/board\/(login|lead)$/,
  /^\/(wechat-qr|avatar-round)\.png$/,
];

export function isBoardPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((re) => re.test(pathname));
}

// 登录后跳回的地址只允许站内相对路径
export function safeBoardFrom(from: unknown): string {
  if (typeof from === 'string' && from.startsWith('/') && !from.startsWith('//')) return from;
  return '/board/index.html';
}
