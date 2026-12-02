/**
 * Supabase Object Storage Integration.
 * Provides resilient, zero-dependency REST file uploads for receipts, payment slips,
 * product images, and encrypted backups.
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || "";
const DEFAULT_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "kkgs-attachments";

export interface UploadResult {
  success: boolean;
  url?: string;
  key?: string;
  error?: string;
}

export interface UploadParams {
  bucket?: string;
  folder?: string;
  fileName: string;
  buffer: Buffer | Uint8Array;
  contentType: string;
  isPublic?: boolean;
  expiresIn?: number;
}

/**
 * Generate a time-bounded signed URL (default 15 minutes = 900 seconds) for private attachments.
 */
export async function createSignedUrl(
  filePath: string,
  expiresInSeconds = 900,
  bucket = DEFAULT_BUCKET
): Promise<string> {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    return `/uploads/${filePath}`;
  }

  const cleanBaseUrl = SUPABASE_URL.replace(/\/$/, "");
  const signUrl = `${cleanBaseUrl}/storage/v1/object/sign/${bucket}/${filePath}`;

  const res = await fetch(signUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
      apikey: SUPABASE_SERVICE_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ expiresIn: expiresInSeconds }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to generate signed URL (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const signedPath = data.signedURL || data.signedUrl || data.url;
  if (!signedPath) {
    throw new Error("Supabase signed URL response missing signedURL field");
  }

  return signedPath.startsWith("http")
    ? signedPath
    : `${cleanBaseUrl}${signedPath.startsWith("/") ? "" : "/"}${signedPath}`;
}

/**
 * Upload a file buffer / Uint8Array / Blob to Supabase Storage.
 * Generates signed URLs for private financial attachments by default.
 */
export async function uploadToSupabaseStorage(
  params: UploadParams
): Promise<UploadResult> {
  const bucket = params.bucket || DEFAULT_BUCKET;
  const folder = params.folder ? `${params.folder.replace(/^\/|\/$/g, "")}/` : "";
  const cleanFileName = params.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `${folder}${Date.now()}-${cleanFileName}`;

  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    console.warn("Supabase Storage credentials not configured. Returning local mock URL.");
    return {
      success: true,
      url: `/uploads/${cleanFileName}`,
      key: filePath,
    };
  }

  const cleanBaseUrl = SUPABASE_URL.replace(/\/$/, "");
  const uploadUrl = `${cleanBaseUrl}/storage/v1/object/${bucket}/${filePath}`;

  try {
    const res = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        apikey: SUPABASE_SERVICE_KEY,
        "Content-Type": params.contentType,
        "x-upsert": "true",
      },
      body: params.buffer as BodyInit,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Supabase upload failed (${res.status}): ${errText}`);
    }

    let fileUrl: string;
    if (params.isPublic) {
      fileUrl = `${cleanBaseUrl}/storage/v1/object/public/${bucket}/${filePath}`;
    } else {
      fileUrl = await createSignedUrl(filePath, params.expiresIn ?? 900, bucket);
    }

    return {
      success: true,
      url: fileUrl,
      key: filePath,
    };
  } catch (err: unknown) {
    console.error("uploadToSupabaseStorage error:", err);
    return {
      success: false,
      error: (err as Error).message || "Storage upload failed",
    };
  }
}

/**
 * Delete a file from Supabase Storage by key.
 */
export async function deleteFromSupabaseStorage(
  filePath: string,
  bucket = DEFAULT_BUCKET
): Promise<boolean> {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) return false;

  const cleanBaseUrl = SUPABASE_URL.replace(/\/$/, "");
  const deleteUrl = `${cleanBaseUrl}/storage/v1/object/${bucket}`;

  try {
    const res = await fetch(deleteUrl, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        apikey: SUPABASE_SERVICE_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prefixes: [filePath] }),
    });

    return res.ok;
  } catch {
    return false;
  }
}
