import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localUploadDir = path.resolve(__dirname, '..', process.env.UPLOAD_DIR || 'uploads');

let cachedClient = null;
let cachedKey = '';

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || '').trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || 'kens-media').trim();
  return { url, serviceKey, bucket, enabled: Boolean(url && serviceKey) };
}

function getSupabaseClient() {
  const { url, serviceKey, enabled } = getSupabaseConfig();
  if (!enabled) return null;
  const sig = `${url}|${serviceKey.slice(0, 8)}`;
  if (!cachedClient || cachedKey !== sig) {
    cachedClient = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    cachedKey = sig;
  }
  return cachedClient;
}

export function isSupabaseStorageEnabled() {
  return getSupabaseConfig().enabled;
}

/**
 * Persists a validated image buffer to Supabase Storage in production
 * (when SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY are set), or falls back
 * to local backend/uploads/ for local development.
 * Returns the public URL (https://...) or relative path (/uploads/...).
 */
export async function persistImage(buffer, filename, mimeType = 'image/jpeg') {
  const { bucket, enabled } = getSupabaseConfig();

  if (enabled) {
    const supabase = getSupabaseClient();
    const { error } = await supabase.storage
      .from(bucket)
      .upload(filename, buffer, {
        contentType: mimeType,
        cacheControl: '31536000',
        upsert: false,
      });

    if (error) {
      throw new Error(`Supabase Storage upload failed: ${error.message}`);
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(filename);
    if (!data?.publicUrl) {
      throw new Error('Supabase Storage did not return a public URL');
    }
    return data.publicUrl;
  }

  // Local development fallback
  if (!fs.existsSync(localUploadDir)) {
    fs.mkdirSync(localUploadDir, { recursive: true });
  }
  const dest = path.resolve(localUploadDir, path.basename(filename));
  if (!dest.startsWith(localUploadDir)) {
    throw new Error('Invalid upload destination path');
  }
  await fs.promises.writeFile(dest, buffer);
  return `/uploads/${path.basename(filename)}`;
}
