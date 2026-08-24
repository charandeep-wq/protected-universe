import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/security/ownership';
import { prisma } from '@/lib/db/prisma';
import { createFolderSchema } from '@/lib/validation/schemas';

export async function GET(request: Request) {
  try {
    const session = await requireUser();
    const { searchParams } = new URL(request.url);

    const parentIdParam = searchParams.get('parentId');
    const isDeleted = searchParams.get('isDeleted') === 'true';

    const parentId = parentIdParam === 'null' || parentIdParam === '' ? null : parentIdParam;

    const folders = await prisma.folder.findMany({
      where: {
        userId: session.userId,
        parentId: parentId !== null ? parentId : undefined,
        isDeleted: isDeleted,
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ folders });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[API Folders GET Error]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireUser();
    const body = await request.json();
    const validation = createFolderSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation error', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, parentId } = validation.data;

    if (parentId) {
      const parentFolder = await prisma.folder.findFirst({
        where: { id: parentId, userId: session.userId, isDeleted: false },
      });
      if (!parentFolder) {
        return NextResponse.json({ error: 'Parent folder not found' }, { status: 404 });
      }
    }

    // Check duplicate folder name in same parent
    const existing = await prisma.folder.findFirst({
      where: {
        userId: session.userId,
        parentId: parentId || null,
        name: name,
        isDeleted: false,
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'A folder with this name already exists in this directory' },
        { status: 409 }
      );
    }

    const folder = await prisma.folder.create({
      data: {
        userId: session.userId,
        name,
        parentId: parentId || null,
      },
    });

    return NextResponse.json({ folder }, { status: 201 });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[API Folders POST Error]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
