import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/security/ownership';
import { prisma } from '@/lib/db/prisma';

export async function GET() {
  try {
    const session = await requireUser();
    const userId = session.userId;

    const files = await prisma.fileMetadata.findMany({
      where: { userId, isFavorite: true, isDeleted: false },
      orderBy: { updatedAt: 'desc' },
    });

    const notes = await prisma.note.findMany({
      where: { userId, isFavorite: true, isDeleted: false },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({
      files: files.map((f) => ({ ...f, sizeBytes: Number(f.sizeBytes) })),
      notes,
    });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
