import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BRANDS, SITE, getBrand } from "@/lib/brands";

export function generateStaticParams() {
  return BRANDS.map((b) => ({ slug: b.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const brand = getBrand(slug);
  if (!brand) return {};
  return {
    title: brand.name,
    description: brand.summary,
    alternates: { canonical: `/brands/${brand.slug}` },
    openGraph: { title: `${brand.name} | ${SITE.name}`, description: brand.summary },
  };
}

export default async function BrandPage({ params }: Props) {
  const { slug } = await params;
  const brand = getBrand(slug);
  if (!brand) notFound();

  const others = BRANDS.filter((b) => b.slug !== brand.slug).slice(0, 3);
  const light = brand.tone === "light";
  const ink = light ? "text-black" : "";
  const inkSoft = light ? "text-black/70" : "text-white/75";

  return (
    <>
      {brand.titleCard ? (
        <>
          <section className="relative bg-background">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={brand.titleCard.src}
              alt={brand.titleCard.alt}
              width={brand.titleCard.width}
              height={brand.titleCard.height}
              fetchPriority="high"
              className="block h-auto w-full"
            />
            <div aria-hidden="true" className="absolute inset-x-0 top-0 z-[1] h-28 bg-gradient-to-b from-black/60 to-transparent" />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-[1] h-1/4 bg-gradient-to-t from-background to-transparent" />
          </section>
          <section className="mx-auto max-w-[1500px] px-6 pb-4 pt-8 md:px-12 md:pt-10">
            <p className="eyebrow">{brand.category}</p>
            <h1 className="sr-only">{brand.name}</h1>
            <p className="mt-5 max-w-xl text-xl text-white/75">{brand.tagline}</p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <span
                className="border px-3 py-2 text-[0.68rem] uppercase tracking-[0.24em]"
                style={{ borderColor: brand.accent, color: brand.accent }}
              >
                {brand.status}
              </span>
              {brand.href && (
                <a
                  href={brand.href}
                  className="link-arrow border border-white bg-white px-7 py-4 text-xs font-medium uppercase tracking-[0.26em] text-black transition hover:bg-transparent hover:text-white"
                >
                  Visit site
                </a>
              )}
            </div>
          </section>
        </>
      ) : (
        <section className="grain relative flex min-h-[80svh] items-end overflow-hidden">
          <div className="absolute inset-0" style={{ backgroundImage: brand.art }} />
          {brand.banner && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={brand.banner}
              alt=""
              aria-hidden="true"
              width={2000}
              height={1100}
              className="drift absolute inset-0 h-full w-full object-cover object-top"
            />
          )}
          {brand.banner && (
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-[1] h-3/5 bg-gradient-to-t from-background via-background/85 to-transparent" />
          )}
          <div className={`absolute inset-0 bg-gradient-to-t from-background ${light ? "via-transparent to-transparent" : "via-black/20 to-black/40"}`} />
          <div aria-hidden="true" className="absolute inset-x-0 top-0 z-[1] h-32 bg-gradient-to-b from-black/70 to-transparent" />
          <div className="relative z-[2] mx-auto w-full max-w-[1500px] px-6 pb-20 md:px-12 md:pb-28">
            <p className={`eyebrow rise ${light ? "!text-black/60" : ""} ${brand.banner ? "!text-white/85 [text-shadow:0_1px_10px_rgba(0,0,0,0.95)]" : ""}`}>{brand.category}</p>
            <h1 className={`display rise rise-2 mt-6 ${ink} ${brand.logo ? "" : "text-[clamp(3.5rem,11vw,10rem)]"}`}>
              {brand.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={brand.logo.src}
                  alt={brand.name}
                  width={brand.logo.width}
                  height={brand.logo.height}
                  className={`h-auto max-h-[38vh] w-auto max-w-[min(86vw,640px)] ${brand.logoBlend ? "[mask-image:radial-gradient(ellipse_at_center,#000_58%,transparent_78%)]" : ""}`}
                />
              ) : (
                brand.name
              )}
            </h1>
            <p className={`rise rise-3 mt-6 max-w-xl text-xl ${inkSoft}`}>{brand.tagline}</p>
            <div className="rise rise-3 mt-8 flex flex-wrap items-center gap-5">
              <span
                className="border px-3 py-2 text-[0.68rem] uppercase tracking-[0.24em]"
                style={{ borderColor: brand.accent, color: brand.accent, background: light ? "rgba(255,255,255,0.6)" : undefined }}
              >
                {brand.status}
              </span>
              {brand.href && (
                <a
                  href={brand.href}
                  className="link-arrow border border-white bg-white px-7 py-4 text-xs font-medium uppercase tracking-[0.26em] text-black transition hover:bg-transparent hover:text-white"
                >
                  Visit site
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto grid max-w-[1500px] gap-16 px-6 py-24 md:grid-cols-[1fr_1.2fr] md:px-12 md:py-32">
        <div>
          <p className="eyebrow">Overview</p>
          <p className="display mt-6 text-3xl md:text-5xl">{brand.summary}</p>
        </div>
        <div className="space-y-6 text-lg leading-relaxed text-white/70">
          {brand.description.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      {brand.highlights && brand.highlights.length > 0 && (
      <section className="border-t border-line">
        <div
          className={`mx-auto grid max-w-[1500px] ${brand.highlights!.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}
        >
          {brand.highlights!.map((h, i) => (
            <div
              key={h.title}
              className={`px-6 py-16 md:px-12 md:py-20 ${i > 0 ? "border-t border-line md:border-l md:border-t-0" : ""}`}
            >
              <h2 className="display text-3xl" style={{ color: brand.accent }}>
                {h.title}
              </h2>
              <p className="mt-4 max-w-sm leading-relaxed text-white/65">{h.text}</p>
            </div>
          ))}
        </div>
      </section>
      )}

      <section className="border-t border-line px-6 py-20 md:px-12">
        <div className="mx-auto max-w-[1500px]">
          <p className="eyebrow">More from Sparkthunder</p>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {others.map((b) => (
              <li key={b.slug}>
                <Link
                  href={`/brands/${b.slug}`}
                  className="link-arrow block border border-line p-6 transition hover:border-white"
                >
                  <span className="display text-2xl">{b.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
