import { NextRequest, NextResponse } from 'next/server';

/**
 * 展示台「扫码留资」的提交入口（客户在自己手机上填，不需要登录）。
 *
 * 服务端校验后转发到环境变量 BOARD_LEAD_ENDPOINT 指定的 Formspree 表单，
 * 表单的收件邮箱在 Formspree 后台设置（不写进仓库）。邮件标题固定以「[Board 留资]」开头，
 * desk 工作台用 Gmail 搜索这个标题把留资收进来。
 *
 * 没配环境变量时回 503 { ok:false, error:'not_configured' }，页面会请客户改加微信。
 */

export const dynamic = 'force-dynamic';

const TOPICS: Record<string, string> = {
  hospital: '住院', accident: '意外', ci: '重疾', life: '人寿', disability: '重残',
  care: '残疾护理', savings: '储蓄', invest: '投资', retire: '退休', legacy: '传承',
  corporate: '企业', general: '综合',
};

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter((t) => now - t < win);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 5;
}

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/[\r\n]+/g, ' ').trim().slice(0, n) : '');

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_json' }, { status: 400 });
  }

  if (clip(body.website, 200)) return NextResponse.json({ ok: true }); // 蜜罐

  const topicKey = clip(body.topic, 20);
  const d = {
    name: clip(body.name, 60),
    contact: clip(body.contact, 120),
    topic: TOPICS[topicKey] || TOPICS.general,
    items: Array.isArray(body.items) ? body.items.map((x) => clip(x, 40)).filter(Boolean).slice(0, 12) : [],
    note: typeof body.note === 'string' ? body.note.trim().slice(0, 1500) : '',
    consent: body.consent === true,
  };
  if (!d.name || d.contact.length < 3 || !d.consent) {
    return NextResponse.json({ ok: false, error: 'invalid' }, { status: 422 });
  }

  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429 });

  const endpoint = process.env.BOARD_LEAD_ENDPOINT;
  if (!endpoint) return NextResponse.json({ ok: false, error: 'not_configured' }, { status: 503 });

  const items = d.items.length ? d.items.join('、') : '未勾选';
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        _subject: `[Board 留资] ${d.name} · ${d.topic} · ${items}`,
        name: d.name,
        contact: d.contact,
        topic: d.topic,
        items,
        note: d.note || '-',
        consent: '已同意 PDPA 说明',
        submitted_at: new Date().toISOString(),
      }),
      cache: 'no-store',
    });
    if (!res.ok) return NextResponse.json({ ok: false, error: 'upstream' }, { status: 502 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: 'upstream' }, { status: 502 });
  }
}
