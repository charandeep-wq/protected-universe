import { NextResponse } from 'next/server';
import { requireUser, requireFileOwner } from '@/lib/security/ownership';
import { prisma } from '@/lib/db/prisma';
import { deleteS3Object } from '@/lib/storage/s3';
import { z } from 'zod';

const updateFileSchema = z.object({
  originalName: z.string().min(1).optional(),
  folderId: z.string().uuid().nullable().optional(),
  isFavorite: z.boolean().optional(),
});

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireUser();
    const file = await requireFileOwner(params.id, session.userId);

    return NextResponse.json({
      file: {
        ...file,
        sizeBytes: Number(file.sizeBytes),
      },
    });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized or file not found' }, { status: 404 });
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
    const file = await requireFileOwner(params.id, session.userId);

    const body = await request.json();
    const validation = updateFileSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation error', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { originalName, folderId, isFavorite } = validation.data;

    if (folderId !== undefined && folderId !== null) {
      const folder = await prisma.folder.findFirst({
        where: { id: folderId, userId: session.userId, isDeleted: false },
      });
      if (!folder) {
        return NextResponse.json({ error: 'Target folder not found' }, { status: 404 });
      }
    }

    const updated = await prisma.fileMetadata.update({
      where: { id: file.id },
      data: {
        ...(originalName !== undefined && { originalName }),
        ...(folderId !== undefined && { folderId }),
        ...(isFavorite !== undefined && { isFavorite }),
      },
    });

    return NextResponse.json({
      file: {
        ...updated,
        sizeBytes: Number(updated.sizeBytes),
      },
    });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized or file not found' }, { status: 404 });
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
    const file = await requireFileOwner(params.id, session.userId);

    const { searchParams } = new URL(request.url);
    const permanent = searchParams.get('permanent') === 'true';

    if (permanent) {
      // Permanent deletion: First remove from S3, then DB metadata
      try {
        await deleteS3Object(file.storageKey);
      } catch (s3Error) {
        console.error(`[Delete File S3 Warning] Could not delete ${file.storageKey}:`, s3Error);
      }

      await prisma.fileMetadata.delete({
        where: { id: file.id },
      });

      return NextResponse.json({ message: 'File permanently deleted' });
    } else {
      const updated = await prisma.fileMetadata.update({
        where: { id: file.id },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
        },
      });

      return NextResponse.json({
        file: {
          ...updated,
          sizeBytes: Number(updated.sizeBytes),
        },
        message: 'File moved to trash',
      });
    }
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized or file not found' }, { status: 404 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
