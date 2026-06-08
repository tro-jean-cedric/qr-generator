import { NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { normalizeUrl } from '@/lib/url';
import { sanitizeColor, sanitizeDotStyle } from '@/lib/qrOptions';
import { deleteUpload } from '@/lib/uploads';

export async function GET(request, { params }) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const code = await prisma.qrCode.findUnique({
    where: { id: params.id },
    include: {
      scans: { orderBy: { createdAt: 'desc' }, take: 50 },
    },
  });
  if (!code) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json({ code });
}

export async function PATCH(request, { params }) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  // Only update fields that were actually provided.
  const data = {};

  if (body.title !== undefined) {
    const title = String(body.title).trim();
    if (!title) {
      return NextResponse.json({ error: 'Title cannot be empty' }, { status: 400 });
    }
    data.title = title;
  }

  if (body.targetUrl !== undefined) {
    const targetUrl = normalizeUrl(body.targetUrl);
    if (!targetUrl) {
      return NextResponse.json(
        { error: 'A valid http(s) URL is required' },
        { status: 400 }
      );
    }
    data.targetUrl = targetUrl;
  }

  if (body.active !== undefined) data.active = Boolean(body.active);
  if (body.fgColor !== undefined) data.fgColor = sanitizeColor(body.fgColor, '#000000');
  if (body.bgColor !== undefined) data.bgColor = sanitizeColor(body.bgColor, '#ffffff');
  if (body.dotStyle !== undefined) data.dotStyle = sanitizeDotStyle(body.dotStyle);

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });
  }

  try {
    const code = await prisma.qrCode.update({ where: { id: params.id }, data });
    return NextResponse.json({ code });
  } catch (e) {
    if (e?.code === 'P2025') {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    throw e;
  }
}

export async function DELETE(request, { params }) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const code = await prisma.qrCode.findUnique({ where: { id: params.id } });
  if (!code) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  if (code.logoPath) {
    await deleteUpload(code.logoPath);
  }

  // Scans are removed by the onDelete: Cascade relation.
  await prisma.qrCode.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
