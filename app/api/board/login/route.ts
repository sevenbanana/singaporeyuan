import { NextRequest, NextResponse } from 'next/server';
import { BOARD_COOKIE, BOARD_COOKIE_MAX_AGE, boardToken, safeBoardFrom } from '@/lib/board-auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const password = String(form.get('password') ?? '');
  const from = safeBoardFrom(form.get('from'));
  const expected = process.env.BOARD_PASSWORD;

  if (expected && password === expected) {
    const res = NextResponse.redirect(new URL(from, request.url), 303);
    res.cookies.set(BOARD_COOKIE, await boardToken(expected), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: BOARD_COOKIE_MAX_AGE,
    });
    return res;
  }

  const url = new URL('/board/login.html', request.url);
  url.searchParams.set('error', '1');
  url.searchParams.set('from', from);
  return NextResponse.redirect(url, 303);
}
