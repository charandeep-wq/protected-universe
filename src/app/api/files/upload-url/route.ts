import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/security/ownership';
import { fileUploadRequestSchema } from '@/lib/validation/schemas';
import { generateStorageKey, getPresignedUploadUrl } from '@/lib/storage/s3';

const maxSizeBytes = (parseInt(process.env.MAX_FILE_SIZE_MB || '50', 10)) * 1024 * 1024;
const allowedMimeTypes = (
  process.env.ALLOWED_MIME_TYPES ||
  'image/jpeg,image/png,image/webp,image/gif,application/pdf,text/plain,text/csv,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/zip'
).split(',');

export async function POST(request: Request) {
  try {
    const session = await requireUser();
    const body = await request.json();
    const validation = fileUploadRequestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid file upload request', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { mimeType, sizeBytes } = validation.data;

    // Validate size limit
    if (sizeBytes > maxSizeBytes) {
      return NextResponse.json(
        { error: `File size exceeds maximum allowed limit of ${process.env.MAX_FILE_SIZE_MB || 50}MB` },
        { status: 400 }
      );
    }

    // Validate MIME type
    if (!allowedMimeTypes.includes(mimeType.toLowerCase())) {
      return NextResponse.json(
        { error: `File type '${mimeType}' is not permitted.` },
        { status: 400 }
      );
    }

    const storageKey = generateStorageKey(session.userId);
    const uploadUrl = await getPresignedUploadUrl(storageKey, mimeType);

    return NextResponse.json({
      uploadUrl,
      storageKey,
      expiresInSeconds: 900,
    });
  } catch (error) {
    if ((error as Error).name === 'AuthorizationError') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[Upload URL Error]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
