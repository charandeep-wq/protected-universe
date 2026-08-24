import { NextResponse } from 'next/server';
import { requireUser, requireFolderOwner } from '@/lib/security/ownership';
import { prisma } from '@/lib/db/prisma';
import { updateFolderSchema } from '@/lib/validation/schemas';

/**
 * Checks if targetParentId is targetFolderId or a descendant of targetFolderId.
 */
async function isDescendantFolder(
  targetFolderId: string,
  targetParentId: string,
  userId: string
): Promise<boolean> {
  if (targetFolderId === targetParentId) return true;

  let currentId: string | null = targetParentId;
  const visited = new Set<string>();

  while (currentId) {
    if (currentId === targetFolderId) return true;
    if (visited.has(currentId)) break; // cycle safety guard
    visited.add(currentId);

    const parent: { parentId: string | null } | null = await prisma.folder.findFirst({
      where: { id: currentId, userId },
      select: { parentId: true },
    });

    currentId = parent?.parentId || null;
  }

  return false;
}

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireUser();
    const folder = await requireFolderOwner(params.id, session.userId);

    // Calculate breadcrumb trail
    const breadcrumbs = [];
    let curr: { id: string; name: string; parentId: string | null } | null = folder;
    while (curr) {
      breadcrumbs.unshift({ id: curr.id, name: curr.name });
      if (!curr.parentId) break;
      curr = await prisma.folder.findFirst({
        where: { id: curr.parentId, userId: session.userId },
        select: { id: true, name: true, parentId: true },
      });
    }

    const subfolders = await prisma.folder.findMany({
      where: { userId: session.userId, parentId: folder.id, isDeleted: false },
      orderBy: { name: 'asc' },
    });

    const files = await prisma.fileMetadata.findMany({
      where: { userId: session.userId, folderId: folder.id, isDeleted: false },
      orderBy: { createdAt: 'desc' },
    });

    const notes = await prisma.note.findMany({
      where: { userId: session.userId, folderId: folder.id, isDeleted: false },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({
      folder,
      breadcrumbs,
      subfolders,
      files,
      notes,
    });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized or folder not found' }, { status: 404 });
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
    const folder = await requireFolderOwner(params.id, session.userId);

    const body = await request.json();
    const validation = updateFolderSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation error', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, parentId } = validation.data;

    if (parentId !== undefined && parentId !== null) {
      const parentFolder = await prisma.folder.findFirst({
        where: { id: parentId, userId: session.userId, isDeleted: false },
      });
      if (!parentFolder) {
        return NextResponse.json({ error: 'Target parent folder not found' }, { status: 404 });
      }

      // Check circular relationship
      const isCircular = await isDescendantFolder(folder.id, parentId, session.userId);
      if (isCircular) {
        return NextResponse.json(
          { error: 'Cannot move a folder into itself or one of its child subfolders' },
          { status: 400 }
        );
      }
    }

    const updatedFolder = await prisma.folder.update({
      where: { id: folder.id },
      data: {
        ...(name !== undefined && { name }),
        ...(parentId !== undefined && { parentId: parentId || null }),
      },
    });

    return NextResponse.json({ folder: updatedFolder });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized or folder not found' }, { status: 404 });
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
    const folder = await requireFolderOwner(params.id, session.userId);

    const { searchParams } = new URL(request.url);
    const permanent = searchParams.get('permanent') === 'true';

    if (permanent) {
      await prisma.folder.delete({
        where: { id: folder.id },
      });
      return NextResponse.json({ message: 'Folder permanently deleted' });
    } else {
      const updated = await prisma.folder.update({
        where: { id: folder.id },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
        },
      });
      return NextResponse.json({ folder: updated, message: 'Folder moved to trash' });
    }
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized or folder not found' }, { status: 404 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
