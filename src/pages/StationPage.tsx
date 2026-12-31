import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Eye,
  EyeOff,
  Info,
  Pause,
  Play,
  RotateCcw,
  Sun,
  X,
  ZoomIn,
} from 'lucide-react';
import { STATION_MODULES } from '@/src/data/asterionData';
import { StationScene } from '@/src/components/scenes/StationScene';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { PageShell } from '@/src/components/PageShell';
import { SiteFooter } from '@/src/components/SiteFooter';

const SYSTEM_PILLARS = [
  {
    index: '01',
    title: 'Smart Auto-Docking',
    body: 'Laser sensors gently guide arriving astronaut taxis and cargo ships into the front door without shaking experiments inside.',
  },
  {
    index: '02',
    title: 'Spinning Gravity Ring',
    body: 'A rotating ring section at the back creates gentle artificial gravity for biology studies right next to the zero-gravity labs.',
  },
  {
    index: '03',
    title: 'Self-Sustaining Power & Water',
    body: 'Giant solar wings generate 148 kW of clean electricity while plant bays and filters clean and reuse 96% of all water.',
  },
];

export function StationPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [specsOpen, setSpecsOpen] = useState<boolean>(false);
  const [hudVisible, setHudVisible] = useState<boolean>(true);
  const [solarTracking, setSolarTracking] = useState<boolean>(true);
  const [autoOrbit, setAutoOrbit] = useState<boolean>(true);
  const [zoomEnabled, setZoomEnabled] = useState<boolean>(false);
  const [resetSignal, setResetSignal] = useState<number>(0);
  const stageRef = useRef<HTMLElement>(null);

  const activeModule = selectedId
    ? STATION_MODULES.find((m) => m.id === selectedId) ?? null
    : null;

  const handleSelectModule = (id: string | null, scrollUp = false) => {
    setSelectedId(id);
    if (id) {
      setAutoOrbit(false);
      setHudVisible(true);
      setSpecsOpen(true);
      setZoomEnabled(true);
      if (scrollUp) {
        stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleReset = () => {
    setSelectedId(null);
    setSpecsOpen(false);
    setAutoOrbit(true);
    setZoomEnabled(false);
    setResetSignal((n) => n + 1);
  };

  return (
    <PageShell>
      {/* Full-bleed interactive 3D Station Hero Stage */}
      <section
        ref={stageRef}
        data-lenis-prevent={zoomEnabled ? '' : undefined}
        className="relative w-full h-[calc(100dvh-4rem)] min-h-[380px] sm:min-h-[560px] bg-[#04060A] overflow-hidden select-none border-b border-[#BBD4EC]/14"
      >
        <StationScene
          selectedModuleId={selectedId}
          onSelectModule={(id) => handleSelectModule(id, false)}
          resetSignal={resetSignal}
          solarTracking={solarTracking}
          autoOrbit={autoOrbit}
          zoomEnabled={zoomEnabled}
        />

        {/* Minimal corner heading */}
        {hudVisible && (
          <div className="pointer-events-none absolute top-4 left-4 sm:top-6 sm:left-10 z-10 max-w-[42vw] sm:max-w-none">
            <h1 className="font-display text-2xl sm:text-5xl text-[#EEF3F8] leading-none truncate">
              {activeModule ? activeModule.name : 'The Station'}
            </h1>
            <p className="font-mono text-[9.5px] sm:text-[11px] text-[#BBD4EC]/80 mt-1 tabular-nums truncate">
              {activeModule
                ? `${activeModule.code} · ${activeModule.category}`
                : 'Drag to spin · Click any part'}
            </p>
          </div>
        )}

        {/* Top-right compact controls */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-10 z-20 flex flex-wrap justify-end items-center gap-1 sm:gap-1.5">
          {hudVisible && (
            <>
              <button
                type="button"
                onClick={() => setZoomEnabled((v) => !v)}
                aria-label={zoomEnabled ? 'Disable 3D zoom' : 'Enable 3D zoom'}
                className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 bg-[#04060A]/86 border font-mono text-[11px] transition-colors ${
                  zoomEnabled
                    ? 'border-[#5B9BD5] text-[#BBD4EC]'
                    : 'border-[#BBD4EC]/18 text-[#EEF3F8]/75 hover:border-[#BBD4EC]/50'
                }`}
              >
                <ZoomIn className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                <span className="hidden sm:inline">{zoomEnabled ? 'Zoom On' : 'Zoom 3D'}</span>
              </button>
              <button
                type="button"
                onClick={() => setAutoOrbit((v) => !v)}
                aria-label={autoOrbit && !selectedId ? 'Pause orbit' : 'Resume orbit'}
                className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 bg-[#04060A]/86 border font-mono text-[11px] transition-colors ${
                  autoOrbit && !selectedId
                    ? 'border-[#5B9BD5] text-[#BBD4EC]'
                    : 'border-[#BBD4EC]/18 text-[#EEF3F8]/75 hover:border-[#BBD4EC]/50'
                }`}
              >
                {autoOrbit && !selectedId ? (
                  <Pause className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                ) : (
                  <Play className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                )}
                <span className="hidden sm:inline">Orbit</span>
              </button>
              <button
                type="button"
                onClick={() => setSolarTracking((v) => !v)}
                aria-label="Toggle solar tracking"
                className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 bg-[#04060A]/86 border font-mono text-[11px] transition-colors ${
                  solarTracking
                    ? 'border-[#5B9BD5] text-[#BBD4EC]'
                    : 'border-[#BBD4EC]/18 text-[#6F8299]'
                }`}
              >
                <Sun className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                <span className="hidden sm:inline">Solar</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset camera"
                className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 bg-[#04060A]/86 border border-[#BBD4EC]/18 font-mono text-[11px] text-[#EEF3F8]/80 hover:border-[#BBD4EC] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setHudVisible((v) => !v)}
            aria-label={hudVisible ? 'Hide UI' : 'Show UI'}
            className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 bg-[#04060A]/86 border border-[#BBD4EC]/22 font-mono text-[11px] text-[#EEF3F8] hover:border-[#5B9BD5] hover:text-[#BBD4EC] transition-colors"
          >
            {hudVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{hudVisible ? 'Hide UI' : 'Show UI'}</span>
          </button>
        </div>

        {/* Optional compact Specs Drawer (slim bar on mobile so 3D view stays clear) */}
        {hudVisible && specsOpen && activeModule && (
          <aside className="absolute bottom-[78px] left-3 right-3 sm:bottom-auto sm:left-auto sm:top-20 sm:right-10 z-20 sm:w-[272px] bg-[#04060A]/78 border border-[#BBD4EC]/18 px-3 py-2.5 sm:p-4 space-y-1.5 sm:space-y-3">
            <div className="flex items-center sm:items-start justify-between gap-3 sm:border-b sm:border-[#BBD4EC]/14 sm:pb-2.5">
              <div className="min-w-0">
                <p className="font-mono text-[9.5px] sm:text-[10px] tracking-[0.14em] text-[#5B9BD5] truncate">
                  {activeModule.code} · {activeModule.category.toUpperCase()}
                </p>
                <h2 className="font-display text-lg sm:text-2xl text-[#EEF3F8] leading-tight truncate">
                  {activeModule.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSpecsOpen(false)}
                aria-label="Close specs"
                className="text-[#6F8299] hover:text-[#EEF3F8] p-1 shrink-0"
              >
                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
            <p className="hidden sm:block text-xs text-[#EEF3F8]/74 leading-relaxed">{activeModule.summary}</p>
            <dl className="grid grid-cols-4 sm:grid-cols-2 gap-2 sm:gap-2.5 font-mono text-[10px] sm:text-xs tabular-nums border-t border-[#BBD4EC]/12 sm:border-t-0 pt-1.5 sm:pt-0">
              {activeModule.specs.map((sp) => (
                <div key={sp.label} className="min-w-0">
                  <dt className="text-[8.5px] sm:text-[10px] text-[#6F8299] uppercase truncate">{sp.label}</dt>
                  <dd className="text-[#EEF3F8] mt-0.5 truncate">{sp.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        )}

        {/* Bottom module filter dock — wrapped cleanly on mobile (zero scroll), single row on desktop */}
        {hudVisible && (
          <div className="absolute bottom-3 sm:bottom-5 inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-20 sm:max-w-[94vw] flex items-center justify-center">
            <div className="w-full sm:w-auto bg-[#04060A]/86 border border-[#BBD4EC]/18 p-1.5 sm:px-2 sm:py-2 flex flex-wrap sm:flex-nowrap justify-center items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                className={`px-2.5 sm:px-3 py-1 sm:py-1.5 font-mono text-[10px] sm:text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                  selectedId === null
                    ? 'bg-[#5B9BD5] text-[#04060A] font-bold'
                    : 'text-[#EEF3F8]/75 hover:text-[#EEF3F8] hover:bg-[#0E1724]'
                }`}
              >
                Overview
              </button>
              {STATION_MODULES.map((mod) => {
                const active = mod.id === selectedId;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => handleSelectModule(mod.id, false)}
                    className={`px-2 sm:px-2.5 py-1 sm:py-1.5 font-mono text-[10px] sm:text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#5B9BD5] text-[#04060A] font-bold'
                        : 'text-[#EEF3F8]/75 hover:text-[#EEF3F8] hover:bg-[#0E1724]'
                    }`}
                  >
                    {mod.name.split(' ')[0]}
                  </button>
                );
              })}
              {activeModule && (
                <button
                  type="button"
                  onClick={() => setSpecsOpen((v) => !v)}
                  className={`sm:ml-1 sm:pl-2.5 sm:border-l border-[#BBD4EC]/14 inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 font-mono text-[10px] sm:text-[11px] whitespace-nowrap shrink-0 transition-colors ${
                    specsOpen ? 'text-[#5B9BD5]' : 'text-[#EEF3F8]/75 hover:text-[#BBD4EC]'
                  }`}
                >
                  <Info className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  <span>Specs</span>
                </button>
              )}
            </div>
          </div>
        )}

        {hudVisible && !zoomEnabled && (
          <div className="hidden lg:flex items-center gap-1.5 absolute bottom-6 right-10 z-10 pointer-events-none font-mono text-[10px] tracking-[0.14em] text-[#EEF3F8]/55">
            <ChevronDown className="w-3.5 h-3.5 text-[#5B9BD5]" />
            <span>Scroll for Specs</span>
          </div>
        )}
      </section>

      {/* Balanced below-fold architecture & specs content */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-24 space-y-16">
        <div className="space-y-8">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'The Station' }]} />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end border-b border-[#BBD4EC]/14 pb-12">
            <div className="lg:col-span-7 space-y-4">
              <p className="font-mono text-xs tracking-[0.16em] text-[#5B9BD5] uppercase">
                How the Station Fits Together
              </p>
              <h2 className="font-display text-4xl sm:text-6xl text-[#EEF3F8] leading-[0.9]">
                Built to Live &amp; Work in Space
              </h2>
              <p className="text-sm sm:text-base text-[#EEF3F8]/72 leading-relaxed max-w-2xl">
                ASTERION connects living cabins, science labs, a spinning gravity ring, giant solar wings, and a spaceship docking door along one 109-meter backbone.
              </p>
            </div>
            <dl className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-6 font-mono tabular-nums">
              {[
                { v: '109 m', k: 'Total Length' },
                { v: '148 kW', k: 'Solar Power' },
                { v: '198 m³', k: 'Living Space' },
                { v: '08', k: 'Main Parts' },
              ].map((stat) => (
                <div key={stat.k} className="border-l border-[#5B9BD5]/45 pl-4">
                  <dd className="font-display text-3xl text-[#EEF3F8] leading-none">{stat.v}</dd>
                  <dt className="mt-1.5 text-[10px] tracking-[0.1em] text-[#6F8299] uppercase">
                    {stat.k}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* 3 balanced engineering pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {SYSTEM_PILLARS.map((pillar) => (
            <div key={pillar.index} className="border-t border-[#BBD4EC]/16 pt-5 space-y-2.5">
              <span className="font-mono text-[11px] text-[#5B9BD5] tabular-nums">
                {pillar.index}
              </span>
              <h3 className="font-display text-2xl sm:text-3xl text-[#EEF3F8] leading-tight">
                {pillar.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#EEF3F8]/68 leading-relaxed">{pillar.body}</p>
            </div>
          ))}
        </div>

        {/* Clickable 8-module directory */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
            <h3 className="font-display text-3xl sm:text-4xl text-[#EEF3F8] leading-none">
              All 8 Station Parts
            </h3>
            <span className="font-mono text-[11px] text-[#6F8299]">
              Click any card to zoom right to it in 3D
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {STATION_MODULES.map((mod) => {
              const active = mod.id === selectedId;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleSelectModule(mod.id, true)}
                  className={`group text-left p-6 border transition-colors flex flex-col justify-between gap-5 ${
                    active
                      ? 'bg-[#091220] border-[#5B9BD5]'
                      : 'bg-[#060B12] border-[#BBD4EC]/12 hover:border-[#BBD4EC]/45'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.12em]">
                      <span className="text-[#5B9BD5]">{mod.code}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#6F8299] group-hover:text-[#5B9BD5] transition-colors" />
                    </div>
                    <h4 className="font-display text-2xl text-[#EEF3F8] group-hover:text-[#BBD4EC] transition-colors leading-tight">
                      {mod.name}
                    </h4>
                    <p className="text-xs text-[#EEF3F8]/65 leading-relaxed">{mod.summary}</p>
                  </div>
                  <div className="pt-3.5 border-t border-[#BBD4EC]/12 flex items-center justify-between font-mono text-[11px] text-[#BBD4EC]/80 tabular-nums">
                    <span>{mod.specs[0]?.value}</span>
                    <span className="text-[#6F8299]">{mod.category}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t border-[#BBD4EC]/14 pt-10">
          <p className="text-sm text-[#EEF3F8]/70">
            Ready to step inside the pressurized corridor and Meridian Observation Cupola?
          </p>
          <Link
            to="/life-in-orbit"
            className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#5B9BD5] hover:bg-[#74ADE2] text-[#04060A] font-medium text-sm tracking-[0.04em] transition-colors self-start sm:self-auto"
          >
            <span>Walk the Interior</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <SiteFooter />
    </PageShell>
  );
}
