import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, ChevronDown, Compass, Layers, Orbit } from 'lucide-react';
import { HomeScene } from '@/src/components/scenes/HomeScene';
import { PageShell } from '@/src/components/PageShell';
import { SiteFooter } from '@/src/components/SiteFooter';
import { MISSIONS, STATION_MODULES, TECH_SYSTEMS } from '@/src/data/asterionData';
import { prefersReducedMotion } from '@/src/lib/webgl';

gsap.registerPlugin(ScrollTrigger);

const FEATURED_MODULE_IDS = ['core-habitat', 'science-lab', 'cupola', 'solar-port'];
const FEATURED_MISSIONS = [MISSIONS[2], MISSIONS[3], MISSIONS[4]];

const CHAPTERS = [
  { id: 'ch-01', num: '01', label: 'Start' },
  { id: 'ch-02', num: '02', label: 'How It Works' },
  { id: 'ch-03', num: '03', label: 'Rooms' },
  { id: 'ch-04', num: '04', label: 'Daily Life' },
  { id: 'ch-05', num: '05', label: 'Trips' },
  { id: 'ch-06', num: '06', label: 'Full Guide' },
];

const SITE_GUIDE = [
  {
    num: '01',
    title: '3D Space Station',
    action: 'Spin & inspect 8 parts',
    summary: 'Rotate the full station in 3D and click any living pod, solar wing, or science lab to see what it does.',
    to: '/station',
  },
  {
    num: '02',
    title: 'Life in Orbit',
    action: 'Walk inside the cabin',
    summary: 'Explore the 3D hallway where astronauts sleep, grow fresh vegetables, steer the ship, and look at Earth.',
    to: '/life-in-orbit',
  },
  {
    num: '03',
    title: 'Space Missions',
    action: 'See 6 flight trips',
    summary: 'View past launches, the active crew mission running right now, and upcoming trips toward the Moon.',
    to: '/missions',
  },
  {
    num: '04',
    title: '3D Machines',
    action: 'Take hardware apart',
    summary: 'Use a slider to spread apart 4 real space machines: electric engines, solar wings, robot arm, and crew taxi.',
    to: '/technology',
  },
  {
    num: '05',
    title: 'Explore Earth',
    action: 'Spin the 3D globe',
    summary: 'Rotate a live day-and-night Earth, search any country on the planet, and check 7 ground antenna hubs.',
    to: '/explore-earth',
  },
  {
    num: '06',
    title: 'Photo Gallery',
    action: '12 orbital plates',
    summary: 'Browse full-screen photographs of spacewalks, indoor plant labs, Earth horizons, and rocket engines.',
    to: '/gallery',
  },
  {
    num: '07',
    title: 'Story & Plan',
    action: '2021 to 2028',
    summary: 'Read why ASTERION was built, how it keeps astronauts healthy, and what comes next through 2028.',
    to: '/about',
  },
  {
    num: '08',
    title: 'Live Mission',
    action: 'Happening right now',
    summary: 'Follow Aurelia III—the active 210-day crew mission upgrading solar cables and testing 10 Gbps space lasers.',
    to: '/missions/aurelia-iii',
  },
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
      {/* Full-bleed 3D Earth & ASTERION station background */}
      <div className="fixed top-16 inset-x-0 h-[calc(100lvh-4rem)] min-h-[calc(100svh-4rem)] z-0 pointer-events-none transform-gpu">
        <HomeScene scrollProgressRef={scrollProgressRef} />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#04060A]/44 via-transparent to-[#04060A]/48 lg:hidden"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#04060A]/62 via-transparent to-[#04060A]/25"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#04060A]/58 to-transparent"
        />
      </div>

      {/* Vertical chapter index rail */}
      <nav
        aria-label="Page sections"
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
                    : 'text-[#BBD4EC]/75 opacity-0 group-hover:opacity-100'
                }`}
              >
                {ch.num} · {ch.label}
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

      {/* Main editorial scroll */}
      <div ref={scrollContainerRef} className="relative z-10">
        {/* 01: Opening Hero — Plain-English Explanation */}
        <section
          id="ch-01"
          className="min-h-[calc(100svh-4rem)] max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-16 py-6 sm:py-10 flex flex-col justify-between"
        >
          {/* Desktop Top-right Plain-English Orbit Facts */}
          <div className="hidden lg:flex justify-end pt-2 xl:mr-8">
            <div className={`text-right space-y-1.5 border-r border-[#BBD4EC]/25 pr-5 font-mono text-[11px] tracking-[0.12em] tabular-nums ${TEXT_LEGIBILITY}`}>
              <div className="text-[#EEF3F8]">420 KM ABOVE EARTH</div>
              <div className="text-[#BBD4EC]/85">93 MIN PER ORBIT</div>
              <div className="text-[#BBD4EC]/68">27,600 KM/H SPEED</div>
            </div>
          </div>

          {/* Center Hero Copy */}
          <div className="flex-1 flex flex-col justify-between lg:justify-center py-2 lg:py-8">
            <div className={`max-w-lg ${TEXT_LEGIBILITY}`}>
              <p className="font-mono text-[11px] tracking-[0.14em] text-[#5B9BD5]">
                01. Space Station Overview · 420 km Above Earth
              </p>
              <h1 className="mt-2.5 font-display text-[clamp(3.3rem,10vw,8.4rem)] leading-[0.84] tracking-[0.05em] text-[#EEF3F8] text-balance">
                ASTERION
              </h1>
              <p className="mt-3 sm:mt-5 max-w-md text-[14px] sm:text-[16px] text-[#EEF3F8]/92 leading-relaxed">
                A solar-powered research home floating in space—where 6 astronauts live, grow fresh food, and test tomorrow’s spacecraft.
              </p>

              {/* Desktop Actions */}
              <div className="hidden lg:flex flex-wrap items-center gap-6 mt-8">
                <Link
                  to="/station"
                  className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#5B9BD5] hover:bg-[#74ADE2] text-[#04060A] font-medium text-sm tracking-[0.03em] transition-colors whitespace-nowrap [text-shadow:none]"
                >
                  <span>Explore 3D Station</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => jumpToChapter('site-guide')}
                  className="text-sm text-[#EEF3F8] border-b border-[#BBD4EC]/55 pb-1 hover:text-[#BBD4EC] hover:border-[#5B9BD5] transition-colors whitespace-nowrap cursor-pointer"
                >
                  See Full Website Guide
                </button>
              </div>
            </div>

            {/* Mobile & Tablet Bottom CTAs + Scroll */}
            <div className="flex lg:hidden flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6 pt-6">
              <div className="flex flex-wrap items-center gap-5">
                <Link
                  to="/station"
                  className="inline-flex items-center gap-2.5 px-5 py-3 bg-[#5B9BD5] hover:bg-[#74ADE2] text-[#04060A] font-medium text-sm tracking-[0.03em] transition-colors whitespace-nowrap"
                >
                  <span>Explore 3D Station</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => jumpToChapter('site-guide')}
                  className={`text-sm text-[#EEF3F8] border-b border-[#BBD4EC]/55 pb-1 hover:text-[#BBD4EC] hover:border-[#5B9BD5] transition-colors whitespace-nowrap cursor-pointer ${TEXT_LEGIBILITY}`}
                >
                  Full Guide
                </button>
              </div>

              <div className={`flex items-center gap-8 ${TEXT_LEGIBILITY}`}>
                <dl className="hidden md:flex items-center gap-8 font-mono text-[11px] tabular-nums">
                  <div>
                    <dt className="text-[#BBD4EC]/68 text-[10px]">ONE TRIP AROUND EARTH</dt>
                    <dd className="text-[#EEF3F8] mt-0.5">93 min</dd>
                  </div>
                  <div>
                    <dt className="text-[#BBD4EC]/68 text-[10px]">CREW ON BOARD</dt>
                    <dd className="text-[#EEF3F8] mt-0.5">6 Astronauts</dd>
                  </div>
                  <div>
                    <dt className="text-[#BBD4EC]/68 text-[10px]">POWER SOURCE</dt>
                    <dd className="text-[#EEF3F8] mt-0.5">100% Solar</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => jumpToChapter('ch-02')}
                  className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-[#EEF3F8]/82 hover:text-[#5B9BD5] transition-colors cursor-pointer"
                >
                  <ChevronDown className="w-3.5 h-3.5 text-[#5B9BD5]" />
                  <span>Scroll to learn</span>
                </button>
              </div>
            </div>
          </div>

          {/* Desktop Bottom Baseline: Simple Everyday Facts */}
          <div className={`hidden lg:flex items-center justify-between gap-8 pt-4 xl:pr-10 border-t border-[#BBD4EC]/14 ${TEXT_LEGIBILITY}`}>
            <dl className="flex items-center gap-10 font-mono text-[11px] tabular-nums">
              <div>
                <dt className="text-[#BBD4EC]/68 text-[10px]">ONE TRIP AROUND EARTH</dt>
                <dd className="text-[#EEF3F8] mt-0.5">93 min (16 sunrises/day)</dd>
              </div>
              <div>
                <dt className="text-[#BBD4EC]/68 text-[10px]">CREW ON BOARD</dt>
                <dd className="text-[#EEF3F8] mt-0.5">6 Astronauts</dd>
              </div>
              <div>
                <dt className="text-[#BBD4EC]/68 text-[10px]">ENERGY</dt>
                <dd className="text-[#EEF3F8] mt-0.5">100% Solar (148 kW)</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => jumpToChapter('ch-02')}
              className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-[#EEF3F8]/82 hover:text-[#5B9BD5] transition-colors cursor-pointer"
            >
              <ChevronDown className="w-3.5 h-3.5 text-[#5B9BD5]" />
              <span>Scroll to explore</span>
            </button>
          </div>
        </section>

        {/* 02: How It Works in Orbit */}
        <section
          id="ch-02"
          className="min-h-[88svh] max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-16 py-16 sm:py-24 flex items-end lg:items-center"
        >
          <div className={`home-reveal w-full max-w-[23rem] border-t border-[#5B9BD5]/55 pt-5 space-y-6 ${TEXT_LEGIBILITY}`}>
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[#5B9BD5]">
                <Orbit className="w-3.5 h-3.5" aria-hidden="true" />
                <span>02. How It Works</span>
              </div>
              <h2 className="font-display text-4xl sm:text-5xl text-[#EEF3F8] leading-[0.92] text-balance">
                A Living Home Above the Clouds
              </h2>
              <p className="text-sm text-[#EEF3F8]/82 leading-relaxed">
                Circling Earth 16 times every day, ASTERION runs on pure sunlight, cleans and reuses nearly all its water, and keeps normal Earth air inside for crew and plants.
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[#BBD4EC]/22 pt-5 tabular-nums">
              {[
                { value: '420', unit: 'KM', label: 'Height Above Earth' },
                { value: '16', unit: '/DAY', label: 'Sunrises Seen' },
                { value: '148', unit: 'KW', label: 'Solar Electricity' },
                { value: '96', unit: '%', label: 'Water Reused' },
              ].map((stat) => (
                <div key={stat.label}>
                  <dd className="flex items-baseline gap-1">
                    <span className="font-display text-4xl text-[#EEF3F8] leading-none">
                      {stat.value}
                    </span>
                    <span className="font-mono text-[10px] text-[#5B9BD5]">{stat.unit}</span>
                  </dd>
                  <dt className="mt-1 font-mono text-[10px] text-[#BBD4EC]/74">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 03: Station Rooms & Modules */}
        <section
          id="ch-03"
          className="min-h-[88svh] max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-16 xl:pr-28 py-16 sm:py-24 flex items-end lg:items-center justify-start lg:justify-end"
        >
          <div className={`home-reveal w-full max-w-[23.5rem] space-y-5 ${TEXT_LEGIBILITY}`}>
            <div className="flex items-end justify-between gap-4 border-b border-[#BBD4EC]/25 pb-3.5">
              <div>
                <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[#5B9BD5]">
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>03. Station Rooms</span>
                </div>
                <h2 className="mt-1 font-display text-4xl sm:text-5xl text-[#EEF3F8] leading-[0.92] text-balance">
                  What Each Part Does
                </h2>
              </div>
              <Link
                to="/station"
                className="font-mono text-[11px] text-[#BBD4EC] hover:text-[#EEF3F8] border-b border-[#5B9BD5] pb-0.5 whitespace-nowrap shrink-0 transition-colors"
              >
                Open 3D Model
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
                    <div className="flex items-center gap-2 font-mono text-[10px]">
                      <span className="text-[#5B9BD5]">{mod.code}</span>
                      <span aria-hidden="true" className="text-[#BBD4EC]/40">·</span>
                      <span className="text-[#BBD4EC]/75">{mod.category}</span>
                    </div>
                    <h3 className="font-display text-2xl text-[#EEF3F8] group-hover:text-[#BBD4EC] transition-colors leading-tight">
                      {mod.name}
                    </h3>
                    <p className="text-xs text-[#EEF3F8]/78 leading-snug line-clamp-2">
                      {mod.summary}
                    </p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#BBD4EC]/60 group-hover:text-[#5B9BD5] group-hover:translate-x-1 transition-all shrink-0 mt-4" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 04: Daily Life & Earth View */}
        <section
          id="ch-04"
          className="min-h-[86svh] max-w-[1440px] mx-auto px-5 sm:px-12 lg:px-16 py-16 sm:py-24 flex items-end lg:items-center"
        >
          <div className={`home-reveal w-full max-w-[23rem] border-t border-[#5B9BD5]/55 pt-5 space-y-5 ${TEXT_LEGIBILITY}`}>
            <p className="font-mono text-[11px] tracking-[0.14em] text-[#5B9BD5]">
              04. Daily Life Inside
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-[#EEF3F8] leading-[0.92] text-balance">
              Built Like a Quiet Home
            </h2>
            <p className="text-sm text-[#EEF3F8]/82 leading-relaxed">
              Inside, astronauts have private sleep pods, warm day-to-night lighting, an indoor vegetable garden, and a giant glass dome looking straight down at Earth.
            </p>

            <dl className="grid grid-cols-3 gap-4 border-y border-[#BBD4EC]/22 py-3.5 font-mono text-xs tabular-nums">
              <div>
                <dt className="text-[#BBD4EC]/70 text-[10px]">SPACE</dt>
                <dd className="text-[#EEF3F8] mt-1">198 m³</dd>
              </div>
              <div>
                <dt className="text-[#BBD4EC]/70 text-[10px]">ROOM TEMP</dt>
                <dd className="text-[#EEF3F8] mt-1">21.4 °C</dd>
              </div>
              <div>
                <dt className="text-[#BBD4EC]/70 text-[10px]">SOUND</dt>
                <dd className="text-[#EEF3F8] mt-1">Quiet 48 dB</dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-5 pt-1">
              <Link
                to="/life-in-orbit"
                className="inline-flex items-center gap-2 font-mono text-xs text-[#EEF3F8] border-b border-[#5B9BD5] pb-1 hover:text-[#BBD4EC] transition-colors"
              >
                <span>Walk Inside 3D Cabin</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#5B9BD5]" />
              </Link>
              <Link
                to="/explore-earth"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[#BBD4EC]/85 hover:text-[#EEF3F8] transition-colors"
              >
                <Compass className="w-3.5 h-3.5 text-[#5B9BD5]" />
                <span>Spin 3D Earth</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 05: Space Trips & Missions */}
        <section
          id="ch-05"
          className="min-h-[82svh] max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 xl:pr-28 py-20 flex flex-col justify-end"
        >
          <div className={`home-reveal space-y-6 ${TEXT_LEGIBILITY}`}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] tracking-[0.14em] text-[#5B9BD5]">
                  05. Space Trips
                </p>
                <h2 className="mt-1 font-display text-4xl sm:text-5xl text-[#EEF3F8] leading-[0.92] text-balance">
                  Live &amp; Upcoming Missions
                </h2>
              </div>
              <Link
                to="/missions"
                className="inline-flex items-center gap-2 font-mono text-xs text-[#BBD4EC] border-b border-[#BBD4EC]/40 pb-1 hover:border-[#5B9BD5] hover:text-[#EEF3F8] transition-colors self-start sm:self-end"
              >
                <span>See All 6 Missions</span>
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
                    <div className="flex items-center justify-between font-mono text-[10.5px]">
                      <span className="text-[#BBD4EC]/72">{mission.code}</span>
                      <span
                        className={
                          mission.phase === 'Active' ? 'text-[#5B9BD5]' : 'text-[#BBD4EC]/80'
                        }
                      >
                        {mission.phase === 'Active' ? 'Happening Now' : 'Planned'}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl text-[#EEF3F8] group-hover:text-[#BBD4EC] transition-colors leading-tight">
                      {mission.title}
                    </h3>
                    <p className="text-xs text-[#EEF3F8]/78 leading-relaxed line-clamp-2">
                      {mission.summary}
                    </p>
                  </div>
                  <div className="flex items-center justify-between font-mono text-[10.5px] text-[#BBD4EC]/70 tabular-nums">
                    <span>{mission.launchDate}</span>
                    <span className="inline-flex items-center gap-1 text-[#EEF3F8]/90 group-hover:text-[#5B9BD5] transition-colors">
                      {mission.duration}
                      <ArrowRight className="w-3 h-3 text-[#5B9BD5] group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 06: Interactive Hardware Switcher + Complete Website Guide */}
        <section
          id="ch-06"
          className="max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 xl:pr-28 pt-20 pb-20 space-y-16"
        >
          {/* Key Machines Switcher */}
          <div className={`home-reveal border-t border-[#BBD4EC]/22 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end ${TEXT_LEGIBILITY}`}>
            <div className="lg:col-span-6 space-y-4">
              <p className="font-mono text-[11px] tracking-[0.14em] text-[#5B9BD5]">
                06. Space Machines
              </p>
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Spacecraft systems">
                {TECH_SYSTEMS.map((sys, idx) => (
                  <button
                    key={sys.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeTechIndex}
                    onClick={() => setActiveTechIndex(idx)}
                    className={`px-3 py-1.5 font-mono text-[10.5px] border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      idx === activeTechIndex
                        ? 'bg-[#5B9BD5] border-[#5B9BD5] text-[#04060A] font-bold [text-shadow:none]'
                        : 'border-[#BBD4EC]/30 text-[#EEF3F8]/82 hover:border-[#EEF3F8]'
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
                <p className="text-sm text-[#EEF3F8]/82 max-w-md leading-relaxed">
                  {activeTech.tagline}
                </p>
                <div className="flex flex-wrap gap-x-7 gap-y-2 pt-1 font-mono text-[11px] tabular-nums">
                  {activeTech.specs.slice(0, 2).map((sp) => (
                    <div key={sp.label}>
                      <span className="text-[#BBD4EC]/68">{sp.label}: </span>
                      <span className="text-[#EEF3F8]">{sp.value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <Link
                to="/technology"
                className="inline-flex items-center gap-2 font-mono text-xs text-[#BBD4EC] hover:text-[#EEF3F8] border-b border-[#5B9BD5] pb-0.5 transition-colors"
              >
                <span>Take Apart in 3D</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="lg:col-span-6 lg:text-right space-y-4">
              <h2 className="font-display text-[clamp(2.6rem,5vw,4.2rem)] leading-[0.88] text-[#EEF3F8] text-balance">
                Ready to Look Around?
              </h2>
              <p className="text-sm text-[#EEF3F8]/78 lg:ml-auto max-w-md leading-relaxed">
                Jump straight into the interactive 3D space station, or browse the complete guide below to see every part of this website.
              </p>
              <div className="flex flex-wrap lg:justify-end items-center gap-4">
                <Link
                  to="/station"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#5B9BD5] hover:bg-[#74ADE2] text-[#04060A] font-medium text-sm tracking-[0.03em] transition-colors whitespace-nowrap [text-shadow:none]"
                >
                  <span>Open 3D Station</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Complete Website Guide — Easy Overview of Every Page */}
          <div id="site-guide" className="bg-[#04060A]/86 border border-[#BBD4EC]/16 p-6 sm:p-10 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#BBD4EC]/14 pb-6">
              <div className="space-y-2 max-w-2xl">
                <p className="font-mono text-[11px] tracking-[0.14em] text-[#5B9BD5]">
                  Complete Website Guide
                </p>
                <h2 className="font-display text-3xl sm:text-5xl text-[#EEF3F8] leading-[0.92] text-balance">
                  Everything You Can Explore Here
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#EEF3F8]/72 max-w-md leading-relaxed">
                New to ASTERION? Pick any section below to explore the space station, crew life, Earth globe, and space missions in plain, simple detail.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {SITE_GUIDE.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group bg-[#080E18] border border-[#BBD4EC]/14 hover:border-[#5B9BD5] p-5 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-mono text-[10.5px]">
                      <span className="text-[#5B9BD5] tabular-nums">{item.num}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#6F8299] group-hover:text-[#5B9BD5] transition-colors" />
                    </div>
                    <h3 className="font-display text-2xl text-[#EEF3F8] group-hover:text-[#BBD4EC] transition-colors leading-tight">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#EEF3F8]/72 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#BBD4EC]/10 font-mono text-[11px] text-[#BBD4EC] group-hover:text-[#5B9BD5] transition-colors">
                    {item.action}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <SiteFooter />
      </div>
    </PageShell>
  );
}
