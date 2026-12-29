import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { IMAGES, MILESTONES } from '@/src/data/asterionData';
import { AboutScene } from '@/src/components/scenes/AboutScene';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { ImageWithFallback } from '@/src/components/ImageWithFallback';
import { PageShell } from '@/src/components/PageShell';
import { SiteFooter } from '@/src/components/SiteFooter';

export function AboutPage() {
  return (
    <PageShell>
      {/* Full-bleed live 3D orbital horizon & astrometric telemetry backdrop */}
      <div className="fixed top-16 inset-x-0 bottom-0 z-0 pointer-events-none">
        <AboutScene />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#04060A]/52 via-[#04060A]/38 to-[#04060A]/82"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#04060A]/62 via-transparent to-[#04060A]/25"
        />
      </div>

      <div className="relative z-10">
        {/* Editorial Hero framing open 3D Earth horizon & orbiting relays */}
        <section className="min-h-[calc(100dvh-4rem)] max-w-[1440px] mx-auto px-4 sm:px-10 py-6 sm:py-12 flex flex-col justify-between gap-8">
          <div className="space-y-4 sm:space-y-6">
            <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About' }]} />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-14 items-end">
              <div className="lg:col-span-7 [text-shadow:0_2px_20px_rgba(4,6,10,0.92)]">
                <p className="font-mono text-[10.5px] sm:text-xs tracking-[0.18em] text-[#5B9BD5] uppercase mb-2 sm:mb-3">
                  The ASTERION Program
                </p>
                <h1 className="font-display text-[clamp(2.5rem,9vw,6.2rem)] text-[#EEF3F8] leading-[0.88]">
                  Quiet Permanence Above the Horizon
                </h1>
              </div>
              <div className="lg:col-span-5 [text-shadow:0_2px_16px_rgba(4,6,10,0.9)]">
                <p className="text-sm sm:text-base text-[#EEF3F8]/84 leading-relaxed">
                  Founded in 2021 by an international coalition of aerospace engineers, atmospheric physicists, and habitat architects, ASTERION exists to prove that orbital living can be calm, enduring, and scientifically indispensable.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4 sm:space-y-5">
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6 bg-[#04060A]/72 border border-[#BBD4EC]/16 p-4 sm:p-5 font-mono tabular-nums">
              {[
                { label: 'Program Founded', value: '2021' },
                { label: 'Orbital Altitude', value: '420 km' },
                { label: 'Crew Capacity', value: '06 Active' },
                { label: 'Water Recovery', value: '96.4 %' },
              ].map((stat) => (
                <div key={stat.label} className="border-l border-[#5B9BD5]/55 pl-3">
                  <dd className="font-display text-2xl sm:text-3xl text-[#EEF3F8] leading-none">
                    {stat.value}
                  </dd>
                  <dt className="mt-1 text-[9.5px] sm:text-[10px] tracking-[0.1em] text-[#BBD4EC]/70 uppercase">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>

            <div className="flex items-center justify-between text-[11px] font-mono text-[#BBD4EC]/75">
              <span>51.6° Low Earth Orbit · Continuous Telemetry</span>
              <span className="inline-flex items-center gap-1 text-[#EEF3F8]/80">
                <ChevronDown className="w-3.5 h-3.5 text-[#5B9BD5]" />
                <span>Scroll</span>
              </span>
            </div>
          </div>
        </section>

        {/* Guiding Principles + Featured Hardware Frame */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-10 py-10 sm:py-20 border-t border-[#BBD4EC]/14 space-y-10 sm:space-y-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-8">
            {[
              {
                index: '01',
                title: 'Human-Centered Architecture',
                body: 'Acoustic damping, warm circadian spectra, and living botanical bays prioritize psychological clarity during six- to twelve-month deployments.',
              },
              {
                index: '02',
                title: 'Closed-Loop Stewardship',
                body: 'Every liter of condensate and cubic meter of cabin air is scrubbed, measured, and returned to service—minimizing heavy-lift resupply mass.',
              },
              {
                index: '03',
                title: 'Gateway To Deep Space',
                body: 'High-efficiency electric propulsion and autonomous propellant transfer turn low Earth orbit into a practical staging ground for cislunar logistics.',
              },
            ].map((pillar) => (
              <div
                key={pillar.index}
                className="space-y-2.5 sm:space-y-3 bg-[#04060A]/68 border border-[#BBD4EC]/16 p-5 sm:p-7"
              >
                <span className="font-mono text-xs text-[#5B9BD5] tabular-nums">{pillar.index}</span>
                <h2 className="font-display text-2xl sm:text-3xl text-[#EEF3F8] leading-tight">
                  {pillar.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#EEF3F8]/74 leading-relaxed">{pillar.body}</p>
              </div>
            ))}
          </div>

          <div className="aspect-[16/9] sm:aspect-[21/9] min-h-[200px] overflow-hidden bg-[#080D15] border border-[#BBD4EC]/14">
            <ImageWithFallback
              src={IMAGES.orbitHero}
              alt="ASTERION orbital station curving above Earth"
              fallbackTitle="ASTERION Station"
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        {/* Program Milestones Timeline */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-10 py-10 sm:py-20 border-t border-[#BBD4EC]/14">
          <div className="max-w-xl mb-8 sm:mb-12 [text-shadow:0_2px_18px_rgba(4,6,10,0.9)]">
            <p className="font-mono text-[10.5px] sm:text-xs tracking-[0.16em] text-[#5B9BD5] uppercase mb-2 sm:mb-3">
              Chronology · 2021–2028
            </p>
            <h2 className="font-display text-3xl sm:text-5xl text-[#EEF3F8] leading-[0.95]">
              Program Milestones
            </h2>
          </div>

          <ol className="divide-y divide-[#BBD4EC]/14 border-y border-[#BBD4EC]/14 bg-[#04060A]/64">
            {MILESTONES.map((m) => (
              <li
                key={m.year}
                className="py-5 sm:py-7 px-3 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-3 md:gap-8 items-baseline"
              >
                <span className="md:col-span-2 font-display text-3xl sm:text-4xl text-[#BBD4EC] tabular-nums">
                  {m.year}
                </span>
                <div className="md:col-span-4 space-y-0.5 sm:space-y-1">
                  <div className="font-mono text-[10.5px] sm:text-[11px] text-[#6F8299]">
                    {m.phase}
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl text-[#EEF3F8]">{m.title}</h3>
                </div>
                <p className="md:col-span-6 text-xs sm:text-sm text-[#EEF3F8]/74 leading-relaxed">
                  {m.description}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Future Exploration CTA */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-10 py-10 sm:py-20">
          <div className="bg-[#090F19]/88 border border-[#BBD4EC]/18 p-6 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6 sm:gap-8">
            <div className="max-w-xl space-y-2.5 sm:space-y-3">
              <p className="font-mono text-[10.5px] sm:text-xs tracking-[0.16em] text-[#5B9BD5] uppercase">
                Horizon 2030
              </p>
              <h2 className="font-display text-3xl sm:text-5xl text-[#EEF3F8] leading-[0.95]">
                Preparing For Cislunar Departure
              </h2>
              <p className="text-xs sm:text-base text-[#EEF3F8]/74 leading-relaxed">
                Inspect the electric thrusters, solar wings, and reusable crew capsule turning orbital sustainability into deep-space reach.
              </p>
            </div>
            <Link
              to="/technology"
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-[#5B9BD5] hover:bg-[#74ADE2] text-[#04060A] font-medium text-sm tracking-[0.04em] transition-colors whitespace-nowrap shrink-0 w-full sm:w-auto md:self-center"
            >
              <span>Explore Technology</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        <SiteFooter />
      </div>
    </PageShell>
  );
}
