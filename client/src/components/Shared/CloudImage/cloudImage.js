import React from "react";

import { cldSrcSet, cldUrl } from "../../../utils/cloudinary/imageUrl";

// <img> wrapper that asks Cloudinary for a resized, optimised variant of `src`
// (f_auto,q_auto + width/height) and lazy-loads it. Non-Cloudinary values (a letter
// used as avatar placeholder, a local asset...) are passed through unchanged.
//
//  width / height  target size in CSS px - pass ~2x the displayed size for sharp retina images
//  crop / gravity  Cloudinary crop mode (default "limit") and gravity, e.g. crop="fill" gravity="auto"
//  srcSetWidths    optional list of widths -> builds `srcset`, use together with `sizes`
//  fallback        optional image shown once if `src` fails to load
//  lazy            set to false for above-the-fold images
const CloudImage = ({
  src,
  width,
  height,
  crop,
  gravity,
  srcSetWidths,
  sizes,
  fallback,
  lazy = true,
  alt = "",
  onError,
  ...rest
}) => {
  const handleError = (event) => {
    onError?.(event);
    // Swap in the fallback once, never loop if the fallback itself fails
    if (fallback && event.currentTarget.dataset.fallbackApplied !== "true") {
      event.currentTarget.dataset.fallbackApplied = "true";
      event.currentTarget.removeAttribute("srcset");
      event.currentTarget.src = fallback;
    }
  };

  return (
    <img
      src={cldUrl(src, { width, height, crop, gravity })}
      srcSet={srcSetWidths ? cldSrcSet(src, srcSetWidths) : undefined}
      sizes={srcSetWidths ? sizes : undefined}
      loading={lazy ? "lazy" : undefined}
      decoding="async"
      alt={alt}
      onError={handleError}
      {...rest}
    />
  );
};

export default CloudImage;
