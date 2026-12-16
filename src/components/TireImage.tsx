"use client";

import React, { useState } from "react";
import Image from "next/image";
import type { SeasonType } from "@/data/products";

function getFallbackForSeason(season?: SeasonType): string {
  if (season === "invernali") return "/images/tire-winter.jpg";
  if (season === "4-stagioni") return "/images/tire-allseason.jpg";
  return "/images/tire-summer.jpg";
}

export function TireImage({
  src,
  alt,
  season,
  sizes,
  priority,
  className,
}: {
  src: string;
  alt: string;
  season?: SeasonType;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const fallback = getFallbackForSeason(season);
  const cleanSrc = src && src.trim().length > 0 ? src.trim() : fallback;
  const activeSrc = failedSrc === cleanSrc ? fallback : cleanSrc;
  const isRemote = /^https?:\/\//i.test(activeSrc);

  return (
    <Image
      src={activeSrc}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={isRemote}
      onError={() => {
        if (activeSrc !== fallback) {
          setFailedSrc(cleanSrc);
        }
      }}
      className={className}
    />
  );
}
