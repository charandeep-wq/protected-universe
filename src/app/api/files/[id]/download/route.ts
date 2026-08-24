import { NextResponse } from 'next/server';
import { requireUser, requireFileOwner } from '@/lib/security/ownership';
import { getPresignedDownloadUrl } from '@/lib/storage/s3';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireUser();
    const file = await requireFileOwner(params.id, session.userId);

    const { searchParams } = new URL(request.url);
    const isInline = searchParams.get('inline') === 'true';

    const downloadName = isInline ? undefined : file.originalName;
    const downloadUrl = await getPresignedDownloadUrl(file.storageKey, downloadName);

    return NextResponse.json({
      downloadUrl,
      fileName: file.originalName,
      mimeType: file.mimeType,
      expiresInSeconds: 300,
    });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized or file not found' }, { status: 404 });
    }
    console.error('[Download URL Error]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
