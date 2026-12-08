type ProjectTitleLogoProps = {
  src: string;
  alt: string;
  className?: string;
  color?: string;
  align?: "center" | "left";
};

/** Project wordmark rendered in brand red via CSS mask. */
export default function ProjectTitleLogo({
  src,
  alt,
  className = "",
  color = "#d60001",
  align = "center",
}: ProjectTitleLogoProps) {
  return (
    <div
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={`block ${className}`}
      style={{
        backgroundColor: color,
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: align === "left" ? "left center" : "center",
        maskPosition: align === "left" ? "left center" : "center",
      }}
    />
  );
}
