type IconProps = {
  src: string;
  size: number;
  className?: string;
};

/** Ícone SVG exportado do Figma (/public/assets), no tamanho exato do design. */
export function Icon({ src, size, className = "" }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-block shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <img alt="" src={src} className="absolute inset-0 block size-full max-w-none" />
    </span>
  );
}
