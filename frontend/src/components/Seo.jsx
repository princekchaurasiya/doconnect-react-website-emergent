import { Helmet } from "react-helmet-async";
import { SITE, localBusinessSchema, IMAGES, GEO_COORDINATES } from "../data/site";
import { canonicalUrl, absoluteUrl } from "../lib/canonical";

/**
 * Per-page head tags. Each page renders exactly one <Seo/>.
 *
 * public/index.html deliberately contains NO title / description / canonical / geo tags:
 * those come only from here, so there is exactly one of each. At build time
 * scripts/prerender.mjs renders every route and writes these tags into that route's
 * static HTML, so crawlers that do not run JavaScript see the same correct tags.
 */
export default function Seo({
  title,
  description,
  path = "/",
  jsonLd = [],
  image = IMAGES.hero,
  noindex = false,
  ogType = "website",
  published,
  modified,
}) {
  const url = canonicalUrl(path);
  const imageUrl = absoluteUrl(image);
  const schemas = [localBusinessSchema, ...jsonLd];
  const geoPosition = `${GEO_COORDINATES.latitude};${GEO_COORDINATES.longitude}`;
  const icbm = `${GEO_COORDINATES.latitude}, ${GEO_COORDINATES.longitude}`;
  return (
    <Helmet htmlAttributes={{ lang: "en-IN" }}>
      <title>{title}</title>
      <meta name="description" content={description} />
      {noindex ? null : <link rel="canonical" href={url} />}
      {noindex ? (
        <meta name="robots" content="noindex, follow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large" />
      )}
      <meta name="geo.region" content="IN-MH" />
      <meta name="geo.placename" content="Andheri West, Mumbai" />
      <meta name="geo.position" content={geoPosition} />
      <meta name="ICBM" content={icbm} />
      <meta property="og:type" content={ogType} />
      {ogType === "article" && published ? <meta property="article:published_time" content={published} /> : null}
      {ogType === "article" && modified ? <meta property="article:modified_time" content={modified} /> : null}
      <meta property="og:locale" content="en_IN" />
      <meta property="og:site_name" content="Doconnect" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={imageUrl} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(s)}
        </script>
      ))}
    </Helmet>
  );
}

export const breadcrumbSchema = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: `${SITE.domain}${item.path}`,
  })),
});

export const faqSchema = (faqs) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
});
