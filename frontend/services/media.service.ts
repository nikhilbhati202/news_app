import { apiFetch } from "@/lib/api-client";

export type UploadResourceType = "image" | "video" | "raw";

interface CloudinarySignature {
  signature: string;
  timestamp: number;
  folder: string;
  allowedFormats: string;
  apiKey: string;
  cloudName: string;
  resourceType: UploadResourceType;
  uploadUrl: string;
}

const IMAGE_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIDEO_ALLOWED_TYPES = ["video/mp4"];
const RAW_ALLOWED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain",
  "application/zip",
];
const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
const VIDEO_MAX_BYTES = 100 * 1024 * 1024;
const RAW_MAX_BYTES = 20 * 1024 * 1024;

const ALLOWED_TYPES: Record<UploadResourceType, string[]> = {
  image: IMAGE_ALLOWED_TYPES,
  video: VIDEO_ALLOWED_TYPES,
  raw: RAW_ALLOWED_TYPES,
};
const MAX_BYTES: Record<UploadResourceType, number> = {
  image: IMAGE_MAX_BYTES,
  video: VIDEO_MAX_BYTES,
  raw: RAW_MAX_BYTES,
};

export class MediaValidationError extends Error {}

export function validateMediaFile(file: File, resourceType: UploadResourceType) {
  const allowedTypes = ALLOWED_TYPES[resourceType];
  const maxBytes = MAX_BYTES[resourceType];

  if (!allowedTypes.includes(file.type)) {
    throw new MediaValidationError(
      `Unsupported file type. Allowed: ${allowedTypes.join(", ")}.`,
    );
  }
  if (file.size > maxBytes) {
    throw new MediaValidationError(
      `File too large. Maximum ${Math.round(maxBytes / (1024 * 1024))}MB.`,
    );
  }
}

export async function uploadMedia(
  file: File,
  resourceType: UploadResourceType,
  onProgress?: (percent: number) => void,
): Promise<string> {
  validateMediaFile(file, resourceType);

  const signature = await apiFetch<CloudinarySignature>("/media/cloudinary-signature", {
    method: "POST",
    body: JSON.stringify({ resourceType }),
  });

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", signature.apiKey);
  formData.append("timestamp", String(signature.timestamp));
  formData.append("signature", signature.signature);
  formData.append("folder", signature.folder);
  formData.append("allowed_formats", signature.allowedFormats);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", signature.uploadUrl);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const body = JSON.parse(xhr.responseText) as { secure_url: string };
        resolve(body.secure_url);
      } else {
        reject(new Error(`Upload failed (${xhr.status}).`));
      }
    };
    xhr.onerror = () => reject(new Error("Upload failed."));
    xhr.send(formData);
  });
}
