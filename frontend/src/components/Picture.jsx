import manifest from "../data/imageManifest.json";

/**
 * Responsive, self-hosted image (audit item E2).
 *
 * `src` is the fallback file URL (e.g. "/images/stock/hero.jpg"). scripts/optimize-images.mjs generates AVIF and
 * WebP variants next to it and records the REAL pixel size of the image and of every variant in
 * src/data/imageManifest.json - width/height/srcset below come from that file, never from guesses, so the
 * browser reserves the right space (no layout shift) and downloads only the size it needs.
 *
 * priority  - true for the single above-the-fold LCP image: eager, fetchpriority=high, no lazy loading.
 * (default) - lazy + async decoding for everything else.
 * Anything not in the manifest (e.g. an external URL) falls back to a plain <img>.
 */
export default function Picture({ src, alt, sizes = "100vw", className, priority = false, eager = false, ...rest }) {
  const m = manifest[src];
  const loadingProps = priority
    ? { fetchPriority: "high", decoding: "async" }
    : eager
      ? { decoding: "async" }
      : { loading: "lazy", decoding: "async" };
  if (!m) return <img src={src} alt={alt} className={className} {...loadingProps} {...rest} />;
  const set = (ext) => m.widths.map(({ w }) => `${m.dir}/${m.base}-${w}.${ext} ${w}w`).join(", ");
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img src={src} alt={alt} width={m.width} height={m.height} sizes={sizes} className={className} {...loadingProps} {...rest} />
    </picture>
  );
}

/** <link rel="preload"> attributes for a priority Picture (React 19 hoists the tag into <head>). */
export function preloadProps(src, sizes) {
  const m = manifest[src];
  if (!m) return { rel: "preload", as: "image", href: src, fetchPriority: "high" };
  return {
    rel: "preload",
    as: "image",
    type: "image/avif",
    href: `${m.dir}/${m.base}-${m.widths[0].w}.avif`,
    imageSrcSet: m.widths.map(({ w }) => `${m.dir}/${m.base}-${w}.avif ${w}w`).join(", "),
    imageSizes: sizes,
    fetchPriority: "high",
  };
}
