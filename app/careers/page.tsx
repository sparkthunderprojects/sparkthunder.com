import type { Metadata } from 'next';
import ApplyForm from '@/components/careers/ApplyForm';
import RoleCards, { type RoleCard } from '@/components/careers/RoleCards';
import { imprintName, normalizeImprint } from '@/lib/careers';
import { SITE } from '@/lib/brands';

export const metadata: Metadata = {
  title: 'Careers',
  description:
    'Sparkthunder is commissioning sequential artists, colorists, cover illustrators and letterers for paid, milestone-based comic productions across Knightverge, OccultInc, Shadeveil and Vast Sands.',
  // Every ?imprint= version of the page is the same page to search engines.
  alternates: { canonical: '/careers' },
};

/**
 * The flagship artwork beside the headline. It is the Knightverge banner,
 * positioned on Black Ronin. To use a dedicated image instead, change `src`
 * and `position` here.
 */
const SHOWCASE = {
  src: '/brands/banners/knightverge.jpg',
  position: '46% 50%',
  alt: 'Black Ronin, a Knightverge hero in a conical hat and dark armour, shown in the label’s comic art style',
  caption: 'Black Ronin — Knightverge',
};

const PILLARS = [
  {
    title: '100% Paid Per Page',
    text: 'Competitive per-page rates agreed upfront before a single panel is drawn. No deferred payments or speculative work.',
  },
  {
    title: 'Milestone-Based Payouts',
    text: 'Clear, predictable payment stages tied to concrete deliverables—thumbnails, pencils, inks, and final color files.',
  },
  {
    title: '100% Human-Crafted Art',
    text: 'We strictly prohibit generative AI in any stage of art production. Every line, color, and letter is created by human hands.',
  },
  {
    title: 'Locked Scripts & Lore',
    text: 'You work from complete, production-ready scripts and established character sheets—never endless mid-issue rewrites.',
  },
];

const ROLES: RoleCard[] = [
  {
    title: 'Sequential Comic Artist (Pencils & Inks)',
    formRole: 'Full Sequential Artist (Pencils & Inks)',
    scope:
      'Bring high-impact action, grounded environments, and expressive character acting to life across 6-to-22 page issue arcs.',
    requirements:
      'Strong sequential storytelling portfolio (minimum 3 consecutive sequential pages), dynamic camera angles, and reliable weekly page output.',
  },
  {
    title: 'Comic Book Colorist',
    formRole: 'Comic Book Colorist',
    scope:
      'Establish rich atmospheric lighting, gritty nocturnal palettes, and cohesive mood across interior pages and promotional covers.',
    requirements:
      'Demonstrated sequential coloring samples, strong grasp of light/shadow storytelling, and print-ready CMYK/RGB file delivery.',
  },
  {
    title: 'Cover & Concept Illustrator',
    formRole: 'Cover & Concept Illustrator',
    scope: 'Design iconic main covers, variant covers, and production character sheets for flagship releases and pitch packages.',
    requirements: 'High-impact composition skills, sharp figure anatomy, and the ability to match established imprint trade dress.',
  },
  {
    title: 'Comic Letterer & Production Designer',
    formRole: 'Comic Letterer & Production Designer',
    scope:
      'Craft clean, readable balloon placement, custom SFX, and print/digital-ready issue formatting across all Sparkthunder imprints.',
    requirements:
      'Proficiency in Adobe Illustrator / InDesign and a portfolio demonstrating strong pacing and typography control.',
  },
];

export default async function CareersPage({
  searchParams,
}: {
  searchParams: Promise<{ imprint?: string | string[] }>;
}) {
  const imprint = normalizeImprint((await searchParams).imprint);
  const imprintLabel = imprint ? imprintName(imprint).toUpperCase() : null;
  const recruitingLabel = imprint
    ? imprint === 'knightverge'
      ? 'KNIGHTVERGE & SPARKTHUNDER IMPRINTS'
      : `${imprintLabel} & SPARKTHUNDER IMPRINTS`
    : null;

  const jobLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `Careers at ${SITE.name} Publishing & Productions`,
    url: `${SITE.url}/careers`,
    isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE.url },
  };

  return (
    <div className="bg-[#0E0E10] text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jobLd).replace(/</g, '\\u003c') }} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#2A2A32]">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-[#F5B800]" />
        <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-6 pb-20 pt-36 md:px-12 md:pt-44 lg:grid-cols-[1.15fr_0.85fr] lg:pb-28">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.32em] text-[#F5B800]">SPARKTHUNDER PUBLISHING &amp; PRODUCTIONS</p>
            {imprint && (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="bg-[#F5B800] px-3 py-1.5 text-[0.7rem] font-black uppercase tracking-[0.16em] text-[#0E0E10]">
                  RECRUITING FOR: {recruitingLabel}
                </span>
                <span className="border border-[#2A2A32] px-3 py-1.5 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[#9A9CA8]">
                  REFERRING IMPRINT: {imprintLabel}
                </span>
              </div>
            )}
            <h1 className="mt-8 text-[clamp(3.2rem,9vw,7.5rem)] font-black uppercase leading-[0.9] tracking-tighter">
              Build worlds
              <br />
              <span className="text-[#F5B800]">with us.</span>
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-[#B4B6C2]">
              Sparkthunder is an independent entertainment studio and comic book publisher creating original, creator-owned
              universes across multiple imprints—led by our flagship label, Knightverge. We are actively commissioning
              experienced sequential artists, colorists, cover illustrators, and letterers for paid, milestone-based
              productions.
            </p>
            <a
              href="#apply"
              className="mt-10 inline-block bg-[#F5B800] px-8 py-4 text-sm font-black uppercase tracking-[0.22em] text-[#0E0E10] transition hover:bg-[#EAB308] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B800]"
            >
              APPLY TO THE ROSTER ↓
            </a>
          </div>

          <figure className="border border-[#2A2A32] border-t-4 border-t-[#F5B800] bg-[#1C1C21]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={SHOWCASE.src}
              alt={SHOWCASE.alt}
              width={2000}
              height={1100}
              className="aspect-[4/5] w-full object-cover"
              style={{ objectPosition: SHOWCASE.position }}
            />
            <figcaption className="flex items-center justify-between gap-4 border-t border-[#2A2A32] px-5 py-4 text-xs font-bold uppercase tracking-[0.2em]">
              <span className="text-white">{SHOWCASE.caption}</span>
              <span className="text-[#F5B800]">Flagship</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* How we work */}
      <section className="border-b border-[#2A2A32] bg-[#141417]">
        <div className="mx-auto max-w-[1400px] px-6 py-20 md:px-12 md:py-24">
          <h2 className="max-w-3xl text-[clamp(2rem,5vw,3.75rem)] font-black uppercase leading-[0.95] tracking-tighter">
            A real studio pipeline. Zero guesswork.
          </h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-[#B4B6C2]">
            We don&rsquo;t do unpaid &ldquo;rev-share&rdquo; pitches or vague promises. Every Sparkthunder production is backed by
            locked scripts, detailed character bibles, clear visual references, and structured milestone payouts.
          </p>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((p) => (
              <li key={p.title} className="border border-[#2A2A32] border-t-4 border-t-[#F5B800] bg-[#1C1C21] p-6">
                <h3 className="text-lg font-black uppercase leading-tight tracking-tight">{p.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-[#B4B6C2]">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="scroll-mt-24 border-b border-[#2A2A32]">
        <div className="mx-auto max-w-[1400px] px-6 py-20 md:px-12 md:py-24">
          <h2 className="text-[clamp(2rem,5vw,3.75rem)] font-black uppercase leading-[0.95] tracking-tighter">
            Current commissions &amp; roles
          </h2>
          <RoleCards roles={ROLES} />
        </div>
      </section>

      {/* Contract terms */}
      <section className="border-b border-[#2A2A32] bg-[#141417]">
        <div className="mx-auto max-w-[1400px] px-6 py-20 md:px-12 md:py-24">
          <h2 className="text-[clamp(2rem,5vw,3.75rem)] font-black uppercase leading-[0.95] tracking-tighter">
            Contractual terms &amp; IP ownership
          </h2>
          <div className="mt-10 border border-[#2A2A32] border-t-4 border-t-[#F5B800] bg-[#1C1C21] p-7 sm:p-10">
            <dl className="grid gap-8 lg:grid-cols-3">
              <div>
                <dt className="text-sm font-black uppercase tracking-[0.12em] text-[#F5B800]">Work-Made-for-Hire &amp; Copyright Assignment</dt>
                <dd className="mt-3 leading-relaxed text-[#B4B6C2]">
                  All commissioned artwork is produced strictly on a <strong className="text-white">Work-for-Hire</strong> basis. Upon
                  full milestone payment, 100% of copyright, character design rights, derivative rights, and global
                  publication/adaptation rights remain exclusively with Sparkthunder / Rehman Industries.
                </dd>
              </div>
              <div>
                <dt className="text-sm font-black uppercase tracking-[0.12em] text-[#F5B800]">Creator Credit</dt>
                <dd className="mt-3 leading-relaxed text-[#B4B6C2]">
                  All contracted artists receive full printed and digital creator credit on every published issue and promotional
                  release they contribute to.
                </dd>
              </div>
              <div>
                <dt className="text-sm font-black uppercase tracking-[0.12em] text-[#F5B800]">Paid Test Pages</dt>
                <dd className="mt-3 leading-relaxed text-[#B4B6C2]">
                  Shortlisted applicants are invited to complete a paid 1-to-2 page script test prior to signing a full-issue
                  production contract.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Application */}
      <section id="apply" className="scroll-mt-20">
        <div className="mx-auto max-w-[1000px] px-6 py-20 md:px-12 md:py-24">
          <h2 className="text-[clamp(2rem,5vw,3.75rem)] font-black uppercase leading-[0.95] tracking-tighter">
            Join the Sparkthunder roster
          </h2>
          <p className="mt-5 max-w-2xl text-[#B4B6C2]">
            Tell us who you are and show us your sequential work. Pin-up portfolios on their own will not be reviewed, so
            link real sequential pages.
          </p>
          <div className="mt-10">
            <ApplyForm referringImprint={imprint} />
          </div>
        </div>
      </section>
    </div>
  );
}
