import { validateImageFile } from "./validateImage";

const file = (type, bytes) => ({ type, size: bytes });
const MB = 1024 * 1024;

describe("validateImageFile", () => {
  it("accepts jpeg, png, webp and gif within the limit", () => {
    ["image/jpeg", "image/png", "image/webp", "image/gif"].forEach((type) => {
      expect(validateImageFile(file(type, 1 * MB))).toBeNull();
    });
  });

  it("reports an empty or missing file", () => {
    expect(validateImageFile(null)).toBe("noFileSelected");
    expect(validateImageFile(file("image/png", 0))).toBe("noFileSelected");
  });

  it("rejects non-image and unsupported image types", () => {
    expect(validateImageFile(file("application/pdf", MB))).toBe(
      "incorrectType"
    );
    expect(validateImageFile(file("image/svg+xml", MB))).toBe("incorrectType");
    expect(validateImageFile(file("", MB))).toBe("incorrectType");
  });

  it("rejects files over the size limit", () => {
    expect(validateImageFile(file("image/png", 21 * MB))).toBe("fileSizeExeed");
    expect(validateImageFile(file("image/png", 20 * MB))).toBeNull();
  });

  it("honours a custom size limit", () => {
    expect(validateImageFile(file("image/png", 3 * MB), { maxSizeMB: 2 })).toBe(
      "fileSizeExeed"
    );
  });
});
