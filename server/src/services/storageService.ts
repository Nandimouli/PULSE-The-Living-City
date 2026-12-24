import crypto from 'node:crypto';
import { getSupabaseAdmin } from '../config/supabase.js';
import { AppError } from '../middleware/errorHandler.js';

const BUCKET_NAME = 'report-media';
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export async function uploadReportImage(
  userId: string,
  file: Express.Multer.File
): Promise<{ storagePath: string; mediaType: string }> {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    throw new AppError(
      400,
      'INVALID_FILE_TYPE',
      'Only JPEG, PNG, and WebP images are permitted.'
    );
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new AppError(400, 'FILE_TOO_LARGE', 'Image must be 5 MB or smaller.');
  }

  const ext = file.mimetype === 'image/png' ? 'png' : file.mimetype === 'image/webp' ? 'webp' : 'jpg';
  const fileName = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const storagePath = `${userId}/${fileName}`;

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage.from(BUCKET_NAME).upload(storagePath, file.buffer, {
    contentType: file.mimetype,
    upsert: false,
  });

  if (error) {
    throw new AppError(502, 'STORAGE_UPLOAD_FAILED', `Failed to upload image: ${error.message}`);
  }

  return { storagePath, mediaType: file.mimetype };
}

export async function deleteReportImage(storagePath: string): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
  } catch {
    // Best-effort cleanup to avoid masking primary errors
  }
}
