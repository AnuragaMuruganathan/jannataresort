import { SIZES } from "./data";

/* Local WebP in two widths; the browser picks, so phones never download the 1920px file. */
export default function Img({ n, alt, sizes, eager, className, style }: {
  n: string; alt: string; sizes: string; eager?: boolean; className?: string; style?: React.CSSProperties;
}) {
  const [w, h] = SIZES[n];
  return (
    <img
      src={`/img/${n}.webp`} srcSet={w > 900 ? `/img/${n}-m.webp 900w, /img/${n}.webp ${w}w` : undefined}
      sizes={w > 900 ? sizes : undefined} width={w} height={h} alt={alt} className={className} style={style}
      loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" draggable={false}
    />
  );
}
