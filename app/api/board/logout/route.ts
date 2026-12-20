import { NextRequest, NextResponse } from 'next/server';
import { BOARD_COOKIE } from '@/lib/board-auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const res = NextResponse.redirect(new URL('/board/login.html', request.url), 303);
  res.cookies.set(BOARD_COOKIE, '', { path: '/', maxAge: 0 });
  return res;
}
