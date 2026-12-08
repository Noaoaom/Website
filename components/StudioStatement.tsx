import { site } from "@/lib/site";
import HoverLink from "./ui/HoverLink";

const services = ["Direction", "Camera", "Edit", "Colour"];
const fields = ["Music videos", "Aftermovies", "Events", "Fashion", "Film"];

/** Short studio pitch between the work index and the footer. */
export default function StudioStatement() {
  return (
    <section
      aria-labelledby="studio-statement"
      data-header-invert
      className="relative z-[40] bg-brand-red px-4 pb-[16dvh] pt-[14dvh] text-black md:px-12"
    >
      <p className="mb-8 font-helvetica text-[13px] uppercase tracking-[0.04em] md:mb-12 md:text-[15px]">
        The studio
      </p>

      <h2
        id="studio-statement"
        className="max-w-[22ch] font-ivar text-[34px] uppercase leading-[0.95] md:text-[60px] lg:text-[80px]"
      >
        Films for music, fashion and culture. Directed, shot and cut in Berlin.
      </h2>

      <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 font-helvetica text-[13px] uppercase leading-[1.6] tracking-[0.04em] md:mt-24 md:text-[15px] xl:grid-cols-4">
        <div>
          <p className="mb-3 text-black/60">Services</p>
          <ul>
            {services.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 text-black/60">Work</p>
          <ul>
            {fields.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
        <div className="col-span-2 flex min-w-0 flex-col items-start gap-3 md:items-end md:text-right">
          <p className="text-black/60">Start a project</p>
          <HoverLink
            href={`mailto:${site.email}`}
            className="font-ivar text-[24px] uppercase leading-none md:text-[40px]"
          >
            {site.email}
          </HoverLink>
          <HoverLink
            href={site.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center font-helvetica text-[13px] uppercase md:text-[15px]"
          >
            {`Instagram ${site.instagram.handle}`}
          </HoverLink>
        </div>
      </div>
    </section>
  );
}
