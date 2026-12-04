import React from "react";

import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_MB,
  validateImageFile,
} from "../../../utils/upload/validateImage";
import { compressImage } from "../../../utils/upload/compressImage";

// Local replacement for the unmaintained `react-file-base64` package
// (it pinned React 15 and vulnerable transitive deps).
//
// <FileBase64 multiple={bool} onDone={(fileInfo | fileInfo[]) => ...} onError={(code, file) => ...} />
// fileInfo = { name, type, size, base64, file }
//
// Each picked file is validated (type + size) and then downscaled/recompressed in the
// browser before it is converted to base64. `onError` receives a code that matches the
// keys of `fileFormErrorMessages`: "noFileSelected" | "incorrectType" | "fileSizeExeed".
const readAsDataURL = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const FileBase64 = ({
  multiple = false,
  onDone,
  onError,
  accept = ALLOWED_IMAGE_TYPES.join(","),
  maxSizeMB = MAX_IMAGE_MB,
  compress = true,
}) => {
  const handleChange = async (e) => {
    const input = e.target;
    const files = Array.from(input.files || []);

    if (files.length === 0) {
      onError?.("noFileSelected");
      return;
    }

    for (const file of files) {
      const errorCode = validateImageFile(file, { maxSizeMB });
      if (errorCode) {
        onError?.(errorCode, file);
        input.value = ""; // allow picking the same file again after fixing it
        return;
      }
    }

    try {
      const allFiles = await Promise.all(
        files.map(async (original) => {
          const file = compress ? await compressImage(original) : original;
          return {
            name: file.name,
            type: file.type,
            size: Math.round(file.size / 1000) + " kB",
            base64: await readAsDataURL(file),
            file,
          };
        })
      );
      onDone?.(multiple ? allFiles : allFiles[0]);
    } catch (error) {
      onError?.("noFileSelected");
    }
  };

  return (
    <input
      type="file"
      accept={accept}
      onChange={handleChange}
      multiple={multiple}
    />
  );
};

export default FileBase64;
