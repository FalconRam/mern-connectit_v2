import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

// Configure once at startup (previously done on every upload/delete call)
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECERT,
  secure: true,
});

const FOLDER_ENV_KEYS = {
  Posts: "CONNECTIT_POSTS",
  ProfilePicture: "CONNECTIT_PROFILEPICTURE",
  BgWallPicture: "CONNECTIT_PROFILEBGWALLPICTURE",
};

// Resolves a logical folder name to the configured Cloudinary folder.
// Throws instead of silently falling back to an undefined folder.
export const resolveFolder = (folderName) => {
  const envKey = FOLDER_ENV_KEYS[folderName];
  const folder = envKey && process.env[envKey];
  if (!folder) {
    throw new Error(`Cloudinary folder not configured for "${folderName}"`);
  }
  return folder;
};

export { cloudinary };
