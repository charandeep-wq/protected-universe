import { describe, it, expect, vi, beforeEach } from 'vitest';
import { requireFileOwner, requireNoteOwner, requireFolderOwner } from '../../lib/security/ownership';
import { prisma } from '../../lib/db/prisma';

vi.mock('../../lib/db/prisma', () => ({
  prisma: {
    fileMetadata: {
      findFirst: vi.fn(),
    },
    note: {
      findFirst: vi.fn(),
    },
    folder: {
      findFirst: vi.fn(),
    },
  },
}));

describe('Multi-User Data Isolation & IDOR Protection', () => {
  const userA_Id = 'user-a-1111-1111-1111';
  const userB_Id = 'user-b-2222-2222-2222';

  const mockFileB = { id: 'file-b-id', userId: userB_Id, originalName: 'User B Secret.pdf' };
  const mockNoteB = { id: 'note-b-id', userId: userB_Id, title: 'User B Private Note' };
  const mockFolderB = { id: 'folder-b-id', userId: userB_Id, name: 'User B Folder' };

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('User A CANNOT read User B file by manipulating file ID', async () => {
    (prisma.fileMetadata.findFirst as any).mockResolvedValue(null);

    await expect(
      requireFileOwner(mockFileB.id, userA_Id)
    ).rejects.toThrow('File not found or access denied');

    expect(prisma.fileMetadata.findFirst).toHaveBeenCalledWith({
      where: { id: mockFileB.id, userId: userA_Id },
    });
  });

  it('User A CANNOT read User B note by manipulating note ID', async () => {
    (prisma.note.findFirst as any).mockResolvedValue(null);

    await expect(
      requireNoteOwner(mockNoteB.id, userA_Id)
    ).rejects.toThrow('Note not found or access denied');

    expect(prisma.note.findFirst).toHaveBeenCalledWith({
      where: { id: mockNoteB.id, userId: userA_Id },
    });
  });

  it('User A CANNOT access User B folder by manipulating folder ID', async () => {
    (prisma.folder.findFirst as any).mockResolvedValue(null);

    await expect(
      requireFolderOwner(mockFolderB.id, userA_Id)
    ).rejects.toThrow('Folder not found or access denied');

    expect(prisma.folder.findFirst).toHaveBeenCalledWith({
      where: { id: mockFolderB.id, userId: userA_Id },
    });
  });

  it('User B CAN access their own file when authenticated', async () => {
    (prisma.fileMetadata.findFirst as any).mockResolvedValue(mockFileB);

    const result = await requireFileOwner(mockFileB.id, userB_Id);
    expect(result).toEqual(mockFileB);
  });
});
