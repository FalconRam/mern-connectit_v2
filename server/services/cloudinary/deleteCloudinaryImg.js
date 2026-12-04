import { cloudinary, resolveFolder } from "./cloudinaryClient.js";

// Deletes an asset (id is the Cloudinary public id inside the logical folder).
// Resolves with Cloudinary's result ({ result: "ok" | "not found" }) and throws on failure.
export const deleteCloudinaryImg = async (id, folderName) => {
  const folder = resolveFolder(folderName);
  // Sample URL - https://res.cloudinary.com/<CloudName>/image/upload/<ImageVersion>/<FolderName>/<PublicId>.jpg
  return cloudinary.uploader.destroy(`${folder}/${id}`);
};
