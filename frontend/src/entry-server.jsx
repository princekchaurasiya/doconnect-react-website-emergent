import React from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Shell } from "./App";
import { getPageEntries, CONTENT_LASTMOD } from "./data/routes";
import { canonicalUrl } from "./lib/canonical";
import { SITE } from "./data/site";

export { getPageEntries, CONTENT_LASTMOD, canonicalUrl };
export const SITE_DOMAIN = SITE.domain;

/**
 * Build-time server entry. Bundled by scripts/prerender.mjs (esbuild) and run in Node —
 * never shipped to the browser and never run on the hosting server.
 */

/** Paths of every indexable page (same list as the sitemap). */
export function getRoutes() {
  return getPageEntries().map((entry) => entry.path);
}

/** Render one route to an HTML string. Helmet (React 19) hoists <title>/<meta>/<link> to the start. */
export function render(url) {
  const queryClient = new QueryClient();
  return renderToString(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <HelmetProvider>
          <StaticRouter location={url}>
            <Shell />
          </StaticRouter>
        </HelmetProvider>
      </QueryClientProvider>
    </React.StrictMode>,
  );
}
