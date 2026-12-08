type LogoTextProps = {
  className?: string;
  color?: string;
  /** Fixed px size; omit to fill the parent box. */
  width?: number;
  height?: number;
};

export default function LogoText({
  className = "",
  color = "#D60001",
  width,
  height,
}: LogoTextProps) {
  return (
    <div
      className={`block h-full w-full ${className}`}
      style={{
        width,
        height,
        WebkitMaskImage: "url(/logos/logo-text.svg)",
        maskImage: "url(/logos/logo-text.svg)",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
        backgroundColor: color,
      }}
    />
  );
}
