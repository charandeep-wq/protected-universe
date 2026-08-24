import { getSession } from '../auth/session';
import { prisma } from '../db/prisma';

export class AuthorizationError extends Error {
  constructor(message: string = 'Unauthorized access') {
    super(message);
    this.name = 'AuthorizationError';
  }
}

/**
 * Ensures a request originates from an authenticated user.
 */
export async function requireUser() {
  const session = await getSession();
  if (!session || !session.userId) {
    throw new AuthorizationError('Authentication required');
  }
  return session;
}

/**
 * Ensures target file exists and belongs to the authenticated user.
 */
export async function requireFileOwner(fileId: string, userId: string) {
  const file = await prisma.fileMetadata.findFirst({
    where: {
      id: fileId,
      userId: userId,
    },
  });

  if (!file) {
    throw new AuthorizationError('File not found or access denied');
  }
  return file;
}

/**
 * Ensures target note exists and belongs to the authenticated user.
 */
export async function requireNoteOwner(noteId: string, userId: string) {
  const note = await prisma.note.findFirst({
    where: {
      id: noteId,
      userId: userId,
    },
  });

  if (!note) {
    throw new AuthorizationError('Note not found or access denied');
  }
  return note;
}

/**
 * Ensures target folder exists and belongs to the authenticated user.
 */
export async function requireFolderOwner(folderId: string, userId: string) {
  const folder = await prisma.folder.findFirst({
    where: {
      id: folderId,
      userId: userId,
    },
  });

  if (!folder) {
    throw new AuthorizationError('Folder not found or access denied');
  }
  return folder;
}
