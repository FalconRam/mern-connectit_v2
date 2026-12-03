import React from "react";

// Local replacement for the unmaintained `react-file-base64` package
// (it pinned React 15 and vulnerable transitive deps).
// Same API: <FileBase64 multiple={bool} onDone={(fileInfo | fileInfo[]) => ...} />
// fileInfo = { name, type, size, base64, file }
const FileBase64 = ({ multiple = false, onDone }) => {
  const handleChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const readers = files.map(
      (file) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () =>
            resolve({
              name: file.name,
              type: file.type,
              size: Math.round(file.size / 1000) + " kB",
              base64: reader.result,
              file,
            });
          reader.onerror = reject;
          reader.readAsDataURL(file);
        })
    );

    Promise.all(readers)
      .then((allFiles) => onDone(multiple ? allFiles : allFiles[0]))
      .catch(() => {});
  };

  return <input type="file" onChange={handleChange} multiple={multiple} />;
};

export default FileBase64;
