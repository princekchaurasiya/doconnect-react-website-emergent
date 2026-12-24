import { useParams, Link, Navigate } from "react-router-dom";
import { Clock, ChevronRight, ArrowRight, Phone } from "lucide-react";
import Seo, { breadcrumbSchema, faqSchema } from "../components/Seo";
import Reveal from "../components/Reveal";
import Picture from "../components/Picture";
import { EmergencyNote } from "../components/CtaBand";
import NapBlock from "../components/NapBlock";
import { SITE } from "../data/site";
import { POSTS, postPath } from "../data/posts";
import { locationPath } from "../data/locations";
import { AREA_ARTICLE_REDIRECTS } from "../data/areaBlogMap";
import { relatedPosts, servicesForPost, locationsForPost } from "../data/relations";
import { postTitleTag, postDescription } from "../data/seoOverrides";

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default function BlogPost() {
  const { slug } = useParams();
  const post = POSTS.find((p) => p.slug === slug);
  // Retired area articles are 301-redirected to their location page by the server (public/.htaccess);
  // this covers in-app navigation to a stale link.
  if (!post && AREA_ARTICLE_REDIRECTS[slug]) return <Navigate to={AREA_ARTICLE_REDIRECTS[slug]} replace />;
  if (!post) return <Navigate to="/blog" replace />;
  if (post.isResourceLink && post.resourcePath) {
    return <Navigate to={post.resourcePath} replace />;
  }
  const path = postPath(post.slug);
  const related = relatedPosts(post, 4);
  const aboutServices = servicesForPost(post, 3);
  const nearLocations = locationsForPost(post, 3);
  const relatedPath = (p) => (p.isResourceLink && p.resourcePath ? p.resourcePath : postPath(p.slug));
  const absoluteImage = post.image.startsWith("http") ? post.image : `${SITE.domain}${post.image}`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    inLanguage: "en-IN",
    headline: post.title,
    description: post.metaDescription,
    image: absoluteImage,
    datePublished: post.date,
    dateModified: post.updated,
    abstract: post.directAnswer || post.excerpt,
    author: { "@type": "Organization", name: "Doconnect Editorial Team", url: SITE.domain },
    publisher: { "@type": "Organization", name: "Doconnect", url: SITE.domain },
    mainEntityOfPage: `${SITE.domain}${path}`,
    // Only emitted when the business has supplied (and approved) a named reviewer / sources. Never invented.
    ...(post.reviewedBy
      ? { reviewedBy: { "@type": "Person", name: post.reviewedBy.name, ...(post.reviewedBy.credentials ? { jobTitle: post.reviewedBy.credentials } : {}) } }
      : {}),
    ...(post.references?.length ? { citation: post.references.map((r) => r.url) } : {}),
  };

  return (
    <>
      <Seo
        title={postTitleTag(post)}
        description={postDescription(post)}
        path={path}
        image={absoluteImage}
        ogType="article"
        published={post.date}
        modified={post.updated}
        jsonLd={[
          articleSchema,
          faqSchema(post.faq),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path },
          ]),
        ]}
      />
      <article className="bg-white py-14 sm:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1.5 text-xs text-slate-500" aria-label="Breadcrumb" data-testid="breadcrumbs">
            <Link to="/" className="hover:text-teal-700">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to="/blog" className="hover:text-teal-700">Blog</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-700 font-medium truncate max-w-[180px]">{post.title}</span>
          </nav>

          <Reveal className="mt-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">{post.category}</p>
            <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]" data-testid="post-heading">
              {post.title}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500" data-testid="post-meta">
              <span>By <strong className="text-slate-700">Doconnect Editorial Team</strong></span>
              <span>Published {formatDate(post.date)}</span>
              <span>Updated {formatDate(post.updated)}</span>
              <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {post.readTime}</span>
              {post.reviewedBy ? (
                <span data-testid="post-reviewer">
                  Medically reviewed by <strong className="text-slate-700">{post.reviewedBy.name}</strong>
                  {post.reviewedBy.credentials ? `, ${post.reviewedBy.credentials}` : ""}
                </span>
              ) : null}
            </div>
          </Reveal>

          {post.directAnswer ? (
            <p className="mt-8 border border-slate-200 bg-slate-50 p-5 text-lg leading-relaxed text-slate-800" data-testid="post-direct-answer">
              {post.directAnswer}
            </p>
          ) : null}

          <Reveal delay={0.1} className="mt-8">
            <div className="rounded-3xl overflow-hidden border border-slate-200">
              <Picture src={post.image} alt={post.imageAlt} sizes="(min-width: 768px) 720px, 100vw" eager className="w-full h-64 sm:h-80 object-cover" data-testid="post-image" />
            </div>
          </Reveal>

          <Reveal className="mt-8">
            <nav className="rounded-2xl border border-slate-200/80 bg-slate-50 p-6" aria-label="Table of contents" data-testid="post-toc">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">In this article</p>
              <ol className="mt-3 space-y-2">
                {post.sections.map((s, i) => (
                  <li key={s.h2}>
                    <a href={`#section-${i}`} className="text-sm text-teal-700 hover:underline font-medium">
                      {i + 1}. {s.h2}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#post-faq" className="text-sm text-teal-700 hover:underline font-medium">
                    {post.sections.length + 1}. Frequently asked questions
                  </a>
                </li>
              </ol>
            </nav>
          </Reveal>

          <div className="mt-10 space-y-10">
            {post.sections.map((s, i) => (
              <Reveal key={s.h2}>
                <section id={`section-${i}`} className="scroll-mt-24">
                  <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">{s.h2}</h2>
                  {s.paragraphs?.map((p, j) => (
                    <p key={j} className="mt-4 text-slate-600 leading-relaxed">{p}</p>
                  ))}
                  {s.list && (
                    <ul className="mt-4 space-y-2.5">
                      {s.list.map((item) => (
                        <li key={item} className="flex gap-2.5 text-slate-600 leading-relaxed text-[15px]">
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-teal-600 shrink-0" /> {item}
                        </li>
                      ))}
                    </ul>
                  )}
                  {s.table ? (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                        <thead>
                          <tr>
                            {s.table.headers.map((h) => (
                              <th key={h} className="border-b border-slate-300 px-3 py-2 font-semibold text-slate-900">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {s.table.rows.map((row, r) => (
                            <tr key={row[0]}>
                              {row.map((cell, c) => (
                                <td key={`${r}-${c}`} className="border-b border-slate-200 px-3 py-2 align-top text-slate-700">{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null}
                </section>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-12" >
            <section id="post-faq" className="scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">Frequently asked questions</h2>
              <div className="mt-5 space-y-3">
                {post.faq.map((f, i) => (
                  <details key={f.q} className="group rounded-2xl border border-slate-200/80 bg-white p-5 open:border-teal-300 transition-colors" data-testid={`post-faq-${i}`}>
                    <summary className="flex cursor-pointer items-center justify-between gap-4 text-sm font-semibold text-slate-900 list-none">
                      {f.q}
                      <span className="text-teal-600 group-open:rotate-45 transition-transform text-lg leading-none">+</span>
                    </summary>
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          </Reveal>

          <Reveal className="mt-12">
            <NapBlock />
          </Reveal>

          <Reveal className="mt-12">
            <div className="rounded-3xl bg-teal-700 px-6 py-10 sm:px-10 text-center" data-testid="post-cta">
              <h2 className="text-xl sm:text-2xl font-bold text-white">Need a doctor at home on the Western line?</h2>
              <p className="mt-3 text-teal-50 text-sm sm:text-base max-w-md mx-auto">
                From Borivali to Bandra only. Not the Central line. Not the Harbour line. Doconnect is open 24 hours.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
                <Link to="/contact" data-testid="post-book-btn"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-teal-800 hover:bg-teal-50 transition-colors">
                  Book a Home Visit
                </Link>
                <a href={SITE.phoneTel} data-testid="post-call-btn"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors">
                  <Phone className="h-4 w-4" /> Call {SITE.phoneDisplay}
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal className="mt-10">
            <EmergencyNote />
          </Reveal>

          {post.further?.length ? (
            <Reveal className="mt-12">
              <h2 className="text-xl font-semibold text-slate-900">Read next on Doconnect</h2>
              <ul className="mt-4 space-y-2">
                {post.further.map((f) => (
                  <li key={f.to}>
                    <Link to={f.to} className="text-base font-semibold text-teal-800 underline">{f.label}</Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          ) : null}

          <Reveal className="mt-12">
            <h2 className="text-xl font-semibold text-slate-900">Related reading</h2>
            <div className="mt-5 grid sm:grid-cols-2 gap-4">
              {related.map((r) => (
                <Link key={r.slug} to={relatedPath(r)} data-testid={`related-post-${r.slug}`}
                  className="group rounded-2xl border border-slate-200/80 bg-white p-5 hover:border-teal-300 transition-colors">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">{r.category}</p>
                  <h3 className="mt-2 text-sm font-semibold text-slate-900 leading-snug group-hover:text-teal-800">{r.title}</h3>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
                    Read <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              ))}
            </div>
          </Reveal>

          <Reveal className="mt-12">
            <h2 className="text-xl font-semibold text-slate-900">Doconnect services near you</h2>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link to="/doctor-on-call-mumbai" className="rounded-full border border-teal-200 bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-100 transition-colors">
                Doctor on call
              </Link>
              <Link to="/doctor-home-visit-mumbai" className="rounded-full border border-teal-200 bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-100 transition-colors">
                Doctor Home Visit Mumbai
              </Link>
              {nearLocations.map((l) => (
                <Link key={l.slug} to={locationPath(l.slug)}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-teal-300 hover:text-teal-700 transition-colors">
                  Doctor home visit in {l.name}
                </Link>
              ))}
            </div>
            {aboutServices.length ? (
              <>
                <h3 className="mt-8 text-base font-semibold text-slate-900">Related home services</h3>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {aboutServices.map((s) => (
                    <Link key={s.slug} to={`/services/${s.slug}`}
                      className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-teal-300 hover:text-teal-700 transition-colors">
                      {s.name}
                    </Link>
                  ))}
                </div>
              </>
            ) : null}
          </Reveal>

          {post.references?.length ? (
            <Reveal className="mt-12">
              <h2 className="text-xl font-semibold text-slate-900">Sources</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {post.references.map((r) => (
                  <li key={r.url}>
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-teal-800 underline">{r.label}</a>
                  </li>
                ))}
              </ul>
            </Reveal>
          ) : null}

          <p className="mt-12 text-xs text-slate-500 leading-relaxed border-t border-slate-100 pt-6">
            This article is for general education only and is not medical advice, diagnosis or treatment. Always
            consult a qualified doctor about your specific health situation.
          </p>
        </div>
      </article>
    </>
  );
}
