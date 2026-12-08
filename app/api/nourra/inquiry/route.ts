import { NextRequest, NextResponse } from 'next/server';

/**
 * 诺元算汇（public/nourra/compute/）询价表单的提交入口。
 *
 * 服务端校验后，把询价转发到环境变量 NOURRA_INQUIRY_ENDPOINT 指定的表单服务
 * （Formspree 这类“POST 一个 JSON、发到邮箱”的服务都行，例如 https://formspree.io/f/xxxxxxx）。
 * 这个表单要另建，收件人设成诺元的邮箱（如 Sandy.goh@nourra.ai）；不要复用小圆姐站点的咨询表单。
 *
 * 没配环境变量时回 503 { ok:false, error:'not_configured' }，页面会退回“生成邮件草稿 + mailto”，
 * 询价不会丢，只是要访客自己点发送。
 */

// 默认转发到诺元算汇专用的 Formspree 表单（通知发到诺元邮箱）；设置环境变量可改用其他地址
const DEFAULT_ENDPOINT = 'https://formspree.io/f/xrpkbago';

export const dynamic = 'force-dynamic';

const KINDS = ['need', 'supply', 'maas'] as const;
const LIMITS = { name: 120, company: 160, email: 200, region: 60, listing: 20, message: 4000 } as const;

// 同一实例内的简单限流：每个 IP 每 10 分钟最多 5 次
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter((t) => now - t < win);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 5;
}

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_json' }, { status: 400 });
  }

  // 蜜罐字段：真人看不到，机器人会填
  if (clip(body.website, 200)) return NextResponse.json({ ok: true });

  const d = {
    kind: KINDS.includes(body.kind as (typeof KINDS)[number]) ? (body.kind as string) : 'need',
    name: clip(body.name, LIMITS.name),
    company: clip(body.company, LIMITS.company),
    email: clip(body.email, LIMITS.email),
    region: clip(body.region, LIMITS.region),
    listing: /^NR-[A-Z]{2,3}-\d{2}$/.test(clip(body.listing, LIMITS.listing)) ? clip(body.listing, LIMITS.listing) : '',
    message: clip(body.message, LIMITS.message),
    lang: body.lang === 'en' ? 'en' : 'zh',
    page: clip(body.page, 120),
  };
  if (!d.name || !d.company || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) {
    return NextResponse.json({ ok: false, error: 'invalid' }, { status: 422 });
  }

  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429 });

  const endpoint = process.env.NOURRA_INQUIRY_ENDPOINT || DEFAULT_ENDPOINT;
  if (!endpoint) return NextResponse.json({ ok: false, error: 'not_configured' }, { status: 503 });

  const kindLabel = { need: '算力需求 Compute requirement', supply: '资源合作 Capacity partnership', maas: 'MaaS 测试 MaaS trial' }[d.kind];
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        _subject: `诺元算汇询价 | ${kindLabel}${d.listing ? ` | ${d.listing}` : ''} | ${d.company}`,
        _replyto: d.email,
        email: d.email,
        type: kindLabel,
        name: d.name,
        company: d.company,
        region: d.region || '-',
        listing: d.listing || '-',
        message: d.message || '-',
        language: d.lang,
        page: d.page,
      }),
      cache: 'no-store',
    });
    if (!res.ok) return NextResponse.json({ ok: false, error: 'upstream' }, { status: 502 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: 'upstream' }, { status: 502 });
  }
}
