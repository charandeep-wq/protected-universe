import { z } from 'zod';

export const registerSchema = z.object({
  email: z
    .string()
    .min(3, 'User ID must be at least 3 characters')
    .max(50, 'User ID must be at most 50 characters')
    .regex(/^[a-zA-Z0-9_@.-]+$/, 'User ID can only contain letters, numbers, and _ . @ -'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
  displayName: z.string().min(1, 'Display name must be at least 1 character').optional(),
});

export const loginSchema = z.object({
  email: z.string().min(1, 'User ID is required'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'User ID is required'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
});

export const createNoteSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  content: z.string().default(''),
  folderId: z.string().uuid().nullable().optional(),
});

export const updateNoteSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long').optional(),
  content: z.string().optional(),
  folderId: z.string().uuid().nullable().optional(),
  isFavorite: z.boolean().optional(),
});

export const createFolderSchema = z.object({
  name: z
    .string()
    .min(1, 'Folder name is required')
    .max(100, 'Folder name too long')
    .regex(/^[^\\/:\*\?"<>\|]+$/, 'Folder name contains invalid characters'),
  parentId: z.string().uuid().nullable().optional(),
});

export const updateFolderSchema = z.object({
  name: z
    .string()
    .min(1, 'Folder name is required')
    .max(100, 'Folder name too long')
    .regex(/^[^\\/:\*\?"<>\|]+$/, 'Folder name contains invalid characters')
    .optional(),
  parentId: z.string().uuid().nullable().optional(),
});

export const fileUploadRequestSchema = z.object({
  originalName: z.string().min(1, 'File name is required'),
  mimeType: z.string().min(1, 'MIME type is required'),
  sizeBytes: z.number().positive('File size must be positive'),
  folderId: z.string().uuid().nullable().optional(),
});

export const fileConfirmUploadSchema = z.object({
  storageKey: z.string().min(1),
  originalName: z.string().min(1),
  mimeType: z.string().min(1),
  sizeBytes: z.number().positive(),
  folderId: z.string().uuid().nullable().optional(),
  checksum: z.string().optional(),
});
