import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/security/ownership';
import { prisma } from '@/lib/db/prisma';

export async function GET(request: Request) {
  try {
    const session = await requireUser();
    const { searchParams } = new URL(request.url);

    const folderId = searchParams.get('folderId');
    const typeCategory = searchParams.get('type'); // 'images', 'pdfs', 'documents', 'archives'
    const isFavorite = searchParams.get('isFavorite') === 'true';
    const isDeleted = searchParams.get('isDeleted') === 'true';

    let mimeTypeFilter: object | undefined = undefined;

    if (typeCategory === 'images') {
      mimeTypeFilter = { startsWith: 'image/' };
    } else if (typeCategory === 'pdfs') {
      mimeTypeFilter = { equals: 'application/pdf' };
    } else if (typeCategory === 'documents') {
      mimeTypeFilter = { in: ['text/plain', 'text/csv', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/pdf'] };
    } else if (typeCategory === 'archives') {
      mimeTypeFilter = { equals: 'application/zip' };
    }

    const files = await prisma.fileMetadata.findMany({
      where: {
        userId: session.userId,
        folderId: folderId ? folderId : folderId === 'null' ? null : undefined,
        mimeType: mimeTypeFilter,
        isFavorite: isFavorite ? true : undefined,
        isDeleted: isDeleted,
      },
      orderBy: { createdAt: 'desc' },
    });

    const serializedFiles = files.map((file) => ({
      ...file,
      sizeBytes: Number(file.sizeBytes),
    }));

    return NextResponse.json({ files: serializedFiles });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[API Files GET Error]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
