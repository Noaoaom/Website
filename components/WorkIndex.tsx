"use client";

import Link from "next/link";
import { useLenis } from "lenis/react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
import { useRef, useState, type MouseEvent } from "react";
import { projects, type Project } from "@/lib/projects";
import { measureClippedMedia } from "@/lib/projectTransition";
import { startVideoHandoff } from "@/lib/videoHandoff";
import { useFinePointer } from "./hooks";
import { useUI } from "./Providers";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Width of the floating hover preview (landscape). Portrait uses the same height. */
const PREVIEW_W_VW = 26;

function previewSize(project: Project) {
  const w = PREVIEW_W_VW;
  const h = (w * 9) / 16;
  return project.mediaAspect === "portrait"
    ? { width: `${(h * 9) / 16}vw`, height: `${h}vw` }
    : { width: `${w}vw`, height: `${h}vw` };
}

/**
 * Compact list of all work below the full-screen stack: an overview that
 * reads fast and still opens every project with the red-window transition.
 */
export default function WorkIndex() {
  const lenis = useLenis();
  const finePointer = useFinePointer();
  const { startProjectTransition, projectTransitionSlug } = useUI();
  const [active, setActive] = useState<Project | null>(null);
  /** Keeps the size while the preview animates closed. */
  const lastActiveRef = useRef<Project | null>(null);
  if (active) lastActiveRef.current = active;
  const sized = active ?? lastActiveRef.current;
  const previewRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const x = useSpring(mouseX, { stiffness: 380, damping: 40, mass: 0.6 });
  const y = useSpring(mouseY, { stiffness: 380, damping: 40, mass: 0.6 });

  const handleMove = (event: MouseEvent) => {
    mouseX.set(event.clientX);
    mouseY.set(event.clientY);
  };

  const open = (event: MouseEvent<HTMLAnchorElement>, project: Project) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (projectTransitionSlug) return;

    const preview = previewRef.current;
    // The preview only counts as origin when the pointer opened it for this row.
    const fromPreview = Boolean(finePointer && preview && active?.slug === project.slug);
    const previewVideos = fromPreview
      ? preview!.querySelectorAll<HTMLVideoElement>("video")
      : null;
    const previewVideo = previewVideos?.[previewVideos.length - 1];
    const originEl = fromPreview ? preview! : (event.currentTarget as HTMLElement);

    if (project.video) {
      startVideoHandoff(project.video, previewVideo?.currentTime ?? 0);
    }
    startProjectTransition(
      project.slug,
      lenis?.scroll ?? window.scrollY,
      measureClippedMedia(originEl)
    );
  };

  return (
    <section
      aria-labelledby="work-index-title"
      className="relative z-[40] bg-black px-4 pb-[18dvh] pt-[16dvh] text-brand-red md:px-12"
      onMouseMove={finePointer ? handleMove : undefined}
    >
      <div className="mb-10 flex items-baseline justify-between gap-6 md:mb-16">
        <h2
          id="work-index-title"
          className="font-ivar text-[44px] uppercase leading-[0.85] md:text-[96px] lg:text-[120px]"
        >
          Index
        </h2>
        <p className="whitespace-nowrap text-right font-helvetica text-[13px] uppercase leading-[1.25] tracking-[0.04em] md:text-[15px]">
          Selected work, 2026
        </p>
      </div>

      <ul
        className="border-b border-brand-red/25"
        onMouseLeave={() => setActive(null)}
      >
        {projects.map((project) => {
          const dimmed = active !== null && active.slug !== project.slug;
          return (
            <li key={project.slug} className="border-t border-brand-red/25">
              <Link
                href={`/project/${project.slug}`}
                onClick={(event) => open(event, project)}
                onMouseEnter={finePointer ? () => setActive(project) : undefined}
                className={`group grid grid-cols-[auto_1fr_auto] items-center gap-x-4 py-4 transition-opacity duration-300 md:grid-cols-[4rem_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_2rem] md:items-baseline md:gap-x-6 md:py-6 ${
                  dimmed ? "opacity-35" : "opacity-100"
                }`}
              >
                {/* Thumbnail on touch, number on desktop. */}
                <span className="relative block h-[52px] w-[52px] overflow-hidden bg-brand-red/10 md:hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </span>
                <span className="hidden font-helvetica text-[15px] tabular-nums md:block">
                  {project.number}
                </span>

                <span className="min-w-0">
                  <span className="block font-ivar text-[24px] uppercase leading-[0.95] transition-transform duration-500 ease-out group-hover:translate-x-2 md:text-[36px] lg:text-[44px]">
                    {project.title}
                  </span>
                  <span className="mt-1.5 block font-helvetica text-[12px] uppercase tracking-[0.04em] text-brand-red/70 md:hidden">
                    {project.category} &middot; {project.year}
                  </span>
                </span>

                <span className="hidden font-helvetica text-[15px] uppercase md:block">
                  {project.category}
                </span>
                <span className="hidden truncate font-helvetica text-[15px] uppercase md:block">
                  {project.client}
                </span>
                <span
                  aria-hidden
                  className="justify-self-end font-helvetica text-[15px] transition-transform duration-500 ease-out group-hover:translate-x-1.5 md:text-[21px]"
                >
                  &rarr;
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {finePointer ? (
        <motion.div
          ref={previewRef}
          aria-hidden
          className="pointer-events-none fixed left-0 top-0 z-[60] overflow-hidden bg-brand-red"
          style={{
            x,
            y,
            translateX: "-50%",
            translateY: "-50%",
            ...(sized ? previewSize(sized) : { width: 0, height: 0 }),
          }}
          initial={false}
          animate={{
            clipPath: active ? "inset(0% 0% 0% 0%)" : "inset(50% 50% 50% 50%)",
          }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          <AnimatePresence initial={false}>
            {active ? (
              <motion.video
                key={active.slug}
                src={active.video}
                poster={active.image}
                muted
                loop
                autoPlay
                playsInline
                preload="auto"
                className="absolute inset-0 h-full w-full object-cover"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              />
            ) : null}
          </AnimatePresence>
        </motion.div>
      ) : null}
    </section>
  );
}
