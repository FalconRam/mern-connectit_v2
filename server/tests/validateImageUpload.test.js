import { test } from "node:test";
import assert from "node:assert/strict";

import {
  ImageValidationError,
  isImageDataUri,
  validateImageDataUri,
} from "../utils/validateImageUpload.js";

const dataUri = (mime, bytes) =>
  `data:image/${mime};base64,${Buffer.from(bytes).toString("base64")}`;

// Minimal byte sequences with the correct file signatures
const JPEG = [0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0];
const GIF = [0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0, 0, 0, 0, 0, 0];
const WEBP = [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50];

test("accepts jpeg, png, gif and webp with matching content", () => {
  assert.equal(validateImageDataUri(dataUri("jpeg", JPEG)).mime, "jpeg");
  assert.equal(validateImageDataUri(dataUri("png", PNG)).mime, "png");
  assert.equal(validateImageDataUri(dataUri("gif", GIF)).mime, "gif");
  assert.equal(validateImageDataUri(dataUri("webp", WEBP)).mime, "webp");
});

test("reports the decoded size in bytes", () => {
  assert.equal(validateImageDataUri(dataUri("png", PNG)).bytes, PNG.length);
});

test("rejects missing or non-string values", () => {
  for (const value of [undefined, null, "", 42, {}]) {
    assert.throws(() => validateImageDataUri(value), ImageValidationError);
  }
});

test("rejects remote URLs", () => {
  assert.throws(
    () => validateImageDataUri("https://example.com/a.png"),
    ImageValidationError
  );
});

test("rejects SVG and other non-allowed types", () => {
  const svg = `data:image/svg+xml;base64,${Buffer.from("<svg/>").toString(
    "base64"
  )}`;
  assert.throws(() => validateImageDataUri(svg), ImageValidationError);
  assert.throws(
    () => validateImageDataUri("data:text/html;base64,PGh0bWw+"),
    ImageValidationError
  );
});

test("rejects malformed base64", () => {
  assert.throws(
    () => validateImageDataUri("data:image/png;base64,@@@@"),
    ImageValidationError
  );
  assert.throws(
    () => validateImageDataUri("data:image/png;base64,abc"),
    ImageValidationError
  );
});

test("rejects content that does not match the declared type", () => {
  assert.throws(
    () => validateImageDataUri(dataUri("png", JPEG)),
    ImageValidationError
  );
});

test("rejects images over the size limit", () => {
  assert.throws(
    () => validateImageDataUri(dataUri("png", PNG), PNG.length - 1),
    /too large/
  );
});

test("isImageDataUri only matches data URIs", () => {
  assert.equal(isImageDataUri(dataUri("png", PNG)), true);
  assert.equal(isImageDataUri("https://res.cloudinary.com/x.png"), false);
  assert.equal(isImageDataUri(""), false);
  assert.equal(isImageDataUri(undefined), false);
});
