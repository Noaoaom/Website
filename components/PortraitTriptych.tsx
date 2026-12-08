"use client";

import { useEffect, useRef, useState } from "react";
import { useAllowVideo } from "./hooks";

type PortraitTriptychProps = {
  video?: string;
  poster: string;
  /** Posters for the two side panels (shown until their video plays). */
  sidePosters?: string[];
  alt: string;
};

/** Where in the loop each panel starts, as a share of its length. */
const OFFSETS = [0.36, 0, 0.68];

/**
 * Desktop layout for 9:16 work: three vertical panels of the same loop, each
 * running from a different moment, so the wide screen is filled with picture
 * instead of blur. The centre panel is the one the click transition hands off.
 */
export default function PortraitTriptych({
  video,
  poster,
  sidePosters = [],
  alt,
}: PortraitTriptychProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const allowVideo = useAllowVideo();
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState([false, false, false]);

  // Load once near the viewport, play only while visible.
  useEffect(() => {
    const node = rootRef.current;
    if (!node || !video || !allowVideo) return;

    const loader = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setLoad(true);
      },
      { rootMargin: "1200px 0px" }
    );
    const player = new IntersectionObserver(
      ([entry]) => {
        videoRefs.current.forEach((el) => {
          if (!el) return;
          if (entry.isIntersecting) el.play().catch(() => undefined);
          else el.pause();
        });
      },
      { threshold: 0.2 }
    );
    loader.observe(node);
    player.observe(node);
    return () => {
      loader.disconnect();
      player.disconnect();
    };
  }, [video, allowVideo]);

  const posters = [sidePosters[0] ?? poster, poster, sidePosters[1] ?? poster];

  return (
    <div
      ref={rootRef}
      className="absolute inset-0 flex items-stretch justify-center gap-1 overflow-hidden"
    >
      {OFFSETS.map((offset, i) => (
        <div key={i} className="relative aspect-[9/16] h-full shrink-0 overflow-hidden bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={posters[i]}
            alt={i === 1 ? alt : ""}
            decoding="async"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {video && load && allowVideo ? (
            <video
              ref={(el) => {
                videoRefs.current[i] = el;
              }}
              src={video}
              muted
              loop
              playsInline
              preload="auto"
              data-triptych-main={i === 1 || undefined}
              onLoadedMetadata={(e) => {
                const el = e.currentTarget;
                if (offset > 0 && Number.isFinite(el.duration)) {
                  el.currentTime = el.duration * offset;
                }
              }}
              onCanPlay={(e) => {
                setReady((r) => (r[i] ? r : r.map((v, j) => (j === i ? true : v))));
                const rect = rootRef.current?.getBoundingClientRect();
                if (rect && rect.bottom > 0 && rect.top < window.innerHeight) {
                  e.currentTarget.play().catch(() => undefined);
                }
              }}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                ready[i] ? "opacity-100" : "opacity-0"
              }`}
            />
          ) : null}
        </div>
      ))}
    </div>
  );
}
