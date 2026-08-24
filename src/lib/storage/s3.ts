import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

const endpoint = process.env.STORAGE_ENDPOINT || 'http://127.0.0.1:9000';
const region = process.env.STORAGE_REGION || 'us-east-1';
const bucket = process.env.STORAGE_BUCKET || 'personal-cloud-vault';
const accessKeyId = process.env.STORAGE_ACCESS_KEY || 'minioadmin';
const secretAccessKey = process.env.STORAGE_SECRET_KEY || 'minioadmin';
const forcePathStyle = process.env.STORAGE_FORCE_PATH_STYLE === 'true';

export const s3Client = new S3Client({
  endpoint,
  region,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
  forcePathStyle,
});

const LOCAL_STORAGE_DIR = path.join(process.cwd(), 'storage_vault');
const isLocalStorage = process.env.USE_LOCAL_STORAGE !== 'false';

/**
 * Generates a unique, secure storage key for an uploaded file.
 */
export function generateStorageKey(userId: string): string {
  const randomUuid = crypto.randomUUID();
  return `users/${userId}/files/${randomUuid}`;
}

/**
 * Generates an upload URL (Local disk endpoint or S3 presigned URL).
 */
export async function getPresignedUploadUrl(
  storageKey: string,
  contentType: string,
  expiresInSeconds: number = 900
): Promise<string> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  if (isLocalStorage) {
    return `${appUrl}/api/files/local-upload?key=${encodeURIComponent(storageKey)}`;
  }

  try {
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: storageKey,
      ContentType: contentType,
    });
    return await getSignedUrl(s3Client, command, { expiresIn: expiresInSeconds });
  } catch {
    return `${appUrl}/api/files/local-upload?key=${encodeURIComponent(storageKey)}`;
  }
}

/**
 * Generates a preview/download URL (Local disk endpoint or S3 presigned URL).
 */
export async function getPresignedDownloadUrl(
  storageKey: string,
  downloadName?: string,
  expiresInSeconds: number = 300
): Promise<string> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  if (isLocalStorage) {
    return `${appUrl}/api/files/local-download?key=${encodeURIComponent(storageKey)}${downloadName ? `&name=${encodeURIComponent(downloadName)}` : ''}`;
  }

  try {
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: storageKey,
      ResponseContentDisposition: downloadName
        ? `attachment; filename="${encodeURIComponent(downloadName)}"`
        : undefined,
    });
    return await getSignedUrl(s3Client, command, { expiresIn: expiresInSeconds });
  } catch {
    return `${appUrl}/api/files/local-download?key=${encodeURIComponent(storageKey)}${downloadName ? `&name=${encodeURIComponent(downloadName)}` : ''}`;
  }
}

/**
 * Deletes an object from private storage.
 */
export async function deleteS3Object(storageKey: string): Promise<void> {
  if (isLocalStorage) {
    const localPath = path.join(LOCAL_STORAGE_DIR, storageKey);
    await fs.unlink(localPath).catch(() => {});
    return;
  }

  try {
    const command = new DeleteObjectCommand({
      Bucket: bucket,
      Key: storageKey,
    });
    await s3Client.send(command);
  } catch {
    const localPath = path.join(LOCAL_STORAGE_DIR, storageKey);
    await fs.unlink(localPath).catch(() => {});
  }
}
