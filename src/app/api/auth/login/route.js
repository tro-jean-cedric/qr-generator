import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { verifyPassword } from '@/lib/auth';

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const ok = await verifyPassword(body?.password);
  if (!ok) {
    // Small fixed delay to blunt brute-force attempts.
    await new Promise((resolve) => setTimeout(resolve, 400));
    return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
  }

  const session = await getSession();
  session.isAdmin = true;
  await session.save();
  return NextResponse.json({ ok: true });
}
