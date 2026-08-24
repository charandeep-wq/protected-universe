import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/security/ownership';
import { prisma } from '@/lib/db/prisma';
import { deleteS3Object } from '@/lib/storage/s3';

export async function GET() {
  try {
    const session = await requireUser();
    const userId = session.userId;

    const files = await prisma.fileMetadata.findMany({
      where: { userId, isDeleted: true },
      orderBy: { deletedAt: 'desc' },
    });

    const notes = await prisma.note.findMany({
      where: { userId, isDeleted: true },
      orderBy: { deletedAt: 'desc' },
    });

    const folders = await prisma.folder.findMany({
      where: { userId, isDeleted: true },
      orderBy: { deletedAt: 'desc' },
    });

    return NextResponse.json({
      files: files.map((f: { sizeBytes: bigint }) => ({ ...f, sizeBytes: Number(f.sizeBytes) })),
      notes,
      folders,
    });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const session = await requireUser();
    const userId = session.userId;

    // Permanent delete all trashed files (S3 + DB)
    const trashedFiles = await prisma.fileMetadata.findMany({
      where: { userId, isDeleted: true },
    });

    for (const file of trashedFiles) {
      try {
        await deleteS3Object(file.storageKey);
      } catch (e) {
        console.error(`Failed to delete S3 file ${file.storageKey}:`, e);
      }
    }

    await prisma.$transaction([
      prisma.fileMetadata.deleteMany({ where: { userId, isDeleted: true } }),
      prisma.note.deleteMany({ where: { userId, isDeleted: true } }),
      prisma.folder.deleteMany({ where: { userId, isDeleted: true } }),
    ]);

    return NextResponse.json({ message: 'Trash emptied successfully' });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
