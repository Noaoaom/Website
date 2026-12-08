"use client";

import { useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { getPreloadVideoUrls } from "@/lib/mediaAssets";
import { preloadImages, preloadVideosWithProgress } from "@/lib/preloadVideos";
import { heroMedia, projects } from "@/lib/projects";
import { useUI } from "./Providers";

const PRELOAD_MAX_WAIT_MS = 20000;
const PRELOAD_TOUCH_MAX_WAIT_MS = 9000;

/** Buffers showcase videos while the intro wordmarks show load progress. */
export default function VideoPreloadGate() {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const {
    introComplete,
    setMediaPreloadProgress,
    setMediaPreloadComplete,
  } = useUI();

  useEffect(() => {
    if (pathname !== "/" || introComplete) {
      setMediaPreloadProgress(100);
      setMediaPreloadComplete(true);
      return;
    }

    if (reducedMotion) {
      setMediaPreloadProgress(100);
      setMediaPreloadComplete(true);
      return;
    }

    let cancelled = false;

    const run = async () => {
      preloadImages([heroMedia.image, ...projects.map((p) => p.image)]);

      const finePointer = window.matchMedia("(pointer: fine)").matches;
      // Phones: buffer only what the intro shows first; the rest streams in lazily.
      const allUrls = getPreloadVideoUrls();
      const videoUrls = finePointer ? allUrls : allUrls.slice(0, 2);
      const saveData = Boolean(
        (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
          ?.saveData
      );
      if (videoUrls.length === 0 || saveData) {
        if (!cancelled) {
          setMediaPreloadProgress(100);
          setMediaPreloadComplete(true);
        }
        return;
      }

      setMediaPreloadProgress(0);
      setMediaPreloadComplete(false);

      await preloadVideosWithProgress(
        videoUrls,
        (percent) => {
          if (!cancelled) setMediaPreloadProgress(percent);
        },
        // Phones: don't hold the intro hostage on a slow connection.
        finePointer
          ? PRELOAD_MAX_WAIT_MS
          : PRELOAD_TOUCH_MAX_WAIT_MS
      );

      if (cancelled) return;

      setMediaPreloadProgress(100);
      setMediaPreloadComplete(true);
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [
    pathname,
    introComplete,
    reducedMotion,
    setMediaPreloadProgress,
    setMediaPreloadComplete,
  ]);

  return null;
}
