"use client";

import Link from "next/link";
import { useLenis } from "lenis/react";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type MouseEvent } from "react";
import { cropInsetXY, easeZoom } from "@/lib/cropReveal";
import {
  projectDisplayFontClass,
  usesDisplayTitleFont,
} from "@/app/fonts";
import { getProjectMediaProps, getProjectTitleClassName, type Project } from "@/lib/projects";
import { measureClippedMedia } from "@/lib/projectTransition";
import { startVideoHandoff } from "@/lib/videoHandoff";
import { useUI } from "./Providers";
import MediaCover from "./ui/MediaCover";
import PortraitTriptych from "./PortraitTriptych";
import ScrollRevealText, { TEXT_TRANSITION_SPEED } from "./ui/ScrollRevealText";
import ScrollRevealLogo from "./ui/ScrollRevealLogo";
import ProjectTitleLogo from "./ui/ProjectTitleLogo";

/** Overlap for first project entering over the pinned hero. */
export const HERO_OVERLAP_VH = 50;

/** X starts tighter; Y holds, then expands after X is further along. */
const CROP_START_X = 0.55;
const CROP_HOLD_Y = 0.7;
/** Y only leaves the hold once X reaches this. */
const CROP_Y_RELEASE = 0.85;

function easeFade(t: number): number {
  const clamped = Math.min(Math.max(t, 0), 1);
  return clamped * clamped * (3 - 2 * clamped);
}

type ProjectSectionProps = {
  project: Project;
  index: number;
  total: number;
  overlapPrevious?: number;
};

export default function ProjectSection({
  project,
  index,
  total,
  overlapPrevious = 0,
}: ProjectSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const { startProjectTransition, projectTransitionSlug } = useUI();
  const isRedBg = index % 2 === 1;

  const { scrollYProgress: enterProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "start start"],
  });

  const { scrollYProgress: exitProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  /** Text reveals later on enter; exits later on leave. */
  const textSpeed = TEXT_TRANSITION_SPEED;

  const textEnterProgress = useTransform(enterProgress, (p) =>
    Math.min(Math.max((p - 0.45) / (0.35 * textSpeed), 0), 1)
  );

  const textExitProgress = useTransform(exitProgress, (p) =>
    Math.min(Math.max((p - 0.32) / (0.45 * textSpeed), 0), 1)
  );

  const revealCrop = useTransform(enterProgress, (progress) => {
    const t = easeZoom(Math.min(Math.max(progress, 0), 1));
    const visibleX = CROP_START_X + t * (1 - CROP_START_X);
    const yRaw =
      visibleX <= CROP_Y_RELEASE
        ? 0
        : (visibleX - CROP_Y_RELEASE) / (1 - CROP_Y_RELEASE);
    const visibleY = CROP_HOLD_Y + easeFade(yRaw) * (1 - CROP_HOLD_Y);
    return cropInsetXY(visibleX, visibleY);
  });

  const metaLeftX = useTransform(
    [textEnterProgress, textExitProgress],
    ([enter, exit]: number[]) => {
      const inT = easeFade(Math.min(Math.max(enter / (0.55 * textSpeed), 0), 1));
      const outT = easeFade(Math.min(Math.max(exit / (0.5 * textSpeed), 0), 1));
      return -40 * (1 - inT) - 32 * outT;
    }
  );

  const metaRightX = useTransform(
    [textEnterProgress, textExitProgress],
    ([enter, exit]: number[]) => {
      const inT = easeFade(
        Math.min(Math.max((enter - 0.06) / (0.55 * textSpeed), 0), 1)
      );
      const outT = easeFade(
        Math.min(Math.max((exit - 0.06) / (0.5 * textSpeed), 0), 1)
      );
      return 40 * (1 - inT) + 32 * outT;
    }
  );

  const metaOpacity = useTransform(
    [textEnterProgress, textExitProgress],
    ([enter, exit]: number[]) => {
      const inT = easeFade(Math.min(Math.max(enter / (0.5 * textSpeed), 0), 1));
      const outT = easeFade(Math.min(Math.max(exit / (0.45 * textSpeed), 0), 1));
      return inT * (1 - outT);
    }
  );

  const titleScale = useTransform(
    [textEnterProgress, textExitProgress],
    ([enter, exit]: number[]) => {
      const inT = easeFade(Math.min(Math.max(enter / (0.6 * textSpeed), 0), 1));
      const outT = easeFade(Math.min(Math.max(exit / (0.5 * textSpeed), 0), 1));
      return 0.9 + inT * 0.1 - outT * 0.06;
    }
  );

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (projectTransitionSlug) return;
    const homeScrollY = lenis?.scroll ?? window.scrollY;
    const origin = mediaRef.current ? measureClippedMedia(mediaRef.current) : undefined;
    if (project.video) {
      // Desktop 9:16: the centre triptych panel; otherwise the cover video.
      const panelVideos = mediaRef.current?.querySelectorAll("video");
      const panelVideo =
        mediaRef.current?.querySelector<HTMLVideoElement>("video[data-triptych-main]") ??
        panelVideos?.[panelVideos.length - 1];
      startVideoHandoff(project.video, panelVideo?.currentTime ?? 0);
    }
    startProjectTransition(project.slug, homeScrollY, origin);
  };

  const mediaProps = getProjectMediaProps(project);

  return (
    <section
      ref={sectionRef}
      data-project-slug={project.slug}
      className={`relative h-dvh w-full overflow-hidden ${
        isRedBg ? "bg-brand-red" : "bg-black"
      }`}
      style={{
        marginTop: overlapPrevious ? `-${overlapPrevious}vh` : undefined,
        zIndex: 10 + index,
      }}
    >
      <Link
        href={`/project/${project.slug}`}
        aria-label={`${project.title} — ${project.category}, ${project.year}`}
        className="group relative block h-full w-full"
        onClick={handleClick}
      >
        <div className="absolute inset-0 h-dvh w-full overflow-hidden">
          <motion.div
            ref={mediaRef}
            className="absolute inset-0 h-dvh w-full will-change-[clip-path]"
            style={{ clipPath: revealCrop }}
          >
            {mediaProps.portrait ? (
              <>
                {/* Desktop: three 9:16 panels fill the wide frame. */}
                <div className="absolute inset-0 hidden md:block">
                  <PortraitTriptych
                    video={project.video}
                    poster={project.image}
                    sidePosters={project.stills?.slice(0, 2)}
                    alt={project.title}
                  />
                </div>
                <div className="absolute inset-0 md:hidden">
                  <MediaCover
                    image={project.image}
                    video={project.video}
                    alt={project.title}
                    fit={mediaProps.fit}
                    portrait={mediaProps.portrait}
                    priority={false}
                  />
                </div>
              </>
            ) : (
              <MediaCover
                image={project.image}
                video={project.video}
                alt={project.title}
                fit={mediaProps.fit}
                portrait={mediaProps.portrait}
                priority={false}
              />
            )}
          </motion.div>
        </div>

        {/* Scrims keep the small red labels legible over bright footage. */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[24]"
          style={{ clipPath: revealCrop }}
        >
          <div className="absolute inset-x-0 top-0 h-[28%] bg-gradient-to-b from-black/55 to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.45),transparent_70%)]" />
          <div className="absolute inset-x-0 bottom-0 h-[28%] bg-gradient-to-t from-black/55 to-transparent" />
        </motion.div>

        <motion.div className="pointer-events-none absolute inset-0 z-[25] flex flex-col items-center justify-between px-4 pb-[max(5dvh,1.5rem)] pt-[calc(max(20px,env(safe-area-inset-top,0px))+3.25rem)] md:px-12 lg:pt-[8.5rem]">
          <div
            className={`flex w-full items-start justify-between font-helvetica text-[13px] uppercase leading-none tracking-[0.04em] md:text-[15px] text-brand-red`}
          >
            <motion.span
              className="flex items-baseline gap-3 md:gap-5"
              style={{ opacity: metaOpacity, x: metaLeftX }}
            >
              <span>{project.number}</span>
              <span>{project.category}</span>
            </motion.span>
            <motion.span
              className="flex items-baseline gap-3 text-right md:gap-5"
              style={{ opacity: metaOpacity, x: metaRightX }}
            >
              <span>{project.year}</span>
            </motion.span>
          </div>

          <motion.div
            className={`flex max-w-[90%] origin-center flex-col items-center gap-4 text-center md:max-w-[70%]${
              usesDisplayTitleFont(project.titleFont) ? " py-[0.35em]" : ""
            }${
              // Clear the burnt-in captions in the middle of the frame.
              project.titlePlacement === "low" ? " mb-6 mt-auto origin-bottom md:mb-10" : ""
            }`}
            style={{ scale: titleScale }}
          >
            {project.titleLogo ? (
              <ScrollRevealLogo
                src={project.titleLogo}
                alt={project.title}
                enterProgress={textEnterProgress}
                exitProgress={textExitProgress}
                className="h-[38px] w-[min(68vw,260px)] md:h-[62px] md:w-[min(52vw,420px)] lg:h-[74px] lg:w-[min(48vw,480px)]"
                speed={textSpeed}
              />
            ) : (
              <ScrollRevealText
                as="h3"
                text={project.title}
                enterProgress={textEnterProgress}
                exitProgress={textExitProgress}
                className={`${getProjectTitleClassName(project, "section")}${
                  projectDisplayFontClass(project.titleFont)
                    ? ` ${projectDisplayFontClass(project.titleFont)}`
                    : ""
                }`}
                clipChars={!usesDisplayTitleFont(project.titleFont)}
                stagger={0.75}
                travelEm={0.4}
                speed={textSpeed}
              />
            )}
            {project.subtitle ? (
            <ScrollRevealText
              as="h4"
              text={project.subtitle}
              enterProgress={textEnterProgress}
              exitProgress={textExitProgress}
              className="font-helvetica text-[15px] uppercase leading-[1.1] text-brand-red md:text-[21px]"
              stagger={0.68}
              travelEm={0.45}
              speed={textSpeed}
            />
            ) : null}
          </motion.div>

          <div
            className={`flex w-full items-end justify-between font-helvetica text-[13px] uppercase leading-none tracking-[0.04em] md:text-[15px] text-brand-red`}
          >
            <motion.span
              className="flex items-center gap-2"
              style={{ opacity: metaOpacity, x: metaLeftX }}
            >
              <span className="relative">
                View project
                <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-500 ease-out group-hover:scale-x-100" />
              </span>
              <span
                aria-hidden
                className="inline-block transition-transform duration-500 ease-out group-hover:translate-x-1.5"
              >
                &rarr;
              </span>
            </motion.span>
            <motion.span style={{ opacity: metaOpacity, x: metaRightX }}>
              {project.client}
            </motion.span>
          </div>
        </motion.div>
      </Link>
    </section>
  );
}
