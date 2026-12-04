// Helpers to request resized / optimised variants of images stored in Cloudinary.
//
// A stored URL looks like
//   https://res.cloudinary.com/<cloud>/image/upload/v1700000000/<folder>/<id>.jpg
// and Cloudinary applies transformations that are inserted right after "/image/upload/":
//   .../image/upload/f_auto,q_auto,w_600,c_limit/v1700000000/<folder>/<id>.jpg
// f_auto picks WebP/AVIF per browser, q_auto picks a sensible quality.
// Anything that is not a plain Cloudinary delivery URL is returned unchanged.

const UPLOAD_MARKER = "/image/upload/";

export const isCloudinaryUrl = (url) =>
  typeof url === "string" &&
  url.includes("res.cloudinary.com") &&
  url.includes(UPLOAD_MARKER);

export const cldUrl = (url, { width, height, crop, gravity } = {}) => {
  if (!isCloudinaryUrl(url)) return url;

  const index = url.indexOf(UPLOAD_MARKER);
  const head = url.slice(0, index + UPLOAD_MARKER.length);
  const tail = url.slice(index + UPLOAD_MARKER.length);

  // Already transformed (a transformation segment sits before the version) -> leave alone
  if (!/^v\d+\//.test(tail)) return url;

  const transformation = ["f_auto", "q_auto"];
  if (width) transformation.push(`w_${width}`);
  if (height) transformation.push(`h_${height}`);
  if (width || height) transformation.push(`c_${crop || "limit"}`);
  if (gravity) transformation.push(`g_${gravity}`);

  return `${head}${transformation.join(",")}/${tail}`;
};

// Builds a width-descriptor srcset ("<url> 400w, <url> 800w"). Returns undefined for
// non-Cloudinary URLs so the attribute is simply omitted.
export const cldSrcSet = (url, widths = []) => {
  if (!isCloudinaryUrl(url) || widths.length === 0) return undefined;
  return widths
    .map((width) => `${cldUrl(url, { width })} ${width}w`)
    .join(", ");
};
