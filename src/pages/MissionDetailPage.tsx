import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { MISSIONS } from '@/src/data/asterionData';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { ImageWithFallback } from '@/src/components/ImageWithFallback';
import { OrbitMiniScene } from '@/src/components/scenes/OrbitMiniScene';
import { PageShell } from '@/src/components/PageShell';
import { SiteFooter } from '@/src/components/SiteFooter';

export function MissionDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const index = MISSIONS.findIndex((m) => m.slug === slug);
  const mission = index >= 0 ? MISSIONS[index] : MISSIONS[0];
  const nextMission = MISSIONS[(Math.max(0, index) + 1) % MISSIONS.length];

  return (
    <PageShell>
      {/* Hero Banner */}
      <section className="relative h-[58svh] min-h-[380px] overflow-hidden bg-[#04060A]">
        <ImageWithFallback
          src={mission.image}
          alt={mission.title}
          fallbackTitle={mission.title}
          className="w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#04060A] via-[#04060A]/55 to-[#04060A]/35"
        />
        <div className="absolute inset-x-0 bottom-0 max-w-[1440px] mx-auto px-6 sm:px-10 pb-10 sm:pb-12 space-y-4">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Missions', to: '/missions' },
              { label: mission.code },
            ]}
          />
          <div className="font-mono text-xs text-[#BBD4EC]">
            {mission.code} · {mission.phase} · {mission.launchDate}
          </div>
          <h1 className="font-display text-[clamp(2.8rem,6vw,5.4rem)] text-[#EEF3F8] leading-[0.92]">
            {mission.title}
          </h1>
        </div>
      </section>

      {/* Flight Specs Strip */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 border-b border-[#BBD4EC]/14">
        <dl className="grid grid-cols-2 sm:grid-cols-5 gap-6 tabular-nums">
          {[
            { label: 'Vehicle', value: mission.vehicle },
            { label: 'Duration', value: mission.duration },
            { label: 'Altitude', value: `${mission.altitudeKm} km` },
            { label: 'Inclination', value: `${mission.inclinationDeg}°` },
            { label: 'Crew', value: `${mission.crew} Specialists` },
          ].map((item) => (
            <div key={item.label}>
              <dt className="font-mono text-[10px] text-[#6F8299]">{item.label}</dt>
              <dd className="font-mono text-sm text-[#EEF3F8] mt-1">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Main content + 3D Orbital Trajectory */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 space-y-12">
          <div className="space-y-4">
            <p className="font-mono text-xs tracking-[0.14em] text-[#5B9BD5]">Primary Objective</p>
            <p className="text-base sm:text-lg text-[#EEF3F8]/82 leading-relaxed max-w-2xl">
              {mission.objective}
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-3xl text-[#EEF3F8]">Key Mission Highlights</h2>
            <ul className="space-y-3 border-t border-[#BBD4EC]/12 pt-4">
              {mission.highlights.map((h, i) => (
                <li key={i} className="flex items-baseline gap-4 text-sm sm:text-base text-[#EEF3F8]/75 leading-relaxed">
                  <span className="font-mono text-xs text-[#5B9BD5] tabular-nums shrink-0">0{i + 1}.</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-3xl text-[#EEF3F8]">Flight Sequence</h2>
            <ol className="divide-y divide-[#BBD4EC]/12 border-y border-[#BBD4EC]/12">
              {mission.timeline.map((step) => (
                <li key={step.t} className="py-4 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
                  <span className="font-mono text-xs text-[#BBD4EC] w-24 shrink-0 tabular-nums">{step.t}</span>
                  <span className="text-sm text-[#EEF3F8]/78">{step.event}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <aside className="lg:col-span-5 space-y-10">
          <div className="border border-[#BBD4EC]/15 bg-[#060B12]">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <OrbitMiniScene inclinationDeg={mission.inclinationDeg} altitudeKm={mission.altitudeKm} />
            </div>
            <div className="p-4 border-t border-[#BBD4EC]/12 flex items-center justify-between font-mono text-[11px] tabular-nums">
              <span className="text-[#6F8299]">Simulated Orbital Track</span>
              <span className="text-[#BBD4EC]">
                {mission.altitudeKm} km · {mission.inclinationDeg}°
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-3xl text-[#EEF3F8]">Payload Manifest</h2>
            <dl className="divide-y divide-[#BBD4EC]/12 border-y border-[#BBD4EC]/12 text-sm tabular-nums">
              {mission.manifest.map((row) => (
                <div key={row.item} className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#EEF3F8]/78">{row.item}</dt>
                  <dd className="font-mono text-xs text-[#BBD4EC] shrink-0">{row.mass}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </section>

      {/* Prev / Next mission footer strip */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12 border-t border-[#BBD4EC]/14 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <Link
          to="/missions"
          className="inline-flex items-center gap-2 font-mono text-xs text-[#6F8299] hover:text-[#BBD4EC] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Missions</span>
        </Link>
        <Link
          to={`/missions/${nextMission.slug}`}
          className="group inline-flex items-center gap-3 text-right"
        >
          <div>
            <div className="font-mono text-[10px] text-[#6F8299]">Next Mission</div>
            <div className="font-display text-2xl text-[#EEF3F8] group-hover:text-[#BBD4EC] transition-colors">
              {nextMission.title}
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#5B9BD5] transition-transform group-hover:translate-x-1" />
        </Link>
      </section>

      <SiteFooter />
    </PageShell>
  );
}
