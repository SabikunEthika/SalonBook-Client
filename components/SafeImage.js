"use client";

import { useState } from "react";

const DEFAULT_FALLBACK = "/service-placeholder.svg";
const isExternalPlaceholder = (value) => /^https?:\/\/placehold\.co\//i.test(String(value || ""));

export default function SafeImage({ src, alt, fallbackSrc = DEFAULT_FALLBACK, ...props }) {
  const initialSrc = src && !isExternalPlaceholder(src) ? src : fallbackSrc;
  const [imageSrc, setImageSrc] = useState(initialSrc);

  return (
    <img
      {...props}
      src={imageSrc}
      alt={alt || "SalonBook image"}
      onError={() => {
        if (imageSrc !== fallbackSrc) setImageSrc(fallbackSrc);
      }}
    />
  );
}
