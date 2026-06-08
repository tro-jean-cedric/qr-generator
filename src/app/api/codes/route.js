import { NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { normalizeUrl } from '@/lib/url';
import { withUniqueSlug } from '@/lib/slug';
import { sanitizeColor, sanitizeDotStyle } from '@/lib/qrOptions';

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const codes = await prisma.qrCode.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ codes });
}

export async function POST(request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const title = (body?.title || '').trim();
  if (!title) {
    return NextResponse.json({ error: 'Title is required' }, { status: 400 });
  }

  const targetUrl = normalizeUrl(body?.targetUrl);
  if (!targetUrl) {
    return NextResponse.json(
      { error: 'A valid http(s) URL is required' },
      { status: 400 }
    );
  }

  const code = await withUniqueSlug((slug) =>
    prisma.qrCode.create({
      data: {
        slug,
        title,
        targetUrl,
        fgColor: sanitizeColor(body?.fgColor, '#000000'),
        bgColor: sanitizeColor(body?.bgColor, '#ffffff'),
        dotStyle: sanitizeDotStyle(body?.dotStyle),
      },
    })
  );

  return NextResponse.json({ code }, { status: 201 });
}
