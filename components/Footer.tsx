"use client";

import Link from "next/link";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { easeZoom } from "@/lib/cropReveal";
import { site } from "@/lib/site";
import FooterWordmark, { type FooterWordmarkMeasure } from "./FooterWordmark";
import HoverLink from "./ui/HoverLink";
import InstagramLink from "./ui/InstagramLink";

type FooterProps = {
  theme?: "black" | "red";
  /** Match scroll layer of the page content above the footer. */
  spacerClassName?: string;
};

/** Contacts / social band (desktop). */
export const FOOTER_CONTENT_PX = 88;
/** Contacts / social band (mobile — stacked layout needs more room). */
export const FOOTER_CONTENT_MOBILE_PX = 80;
/** Copyright + credits band below the wordmark. */
/** Fixed px heights: dvh-based bands let the e-mail row slide into the wordmark on short windows. */
export const FOOTER_META_PX = 56;
/** Fallback title band before wordmark measurement. */
export const FOOTER_TITLE_FALLBACK_DVH = 24;

/** Full footer height fallback — also the scroll distance that reveals it. */
export const FOOTER_TOTAL_DVH =
  FOOTER_TITLE_FALLBACK_DVH + 14;

const WORDMARK_SCALE_START = 0.72;
const CONTACTS_OFFSET_PX = 48;
const CONTACTS_OFFSET_MOBILE_PX = 40;
const META_ROW_OFFSET_VH = 12;
const FOOTER_TOP_PADDING_MOBILE_PX = 16;

function useFooterLayout() {
  const [layout, setLayout] = useState({
    contentPx: FOOTER_CONTENT_MOBILE_PX,
    contactsOffsetPx: CONTACTS_OFFSET_MOBILE_PX,
    topPaddingPx: FOOTER_TOP_PADDING_MOBILE_PX,
  });

  useEffect(() => {
    const update = () => {
      const mobile = window.innerWidth < 768;
      setLayout({
        contentPx: mobile ? FOOTER_CONTENT_MOBILE_PX : FOOTER_CONTENT_PX,
        contactsOffsetPx: mobile ? CONTACTS_OFFSET_MOBILE_PX : CONTACTS_OFFSET_PX,
        topPaddingPx: mobile ? FOOTER_TOP_PADDING_MOBILE_PX : 0,
      });
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return layout;
}

function useFooterRevealMotion(
  scrollYProgress: MotionValue<number>,
  contactsOffsetPx: number
) {
  const eased = useTransform(scrollYProgress, (p) =>
    easeZoom(Math.min(Math.max(p, 0), 1))
  );

  const metaEased = useTransform(scrollYProgress, (p) => {
    const clamped = Math.min(Math.max(p, 0), 1);
    const metaP = Math.min(Math.max((clamped - 0.15) / 0.85, 0), 1);
    return easeZoom(metaP);
  });

  const wordmarkScale = useTransform(
    eased,
    (t) => WORDMARK_SCALE_START + t * (1 - WORDMARK_SCALE_START)
  );

  const contactsY = useTransform(
    eased,
    (t) => (1 - t) * -contactsOffsetPx
  );

  const metaRowY = useTransform(
    metaEased,
    (t) => `${(1 - t) * META_ROW_OFFSET_VH}dvh`
  );

  return { wordmarkScale, contactsY, metaRowY };
}

function buildFooterHeight(
  titleBandHeightPx: number,
  contentPx: number,
  topPaddingPx: number
) {
  const topPad = topPaddingPx > 0 ? `${topPaddingPx}px + ` : "";
  const safeBottom = "env(safe-area-inset-bottom, 0px)";

  if (titleBandHeightPx <= 0) {
    return `calc(${topPad}${contentPx}px + ${FOOTER_TITLE_FALLBACK_DVH}dvh + ${FOOTER_META_PX}px + ${safeBottom})`;
  }

  return `calc(${topPad}${contentPx}px + ${titleBandHeightPx}px + ${FOOTER_META_PX}px + ${safeBottom})`;
}

export default function Footer({
  theme = "red",
  spacerClassName = "relative z-[2]",
}: FooterProps) {
  const isRed = theme === "red";
  const bg = isRed ? "#D60001" : "#000000";
  const fg = isRed ? "#000000" : "#D60001";
  const revealRef = useRef<HTMLDivElement>(null);
  const [titleBandHeightPx, setTitleBandHeightPx] = useState(0);
  const [wordmarkTopInsetPx, setWordmarkTopInsetPx] = useState(0);
  const { contentPx, contactsOffsetPx, topPaddingPx } = useFooterLayout();

  const { scrollYProgress } = useScroll({
    target: revealRef,
    offset: ["start end", "end end"],
  });

  const { wordmarkScale, contactsY, metaRowY } =
    useFooterRevealMotion(scrollYProgress, contactsOffsetPx);
  const footerHeight = buildFooterHeight(
    titleBandHeightPx,
    contentPx,
    topPaddingPx
  );

  const handleWordmarkMeasure = useCallback((measure: FooterWordmarkMeasure) => {
    setTitleBandHeightPx(Math.ceil(measure.heightPx));
    setWordmarkTopInsetPx(Math.ceil(measure.topInsetPx));
  }, []);

  return (
    <>
      <div
        ref={revealRef}
        className={`pointer-events-none ${spacerClassName}`}
        style={{ height: footerHeight }}
        aria-hidden
      />

      <footer
        className="pointer-events-auto fixed inset-x-0 bottom-0 z-0 flex w-full flex-col overflow-x-hidden px-4 pt-4 transition-colors duration-700 md:px-12 md:pt-0"
        style={{
          height: footerHeight,
          maxHeight: footerHeight,
          backgroundColor: bg,
          color: fg,
        }}
      >
        <motion.div
          className="flex shrink-0 flex-col justify-center"
          style={{ y: contactsY, height: contentPx }}
        >
          {/* One quiet line: the big contact moment lives in the studio block. */}
          <div className="flex w-full items-center justify-between gap-6 border-t border-current/25 pt-4 font-helvetica text-[13px] uppercase tracking-[0.04em] md:text-[15px]">
            <HoverLink href={`mailto:${site.email}`} className="inline-flex min-h-11 items-center">
              {site.email}
            </HoverLink>
            <InstagramLink className="min-h-11 min-w-11 justify-end text-[20px]" />
          </div>
        </motion.div>

        <div
          className="relative -mx-4 flex w-[calc(100%+2rem)] shrink-0 items-start justify-center overflow-x-clip md:-mx-12 md:w-[calc(100%+6rem)]"
          style={{
            height:
              titleBandHeightPx > 0
                ? `${titleBandHeightPx}px`
                : `${FOOTER_TITLE_FALLBACK_DVH}dvh`,
            paddingTop: wordmarkTopInsetPx > 0 ? `${wordmarkTopInsetPx}px` : undefined,
          }}
          aria-hidden
        >
          <FooterWordmark
            revealScale={wordmarkScale}
            colorClass={isRed ? "text-black" : "text-brand-red"}
            onMeasure={handleWordmarkMeasure}
          />
        </div>

        <motion.div className="w-full shrink-0" style={{ y: metaRowY }}>
          <div
            className="flex w-full flex-row items-center justify-between gap-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] md:pb-4"
            style={{ minHeight: `${FOOTER_META_PX}px` }}
          >
            <p className="min-w-0 truncate font-helvetica text-[12px] uppercase leading-normal tracking-[0.04em] md:text-[15px]">
              {site.copyright}
            </p>
            <Link
              href={site.impressum.url}
              className="inline-flex min-h-11 shrink-0 items-center font-helvetica text-[12px] uppercase leading-normal tracking-[0.04em] transition-opacity hover:opacity-70 md:text-[15px]"
            >
              {site.impressum.label}
            </Link>
          </div>
        </motion.div>
      </footer>
    </>
  );
}
