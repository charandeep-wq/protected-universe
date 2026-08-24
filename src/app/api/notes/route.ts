import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/security/ownership';
import { prisma } from '@/lib/db/prisma';
import { createNoteSchema } from '@/lib/validation/schemas';

export async function GET(request: Request) {
  try {
    const session = await requireUser();
    const { searchParams } = new URL(request.url);

    const folderId = searchParams.get('folderId');
    const isFavorite = searchParams.get('isFavorite') === 'true';
    const isDeleted = searchParams.get('isDeleted') === 'true';

    const notes = await prisma.note.findMany({
      where: {
        userId: session.userId,
        folderId: folderId ? folderId : folderId === 'null' ? null : undefined,
        isFavorite: isFavorite ? true : undefined,
        isDeleted: isDeleted,
      },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({ notes });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[API Notes GET Error]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireUser();
    const body = await request.json();
    const validation = createNoteSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation error', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { title, content, folderId } = validation.data;

    if (folderId) {
      const folder = await prisma.folder.findFirst({
        where: { id: folderId, userId: session.userId, isDeleted: false },
      });
      if (!folder) {
        return NextResponse.json({ error: 'Target folder not found' }, { status: 404 });
      }
    }

    const note = await prisma.note.create({
      data: {
        userId: session.userId,
        title,
        content,
        folderId: folderId || null,
      },
    });

    return NextResponse.json({ note }, { status: 201 });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[API Notes POST Error]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
