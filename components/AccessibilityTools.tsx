"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "om-accessibility";

interface AccessibilityPreferences {
  large?: boolean;
  contrast?: boolean;
}

export default function AccessibilityTools() {
  const [large, setLarge] = useState(false);
  const [contrast, setContrast] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const value = JSON.parse(saved) as AccessibilityPreferences;
        setLarge(Boolean(value.large));
        setContrast(Boolean(value.contrast));
      }
    } catch {
      // Ignore invalid local preference data.
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;
    document.documentElement.classList.toggle("large-text", large);
    document.documentElement.classList.toggle("high-contrast", contrast);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ large, contrast }));
    } catch {
      // Ignore storage quota errors.
    }
  }, [large, contrast, loaded]);

  return (
    <div className="access-tools" aria-label="Display accessibility settings">
      <button
        type="button"
        aria-pressed={large}
        onClick={() => setLarge((v) => !v)}
        className="access-button"
      >
        {large ? "Standard text" : "Larger text"}
      </button>
      <button
        type="button"
        aria-pressed={contrast}
        onClick={() => setContrast((v) => !v)}
        className="access-button"
      >
        {contrast ? "Standard contrast" : "High contrast"}
      </button>
    </div>
  );
}
