"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import { useUI } from "./Providers";
import HoverLink, { HoverButton } from "./ui/HoverLink";

const navTextClass =
  "font-ivar text-[15px] uppercase leading-tight md:text-[20px] md:leading-none";

/**
 * Die erste Projekt-Section bedeckt beim Scrollen genau `scrollY` Pixel des
 * Viewports — 0.7 = Nav erscheint, wenn sie ~70% des Bildschirms einnimmt
 * und der Dickhausen-Titel verdeckt ist.
 */
const SCROLL_REVEAL_VH = 0.7;

const navClipClass = "overflow-hidden py-3 -my-3 md:py-2 md:-my-2";

export default function Header() {
  const { loaderDone: introLoaderDone, menuOpen, setMenuOpen, closeMenu } = useUI();
  const pathname = usePathname();
  // Only the home page waits for the intro; deep-linked pages show the nav at once.
  const loaderDone = introLoaderDone || pathname !== "/";
  const [scrolled, setScrolled] = useState(false);
  /** True while a red section ([data-header-invert]) sits under the header. */
  const [onRed, setOnRed] = useState(false);
  /** Slides away while scrolling down so it never sits on content; back on scroll up. */
  const [hiddenByScroll, setHiddenByScroll] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      if (Math.abs(delta) > 6) {
        // Only after the hero: near the top the nav stays as it is.
        setHiddenByScroll(delta > 0 && y > window.innerHeight * 0.9);
        lastY = y;
      }
      setScrolled(y > window.innerHeight * SCROLL_REVEAL_VH);
      const probeY = 48;
      setOnRed(
        Array.from(document.querySelectorAll("[data-header-invert]")).some((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= probeY && r.bottom >= probeY;
        })
      );
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  // Contacts/Menu erst beim Scrollen einblenden, damit sie den Hero-Titel
  // nicht überlappen; bei offenem Menü muss "close" sichtbar bleiben.
  const onHome = pathname === "/";
  // Home: nav waits until the hero wordmark is covered. Elsewhere: always there.
  const navVisible =
    loaderDone && (menuOpen || ((scrolled || !onHome) && !hiddenByScroll));
  // The small wordmark would sit on top of the giant hero one, so it follows the nav.
  const wordmarkVisible = navVisible;
  const showScrim = navVisible && !onRed && !menuOpen;

  const enterTransition = {
    duration: 0.8,
    ease: [0.22, 1, 0.36, 1] as const,
  };

  return (
    <header
      className={`pointer-events-none fixed left-0 top-0 z-[150] w-full transition-colors duration-300 ${
        onRed && !menuOpen ? "text-black" : "text-brand-red"
      } pt-[max(20px,env(safe-area-inset-top,0px))] lg:pt-[max(40px,env(safe-area-inset-top,0px))]`}>
      {/* Soft scrim so the nav stays legible over content after the hero. */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/60 to-transparent transition-opacity duration-500 lg:h-32 ${
          showScrim ? "opacity-100" : "opacity-0"
        }`}
      />
      <div className="relative grid w-full grid-cols-[1fr_auto_1fr] items-center px-4 lg:px-12">
        <div
          className={`justify-self-start ${navClipClass} ${
            navVisible ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <motion.div
            initial={{ y: "-100%" }}
            animate={{ y: navVisible ? 0 : "-100%" }}
            transition={{ ...enterTransition, delay: navVisible ? 0 : 0.1 }}
          >
            <HoverLink href={`mailto:${site.email}`} className={navTextClass}>
              contacts
            </HoverLink>
          </motion.div>
        </div>

        <div
          className={`justify-self-center ${navClipClass} ${
            wordmarkVisible ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <motion.div
            initial={{ y: "-100%" }}
            animate={{ y: wordmarkVisible ? 0 : "-120%" }}
            transition={{ ...enterTransition, delay: 0.28 }}
          >
            <Link href="/" aria-label={site.name} className="block">
              <span className="block whitespace-nowrap font-ivar text-[15px] uppercase leading-none tracking-[0.02em] md:text-[20px]">
                {site.wordmark.left} {site.wordmark.right}
              </span>
            </Link>
          </motion.div>
        </div>

        <div
          className={`justify-self-end ${navClipClass} ${
            navVisible ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <motion.div
            initial={{ y: "-100%" }}
            animate={{ y: navVisible ? 0 : "-100%" }}
            transition={{ ...enterTransition, delay: navVisible ? 0.08 : 0 }}
          >
            <HoverButton
              className={`cursor-pointer ${navTextClass}`}
              onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
            >
              {menuOpen ? "close" : "menu"}
            </HoverButton>
          </motion.div>
        </div>
      </div>
    </header>
  );
}
