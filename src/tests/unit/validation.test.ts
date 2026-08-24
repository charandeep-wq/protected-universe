import { describe, it, expect } from 'vitest';
import {
  registerSchema,
  loginSchema,
  createNoteSchema,
  createFolderSchema,
  fileUploadRequestSchema,
} from '../../lib/validation/schemas';

describe('Validation Schemas Unit Tests', () => {
  it('should validate valid user registration payload with simple User ID', () => {
    const valid = registerSchema.safeParse({
      email: 'john123',
      password: 'pass',
      displayName: 'John',
    });
    expect(valid.success).toBe(true);
  });

  it('should reject registration user IDs shorter than 3 characters', () => {
    const invalid = registerSchema.safeParse({
      email: 'ab',
      password: 'pass',
    });
    expect(invalid.success).toBe(false);
  });

  it('should validate login schema credentials', () => {
    const valid = loginSchema.safeParse({
      email: 'user1',
      password: 'myPassword',
    });
    expect(valid.success).toBe(true);
  });

  it('should validate note creation payloads', () => {
    const valid = createNoteSchema.safeParse({
      title: 'Project Notes',
      content: '# Heading\nDetailed note body content.',
    });
    expect(valid.success).toBe(true);
  });

  it('should validate file upload requests within parameters', () => {
    const valid = fileUploadRequestSchema.safeParse({
      originalName: 'report.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 1048576,
    });
    expect(valid.success).toBe(true);
  });

  it('should validate folder creation names and reject invalid characters', () => {
    const invalid = createFolderSchema.safeParse({
      name: 'Folder/With/Slashes',
    });
    expect(invalid.success).toBe(false);

    const valid = createFolderSchema.safeParse({
      name: 'Valid Project Folder',
    });
    expect(valid.success).toBe(true);
  });
});
