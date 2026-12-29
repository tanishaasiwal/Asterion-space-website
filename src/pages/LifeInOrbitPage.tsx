import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Info, X } from 'lucide-react';
import { HABITAT_ZONES, IMAGES } from '@/src/data/asterionData';
import { HabitatScene } from '@/src/components/scenes/HabitatScene';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { ImageWithFallback } from '@/src/components/ImageWithFallback';
import { PageShell } from '@/src/components/PageShell';
import { SiteFooter } from '@/src/components/SiteFooter';

const DAILY_RHYTHM = [
  {
    time: '06:00 UTC',
    title: 'Orbital Sunrise & Diagnostics',
    body: 'Circadian cabin strips transition gently upward as crew verify life-support pressure, CO₂ scrubbers, and overnight telemetry.',
  },
  {
    time: '09:00 UTC',
    title: 'Microgravity Lab Block',
    body: 'Vibration-isolated experiments run inside the Botanical Lab racks while optical cameras log crystal growth and fluid behavior.',
  },
  {
    time: '15:00 UTC',
    title: 'Resistive Fitness & Cargo',
    body: 'Two hours of countermeasure exercise protect bone density alongside inventory checks and autonomous vehicle readiness.',
  },
  {
    time: '21:30 UTC',
    title: 'Night Pass in the Cupola',
    body: 'Crew unwind inside the Meridian viewport watching city lights, polar auroras, and storm lightning sweep silently below.',
  },
];

export function LifeInOrbitPage() {
  const [activeZoneId, setActiveZoneId] = useState<string>('overview');
  const [hudVisible, setHudVisible] = useState<boolean>(true);
  const [infoOpen, setInfoOpen] = useState<boolean>(true);
  const stageRef = useRef<HTMLElement>(null);

  const activeZone = HABITAT_ZONES.find((z) => z.id === activeZoneId) ?? HABITAT_ZONES[0];

  const selectZone = (id: string, scrollUp = false) => {
    setActiveZoneId(id);
    setHudVisible(true);
    setInfoOpen(true);
    if (scrollUp) {
      stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <PageShell>
      {/* Full-bleed interactive 3D Interior Corridor */}
      <section
        ref={stageRef}
        className="relative w-full h-[calc(100dvh-4rem)] min-h-[380px] sm:min-h-[580px] bg-[#04060A] overflow-hidden border-b border-[#BBD4EC]/12"
      >
        <HabitatScene
          activeZoneId={activeZoneId}
          onSelectZone={(id) => selectZone(id, false)}
        />

        {hudVisible && (
          <div className="pointer-events-none absolute top-4 left-4 sm:top-6 sm:left-10 z-10 max-w-[68vw]">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-[#5B9BD5] uppercase">
              Pressurized Interior · 101.3 kPa
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-5xl text-[#EEF3F8] leading-none">
              Life in Orbit
            </h1>
            <p className="mt-1 font-mono text-[10px] sm:text-[11px] text-[#BBD4EC]/75">
              Drag to look around · Tap markers
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => setHudVisible((v) => !v)}
          aria-label={hudVisible ? 'Hide UI' : 'Show UI'}
          className="absolute top-4 right-4 sm:top-6 sm:right-10 z-20 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-[#04060A]/86 border border-[#BBD4EC]/22 font-mono text-[11px] text-[#EEF3F8] hover:border-[#5B9BD5] hover:text-[#BBD4EC] transition-colors"
        >
          {hudVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{hudVisible ? 'Hide UI' : 'Show UI'}</span>
        </button>

        {/* Bottom-left active zone slim strip + wrapped mobile zone dock (zero horizontal scroll) */}
        {hudVisible && (
          <div className="absolute bottom-3 inset-x-3 sm:bottom-6 sm:left-10 sm:right-auto sm:w-[330px] z-20 flex flex-col gap-1.5 sm:gap-2">
            {infoOpen && (
              <aside className="bg-[#04060A]/76 border border-[#BBD4EC]/18 px-3 py-2.5 sm:p-5 space-y-1.5 sm:space-y-3.5">
                <div className="flex items-center sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] sm:text-[10px] tracking-[0.16em] text-[#5B9BD5] uppercase truncate">
                      {activeZone.subtitle}
                    </p>
                    <h2 className="font-display text-lg sm:text-3xl text-[#EEF3F8] leading-tight truncate">
                      {activeZone.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInfoOpen(false)}
                    aria-label="Close zone info"
                    className="text-[#6F8299] hover:text-[#EEF3F8] p-1 shrink-0"
                  >
                    <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
                <p className="hidden sm:block text-xs sm:text-sm text-[#EEF3F8]/72 leading-relaxed">
                  {activeZone.description}
                </p>
                <dl className="grid grid-cols-3 gap-2 sm:gap-6 border-t border-[#BBD4EC]/14 pt-1.5 sm:pt-3 font-mono text-[10px] sm:text-xs tabular-nums">
                  {activeZone.metrics.map((m) => (
                    <div key={m.label} className="min-w-0">
                      <dt className="text-[8.5px] sm:text-[10px] text-[#6F8299] uppercase truncate">{m.label}</dt>
                      <dd className="text-[#EEF3F8] mt-0.5 truncate">{m.value}</dd>
                    </div>
                  ))}
                </dl>
              </aside>
            )}

            {/* Mobile wrapped zone selector bar — zero horizontal scroll */}
            <nav
              aria-label="Habitat zones mobile"
              className="flex md:hidden flex-wrap justify-center items-center gap-1 bg-[#04060A]/86 border border-[#BBD4EC]/16 p-1.5"
            >
              {HABITAT_ZONES.map((zone, idx) => {
                const active = zone.id === activeZoneId;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => selectZone(zone.id, false)}
                    className={`flex items-center gap-1 px-2 py-1 font-mono text-[10px] whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#5B9BD5] text-[#04060A] font-bold'
                        : 'text-[#EEF3F8]/75 hover:text-[#EEF3F8]'
                    }`}
                  >
                    <span className={active ? 'text-[#04060A]/75' : 'text-[#5B9BD5]'}>0{idx + 1}</span>
                    <span>{zone.name.split(' ')[0]}</span>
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

        {/* Right-edge vertical zone switcher */}
        {hudVisible && (
          <nav
            aria-label="Habitat zones"
            className="hidden md:flex flex-col gap-1 absolute right-10 top-1/2 -translate-y-1/2 z-20 bg-[#04060A]/86 border border-[#BBD4EC]/16 p-1.5"
          >
            {HABITAT_ZONES.map((zone, idx) => {
              const active = zone.id === activeZoneId;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => selectZone(zone.id, false)}
                  className={`flex items-center gap-3 px-3.5 py-2 font-mono text-[11px] transition-colors whitespace-nowrap text-left ${
                    active
                      ? 'bg-[#5B9BD5] text-[#04060A] font-bold'
                      : 'text-[#EEF3F8]/74 hover:text-[#EEF3F8] hover:bg-[#0E1724]'
                  }`}
                >
                  <span className={active ? 'text-[#04060A]/75' : 'text-[#5B9BD5]'}>
                    0{idx + 1}
                  </span>
                  <span>{zone.name}</span>
                </button>
              );
            })}
          </nav>
        )}
      </section>

      {/* Balanced editorial band: Day in Microgravity + Interior Photo Split */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-24 space-y-20">
        <div className="space-y-6">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Life in Orbit' }]} />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end border-b border-[#BBD4EC]/14 pb-10">
            <div className="lg:col-span-7 space-y-3">
              <p className="font-mono text-xs tracking-[0.16em] text-[#5B9BD5] uppercase">
                Crew Rhythm &amp; Habitability
              </p>
              <h2 className="font-display text-4xl sm:text-6xl text-[#EEF3F8] leading-[0.9]">
                A Day in Weightlessness
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base text-[#EEF3F8]/70 leading-relaxed">
              Every interior surface inside ASTERION balances structural mass efficiency with calm human ergonomics — muted slate acoustics, intuitive handrails, and living plant chambers.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {DAILY_RHYTHM.map((step) => (
            <div
              key={step.time}
              className="border-t border-[#BBD4EC]/18 pt-6 space-y-3"
            >
              <span className="font-mono text-xs text-[#5B9BD5] tabular-nums">{step.time}</span>
              <h3 className="font-display text-2xl sm:text-3xl text-[#EEF3F8] leading-tight">
                {step.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#EEF3F8]/68 leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>

        {/* Visual Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div className="lg:col-span-7 overflow-hidden bg-[#080D15] border border-[#BBD4EC]/12">
            <ImageWithFallback
              src={IMAGES.cupolaInterior}
              alt="ASTERION Meridian cupola overlooking Earth's luminous horizon"
              fallbackTitle="Observation Cupola"
              className="w-full h-full min-h-[280px] object-cover"
            />
          </div>
          <div className="lg:col-span-5 flex flex-col justify-between gap-6 bg-[#060B12] border border-[#BBD4EC]/14 p-7 sm:p-9">
            <div className="overflow-hidden bg-[#080D15] border border-[#BBD4EC]/12">
              <ImageWithFallback
                src={IMAGES.hydroponicLab}
                alt="Aeroponic botanical chambers sustaining oxygen and fresh greens"
                fallbackTitle="Botanical Bay"
                className="w-full aspect-[16/10] object-cover"
              />
            </div>
            <div className="space-y-4">
              <h3 className="font-display text-3xl text-[#EEF3F8] leading-tight">
                Closed-Loop Living Systems
              </h3>
              <p className="text-sm text-[#EEF3F8]/70 leading-relaxed">
                Six aeroponic growth bays recycle cabin CO₂ into fresh greens and oxygen while atmospheric loops recover 96.4% of condensate water continuously.
              </p>
              <button
                type="button"
                onClick={() => selectZone('bio-lab', true)}
                className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.12em] text-[#BBD4EC] hover:text-[#EEF3F8] border-b border-[#5B9BD5] pb-1 transition-colors"
              >
                <span>Jump to Botanical Lab in 3D</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t border-[#BBD4EC]/14 pt-10">
          <p className="text-sm text-[#EEF3F8]/70">
            Explore the active expeditions and flight manifests operating aboard ASTERION.
          </p>
          <Link
            to="/missions"
            className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#5B9BD5] hover:bg-[#74ADE2] text-[#04060A] font-medium text-sm tracking-[0.04em] transition-colors self-start sm:self-auto"
          >
            <span>View Missions</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <SiteFooter />
    </PageShell>
  );
}
