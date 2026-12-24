import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";

export type StorageProvider = "supabase" | "local" | "cloudflare-r2";

export interface StoredImageResult {
  url: string;
  path: string;
  provider: StorageProvider;
  note?: string;
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const SUPABASE_BUCKET = "product-images";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function matchesMagicBytes(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length < 12) return false;
  switch (mimeType) {
    case "image/jpeg":
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case "image/png":
      return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    case "image/gif":
      return bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38;
    case "image/webp":
      // RIFF....WEBP
      return (
        bytes[0] === 0x52 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x46 &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50
      );
    default:
      return false;
  }
}

export function validateUploadedImageFile(
  file: File
): { ok: true; ext: string } | { ok: false; error: string } {
  const ext = MIME_TO_EXT[file.type];
  if (!ext) {
    return { ok: false, error: "Only JPG, PNG, WebP or GIF images are supported." };
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return { ok: false, error: "Image must be smaller than 5 MB." };
  }
  return { ok: true, ext };
}

/**
 * Pluggable product-image storage adapter.
 *
 * - Set `STORAGE_PROVIDER=local` to always store uploads in `public/uploads/products/`.
 * - Set `STORAGE_PROVIDER=supabase` (default) to try Supabase Storage bucket `product-images`
 *   first, with automatic fallback to `public/uploads/products/` during local development
 *   when the bucket has not been created yet.
 * - Future Cloudflare R2 integration plugs directly into this function when
 *   `STORAGE_PROVIDER=cloudflare-r2` + R2 credentials are configured (zero UI changes needed).
 */
export async function storeProductImage(
  file: File,
  supabase: SupabaseClient
): Promise<{ ok: true; asset: StoredImageResult } | { ok: false; error: string }> {
  const validation = validateUploadedImageFile(file);
  if (!validation.ok) return validation;

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!matchesMagicBytes(bytes, file.type)) {
    return { ok: false, error: "The selected file is not a valid image." };
  }

  const fileName = `${Date.now()}-${crypto.randomUUID()}.${validation.ext}`;
  const relativeObjectPath = `products/${fileName}`;
  const configuredProvider = (process.env.STORAGE_PROVIDER || "supabase").toLowerCase();

  // Ready-to-wire hook for future Cloudflare R2 migration.
  if (configuredProvider === "cloudflare-r2") {
    return {
      ok: false,
      error:
        "Cloudflare R2 storage adapter is not configured yet. Set R2 credentials or use STORAGE_PROVIDER=local / supabase for now.",
    };
  }

  // Try Supabase Storage first unless explicitly set to local.
  if (configuredProvider !== "local") {
    const { error: uploadError } = await supabase.storage
      .from(SUPABASE_BUCKET)
      .upload(relativeObjectPath, bytes, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });

    if (!uploadError) {
      const { data: publicUrlData } = supabase.storage
        .from(SUPABASE_BUCKET)
        .getPublicUrl(relativeObjectPath);
      return {
        ok: true,
        asset: {
          url: publicUrlData.publicUrl,
          path: relativeObjectPath,
          provider: "supabase",
        },
      };
    }

    // Only fall back to local disk in non-production environments (e.g. localhost dev).
    if (process.env.NODE_ENV === "production" && !process.env.ALLOW_LOCAL_UPLOADS) {
      return {
        ok: false,
        error:
          "Storage bucket 'product-images' is not ready. Run supabase/migrations/20261223_admin_storage_and_rls.sql or configure Cloudflare R2.",
      };
    }
  }

  // Local device upload fallback saved to public/uploads/products/<fileName>.
  try {
    const uploadDir = path.join(process.cwd(), "public", "uploads", "products");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, fileName), bytes);
    return {
      ok: true,
      asset: {
        url: `/uploads/products/${fileName}`,
        path: relativeObjectPath,
        provider: "local",
        note: "Saved locally for development. Configure Supabase Storage or Cloudflare R2 before production deployment.",
      },
    };
  } catch {
    return { ok: false, error: "Could not save the uploaded image file." };
  }
}
