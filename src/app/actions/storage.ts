"use server";

import { uploadToSupabaseStorage } from "@/lib/storage/supabase";
import { requireVerifiedUser } from "@/lib/auth/guards";

export async function uploadAttachmentAction(formData: FormData) {
  const { user } = await requireVerifiedUser();
  if (!user) throw new Error("Unauthorized");

  const file = formData.get("file") as File | null;
  const folder = (formData.get("folder") as string) || "attachments";

  if (!file || file.size === 0) {
    throw new Error("No file provided");
  }

  // 5MB limit
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("File size exceeds 5MB limit");
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "application/pdf",
  ];
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Invalid file type. Only JPEG, PNG, WEBP, GIF and PDF are allowed.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const res = await uploadToSupabaseStorage({
    fileName: file.name,
    folder,
    buffer,
    contentType: file.type,
  });

  if (!res.success) {
    throw new Error(res.error || "Upload failed");
  }

  return { success: true, url: res.url, key: res.key };
}
