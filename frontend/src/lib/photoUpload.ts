import type { UploadedCustomerPhoto } from "@/types/store";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
] as const;

export const ALLOWED_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read image file."));
      }
    };
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

function compressDataUrl(
  rawDataUrl: string,
  mimeType: string
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 900;
      let { width, height } = img;
      if (width <= maxDim && height <= maxDim && rawDataUrl.length < 280_000) {
        resolve(rawDataUrl);
        return;
      }
      if (width > height && width > maxDim) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else if (height > maxDim) {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const outType =
        mimeType === "image/png" ? "image/png" : "image/jpeg";
      const compressed = canvas.toDataURL(outType, 0.82);
      resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export async function processCustomerPhotoUpload(
  file: File
): Promise<{ ok: true; photo: UploadedCustomerPhoto } | { ok: false; error: string }> {
  const lowerName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_IMAGE_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  const hasValidMime = ALLOWED_IMAGE_MIME_TYPES.includes(
    file.type.toLowerCase() as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
  );

  if (!hasValidMime && !hasValidExt) {
    return {
      ok: false,
      error: "Unsupported file format. Please upload a JPG, JPEG, PNG, or WebP image.",
    };
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      error: "File size exceeds 5 MB. Please choose a smaller photograph.",
    };
  }

  try {
    const rawDataUrl = await readFileAsDataUrl(file);
    const dataUrl = await compressDataUrl(rawDataUrl, file.type);
    return {
      ok: true,
      photo: {
        dataUrl,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || "image/jpeg",
      },
    };
  } catch {
    return {
      ok: false,
      error: "Failed to read the selected photograph. Please try another file.",
    };
  }
}
