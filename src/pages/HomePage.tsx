import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChevronDown, Compass, Layers, Orbit } from 'lucide-react';
import { HomeScene } from '@/src/components/scenes/HomeScene';
import { PageShell } from '@/src/components/PageShell';
import { SiteFooter } from '@/src/components/SiteFooter';
import { MISSIONS, STATION_MODULES, TECH_SYSTEMS } from '@/src/data/asterionData';
import { prefersReducedMotion } from '@/src/lib/webgl';

gsap.registerPlugin(ScrollTrigger);

const FEATURED_MODULE_IDS = ['core-habitat', 'science-lab', 'cupola', 'solar-port'];
const FEATURED_MISSIONS = [MISSIONS[2], MISSIONS[3], MISSIONS[4]];

const CHAPTERS = [
  { id: 'ch-01', num: '01', label: 'Hero' },
  { id: 'ch-02', num: '02', label: 'Orbit' },
  { id: 'ch-03', num: '03', label: 'Modules' },
  { id: 'ch-04', num: '04', label: 'Habitat' },
  { id: 'ch-05', num: '05', label: 'Missions' },
  { id: 'ch-06', num: '06', label: 'Systems' },
];

const TEXT_LEGIBILITY = '[text-shadow:0_2px_20px_rgba(4,6,10,0.92),0_1px_4px_rgba(4,6,10,0.85)]';

export function HomePage() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [activeTechIndex, setActiveTechIndex] = useState(0);

  const featuredModules = STATION_MODULES.filter((m) => FEATURED_MODULE_IDS.includes(m.id));
  const activeTech = TECH_SYSTEMS[activeTechIndex];

  const jumpToChapter = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    let cachedMaxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1,
    );
    const updateMetrics = () => {
      cachedMaxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      scrollProgressRef.current = Math.min(Math.max(window.scrollY / cachedMaxScroll, 0), 1);
    };

    const onScroll = () => {
      scrollProgressRef.current = Math.min(Math.max(window.scrollY / cachedMaxScroll, 0), 1);
    };

    const ctx = gsap.context(() => {
      CHAPTERS.forEach((ch, idx) => {
        const sectionEl = document.getElementById(ch.id);
        if (!sectionEl) return;
        ScrollTrigger.create({
          trigger: sectionEl,
          start: 'top 52%',
          end: 'bottom 48%',
          onEnter: () => setActiveChapter(idx),
          onEnterBack: () => setActiveChapter(idx),
        });
      });

      if (!prefersReducedMotion() && window.innerWidth >= 768) {
        gsap.utils.toArray<HTMLElement>('.home-reveal').forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0.85, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 96%',
                once: true,
              },
            },
          );
        });
      }
      ScrollTrigger.refresh();
    }, container);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateMetrics) : null;
    resizeObserver?.observe(container);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateMetrics, { passive: true });
    updateMetrics();

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateMetrics);
      ctx.revert();
    };
  }, []);

  return (
    <PageShell>
      {/* Balanced full-bleed 3D Earth & ASTERION station */}
      <div className="fixed top-16 inset-x-0 h-[calc(100lvh-4rem)] min-h-[calc(100svh-4rem)] z-0 pointer-events-none transform-gpu">
        <HomeScene scrollProgressRef={scrollProgressRef} />
        {/* Soft edge contrast scrims so white editorial text stays crisp while 3D Earth & station shine */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#04060A]/44 via-transparent to-[#04060A]/48 lg:hidden"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#04060A]/58 via-transparent to-[#04060A]/25"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#04060A]/55 to-transparent"
        />
      </div>

      {/* Discreet vertical chapter index rail */}
      <nav
        aria-label="Home chapters"
        className="hidden xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-20 flex-col items-end gap-3"
      >
        {CHAPTERS.map((ch, idx) => {
          const isActive = idx === activeChapter;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => jumpToChapter(ch.id)}
              aria-label={`Jump to ${ch.label}`}
              aria-current={isActive ? 'true' : undefined}
              className="group flex items-center gap-2.5 cursor-pointer py-0.5"
            >
              <span
                className={`font-mono text-[9px] tracking-[0.14em] uppercase transition-opacity ${TEXT_LEGIBILITY} ${
                  isActive
                    ? 'text-[#EEF3F8] opacity-100'
                    : 'text-[#BBD4EC]/70 opacity-0 group-hover:opacity-100'
                }`}
              >
                {ch.num} {ch.label}
              </span>
              <span
                className={`block transition-all ${
                  isActive
                    ? 'w-5 h-[2px] bg-[#5B9BD5]'
                    : 'w-2 h-[1px] bg-[#BBD4EC]/38 group-hover:w-3.5 group-hover:bg-[#EEF3F8]'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Balanced 6-chapter frameless editorial scroll */}
      <div ref={scrollContainerRef} className="relative z-10">
        {/* 01: Opening Hero */}
        <section
          id="ch-01"
          className="min-h-[calc(100svh-4rem)] max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-16 py-6 sm:py-10 lg:py-10 flex flex-col justify-between"
        >
          {/* Desktop Top-right Orbital Coordinates */}
          <div className="hidden lg:flex justify-end pt-2 xl:mr-8">
            <div className={`text-right space-y-1.5 border-r border-[#BBD4EC]/30 pr-5 font-mono text-[11px] tracking-[0.14em] tabular-nums ${TEXT_LEGIBILITY}`}>
              <div className="text-[#EEF3F8]">ALT 420.4 KM</div>
              <div className="text-[#BBD4EC]/82">INC 51.6° · LEO</div>
              <div className="text-[#BBD4EC]/62">VEL 7.66 KM/S</div>
            </div>
          </div>

          {/* Main Hero Block: vertically centered on desktop alongside 3D station; top-to-bottom balanced on mobile */}
          <div className="flex-1 flex flex-col justify-between lg:justify-center py-2 lg:py-8">
            <div className={`max-w-lg ${TEXT_LEGIBILITY}`}>
              <p className="font-mono text-[10.5px] sm:text-[11px] tracking-[0.22em] text-[#5B9BD5] uppercase">
                01 / Orbital Habitat · Low Earth Orbit
              </p>
              <h1 className="mt-2.5 font-display text-[clamp(3.3rem,10vw,8.4rem)] leading-[0.84] tracking-[0.05em] text-[#EEF3F8]">
                ASTERION
              </h1>
              <p className="mt-3 sm:mt-5 max-w-md text-[13px] sm:text-[15px] text-[#EEF3F8]/88 leading-relaxed">
                A modular research station suspended 420 km above Earth — built for continuous microgravity science, living ecosystems, and deep-space staging.
              </p>

              {/* Desktop CTAs anchored directly below copy */}
              <div className="hidden lg:flex flex-wrap items-center gap-6 mt-8">
                <Link
                  to="/station"
                  className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#5B9BD5] hover:bg-[#74ADE2] text-[#04060A] font-medium text-sm tracking-[0.04em] transition-colors whitespace-nowrap [text-shadow:none]"
                >
                  <span>Enter 3D Station</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/life-in-orbit"
                  className="text-sm text-[#EEF3F8] border-b border-[#BBD4EC]/55 pb-1 hover:text-[#BBD4EC] hover:border-[#5B9BD5] transition-colors whitespace-nowrap"
                >
                  Step Inside Habitat
                </Link>
              </div>
            </div>

            {/* Mobile & Tablet Bottom CTAs + Scroll */}
            <div className="flex lg:hidden flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6 pt-6">
              <div className="flex flex-wrap items-center gap-6">
                <Link
                  to="/station"
                  className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#5B9BD5] hover:bg-[#74ADE2] text-[#04060A] font-medium text-sm tracking-[0.04em] transition-colors whitespace-nowrap"
                >
                  <span>Enter 3D Station</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/life-in-orbit"
                  className={`text-sm text-[#EEF3F8] border-b border-[#BBD4EC]/55 pb-1 hover:text-[#BBD4EC] hover:border-[#5B9BD5] transition-colors whitespace-nowrap ${TEXT_LEGIBILITY}`}
                >
                  Step Inside Habitat
                </Link>
              </div>

              <div className={`flex items-center gap-8 ${TEXT_LEGIBILITY}`}>
                <dl className="hidden md:flex items-center gap-8 font-mono text-[11px] tabular-nums">
                  <div>
                    <dt className="text-[#BBD4EC]/62 text-[10px]">ORBIT</dt>
                    <dd className="text-[#EEF3F8] mt-0.5">92.8 min</dd>
                  </div>
                  <div>
                    <dt className="text-[#BBD4EC]/62 text-[10px]">CREW</dt>
                    <dd className="text-[#EEF3F8] mt-0.5">06 Active</dd>
                  </div>
                  <div>
                    <dt className="text-[#BBD4EC]/62 text-[10px]">SOLAR</dt>
                    <dd className="text-[#EEF3F8] mt-0.5">148 kW</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => jumpToChapter('ch-02')}
                  className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] text-[#EEF3F8]/78 hover:text-[#5B9BD5] transition-colors cursor-pointer"
                >
                  <ChevronDown className="w-3.5 h-3.5 text-[#5B9BD5]" />
                  <span>Scroll</span>
                </button>
              </div>
            </div>
          </div>

          {/* Desktop Bottom Baseline: Orbital Telemetry & Scroll Cue */}
          <div className={`hidden lg:flex items-center justify-between gap-8 pt-4 xl:pr-10 border-t border-[#BBD4EC]/14 ${TEXT_LEGIBILITY}`}>
            <dl className="flex items-center gap-10 font-mono text-[11px] tabular-nums">
              <div>
                <dt className="text-[#BBD4EC]/62 text-[10px]">ORBIT</dt>
                <dd className="text-[#EEF3F8] mt-0.5">92.8 min</dd>
              </div>
              <div>
                <dt className="text-[#BBD4EC]/62 text-[10px]">CREW</dt>
                <dd className="text-[#EEF3F8] mt-0.5">06 Active</dd>
              </div>
              <div>
                <dt className="text-[#BBD4EC]/62 text-[10px]">SOLAR</dt>
                <dd className="text-[#EEF3F8] mt-0.5">148 kW</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => jumpToChapter('ch-02')}
              className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] text-[#EEF3F8]/78 hover:text-[#5B9BD5] transition-colors cursor-pointer"
            >
              <ChevronDown className="w-3.5 h-3.5 text-[#5B9BD5]" />
              <span>Scroll</span>
            </button>
          </div>
        </section>

        {/* 02: Orbital Telemetry — Balanced Left Rail */}
        <section
          id="ch-02"
          className="min-h-[90svh] max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-16 py-16 sm:py-24 flex items-end lg:items-center"
        >
          <div className={`home-reveal w-full max-w-[21rem] border-l border-[#5B9BD5]/65 pl-6 space-y-6 ${TEXT_LEGIBILITY}`}>
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] text-[#5B9BD5] uppercase">
                <Orbit className="w-3.5 h-3.5" />
                <span>02 / Orbital Telemetry</span>
              </div>
              <h2 className="font-display text-4xl sm:text-5xl text-[#EEF3F8] leading-[0.9]">
                Built Beyond the Horizon
              </h2>
              <p className="text-sm text-[#EEF3F8]/78 leading-relaxed">
                Sixteen sunrises every day — harvesting unfiltered solar power while a rotating centrifuge ring advances microgravity research.
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[#BBD4EC]/22 pt-5 tabular-nums">
              {[
                { value: '420', unit: 'KM', label: 'Altitude' },
                { value: '7.66', unit: 'KM/S', label: 'Velocity' },
                { value: '148', unit: 'KW', label: 'Solar Power' },
                { value: '96.4', unit: '%', label: 'Water Loop' },
              ].map((stat) => (
                <div key={stat.label}>
                  <dd className="flex items-baseline gap-1">
                    <span className="font-display text-4xl text-[#EEF3F8] leading-none">
                      {stat.value}
                    </span>
                    <span className="font-mono text-[10px] text-[#5B9BD5]">{stat.unit}</span>
                  </dd>
                  <dt className="mt-1 font-mono text-[9.5px] tracking-[0.1em] text-[#BBD4EC]/68 uppercase">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 03: Core Modules — Balanced Right Rail */}
        <section
          id="ch-03"
          className="min-h-[90svh] max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-16 xl:pr-28 py-16 sm:py-24 flex items-end lg:items-center justify-start lg:justify-end"
        >
          <div className={`home-reveal w-full max-w-[22.5rem] space-y-5 ${TEXT_LEGIBILITY}`}>
            <div className="flex items-end justify-between gap-4 border-b border-[#BBD4EC]/25 pb-3.5">
              <div>
                <div className="flex items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] text-[#5B9BD5] uppercase">
                  <Layers className="w-3.5 h-3.5" />
                  <span>03 / Architecture</span>
                </div>
                <h2 className="mt-1 font-display text-4xl sm:text-5xl text-[#EEF3F8] leading-[0.9]">
                  Core Modules
                </h2>
              </div>
              <Link
                to="/station"
                className="font-mono text-[10px] tracking-[0.12em] text-[#BBD4EC] hover:text-[#EEF3F8] border-b border-[#5B9BD5] pb-0.5 whitespace-nowrap shrink-0 transition-colors"
              >
                Inspect 3D
              </Link>
            </div>

            <div className="divide-y divide-[#BBD4EC]/18">
              {featuredModules.map((mod) => (
                <Link
                  key={mod.id}
                  to="/station"
                  className="group py-3 flex items-start justify-between gap-4 first:pt-1 last:pb-1"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2.5 font-mono text-[9.5px] tracking-[0.12em]">
                      <span className="text-[#5B9BD5]">{mod.code}</span>
                      <span className="text-[#BBD4EC]/62 uppercase">{mod.category}</span>
                    </div>
                    <h3 className="font-display text-2xl text-[#EEF3F8] group-hover:text-[#BBD4EC] transition-colors leading-tight">
                      {mod.name}
                    </h3>
                    <p className="text-xs text-[#EEF3F8]/74 leading-snug line-clamp-1">
                      {mod.summary}
                    </p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#BBD4EC]/55 group-hover:text-[#5B9BD5] group-hover:translate-x-1 transition-all shrink-0 mt-4" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 04: Life in Orbit — Balanced Left Rail */}
        <section
          id="ch-04"
          className="min-h-[88svh] max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-16 py-16 sm:py-24 flex items-end lg:items-center"
        >
          <div className={`home-reveal w-full max-w-[21rem] border-l border-[#5B9BD5]/65 pl-6 space-y-5 ${TEXT_LEGIBILITY}`}>
            <p className="font-mono text-[10.5px] tracking-[0.18em] text-[#5B9BD5] uppercase">
              04 / Life in Orbit
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-[#EEF3F8] leading-[0.9]">
              Quiet Shelter Above the Storm
            </h2>
            <p className="text-sm text-[#EEF3F8]/80 leading-relaxed">
              Acoustic crew berths, circadian lighting, and closed-loop aeroponic bays sustain six-month expeditions inside the dual-wall hull.
            </p>

            <dl className="grid grid-cols-3 gap-4 border-y border-[#BBD4EC]/22 py-3.5 font-mono text-xs tabular-nums">
              <div>
                <dt className="text-[#BBD4EC]/62 text-[9.5px]">VOLUME</dt>
                <dd className="text-[#EEF3F8] mt-1">198 m³</dd>
              </div>
              <div>
                <dt className="text-[#BBD4EC]/62 text-[9.5px]">CABIN</dt>
                <dd className="text-[#EEF3F8] mt-1">21.4 °C</dd>
              </div>
              <div>
                <dt className="text-[#BBD4EC]/62 text-[9.5px]">NOISE</dt>
                <dd className="text-[#EEF3F8] mt-1">48 dBA</dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-5 pt-1">
              <Link
                to="/life-in-orbit"
                className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] text-[#EEF3F8] border-b border-[#5B9BD5] pb-1 hover:text-[#BBD4EC] transition-colors"
              >
                <span>Walk the Interior</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#5B9BD5]" />
              </Link>
              <Link
                to="/explore-earth"
                className="inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.14em] text-[#BBD4EC]/80 hover:text-[#EEF3F8] transition-colors"
              >
                <Compass className="w-3.5 h-3.5 text-[#5B9BD5]" />
                <span>Earth Globe</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 05: Active & Upcoming Missions — Crisp Bottom Strip */}
        <section
          id="ch-05"
          className="min-h-[82svh] max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 xl:pr-28 py-20 flex flex-col justify-end"
        >
          <div className={`home-reveal space-y-6 ${TEXT_LEGIBILITY}`}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[10.5px] tracking-[0.18em] text-[#5B9BD5] uppercase">
                  05 / Flight Manifest
                </p>
                <h2 className="mt-1 font-display text-4xl sm:text-5xl text-[#EEF3F8] leading-[0.9]">
                  Active &amp; Upcoming Missions
                </h2>
              </div>
              <Link
                to="/missions"
                className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] text-[#BBD4EC] border-b border-[#BBD4EC]/40 pb-1 hover:border-[#5B9BD5] hover:text-[#EEF3F8] transition-colors self-start sm:self-end"
              >
                <span>Full Manifest</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#5B9BD5]" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-9">
              {FEATURED_MISSIONS.map((mission) => (
                <Link
                  key={mission.slug}
                  to={`/missions/${mission.slug}`}
                  className="group border-t border-[#BBD4EC]/28 hover:border-[#5B9BD5] transition-colors pt-4 flex flex-col justify-between gap-3.5"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.12em]">
                      <span className="text-[#BBD4EC]/65">{mission.code}</span>
                      <span
                        className={
                          mission.phase === 'Active' ? 'text-[#5B9BD5]' : 'text-[#BBD4EC]/80'
                        }
                      >
                        {mission.phase.toUpperCase()}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl text-[#EEF3F8] group-hover:text-[#BBD4EC] transition-colors leading-tight">
                      {mission.title}
                    </h3>
                    <p className="text-xs text-[#EEF3F8]/74 leading-relaxed line-clamp-2">
                      {mission.summary}
                    </p>
                  </div>
                  <div className="flex items-center justify-between font-mono text-[10.5px] text-[#BBD4EC]/65 tabular-nums">
                    <span>{mission.launchDate}</span>
                    <span className="inline-flex items-center gap-1 text-[#EEF3F8]/88 group-hover:text-[#5B9BD5] transition-colors">
                      {mission.duration}
                      <ArrowRight className="w-3 h-3 text-[#5B9BD5] group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 06: Flight Hardware Switcher + Closing CTA */}
        <section
          id="ch-06"
          className="min-h-[76svh] max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 xl:pr-28 py-20 pb-24 flex flex-col justify-end gap-14"
        >
          <div className={`home-reveal border-t border-[#BBD4EC]/22 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end ${TEXT_LEGIBILITY}`}>
            <div className="lg:col-span-6 space-y-4">
              <p className="font-mono text-[10.5px] tracking-[0.18em] text-[#5B9BD5] uppercase">
                06 / Flight Hardware
              </p>
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Spacecraft systems">
                {TECH_SYSTEMS.map((sys, idx) => (
                  <button
                    key={sys.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeTechIndex}
                    onClick={() => setActiveTechIndex(idx)}
                    className={`px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] border transition-colors cursor-pointer ${
                      idx === activeTechIndex
                        ? 'bg-[#5B9BD5] border-[#5B9BD5] text-[#04060A] font-bold [text-shadow:none]'
                        : 'border-[#BBD4EC]/30 text-[#EEF3F8]/80 hover:border-[#EEF3F8]'
                    }`}
                  >
                    {sys.category}
                  </button>
                ))}
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-3xl sm:text-4xl text-[#EEF3F8] leading-tight">
                  {activeTech.name}
                </h2>
                <p className="text-sm text-[#EEF3F8]/78 max-w-md leading-relaxed">
                  {activeTech.tagline}
                </p>
                <div className="flex flex-wrap gap-x-7 gap-y-2 pt-1 font-mono text-[11px] tabular-nums">
                  {activeTech.specs.slice(0, 2).map((sp) => (
                    <div key={sp.label}>
                      <span className="text-[#BBD4EC]/62 uppercase">{sp.label}: </span>
                      <span className="text-[#EEF3F8]">{sp.value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <Link
                to="/technology"
                className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] text-[#BBD4EC] hover:text-[#EEF3F8] border-b border-[#5B9BD5] pb-0.5 transition-colors"
              >
                <span>Open Exploded 3D Model</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="lg:col-span-6 lg:text-right space-y-4">
              <h2 className="font-display text-[clamp(2.6rem,5vw,4.2rem)] leading-[0.88] text-[#EEF3F8]">
                Every Orbit Starts Inside
              </h2>
              <div className="flex flex-wrap lg:justify-end items-center gap-5 font-mono text-[11px] tracking-[0.14em] uppercase text-[#BBD4EC]/82">
                <Link to="/explore-earth" className="hover:text-[#EEF3F8] transition-colors">
                  Earth
                </Link>
                <Link to="/gallery" className="hover:text-[#EEF3F8] transition-colors">
                  Gallery
                </Link>
                <Link to="/about" className="hover:text-[#EEF3F8] transition-colors">
                  About
                </Link>
                <Link
                  to="/station"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#5B9BD5] hover:bg-[#74ADE2] text-[#04060A] font-sans font-medium normal-case text-sm tracking-[0.03em] transition-colors whitespace-nowrap [text-shadow:none]"
                >
                  <span>Open 3D Station</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <SiteFooter />
      </div>
    </PageShell>
  );
}
