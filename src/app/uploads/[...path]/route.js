import { NextResponse } from 'next/server';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { resolveUploadPath, CONTENT_TYPE_BY_EXT } from '@/lib/uploads';

// PUBLIC: serves uploaded logos same-origin so qr-code-styling can draw them
// onto the canvas without tainting it (which would block PNG export).
export async function GET(request, { params }) {
  const rel = (params.path || []).join('/');
  const abs = resolveUploadPath(rel);
  if (!abs) {
    return new NextResponse('Not found', { status: 404 });
  }

  const ext = path.extname(abs).toLowerCase();
  const contentType = CONTENT_TYPE_BY_EXT[ext];
  if (!contentType) {
    return new NextResponse('Not found', { status: 404 });
  }

  let data;
  try {
    data = await fs.readFile(abs);
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }

  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
