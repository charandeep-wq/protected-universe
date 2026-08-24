import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/security/ownership';
import { prisma } from '@/lib/db/prisma';

export async function GET() {
  try {
    const session = await requireUser();
    const userId = session.userId;

    const files = await prisma.fileMetadata.findMany({
      where: { userId, isDeleted: false },
      select: {
        id: true,
        originalName: true,
        mimeType: true,
        sizeBytes: true,
        isFavorite: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const recentNotes = await prisma.note.findMany({
      where: { userId, isDeleted: false },
      take: 5,
      orderBy: { updatedAt: 'desc' },
    });

    const totalStorageBytes = files.reduce((acc, f) => acc + Number(f.sizeBytes), 0);

    let imagesSize = 0, imagesCount = 0;
    let pdfsSize = 0, pdfsCount = 0;
    let docsSize = 0, docsCount = 0;
    let otherSize = 0, otherCount = 0;

    files.forEach((f) => {
      const size = Number(f.sizeBytes);
      const mime = f.mimeType.toLowerCase();
      if (mime.startsWith('image/')) {
        imagesSize += size;
        imagesCount++;
      } else if (mime === 'application/pdf') {
        pdfsSize += size;
        pdfsCount++;
      } else if (mime.startsWith('text/') || mime.includes('document') || mime.includes('csv')) {
        docsSize += size;
        docsCount++;
      } else {
        otherSize += size;
        otherCount++;
      }
    });

    return NextResponse.json({
      storage: {
        totalBytes: totalStorageBytes,
        breakdown: {
          images: { bytes: imagesSize, count: imagesCount },
          pdfs: { bytes: pdfsSize, count: pdfsCount },
          documents: { bytes: docsSize, count: docsCount },
          other: { bytes: otherSize, count: otherCount },
        },
      },
      counts: {
        totalFiles: files.length,
        totalNotes: await prisma.note.count({ where: { userId, isDeleted: false } }),
        totalFolders: await prisma.folder.count({ where: { userId, isDeleted: false } }),
        totalFavorites:
          files.filter((f) => f.isFavorite).length +
          (await prisma.note.count({ where: { userId, isFavorite: true, isDeleted: false } })),
      },
      recentFiles: files.slice(0, 6).map((f) => ({ ...f, sizeBytes: Number(f.sizeBytes) })),
      recentNotes,
    });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[Dashboard Summary Error]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
