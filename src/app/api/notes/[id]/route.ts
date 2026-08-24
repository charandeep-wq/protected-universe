import { NextResponse } from 'next/server';
import { requireUser, requireNoteOwner } from '@/lib/security/ownership';
import { prisma } from '@/lib/db/prisma';
import { updateNoteSchema } from '@/lib/validation/schemas';

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireUser();
    const note = await requireNoteOwner(params.id, session.userId);
    return NextResponse.json({ note });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized or resource not found' }, { status: 404 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireUser();
    await requireNoteOwner(params.id, session.userId);

    const body = await request.json();
    const validation = updateNoteSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation error', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { title, content, folderId, isFavorite } = validation.data;

    if (folderId !== undefined && folderId !== null) {
      const folder = await prisma.folder.findFirst({
        where: { id: folderId, userId: session.userId, isDeleted: false },
      });
      if (!folder) {
        return NextResponse.json({ error: 'Target folder not found' }, { status: 404 });
      }
    }

    const updatedNote = await prisma.note.update({
      where: { id: params.id },
      data: {
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        ...(folderId !== undefined && { folderId }),
        ...(isFavorite !== undefined && { isFavorite }),
      },
    });

    return NextResponse.json({ note: updatedNote });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized or resource not found' }, { status: 404 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireUser();
    const note = await requireNoteOwner(params.id, session.userId);

    const { searchParams } = new URL(request.url);
    const permanent = searchParams.get('permanent') === 'true';

    if (permanent) {
      await prisma.note.delete({
        where: { id: note.id },
      });
      return NextResponse.json({ message: 'Note permanently deleted' });
    } else {
      const updated = await prisma.note.update({
        where: { id: note.id },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
        },
      });
      return NextResponse.json({ note: updated, message: 'Note moved to trash' });
    }
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized or resource not found' }, { status: 404 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
