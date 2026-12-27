"use client";

import { useState } from "react";

const DEFAULT_FALLBACK = "/service-placeholder.svg";

export default function SafeImage({ src, alt, fallbackSrc = DEFAULT_FALLBACK, ...props }) {
  const [imageSrc, setImageSrc] = useState(src || fallbackSrc);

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
