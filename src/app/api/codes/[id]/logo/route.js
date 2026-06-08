import { NextResponse } from 'next/server';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { nanoid } from 'nanoid';
import { isAuthenticated } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import {
  UPLOADS_DIR,
  ALLOWED_LOGO_TYPES,
  maxLogoBytes,
  ensureUploadsDir,
  deleteUpload,
} from '@/lib/uploads';

export async function POST(request, { params }) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const code = await prisma.qrCode.findUnique({ where: { id: params.id } });
  if (!code) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid upload' }, { status: 400 });
  }

  const file = form.get('logo');
  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }

  const ext = ALLOWED_LOGO_TYPES[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: 'Only PNG or JPEG logos are allowed' },
      { status: 400 }
    );
  }
  if (file.size > maxLogoBytes()) {
    const kb = Math.round(maxLogoBytes() / 1024);
    return NextResponse.json(
      { error: `Logo must be ${kb} KB or smaller` },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  await ensureUploadsDir();
  // Randomized filename — never trust the client-provided name.
  const filename = `${nanoid()}.${ext}`;
  await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer);

  // Replace any previous logo file.
  if (code.logoPath) {
    await deleteUpload(code.logoPath);
  }

  const updated = await prisma.qrCode.update({
    where: { id: params.id },
    data: { logoPath: filename },
  });

  return NextResponse.json({ ok: true, logoPath: updated.logoPath });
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
    await prisma.qrCode.update({
      where: { id: params.id },
      data: { logoPath: null },
    });
  }

  return NextResponse.json({ ok: true });
}
