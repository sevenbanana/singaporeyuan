import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE, sha256 } from '@/lib/auth';
import { BOARD_COOKIE, BOARD_HOST, boardToken, isBoardPublicPath } from '@/lib/board-auth';

// 主站需要站点密码的路径（原 matcher 的规则，搬到代码里判断）：
// 排除密码页本身、验证接口(含 gaobufan 的进度同步接口)、Next 内部资源
// 和带扩展名的静态文件;
// 脱敏案例页虽是静态 .html,但需要站点密码,故单独列入
//
// gaobufan:儿子的英语学习工具,故意不设密码 —— 他每天要用,
// 站点密码 cookie 只有 7 天,而且「添加到主屏幕」后独立容器可能读不到,
// 孩子会被锁在外面。页面里只有英语课,没有任何客户或业务信息
//
// clients:客户专属页(/clients/vip/xxx)。这类页面自带一层独立访问密码,
// 直接把干净地址发给客户即可;再叠一层站点密码只会让客户输两次
//
// birthday:给老公的生日惊喜页,页面自带暗号门,不叠站点密码
const SITE_PROTECTED = /^\/(?!password|api\/password|api\/gaobufan|api\/nourra|_next|gaobufan|clients|birthday|.*\..*).*$/;
const SITE_PROTECTED_EXTRA = new Set(['/proposals/piw-vs-platg-case.html']);

// 客户展示台：board.singaporeyuan.com 整个域名、以及任何域名下的 /board/（方便在 Vercel 预览地址验收）
// 都要先用 BOARD_PASSWORD 登录。和主站不同，这里连静态 .html 也拦，否则页面可以绕过登录直接打开
async function boardGate(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  if (isBoardPublicPath(pathname)) return noindex(NextResponse.next());

  const password = process.env.BOARD_PASSWORD;
  if (!password) {
    // 没配密码时一律拒绝，避免展示台意外公开；页面上写明这次部署属于哪个环境，方便排查变量加在了哪里
    const env = process.env.VERCEL_ENV || 'local';
    const sha = (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 7) || '-';
    const branch = process.env.VERCEL_GIT_COMMIT_REF || '-';
    const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>展示台未配置密码</title></head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0A1C2E;color:#FCF9F2;font:17px/1.7 -apple-system,'PingFang SC',sans-serif;padding:24px">
<div style="max-width:560px"><h1 style="font-size:24px;margin:0 0 12px">展示台还读不到访问密码</h1>
<p>这次部署没有读到环境变量 <b>BOARD_PASSWORD</b>。请在 Vercel 项目的 Settings → Environment Variables 里确认：变量名完全一致、勾选了下面这个环境，然后重新部署。</p>
<p style="background:#0F2A44;border-radius:12px;padding:12px 16px;color:#93A9BE">环境：<b style="color:#D6A94C">${env}</b><br>分支：${branch}<br>提交：${sha}</p></div></body></html>`;
    return new NextResponse(html, {
      status: 503,
      headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex' },
    });
  }

  const cookie = request.cookies.get(BOARD_COOKIE)?.value;
  if (cookie && cookie === (await boardToken(password))) return noindex(NextResponse.next());

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }
  const url = request.nextUrl.clone();
  url.pathname = '/board/login.html';
  url.search = `?from=${encodeURIComponent(pathname + request.nextUrl.search)}`;
  return NextResponse.redirect(url);
}

function noindex(res: NextResponse): NextResponse {
  res.headers.set('x-robots-tag', 'noindex, nofollow');
  return res;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = (request.headers.get('host') || '').split(':')[0].toLowerCase();

  if (host === BOARD_HOST || pathname === '/board' || pathname.startsWith('/board/') || pathname.startsWith('/api/board/')) {
    return boardGate(request);
  }

  // Nourra 站点(nourra.ai / nourra.singaporeyuan.com):对外公开,不叠站点密码
  // (页面在 public/nourra/,由 next.config.mjs 按域名分流)
  if (host === 'nourra.singaporeyuan.com' || host === 'nourra.ai' || host === 'www.nourra.ai') {
    return NextResponse.next();
  }

  if (!SITE_PROTECTED.test(pathname) && !SITE_PROTECTED_EXTRA.has(pathname)) {
    return NextResponse.next();
  }

  const sitePassword = process.env.SITE_PASSWORD;

  // 未配置 SITE_PASSWORD 时不启用保护,避免误锁站点
  if (!sitePassword) {
    return NextResponse.next();
  }

  const cookie = request.cookies.get(AUTH_COOKIE)?.value;
  if (cookie && cookie === (await sha256(sitePassword))) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = '/password';
  url.search = `?from=${encodeURIComponent(
    request.nextUrl.pathname + request.nextUrl.search
  )}`;
  return NextResponse.redirect(url);
}

export const config = {
  // 展示台要连静态文件一起拦，所以 matcher 放宽到几乎所有路径，
  // 主站该不该要密码在上面的 SITE_PROTECTED 里判断（规则和原来一致）
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
