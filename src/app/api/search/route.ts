import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/security/ownership';
import { prisma } from '@/lib/db/prisma';

export async function GET(request: Request) {
  try {
    const session = await requireUser();
    const { searchParams } = new URL(request.url);

    const query = searchParams.get('q')?.trim() || '';
    const filter = searchParams.get('filter') || 'all'; // 'all', 'files', 'notes', 'folders', 'images', 'pdfs', 'documents'
    const sortBy = searchParams.get('sortBy') || 'updatedAt'; // 'name', 'createdAt', 'updatedAt', 'size'
    const sortOrder = searchParams.get('sortOrder') === 'asc' ? 'asc' : 'desc';

    if (!query) {
      return NextResponse.json({ files: [], notes: [], folders: [] });
    }

    const userId = session.userId;
    const containsQuery = { contains: query, mode: 'insensitive' as const };

    let matchingFiles: Array<Record<string, unknown>> = [];
    let matchingNotes: Array<Record<string, unknown>> = [];
    let matchingFolders: Array<Record<string, unknown>> = [];

    // Search Files
    if (filter === 'all' || filter === 'files' || filter === 'images' || filter === 'pdfs' || filter === 'documents') {
      let mimeFilter: object | undefined = undefined;
      if (filter === 'images') mimeFilter = { startsWith: 'image/' };
      if (filter === 'pdfs') mimeFilter = { equals: 'application/pdf' };
      if (filter === 'documents') mimeFilter = { in: ['text/plain', 'text/csv', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/pdf'] };

      const files = await prisma.fileMetadata.findMany({
        where: {
          userId,
          isDeleted: false,
          originalName: containsQuery,
          mimeType: mimeFilter,
        },
        orderBy: sortBy === 'name' ? { originalName: sortOrder } : sortBy === 'size' ? { sizeBytes: sortOrder } : { createdAt: sortOrder },
        take: 50,
      });

      matchingFiles = files.map((f: { sizeBytes: bigint }) => ({ ...f, sizeBytes: Number(f.sizeBytes) }));
    }

    // Search Notes
    if (filter === 'all' || filter === 'notes') {
      matchingNotes = await prisma.note.findMany({
        where: {
          userId,
          isDeleted: false,
          OR: [
            { title: containsQuery },
            { content: containsQuery },
          ],
        },
        orderBy: sortBy === 'name' ? { title: sortOrder } : { updatedAt: sortOrder },
        take: 50,
      });
    }

    // Search Folders
    if (filter === 'all' || filter === 'folders') {
      matchingFolders = await prisma.folder.findMany({
        where: {
          userId,
          isDeleted: false,
          name: containsQuery,
        },
        orderBy: sortBy === 'name' ? { name: sortOrder } : { updatedAt: sortOrder },
        take: 50,
      });
    }

    return NextResponse.json({
      files: matchingFiles,
      notes: matchingNotes,
      folders: matchingFolders,
    });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[Search API Error]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
