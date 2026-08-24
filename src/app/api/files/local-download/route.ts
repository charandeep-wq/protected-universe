import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/security/ownership';
import fs from 'fs/promises';
import path from 'path';

const LOCAL_STORAGE_DIR = path.join(process.cwd(), 'storage_vault');

export async function GET(request: Request) {
  try {
    const session = await requireUser();
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');
    const name = searchParams.get('name');

    if (!key || !key.startsWith(`users/${session.userId}/files/`)) {
      return NextResponse.json({ error: 'Forbidden key pattern' }, { status: 403 });
    }

    const filePath = path.join(LOCAL_STORAGE_DIR, key);
    const fileBuffer = await fs.readFile(filePath);

    const headers: Record<string, string> = {
      'Content-Type': 'application/octet-stream',
    };
    if (name) {
      headers['Content-Disposition'] = `attachment; filename="${encodeURIComponent(name)}"`;
    }

    return new NextResponse(fileBuffer, { headers });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }
}
