import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/security/ownership';
import fs from 'fs/promises';
import path from 'path';

const LOCAL_STORAGE_DIR = path.join(process.cwd(), 'storage_vault');

export async function PUT(request: Request) {
  try {
    const session = await requireUser();
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');

    if (!key || !key.startsWith(`users/${session.userId}/files/`)) {
      return NextResponse.json({ error: 'Forbidden key pattern' }, { status: 403 });
    }

    const arrayBuffer = await request.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const filePath = path.join(LOCAL_STORAGE_DIR, key);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, buffer);

    return NextResponse.json({ success: true });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[Local Upload Error]:', error);
    return NextResponse.json({ error: 'Local upload failed' }, { status: 500 });
  }
}
