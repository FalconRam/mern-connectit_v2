export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
export const MAX_IMAGE_MB = 20;

// Returns null when the file is fine, otherwise an error code. The codes match the
// keys of `fileFormErrorMessages` in utils/localization/constans.js.
export const validateImageFile = (
  file,
  { maxSizeMB = MAX_IMAGE_MB, allowedTypes = ALLOWED_IMAGE_TYPES } = {}
) => {
  if (!file || file.size === 0) return "noFileSelected";
  if (!allowedTypes.includes(file.type)) return "incorrectType";
  if (file.size > maxSizeMB * 1024 * 1024) return "fileSizeExeed";
  return null;
};
