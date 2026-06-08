import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Never cache the redirect itself — the whole point is that the destination
// can change, so each scan must re-resolve the current target.
export const dynamic = 'force-dynamic';

function recordScan(qrCodeId, request) {
  const userAgent = request.headers.get('user-agent') || null;
  const referrer = request.headers.get('referer') || null; // header is spelled "referer"
  // We sit behind the VPS reverse proxy, so the real client IP is the first
  // entry in X-Forwarded-For (the proxy must set this header).
  const xff = request.headers.get('x-forwarded-for') || '';
  const ip = xff.split(',')[0].trim() || null;

  // Fire-and-forget: don't make the visitor wait on the analytics write.
  // Safe on a long-lived Node server (the Docker runtime); errors are swallowed
  // so analytics can never break the redirect.
  prisma
    .$transaction([
      prisma.scan.create({ data: { qrCodeId, userAgent, referrer, ip } }),
      prisma.qrCode.update({
        where: { id: qrCodeId },
        data: { scanCount: { increment: 1 } },
      }),
    ])
    .catch(() => {});
}

export async function GET(request, { params }) {
  const code = await prisma.qrCode.findUnique({
    where: { slug: params.code },
  });

  if (!code || !code.active) {
    return new NextResponse('This link is not available.', {
      status: 404,
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    });
  }

  recordScan(code.id, request);

  // 302 (temporary) + no-store so browsers/proxies never pin an old target.
  return NextResponse.redirect(code.targetUrl, {
    status: 302,
    headers: { 'Cache-Control': 'no-store, max-age=0' },
  });
}
