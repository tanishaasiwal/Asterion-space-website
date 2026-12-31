import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Info, Orbit, X } from 'lucide-react';
import { MISSIONS } from '@/src/data/asterionData';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { ImageWithFallback } from '@/src/components/ImageWithFallback';
import { MissionsScene } from '@/src/components/scenes/MissionsScene';
import { PageShell } from '@/src/components/PageShell';
import { SiteFooter } from '@/src/components/SiteFooter';

type PhaseFilter = 'All' | 'Active' | 'Completed' | 'Scheduled';

export function MissionsPage() {
  const activeDefault = MISSIONS.find((m) => m.phase === 'Active') ?? MISSIONS[0];
  const [selectedSlug, setSelectedSlug] = useState<string>(activeDefault.slug);
  const [filter, setFilter] = useState<PhaseFilter>('All');
  const [hudVisible, setHudVisible] = useState(true);
  const [infoOpen, setInfoOpen] = useState(true);
  const stageRef = useRef<HTMLElement>(null);

  const selectedMission = MISSIONS.find((m) => m.slug === selectedSlug) ?? activeDefault;
  const filtered = filter === 'All' ? MISSIONS : MISSIONS.filter((m) => m.phase === filter);

  const focusMission = (slug: string, scrollUp = false) => {
    setSelectedSlug(slug);
    setInfoOpen(true);
    if (scrollUp) {
      stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <PageShell>
      {/* Full-bleed 3D Orbital Fleet & Cislunar Trajectory Visualizer */}
      <section
        ref={stageRef}
        className="relative w-full h-[calc(100dvh-4rem)] min-h-[380px] sm:min-h-[600px] bg-[#04070C] overflow-hidden border-b border-[#BBD4EC]/12"
      >
        <MissionsScene
          selectedSlug={selectedSlug}
          onSelectMission={(slug) => focusMission(slug, false)}
        />

        {hudVisible && (
          <div className="pointer-events-none absolute top-4 left-4 sm:top-6 sm:left-10 z-10 max-w-[68vw] [text-shadow:0_2px_18px_rgba(4,6,10,0.9)]">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.16em] text-[#5B9BD5] uppercase">
              Space Trips · Live 3D Paths
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-5xl text-[#EEF3F8] leading-none">
              Missions
            </h1>
            <p className="mt-1 font-mono text-[10px] sm:text-[11px] text-[#BBD4EC]/75">
              Drag to spin · Tap any spacecraft
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => setHudVisible((v) => !v)}
          aria-label={hudVisible ? 'Hide UI' : 'Show UI'}
          className="absolute top-4 right-4 sm:top-6 sm:right-10 z-20 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-[#04060A]/86 border border-[#BBD4EC]/22 font-mono text-[11px] text-[#EEF3F8] hover:border-[#5B9BD5] hover:text-[#BBD4EC] transition-colors cursor-pointer"
        >
          {hudVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{hudVisible ? 'Hide UI' : 'Show UI'}</span>
        </button>

        {/* Bottom-left Selected Mission slim card + wrapped mobile mission dock (zero scroll) */}
        {hudVisible && (
          <div className="absolute bottom-3 inset-x-3 sm:bottom-6 sm:left-10 sm:right-auto sm:w-[360px] z-20 flex flex-col gap-1.5 sm:gap-2">
            {infoOpen && (
              <aside className="bg-[#04060A]/76 border border-[#BBD4EC]/18 px-3 py-2.5 sm:p-5 space-y-1.5 sm:space-y-3.5">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2.5 font-mono text-[9px] sm:text-[10px] tracking-[0.14em]">
                      <span className="inline-flex items-center gap-1 text-[#5B9BD5] uppercase">
                        <Orbit className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        {selectedMission.code} · {selectedMission.phase}
                      </span>
                      <span className="text-[#6F8299] tabular-nums">{selectedMission.launchDate}</span>
                    </div>
                    <h2 className="font-display text-lg sm:text-3xl text-[#EEF3F8] leading-tight truncate">
                      {selectedMission.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInfoOpen(false)}
                    aria-label="Close mission info"
                    className="text-[#6F8299] hover:text-[#EEF3F8] p-1 shrink-0"
                  >
                    <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>

                <p className="hidden sm:block text-xs sm:text-sm text-[#EEF3F8]/74 leading-relaxed line-clamp-2">
                  {selectedMission.objective}
                </p>

                <dl className="grid grid-cols-4 gap-2 sm:gap-3 border-t border-[#BBD4EC]/14 pt-1.5 sm:pt-3 font-mono text-[9.5px] sm:text-[11px] tabular-nums">
                  <div className="min-w-0">
                    <dt className="text-[8px] sm:text-[9.5px] text-[#6F8299] uppercase">HEIGHT</dt>
                    <dd className="text-[#EEF3F8] mt-0.5 truncate">{selectedMission.altitudeKm}km</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[8px] sm:text-[9.5px] text-[#6F8299] uppercase">TILT</dt>
                    <dd className="text-[#EEF3F8] mt-0.5 truncate">{selectedMission.inclinationDeg}°</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[8px] sm:text-[9.5px] text-[#6F8299] uppercase">CREW</dt>
                    <dd className="text-[#EEF3F8] mt-0.5 truncate">0{selectedMission.crew}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[8px] sm:text-[9.5px] text-[#6F8299] uppercase">LENGTH</dt>
                    <dd className="text-[#EEF3F8] mt-0.5 truncate">{selectedMission.duration}</dd>
                  </div>
                </dl>

                <div className="flex items-center justify-between pt-0.5">
                  <span className="font-mono text-[9px] sm:text-[10px] text-[#6F8299] uppercase truncate pr-2">
                    {selectedMission.vehicle}
                  </span>
                  <Link
                    to={`/missions/${selectedMission.slug}`}
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.12em] text-[#BBD4EC] hover:text-[#EEF3F8] border-b border-[#5B9BD5] pb-0.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span>Full Brief</span>
                    <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#5B9BD5]" />
                  </Link>
                </div>
              </aside>
            )}

            {/* Mobile wrapped mission selector — zero horizontal scroll */}
            <nav
              aria-label="Mission trajectories mobile"
              className="flex md:hidden flex-wrap justify-center items-center gap-1 bg-[#04060A]/86 border border-[#BBD4EC]/16 p-1.5"
            >
              {MISSIONS.map((m) => {
                const active = m.slug === selectedSlug;
                return (
                  <button
                    key={m.slug}
                    type="button"
                    onClick={() => focusMission(m.slug, false)}
                    className={`flex items-center gap-1 px-2 py-1 font-mono text-[10px] whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#5B9BD5] text-[#04060A] font-bold'
                        : 'text-[#EEF3F8]/75 hover:text-[#EEF3F8]'
                    }`}
                  >
                    <span className={active ? 'text-[#04060A]/75' : 'text-[#5B9BD5]'}>
                      {m.code.replace('AST-', '')}
                    </span>
                    <span>{m.title.split('—')[0].trim()}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setInfoOpen((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-1 font-mono text-[10px] whitespace-nowrap shrink-0 transition-colors ${
                  infoOpen ? 'text-[#5B9BD5]' : 'text-[#EEF3F8]/75 hover:text-[#BBD4EC]'
                }`}
              >
                <Info className="w-3 h-3" />
                <span>Info</span>
              </button>
            </nav>
          </div>
        )}

        {/* Right-edge Trajectory Switcher Rail */}
        {hudVisible && (
          <nav
            aria-label="Mission trajectories"
            className="hidden md:flex flex-col gap-1 absolute right-10 top-1/2 -translate-y-1/2 z-20 bg-[#04060A]/84 border border-[#BBD4EC]/16 p-1.5"
          >
            {MISSIONS.map((m) => {
              const active = m.slug === selectedSlug;
              return (
                <button
                  key={m.slug}
                  type="button"
                  onClick={() => focusMission(m.slug, false)}
                  className={`flex items-center justify-between gap-4 px-3.5 py-2 font-mono text-[11px] transition-colors whitespace-nowrap text-left cursor-pointer ${
                    active
                      ? 'bg-[#5B9BD5] text-[#04060A] font-bold'
                      : 'text-[#EEF3F8]/74 hover:text-[#EEF3F8] hover:bg-[#0E1724]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className={active ? 'text-[#04060A]/75' : 'text-[#5B9BD5]'}>
                      {m.code.replace('AST-', '')}
                    </span>
                    <span>{m.title.split('—')[0].trim()}</span>
                  </span>
                  <span
                    className={`text-[9px] uppercase ${
                      active
                        ? 'text-[#04060A]/70'
                        : m.phase === 'Active'
                          ? 'text-[#5B9BD5]'
                          : 'text-[#6F8299]'
                    }`}
                  >
                    {m.phase}
                  </span>
                </button>
              );
            })}
          </nav>
        )}
      </section>

      {/* Filterable Mission Archive Grid */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-14 sm:py-20 space-y-10">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Missions' }]} />

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-[#BBD4EC]/14 pb-8">
          <div>
            <p className="font-mono text-[11px] tracking-[0.18em] text-[#5B9BD5] uppercase">
              All Flights
            </p>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl text-[#EEF3F8] leading-[0.92]">
              Past, Active &amp; Upcoming Trips
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter missions by phase"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#080D15] border border-[#BBD4EC]/16 self-start sm:self-end"
          >
            {(['All', 'Active', 'Completed', 'Scheduled'] as PhaseFilter[]).map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-3.5 py-2 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#5B9BD5] text-[#04060A] font-bold'
                      : 'text-[#EEF3F8]/72 hover:text-[#EEF3F8]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filtered.map((mission) => (
            <div
              key={mission.slug}
              className="group flex flex-col bg-[#060B12] border border-[#BBD4EC]/12 hover:border-[#5B9BD5] transition-colors overflow-hidden"
            >
              <Link
                to={`/missions/${mission.slug}`}
                className="relative aspect-[16/10] overflow-hidden bg-[#080D15] block"
              >
                <ImageWithFallback
                  src={mission.image}
                  alt={mission.title}
                  fallbackTitle={mission.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                />
              </Link>

              <div className="p-5 sm:p-6 flex flex-col flex-1 gap-3.5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.12em]">
                    <span className="text-[#5B9BD5]">{mission.code}</span>
                    <span className={mission.phase === 'Active' ? 'text-[#BBD4EC]' : 'text-[#6F8299]'}>
                      {mission.phase.toUpperCase()}
                    </span>
                  </div>
                  <Link to={`/missions/${mission.slug}`}>
                    <h3 className="font-display text-2xl sm:text-3xl text-[#EEF3F8] group-hover:text-[#BBD4EC] transition-colors leading-tight">
                      {mission.title}
                    </h3>
                  </Link>
                  <p className="text-xs sm:text-sm text-[#EEF3F8]/68 leading-relaxed">
                    {mission.summary}
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between pt-3.5 border-t border-[#BBD4EC]/12 font-mono text-[11px] tabular-nums">
                  <button
                    type="button"
                    onClick={() => focusMission(mission.slug, true)}
                    className="inline-flex items-center gap-1.5 text-[#5B9BD5] hover:text-[#EEF3F8] transition-colors cursor-pointer"
                  >
                    <Orbit className="w-3.5 h-3.5" />
                    <span>View in 3D</span>
                  </button>
                  <Link
                    to={`/missions/${mission.slug}`}
                    className="inline-flex items-center gap-1 text-[#BBD4EC] hover:text-[#EEF3F8] transition-colors"
                  >
                    Brief <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Expedition Sequence Timeline */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-14 sm:py-20 border-t border-[#BBD4EC]/12">
        <div className="max-w-xl mb-12">
          <p className="font-mono text-xs tracking-[0.16em] text-[#5B9BD5] mb-3 uppercase">
            Step-by-Step Timeline
          </p>
          <h2 className="font-display text-4xl sm:text-5xl text-[#EEF3F8] leading-[0.95]">
            All Space Trips in Order
          </h2>
        </div>

        <div className="divide-y divide-[#BBD4EC]/12 border-y border-[#BBD4EC]/12">
          {MISSIONS.map((m) => (
            <button
              key={m.slug}
              type="button"
              onClick={() => focusMission(m.slug, true)}
              className={`w-full text-left group py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline px-3 transition-colors cursor-pointer ${
                m.slug === selectedSlug ? 'bg-[#0A1320]' : 'hover:bg-[#080D15]'
              }`}
            >
              <span className="md:col-span-2 font-mono text-xs text-[#BBD4EC] tabular-nums">
                {m.launchDate}
              </span>
              <span className="md:col-span-2 font-mono text-xs text-[#6F8299]">
                {m.code} · {m.phase}
              </span>
              <span className="md:col-span-5 font-display text-2xl text-[#EEF3F8] group-hover:text-[#BBD4EC] transition-colors">
                {m.title}
              </span>
              <span className="md:col-span-3 font-mono text-xs text-[#6F8299] md:text-right tabular-nums">
                {m.altitudeKm} km · {m.inclinationDeg}° · Crew {m.crew}
              </span>
            </button>
          ))}
        </div>
      </section>

      <SiteFooter />
    </PageShell>
  );
}
