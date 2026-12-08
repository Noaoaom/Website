/** Viewport rect the click-in window grows from (the clicked media panel). */
export type TransitionOrigin = {
  left: number;
  top: number;
  width: number;
  height: number;
  /** Top of the full-size media layer, so the video stays put while growing. */
  mediaTop: number;
};

/** Visible rect of a clip-path `inset(...%)` media layer, in viewport px. */
export function measureClippedMedia(el: HTMLElement): TransitionOrigin {
  const rect = el.getBoundingClientRect();
  const clip = el.style.clipPath || getComputedStyle(el).clipPath;
  // inset(...) values in % or px; vertical sides resolve against height.
  const parts = [...(clip.match(/inset\(([^)]*)\)/)?.[1] ?? "").matchAll(/(-?[\d.]+)(px|%)?/g)].map(
    (m) => ({ value: Number(m[1]), unit: m[2] ?? "px" })
  );
  const [pt, pr = pt, pb = pt, pl = pr] = parts;
  const px = (p: { value: number; unit: string } | undefined, size: number) =>
    !p ? 0 : p.unit === "%" ? (size * p.value) / 100 : p.value;
  const t = px(pt, rect.height);
  const b = px(pb, rect.height);
  const r = px(pr, rect.width);
  const l = px(pl, rect.width);
  return {
    left: rect.left + l,
    top: rect.top + t,
    width: rect.width - l - r,
    height: rect.height - t - b,
    mediaTop: rect.top,
  };
}

export const PROJECT_TRANSITION = {
  /** Snappier timings for the click into a project (red window → video). */
  forward: {
    slotOpenS: 0.35,
    cropInS: 0.35,
    /** Red-only beat before the clicked video crops in. */
    videoDelayS: 0.2,
    revealS: 0.7,
    revealHorizontalDelayS: 0.04,
  },
  slotOpenS: 0.65,
  projectBeatMs: 45,
  cropInS: 0.55,
  revealS: 0.8,
  revealHorizontalDelayS: 0.22,
  navigateAtReveal: 0.55,
  overlayFadeMs: 350,
  /** Max wait for the project page video before the overlay fades anyway. */
  pageReadyMaxWaitMs: 2500,
  /** MediaCover's own video fade-in, waited out before the overlay fades. */
  pageVideoFadeMs: 320,
  ease: [0.22, 1, 0.36, 1] as const,
} as const;
