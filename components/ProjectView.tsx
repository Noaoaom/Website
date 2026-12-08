"use client";

import Link from "next/link";
import { useLenis } from "lenis/react";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type MouseEvent } from "react";
import {
  projectDisplayFontClass,
  usesDisplayTitleFont,
} from "@/app/fonts";
import { getProjectMediaProps, getProjectTitleClassName, type Project } from "@/lib/projects";
import { measureClippedMedia } from "@/lib/projectTransition";
import { startVideoHandoff } from "@/lib/videoHandoff";
import FilmPlayer from "./FilmPlayer";
import Footer from "./Footer";
import { useUI } from "./Providers";
import { HoverButton } from "./ui/HoverLink";
import MediaCover from "./ui/MediaCover";
import ProjectTitleLogo from "./ui/ProjectTitleLogo";
import RevealText from "./ui/RevealText";

type ProjectViewProps = {
  project: Project;
  nextProject: Project;
};

const labelClass =
  "font-helvetica text-[13px] uppercase leading-none tracking-[0.04em] md:text-[15px]";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function ProjectView({ project, nextProject }: ProjectViewProps) {
  const lenis = useLenis();
  const { startProjectTransition, projectTransitionSlug, returnToHome } = useUI();
  const heroRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const nextMediaRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const heroShade = useTransform(scrollYProgress, [0, 1], [0, 0.6]);

  const mediaProps = getProjectMediaProps(project);
  const nextMediaProps = getProjectMediaProps(nextProject);
  const isPortrait = project.mediaAspect === "portrait";

  /** fromPanel: grow the red window from the next-project panel; else from the centre slot. */
  const openNext = (event: MouseEvent<HTMLAnchorElement>, fromPanel: boolean) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (projectTransitionSlug) return;
    const media = fromPanel ? nextMediaRef.current : null;
    const videos = media?.querySelectorAll("video");
    const panelVideo = videos?.[videos.length - 1];
    if (nextProject.video) startVideoHandoff(nextProject.video, panelVideo?.currentTime ?? 0);
    startProjectTransition(
      nextProject.slug,
      undefined,
      media ? measureClippedMedia(media) : undefined
    );
  };

  const scrollToDetails = () => {
    const el = detailsRef.current;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.2 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  const titleClass = `${getProjectTitleClassName(project, "detail")}${
    projectDisplayFontClass(project.titleFont)
      ? ` ${projectDisplayFontClass(project.titleFont)}`
      : ""
  }`;

  const facts = [
    { label: "Client", value: project.client },
    { label: "Category", value: project.category },
    { label: "Year", value: project.year },
  ];

  return (
    <main className="relative min-h-dvh overflow-x-clip bg-black">
      {/* Wrapper bounds the sticky hero so it never shows through the footer reveal. */}
      <div className="relative">
      {/* Hero: the click-in transition lands exactly on this full-bleed loop. */}
      <div ref={heroRef} className="sticky top-0 z-10 h-dvh w-full overflow-hidden bg-black">
        <motion.div className="relative h-full w-full will-change-transform" style={{ scale: mediaScale }}>
          <MediaCover
            image={project.image}
            video={project.video}
            alt={project.title}
            priority
            videoHandoff="finish"
            fit={mediaProps.fit}
            portrait={mediaProps.portrait}
          />
        </motion.div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-black/65 via-black/25 to-transparent"
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-black"
          style={{ opacity: heroShade }}
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[20] flex flex-col [text-shadow:0_1px_12px_rgba(0,0,0,0.35)] gap-10 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] md:gap-16 md:px-12 md:pb-8">
          <div className="flex flex-col items-start gap-6 md:gap-8">
            <motion.p
              className={`${labelClass} flex gap-5 text-brand-red`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.35 }}
            >
              <span>{project.number}</span>
              <span>{project.category}</span>
              <span>{project.year}</span>
            </motion.p>
            {project.titleLogo ? (
              <ProjectTitleLogo
                src={project.titleLogo}
                alt=""
                align="left"
                className="h-[44px] w-[min(78vw,300px)] md:h-[72px] md:w-[min(60vw,440px)] lg:h-[84px] lg:w-[min(50vw,500px)]"
              />
            ) : (
              <RevealText
                as="h1"
                text={project.title}
                className={`${titleClass}${usesDisplayTitleFont(project.titleFont) ? " pt-[0.3em]" : ""}`}
                clipChars={!usesDisplayTitleFont(project.titleFont)}
              />
            )}
            {project.titleLogo ? <h1 className="sr-only">{project.title}</h1> : null}
          </div>

          <div className="pointer-events-auto grid grid-cols-[1fr_auto_1fr] items-center">
            <div className="justify-self-start overflow-hidden">
              <HoverButton className={`${labelClass} inline-flex min-h-11 items-center`} underline={false} onClick={returnToHome}>
                Back
              </HoverButton>
            </div>
            <div className="justify-self-center overflow-hidden">
              <HoverButton className={`${labelClass} inline-flex min-h-11 items-center`} onClick={scrollToDetails}>
                {"Details ↓"}
              </HoverButton>
            </div>
            <Link
              href={`/project/${nextProject.slug}`}
              onClick={(event) => openNext(event, false)}
              className={`${labelClass} inline-flex min-h-11 items-center justify-self-end text-brand-red transition-opacity hover:opacity-70`}
            >
              <span className="hidden md:inline">Next — {nextProject.title}</span>
              <span className="md:hidden">Next</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Details slide up over the pinned hero. */}
      <div ref={detailsRef} className="relative z-20 bg-black text-brand-red">
        <section className="grid gap-12 px-4 pb-20 pt-24 md:grid-cols-12 md:gap-6 md:px-12 md:pb-32 md:pt-40">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-7 md:col-span-4 md:grid-cols-1 md:gap-y-8">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className={`${labelClass} mb-2 text-brand-red/55`}>{fact.label}</dt>
                <dd className={labelClass}>{fact.value}</dd>
              </div>
            ))}
            {project.subtitleHref ? (
              <div>
                <dt className={`${labelClass} mb-2 text-brand-red/55`}>With</dt>
                <dd>
                  <a
                    href={project.subtitleHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${labelClass} underline decoration-brand-red/40 underline-offset-4 transition-colors hover:decoration-brand-red`}
                  >
                    {project.subtitle.replace(/^with\s+/i, "")}
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>

          {project.description ? (
            <p className="max-w-[26ch] font-helvetica text-[24px] leading-[1.15] md:col-span-8 md:text-[38px] lg:text-[44px] lg:leading-[1.12]">
              {project.description}
            </p>
          ) : null}
        </section>

        {project.film ? (
          <section className="px-4 pb-20 md:px-12 md:pb-32" aria-label="Full film">
            <FilmPlayer
              src={project.film}
              poster={project.stills?.[1] ?? project.image}
              title={project.title}
              portrait={isPortrait}
              initialDuration={project.filmDuration}
            />
          </section>
        ) : null}

        {project.stills?.length ? (
          <section
            aria-label="Stills"
            className={`grid gap-2 px-4 pb-20 md:gap-3 md:px-12 md:pb-32 ${
              isPortrait ? "mx-auto max-w-5xl grid-cols-3" : "grid-cols-1 md:grid-cols-3"
            }`}
          >
            {project.stills.map((src, i) => (
              <div
                key={src}
                className={`relative overflow-hidden bg-brand-red/10 ${
                  isPortrait ? "aspect-[9/16]" : "aspect-[3/2]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${project.title} — still ${i + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </section>
        ) : null}

        {project.credits.length ? (
          <section className="px-4 pb-20 md:px-12 md:pb-32">
            <h2 className={`${labelClass} mb-8 text-brand-red/55`}>Credits</h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4">
              {project.credits.map((credit) => (
                <div key={`${credit.role}-${credit.name}`}>
                  <dt className={`${labelClass} mb-2 text-brand-red/55`}>{credit.role}</dt>
                  <dd className={labelClass}>{credit.name}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        {/* Next project — opens with the same red-window transition. */}
        <Link
          href={`/project/${nextProject.slug}`}
          onClick={(event) => openNext(event, true)}
          className="group relative block h-[72dvh] w-full overflow-hidden bg-brand-red md:h-[88dvh]"
          aria-label={`Next project: ${nextProject.title}`}
        >
          <div
            ref={nextMediaRef}
            className="absolute inset-0 transition-[clip-path] duration-700 ease-out [clip-path:inset(40px_16px)] md:[clip-path:inset(56px_48px)] [@media(hover:none)]:[clip-path:inset(40px_0px)] group-hover:[clip-path:inset(0%_0%_0%_0%)]"
          >
            <MediaCover
              image={nextProject.image}
              video={nextProject.video}
              alt={nextProject.title}
              fit={nextMediaProps.fit}
              portrait={nextMediaProps.portrait}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/55 to-transparent" />
          </div>
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-4 py-[14px] md:px-12 md:py-5">
            <div className={`${labelClass} flex justify-between text-black`}>
              <span>Next project</span>
              <span>
                {nextProject.number} / {nextProject.category}
              </span>
            </div>
            <div className="flex items-end justify-between gap-6 px-6 pb-14 md:px-12 md:pb-20">
              <span className="font-ivar text-[44px] uppercase leading-[0.85] text-brand-red md:text-[96px] lg:text-[128px]">
                {nextProject.title}
              </span>
              <span
                aria-hidden
                className="font-helvetica text-[32px] leading-none text-brand-red transition-transform duration-500 ease-out group-hover:translate-x-2 md:text-[56px]"
              >
                &rarr;
              </span>
            </div>
          </div>
        </Link>
      </div>
      </div>

      <Footer theme="black" spacerClassName="relative z-20" />
    </main>
  );
}
