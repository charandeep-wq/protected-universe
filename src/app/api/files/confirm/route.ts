import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/security/ownership';
import { prisma } from '@/lib/db/prisma';
import { fileConfirmUploadSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  try {
    const session = await requireUser();
    const body = await request.json();
    const validation = fileConfirmUploadSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid file metadata payload', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { storageKey, originalName, mimeType, sizeBytes, folderId, checksum } = validation.data;

    // Verify storageKey belongs to current user path format
    if (!storageKey.startsWith(`users/${session.userId}/files/`)) {
      return NextResponse.json({ error: 'Forbidden storage key pattern' }, { status: 403 });
    }

    if (folderId) {
      const folder = await prisma.folder.findFirst({
        where: { id: folderId, userId: session.userId, isDeleted: false },
      });
      if (!folder) {
        return NextResponse.json({ error: 'Target folder not found' }, { status: 404 });
      }
    }

    const fileRecord = await prisma.fileMetadata.create({
      data: {
        userId: session.userId,
        storageKey,
        originalName,
        mimeType,
        sizeBytes: BigInt(Math.round(sizeBytes)),
        folderId: folderId || null,
        checksum: checksum || null,
      },
    });

    return NextResponse.json({
      file: {
        ...fileRecord,
        sizeBytes: Number(fileRecord.sizeBytes),
      },
    }, { status: 201 });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[Confirm Upload Error]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
