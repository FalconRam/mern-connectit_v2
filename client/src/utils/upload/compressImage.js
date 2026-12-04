export const MAX_DIMENSION = 2048;
export const JPEG_QUALITY = 0.85;
// Images already below this size and within MAX_DIMENSION are left untouched
const SKIP_BELOW_BYTES = 1024 * 1024;

// Scales (width, height) down so the longest side is at most `max`, keeping the ratio.
export const getTargetSize = (width, height, max = MAX_DIMENSION) => {
  const longest = Math.max(width, height);
  if (longest <= max) return { width, height };
  const scale = max / longest;
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
};

const canvasToBlob = (canvas, type, quality) =>
  new Promise((resolve) => canvas.toBlob(resolve, type, quality));

// Downscales and recompresses an image File in the browser before upload.
// GIFs are returned untouched (a canvas would drop the animation) and any failure
// falls back to the original file, so this never blocks an upload.
export const compressImage = async (
  file,
  { maxDimension = MAX_DIMENSION, quality = JPEG_QUALITY } = {}
) => {
  try {
    if (
      !file ||
      file.type === "image/gif" ||
      typeof createImageBitmap !== "function"
    )
      return file;

    const bitmap = await createImageBitmap(file);
    const { width, height } = getTargetSize(
      bitmap.width,
      bitmap.height,
      maxDimension
    );
    const needsResize = width !== bitmap.width || height !== bitmap.height;

    if (!needsResize && file.size <= SKIP_BELOW_BYTES) {
      bitmap.close?.();
      return file;
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d").drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    // PNG stays PNG (keeps transparency); JPEG/WebP keep their type with `quality`
    const blob = await canvasToBlob(canvas, file.type, quality);
    if (!blob) return file;

    // Keep the original when recompressing didn't actually help
    if (!needsResize && blob.size >= file.size) return file;

    return new File([blob], file.name, {
      type: blob.type || file.type,
      lastModified: file.lastModified,
    });
  } catch (error) {
    return file;
  }
};
