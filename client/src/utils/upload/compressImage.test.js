import { compressImage, getTargetSize } from "./compressImage";

describe("getTargetSize", () => {
  it("keeps images that are already small enough", () => {
    expect(getTargetSize(800, 600)).toEqual({ width: 800, height: 600 });
    expect(getTargetSize(2048, 1000)).toEqual({ width: 2048, height: 1000 });
  });

  it("scales landscape images down to the max on the longest side", () => {
    expect(getTargetSize(4096, 2048)).toEqual({ width: 2048, height: 1024 });
  });

  it("scales portrait images down to the max on the longest side", () => {
    expect(getTargetSize(3000, 6000)).toEqual({ width: 1024, height: 2048 });
  });

  it("accepts a custom max", () => {
    expect(getTargetSize(1000, 500, 500)).toEqual({ width: 500, height: 250 });
  });
});

describe("compressImage", () => {
  it("returns GIFs untouched", async () => {
    const gif = { type: "image/gif", size: 5 * 1024 * 1024, name: "a.gif" };
    expect(await compressImage(gif)).toBe(gif);
  });

  it("falls back to the original file when the browser cannot decode it", async () => {
    // jsdom has no createImageBitmap
    const jpeg = { type: "image/jpeg", size: 5 * 1024 * 1024, name: "a.jpg" };
    expect(await compressImage(jpeg)).toBe(jpeg);
  });

  it("handles a missing file", async () => {
    expect(await compressImage(undefined)).toBeUndefined();
  });
});
