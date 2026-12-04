import { cloudinary, resolveFolder } from "./cloudinaryClient.js";
import { validateImageDataUri } from "../../utils/validateImageUpload.js";

// Cap stored originals at 2048px and let Cloudinary pick the quality
const INCOMING_TRANSFORMATION = [
  { width: 2048, height: 2048, crop: "limit" },
  { quality: "auto" },
];

// Uploads a base64 data-URI image to Cloudinary.
// Throws ImageValidationError for invalid input, Error for Cloudinary failures.
export const convertImgToCloudinaryURL = async (
  imgBase64,
  public_id,
  folderName
) => {
  validateImageDataUri(imgBase64);
  const folder = resolveFolder(folderName);

  // Profile / bg-wall images reuse the user id as public_id, so a re-upload must
  // overwrite the asset and invalidate the CDN cache. Posts always get a new id.
  const isReplaceable = folderName !== "Posts";

  const cloudinaryResponse = await cloudinary.uploader.upload(imgBase64, {
    public_id,
    folder,
    resource_type: "image",
    allowed_formats: ["jpg", "png", "webp", "gif"],
    transformation: INCOMING_TRANSFORMATION,
    ...(isReplaceable && { overwrite: true, invalidate: true }),
  });
  return cloudinaryResponse;
};
