import { timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { runTick } from '@/lib/cron/tick';

export const dynamic = 'force-dynamic';

function authorized(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const got = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? req.nextUrl.searchParams.get('key') ?? '';
  if (!secret || !got) return false;
  const a = Buffer.from(got); const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Việc tự động định kỳ (đợt 5). Vercel Cron gửi kèm "Authorization: Bearer <CRON_SECRET>". */
async function handle(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ ok: false }, { status: 401 });
  const result = await runTick(new Date());
  const ok = !Array.isArray(result.errors) || result.errors.length === 0;
  return NextResponse.json({ ok, ...result }, { status: ok ? 200 : 500 });
}
export const GET = handle;
export const POST = handle;
