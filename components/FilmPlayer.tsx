"use client";

import { useRef, useState } from "react";

type FilmPlayerProps = {
  src: string;
  poster: string;
  title: string;
  portrait?: boolean;
  /** Known length in seconds, so nothing is fetched before play. */
  initialDuration?: number;
};

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Full-length cut, loaded only on the first press of play so the page stays
 * light. Minimal controls in the site's type: play/pause, scrub, time, fullscreen.
 */
export default function FilmPlayer({
  src,
  poster,
  title,
  portrait = false,
  initialDuration = 0,
}: FilmPlayerProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(initialDuration);
  const [buffering, setBuffering] = useState(false);


  const toggle = () => {
    const el = videoRef.current;
    if (!el) return;
    if (!started) setStarted(true);
    if (el.paused) el.play().catch(() => undefined);
    else el.pause();
  };

  const seek = (clientX: number, bar: HTMLElement) => {
    const el = videoRef.current;
    if (!el || !duration) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    el.currentTime = ratio * duration;
    setTime(el.currentTime);
  };

  const fullscreen = () => {
    const el = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    const wrap = wrapRef.current;
    if (wrap?.requestFullscreen) wrap.requestFullscreen().catch(() => undefined);
    else el?.webkitEnterFullscreen?.();
  };

  const progress = duration ? time / duration : 0;

  return (
    <div
      ref={wrapRef}
      className={`group/film relative mx-auto w-full overflow-hidden bg-black ${
        portrait ? "aspect-[9/16] max-w-[min(100%,calc(82dvh*9/16))]" : "aspect-[3/2]"
      }`}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        muted
        playsInline
        preload="none"
        className="absolute inset-0 h-full w-full object-contain"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onWaiting={() => setBuffering(true)}
        onPlaying={() => setBuffering(false)}
        onClick={toggle}
      />

      {!started ? (
        <button
          type="button"
          onClick={toggle}
          className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/35 text-brand-red transition-colors duration-500 hover:bg-black/20"
          aria-label={`Play ${title}`}
        >
          <span className={`flex items-center gap-3 whitespace-nowrap bg-brand-red px-5 py-3 font-ivar uppercase leading-none text-black ${portrait ? "text-[24px] md:text-[32px]" : "text-[32px] md:text-[64px]"} transition-[padding] duration-500 ease-out group-hover/film:px-7 md:gap-5 md:px-8 md:py-5 md:group-hover/film:px-10`}>
            <svg viewBox="0 0 24 24" className="h-[0.7em] w-[0.7em]" aria-hidden>
              <path d="M5 3l16 9-16 9z" fill="currentColor" />
            </svg>
            Play film
            {duration ? (
              <span className="self-end font-helvetica text-[13px] tabular-nums tracking-[0.04em] opacity-70 md:text-[15px]">
                {formatTime(duration)}
              </span>
            ) : null}
          </span>
        </button>
      ) : null}

      {buffering && playing ? (
        <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-helvetica text-[13px] uppercase tracking-[0.04em] text-brand-red">
          Loading…
        </span>
      ) : null}

      {started ? (
        <div
          className={`absolute inset-x-0 bottom-0 flex items-center gap-4 bg-gradient-to-t from-black/70 to-transparent px-4 pb-3 pt-10 font-helvetica text-[13px] uppercase tracking-[0.04em] text-brand-red transition-opacity duration-300 md:px-6 md:pb-5 md:text-[15px] ${
            playing
              ? "opacity-0 group-hover/film:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100"
              : "opacity-100"
          }`}
        >
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause film" : "Play film"}
            className="min-h-11 w-12 text-left"
          >
            {playing ? "Pause" : "Play"}
          </button>
          <div
            role="slider"
            tabIndex={0}
            aria-label="Seek"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(time)}
            aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
            className="relative h-11 flex-1 cursor-pointer touch-none"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              seek(e.clientX, e.currentTarget);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e.clientX, e.currentTarget);
            }}
            onKeyDown={(e) => {
              const el = videoRef.current;
              if (!el) return;
              const jumps: Record<string, number> = {
                ArrowRight: Math.min(duration, el.currentTime + 5),
                ArrowLeft: Math.max(0, el.currentTime - 5),
                Home: 0,
                End: duration,
              };
              if (!(e.key in jumps)) return;
              e.preventDefault();
              el.currentTime = jumps[e.key]!;
            }}
          >
            <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-brand-red/35" />
            <span
              className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 bg-brand-red"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <span className="tabular-nums">
            {formatTime(time)}
            <span className="max-md:hidden"> / {formatTime(duration)}</span>
          </span>
          <button type="button" onClick={fullscreen} aria-label="Fullscreen" className="min-h-11">
            Full
          </button>
        </div>
      ) : null}
    </div>
  );
}
