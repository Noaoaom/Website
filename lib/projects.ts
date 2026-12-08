export type Credit = {
  role: string;
  name: string;
};

export type Project = {
  slug: string;
  /** Big headline shown over the media. */
  title: string;
  /** Short tagline shown under the headline. */
  subtitle: string;
  /** Optional link for the subtitle (e.g. Instagram credit). */
  subtitleHref?: string;
  /** Display title in a project-specific face instead of the site sans. */
  titleFont?: "aston-script" | "drowner";
  /** Optional logo shown instead of the title (brand red via CSS mask). */
  titleLogo?: string;
  /** Client / brand / artist. */
  client: string;
  /** Kind of work, e.g. "Music video". */
  category: string;
  year: string;
  /** Two digit index. */
  number: string;
  /** Poster frame (first frame of the loop) — shown until the video plays. */
  image: string;
  /** Short muted preview loop used on home, in transitions and as page hero. */
  video?: string;
  /** Full-length web cut, loaded only when someone presses play. */
  film?: string;
  /** Length of the full film in seconds (shown before anything loads). */
  filmDuration?: number;
  /** Three stills for the project page. */
  stills?: string[];
  /** One or two sentences for the project page. */
  description?: string;
  /**
   * "low": title sits near the bottom instead of the centre, for footage
   * with burnt-in captions in the middle of the frame.
   */
  titlePlacement?: "center" | "low";
  /** Vertical (9:16) media — shown full-frame with blurred side fill. */
  mediaAspect?: "portrait";
  /** Section background: curtains + frame color alternate between black and red. */
  theme: "black" | "red";
  credits: Credit[];
};

const media = (slug: string) => ({
  image: `/posters/${slug}.jpg`,
  video: `/Videos/${slug}-loop.mp4`,
  film: `/Videos/${slug}-full.mp4`,
  stills: [1, 2, 3].map((i) => `/stills/${slug}-${i}.jpg`),
});

export const projects: Project[] = [
  {
    slug: "artclub-amano",
    title: "Artclub × Amano",
    subtitle: "x Amano",
    titleLogo: "/logos/artclub-logo-new-r-light.png",
    client: "Artclub",
    category: "Aftermovie",
    year: "2026",
    number: "01",
    ...media("artclub-amano"),
    filmDuration: 33,
    description:
      "A summer evening on the Amano rooftop: DJs, dancefloor and golden hour, cut as a fast vertical aftermovie for Artclub.",
    mediaAspect: "portrait",
    theme: "black",
    credits: [],
  },
  {
    slug: "artclub-studio1111",
    title: "Artclub × Studio 1111",
    subtitle: "x Studio 1111",
    titleLogo: "/logos/artclub-logo-new-r-light.png",
    client: "Artclub",
    category: "Aftermovie",
    year: "2026",
    number: "02",
    ...media("artclub-studio1111"),
    filmDuration: 30,
    description:
      "Art, lights and a packed room at Studio 1111. An aftermovie that moves between the exhibition and the night.",
    mediaAspect: "portrait",
    theme: "red",
    credits: [],
  },
  {
    slug: "fashion-nova",
    title: "Fashion Nova",
    subtitle: "",
    client: "Fashion Nova",
    category: "Music video",
    year: "2026",
    number: "03",
    titlePlacement: "low",
    ...media("fashion-nova"),
    filmDuration: 38,
    description:
      "A music video shot at night across Berlin: wide lenses, hard light and typography cut to the beat.",
    theme: "black",
    credits: [],
  },
  {
    slug: "fine-dining",
    title: "Fine Dining",
    subtitle: "with @ZoranPingel",
    subtitleHref: "https://www.instagram.com/zoranpingel/",
    titleFont: "aston-script",
    client: "Zoran Pingel",
    category: "Event",
    year: "2026",
    number: "04",
    ...media("fine-dining"),
    filmDuration: 67,
    description:
      "A supper-club evening hosted by Zoran Pingel, from the kitchen pass to the last toast.",
    theme: "red",
    credits: [],
  },
  {
    slug: "maria-gabriela",
    title: "The Scene",
    subtitle: "with Maria Gabriela",
    client: "Maria Gabriela",
    category: "Film scene",
    year: "2026",
    number: "05",
    ...media("maria-gabriela"),
    filmDuration: 105,
    description:
      "A classic film scene, re-shot with influencer Maria Gabriela: one conversation, one garden, cinematic coverage.",
    theme: "black",
    credits: [],
  },
  {
    slug: "idc",
    title: "IDC",
    subtitle: "with @youngboypiet",
    subtitleHref: "https://www.instagram.com/youngboypiet/",
    titleFont: "drowner",
    client: "Youngboypiet",
    category: "Music video",
    year: "2026",
    number: "06",
    titlePlacement: "low",
    ...media("idc"),
    filmDuration: 116,
    description:
      "Music video for \u201cI Don\u2019t Care\u201d by Youngboypiet: Berlin sunsets, late-night Sp\u00e4tis and lyrics that jump off the screen.",
    theme: "red",
    credits: [],
  },
];

export const heroMedia = {
  /** Full-screen reel behind the landing view. */
  image: "/posters/hero.jpg",
  video: "/Videos/Blitz-web.mp4",
};

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function getNextProject(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
}

export function getProjectMediaProps(
  project: Pick<Project, "mediaAspect">
): { fit: "cover" | "contain"; portrait: boolean } {
  if (project.mediaAspect === "portrait") {
    return { fit: "contain", portrait: true };
  }
  return { fit: "cover", portrait: false };
}

export function getProjectTitleClassName(
  project: Pick<Project, "titleFont">,
  variant: "section" | "detail"
) {
  if (project.titleFont === "aston-script") {
    return variant === "section"
      ? "font-aston text-[56px] normal-case leading-[1.12] text-brand-red md:text-[96px] lg:text-[112px]"
      : "font-aston text-[64px] normal-case leading-[1.12] text-brand-red md:text-[104px] lg:text-[128px]";
  }

  if (project.titleFont === "drowner") {
    return variant === "section"
      ? "font-drowner text-[48px] uppercase leading-[1.05] text-brand-red md:text-[84px] lg:text-[108px]"
      : "font-drowner text-[56px] uppercase leading-[1.05] text-brand-red md:text-[96px] lg:text-[120px]";
  }

  return variant === "section"
    ? "font-ivar text-[40px] uppercase leading-[0.85] text-brand-red md:text-[72px] lg:text-[100px]"
    : "font-ivar text-[48px] uppercase leading-[0.85] text-brand-red md:text-[80px] lg:text-[110px]";
}
