"use client";

import { useState } from "react";

export default function ProductGallery({
  images,
  title,
  isDemo,
}: {
  images: string[];
  title: string;
  isDemo: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeImages = images.length > 0 ? images : [];
  const activeSrc = safeImages[activeIndex] ?? safeImages[0] ?? "";

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-3xl bg-stone-100 border border-stone-200 aspect-square">
        {activeSrc && (
          <img src={activeSrc} alt={title} className="w-full h-full object-cover" />
        )}
        {isDemo && (
          <span className="absolute top-4 right-4 rounded-full bg-ink/85 px-3 py-1 text-xs font-bold text-white">
            Sample listing
          </span>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-5 gap-2" role="group" aria-label="Product images">
          {safeImages.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View image ${index + 1} of ${safeImages.length}`}
              aria-pressed={activeIndex === index}
              className={`aspect-square overflow-hidden rounded-xl border-2 transition ${
                activeIndex === index
                  ? "border-leaf"
                  : "border-transparent opacity-75 hover:opacity-100"
              }`}
            >
              <img src={src} alt={`${title} thumbnail ${index + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
