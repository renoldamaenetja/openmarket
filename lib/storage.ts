import { createHash, createHmac } from "node:crypto";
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

function sha256(value: string | Uint8Array): string {
  return createHash("sha256").update(value).digest("hex");
}

function hmac(key: string | Buffer, value: string): Buffer {
  return createHmac("sha256", key).update(value).digest();
}

function awsEncode(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, (char) =>
    `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

/**
 * Uploads one object to Cloudflare R2 using its S3-compatible API and AWS SigV4.
 * Credentials remain server-side; the returned URL is the separately configured public read URL.
 */
async function uploadToR2(
  objectPath: string,
  bytes: Uint8Array,
  contentType: string
): Promise<{ url: string }> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const bucket = process.env.CLOUDFLARE_R2_BUCKET;
  const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
  const publicBaseUrl = process.env.CLOUDFLARE_R2_PUBLIC_URL?.replace(/\/+$/, "");

  if (!accountId || !bucket || !accessKeyId || !secretAccessKey) {
    throw new Error("Cloudflare R2 is selected, but one or more R2 credentials are missing.");
  }
  if (!publicBaseUrl) {
    throw new Error("Set CLOUDFLARE_R2_PUBLIC_URL to the public read URL for the R2 bucket.");
  }

  const host = `${accountId}.r2.cloudflarestorage.com`;
  const encodedPath = objectPath.split("/").map(awsEncode).join("/");
  const canonicalUri = `/${awsEncode(bucket)}/${encodedPath}`;
  const url = `https://${host}${canonicalUri}`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256(bytes);
  const canonicalHeaders =
    `content-type:${contentType}\n` +
    `host:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = [
    "PUT",
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");
  const scope = `${dateStamp}/auto/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    scope,
    sha256(canonicalRequest),
  ].join("\n");

  const dateKey = hmac(`AWS4${secretAccessKey}`, dateStamp);
  const regionKey = hmac(dateKey, "auto");
  const serviceKey = hmac(regionKey, "s3");
  const signingKey = hmac(serviceKey, "aws4_request");
  const signature = createHmac("sha256", signingKey).update(stringToSign).digest("hex");
  const authorization =
    `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${scope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const response = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: authorization,
      "Content-Type": contentType,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
    },
    body: Buffer.from(bytes),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 500);
    console.error("[OPENMARKET] R2 upload failed:", response.status, detail);
    throw new Error(`Cloudflare R2 upload failed (HTTP ${response.status}). Check the bucket and R2 access-key permissions.`);
  }

  const publicPath = objectPath.split("/").map(awsEncode).join("/");
  return { url: `${publicBaseUrl}/${publicPath}` };
}

/**
 * Product images use one adapter for both staff and approved-supplier upload routes.
 * STORAGE_PROVIDER=cloudflare-r2 writes to R2; Supabase remains the default.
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

  if (configuredProvider === "cloudflare-r2") {
    try {
      const stored = await uploadToR2(relativeObjectPath, bytes, file.type);
      return {
        ok: true,
        asset: {
          url: stored.url,
          path: relativeObjectPath,
          provider: "cloudflare-r2",
        },
      };
    } catch (error) {
      console.error("[OPENMARKET] R2 storage configuration error:", error);
      return {
        ok: false,
        error: error instanceof Error ? error.message : "Cloudflare R2 upload failed.",
      };
    }
  }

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

    if (process.env.NODE_ENV === "production" && !process.env.ALLOW_LOCAL_UPLOADS) {
      return {
        ok: false,
        error:
          "Storage bucket 'product-images' is not ready. Run supabase/migrations/20261223_admin_storage_and_rls.sql or configure Cloudflare R2.",
      };
    }
  }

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
