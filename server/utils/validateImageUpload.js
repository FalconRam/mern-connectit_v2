// Server-side validation for images sent as base64 data URIs.
// Only jpeg/png/webp/gif are accepted. Remote URLs, SVG and anything else are rejected,
// so Cloudinary is never asked to fetch an arbitrary URL on a user's behalf.

export const MAX_IMAGE_BYTES = 20 * 1024 * 1024; // 20 MB decoded

export class ImageValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ImageValidationError";
  }
}

const HEADER = /^data:image\/(jpeg|png|webp|gif);base64,/;
const BASE64_BODY = /^[A-Za-z0-9+/]*={0,2}$/;

const hasSignature = (mime, bytes) => {
  switch (mime) {
    case "jpeg":
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case "png":
      return (
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47
      );
    case "gif":
      return bytes.subarray(0, 4).toString("latin1") === "GIF8";
    case "webp":
      return (
        bytes.subarray(0, 4).toString("latin1") === "RIFF" &&
        bytes.subarray(8, 12).toString("latin1") === "WEBP"
      );
    default:
      return false;
  }
};

// True when the value is a fresh upload (a data URI) as opposed to an existing URL / empty value.
export const isImageDataUri = (value) =>
  typeof value === "string" && value.startsWith("data:");

// Returns { mime, bytes } or throws ImageValidationError.
export const validateImageDataUri = (value, maxBytes = MAX_IMAGE_BYTES) => {
  if (typeof value !== "string" || value.length === 0) {
    throw new ImageValidationError("A valid image is required.");
  }

  const header = HEADER.exec(value.slice(0, 40));
  if (!header) {
    throw new ImageValidationError(
      "Unsupported image. Allowed types: JPEG, PNG, WebP, GIF."
    );
  }

  const body = value.slice(header[0].length);
  if (body.length === 0 || body.length % 4 !== 0 || !BASE64_BODY.test(body)) {
    throw new ImageValidationError("Image data is not valid base64.");
  }

  const padding = body.endsWith("==") ? 2 : body.endsWith("=") ? 1 : 0;
  const bytes = (body.length / 4) * 3 - padding;
  if (bytes > maxBytes) {
    throw new ImageValidationError(
      `Image is too large. Maximum size is ${Math.floor(
        maxBytes / (1024 * 1024)
      )} MB.`
    );
  }

  // Check the real file signature matches the declared type (first 12 bytes only)
  const head = Buffer.from(body.slice(0, 16), "base64");
  if (!hasSignature(header[1], head)) {
    throw new ImageValidationError(
      "Image content does not match its declared type."
    );
  }

  return { mime: header[1], bytes };
};
