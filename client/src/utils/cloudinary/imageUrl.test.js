import { cldSrcSet, cldUrl, isCloudinaryUrl } from "./imageUrl";

const BASE = "https://res.cloudinary.com/demo/image/upload";
const URL_V = `${BASE}/v1700000000/posts/abc123.jpg`;

describe("cldUrl", () => {
  it("adds f_auto,q_auto without a size", () => {
    expect(cldUrl(URL_V)).toBe(`${BASE}/f_auto,q_auto/v1700000000/posts/abc123.jpg`);
  });

  it("adds a width with the default limit crop", () => {
    expect(cldUrl(URL_V, { width: 600 })).toBe(
      `${BASE}/f_auto,q_auto,w_600,c_limit/v1700000000/posts/abc123.jpg`
    );
  });

  it("supports height, crop and gravity for avatars", () => {
    expect(
      cldUrl(URL_V, { width: 80, height: 80, crop: "fill", gravity: "auto" })
    ).toBe(
      `${BASE}/f_auto,q_auto,w_80,h_80,c_fill,g_auto/v1700000000/posts/abc123.jpg`
    );
  });

  it("does not transform an already transformed URL twice", () => {
    const transformed = `${BASE}/w_100/v1700000000/posts/abc123.jpg`;
    expect(cldUrl(transformed, { width: 600 })).toBe(transformed);
  });

  it("passes non-Cloudinary values through unchanged", () => {
    expect(cldUrl("A")).toBe("A");
    expect(cldUrl("")).toBe("");
    expect(cldUrl(undefined)).toBeUndefined();
    expect(cldUrl("data:image/png;base64,AAAA")).toBe(
      "data:image/png;base64,AAAA"
    );
    expect(cldUrl("https://example.com/a.png", { width: 100 })).toBe(
      "https://example.com/a.png"
    );
  });
});

describe("cldSrcSet", () => {
  it("builds a width-descriptor srcset", () => {
    expect(cldSrcSet(URL_V, [400, 800])).toBe(
      `${BASE}/f_auto,q_auto,w_400,c_limit/v1700000000/posts/abc123.jpg 400w, ` +
        `${BASE}/f_auto,q_auto,w_800,c_limit/v1700000000/posts/abc123.jpg 800w`
    );
  });

  it("returns undefined for non-Cloudinary URLs or no widths", () => {
    expect(cldSrcSet("https://example.com/a.png", [400])).toBeUndefined();
    expect(cldSrcSet(URL_V, [])).toBeUndefined();
  });
});

describe("isCloudinaryUrl", () => {
  it("detects Cloudinary delivery URLs", () => {
    expect(isCloudinaryUrl(URL_V)).toBe(true);
    expect(isCloudinaryUrl("https://example.com/a.png")).toBe(false);
    expect(isCloudinaryUrl(null)).toBe(false);
  });
});
