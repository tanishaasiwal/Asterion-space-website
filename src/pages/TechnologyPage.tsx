import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Eye, EyeOff, Info, X, ZoomIn, ZoomOut } from 'lucide-react';
import { TECH_SYSTEMS } from '@/src/data/asterionData';
import { TechScene } from '@/src/components/scenes/TechScene';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { ImageWithFallback } from '@/src/components/ImageWithFallback';
import { PageShell } from '@/src/components/PageShell';
import { SiteFooter } from '@/src/components/SiteFooter';

export function TechnologyPage() {
  const [activeId, setActiveId] = useState<'thruster' | 'solar' | 'robotics' | 'spacecraft'>('spacecraft');
  const [explode, setExplode] = useState<number>(0);
  const [hudVisible, setHudVisible] = useState<boolean>(true);
  const [infoOpen, setInfoOpen] = useState<boolean>(true);
  const [zoomSignal, setZoomSignal] = useState<{ dir: 'in' | 'out'; seq: number } | null>(null);
  const stageRef = useRef<HTMLElement>(null);

  const system = TECH_SYSTEMS.find((s) => s.id === activeId) ?? TECH_SYSTEMS[0];

  const loadSystem = (id: 'thruster' | 'solar' | 'robotics' | 'spacecraft', scrollUp = false) => {
    setActiveId(id);
    setExplode(0);
    setHudVisible(true);
    setInfoOpen(true);
    if (scrollUp) {
      stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <PageShell>
      {/* Full-bleed 3D Hardware Lab Stage */}
      <section
        ref={stageRef}
        className="relative w-full h-[calc(100dvh-4rem)] min-h-[380px] sm:min-h-[580px] bg-[#04060A] overflow-hidden border-b border-[#BBD4EC]/12"
      >
        <TechScene modelId={activeId} explodeAmount={explode} zoomStepSignal={zoomSignal} />

        {/* Single responsive top toolbar preventing tab/button overlap on mobile */}
        <div className="absolute top-3 inset-x-3 sm:top-6 sm:inset-x-10 z-20 flex items-start sm:items-center justify-between gap-2">
          {hudVisible ? (
            <div className="flex flex-wrap items-center gap-1 bg-[#04060A]/86 border border-[#BBD4EC]/16 p-1">
              {TECH_SYSTEMS.map((t) => {
                const active = t.id === activeId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => loadSystem(t.id, false)}
                    className={`px-2 sm:px-3 py-1 sm:py-1.5 font-mono text-[10px] sm:text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#5B9BD5] text-[#04060A] font-bold'
                        : 'text-[#EEF3F8]/74 hover:text-[#EEF3F8] hover:bg-[#0E1724]'
                    }`}
                  >
                    {t.category}
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {hudVisible && (
              <button
                type="button"
                onClick={() => setInfoOpen((v) => !v)}
                aria-label={infoOpen ? 'Hide specs card' : 'Show specs card'}
                className={`inline-flex items-center justify-center p-1.5 bg-[#04060A]/86 border transition-colors cursor-pointer ${
                  infoOpen ? 'border-[#5B9BD5] text-[#BBD4EC]' : 'border-[#BBD4EC]/22 text-[#EEF3F8]'
                }`}
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setZoomSignal((prev) => ({ dir: 'in', seq: (prev?.seq ?? 0) + 1 }))}
              aria-label="Zoom in 3D hardware"
              className="inline-flex items-center justify-center p-1.5 bg-[#04060A]/86 border border-[#BBD4EC]/22 text-[#EEF3F8] hover:border-[#5B9BD5] transition-colors cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomSignal((prev) => ({ dir: 'out', seq: (prev?.seq ?? 0) + 1 }))}
              aria-label="Zoom out 3D hardware"
              className="inline-flex items-center justify-center p-1.5 bg-[#04060A]/86 border border-[#BBD4EC]/22 text-[#EEF3F8] hover:border-[#5B9BD5] transition-colors cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setHudVisible((v) => !v)}
              aria-label={hudVisible ? 'Hide UI' : 'Show UI'}
              className="inline-flex items-center gap-1.5 px-2 sm:px-3 py-1.5 bg-[#04060A]/86 border border-[#BBD4EC]/22 font-mono text-[11px] text-[#EEF3F8] hover:border-[#5B9BD5] hover:text-[#BBD4EC] transition-colors cursor-pointer"
            >
              {hudVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{hudVisible ? 'Hide UI' : 'Show UI'}</span>
            </button>
          </div>
        </div>

        {/* Left floating engineering spec sheet — slim strip on mobile */}
        {hudVisible && infoOpen && (
          <aside className="absolute bottom-3 inset-x-3 sm:bottom-6 sm:left-10 sm:right-auto sm:w-[300px] z-20 bg-[#04060A]/76 border border-[#BBD4EC]/18 px-3 py-2.5 sm:p-5 space-y-1.5 sm:space-y-3.5">
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0 space-y-0.5">
                <p className="font-mono text-[9px] sm:text-[10px] tracking-[0.16em] text-[#5B9BD5] uppercase truncate">
                  {system.category}
                </p>
                <h1 className="font-display text-lg sm:text-3xl text-[#EEF3F8] leading-tight truncate">
                  {system.name}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                aria-label="Close spec sheet"
                className="text-[#6F8299] hover:text-[#EEF3F8] p-1 shrink-0"
              >
                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>

            <p className="hidden sm:block text-xs text-[#EEF3F8]/72 leading-relaxed">
              {system.tagline}
            </p>

            <label className="block space-y-1 sm:space-y-2 border-y border-[#BBD4EC]/14 py-1.5 sm:py-3 font-mono text-[9.5px] sm:text-[11px]">
              <div className="flex items-center justify-between text-[#6F8299]">
                <span>EXPLODED ASSEMBLY</span>
                <span className="text-[#BBD4EC] tabular-nums">{Math.round(explode * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explode}
                onChange={(e) => setExplode(parseFloat(e.target.value))}
                aria-label="Exploded view separation"
                className="asterion-slider w-full"
              />
            </label>

            <dl className="grid grid-cols-4 sm:grid-cols-2 gap-2 sm:gap-3 font-mono text-[9.5px] sm:text-xs tabular-nums">
              {system.specs.map((sp) => (
                <div key={sp.label} className="min-w-0">
                  <dt className="text-[8px] sm:text-[10px] text-[#6F8299] uppercase truncate">{sp.label}</dt>
                  <dd className="text-[#EEF3F8] mt-0.5 truncate">{sp.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        )}

        {/* Right subtle component list */}
        {hudVisible && (
          <aside className="hidden lg:block absolute right-10 bottom-6 z-20 w-[230px] bg-[#04060A]/82 border border-[#BBD4EC]/14 p-5 space-y-3">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#6F8299] uppercase">
              Sub-Assemblies
            </p>
            <ul className="space-y-2 font-mono text-[11px] text-[#EEF3F8]/80">
              {system.parts.map((part, i) => (
                <li key={part} className="flex items-center gap-2.5">
                  <span className="text-[#5B9BD5] tabular-nums">0{i + 1}</span>
                  <span>{part}</span>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </section>

      {/* Balanced below-fold 4-system engineering breakdown */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-24 space-y-14">
        <div className="space-y-6">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Technology' }]} />
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#BBD4EC]/14 pb-10">
            <div className="space-y-3 max-w-2xl">
              <p className="font-mono text-xs tracking-[0.16em] text-[#5B9BD5] uppercase">
                Aerospace Systems
              </p>
              <h2 className="font-display text-4xl sm:text-6xl text-[#EEF3F8] leading-[0.9]">
                Propulsion, Power &amp; Robotics
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#EEF3F8]/70 leading-relaxed max-w-md">
              Select any subsystem below to mount its interactive 3D assembly onto the calibration stage above and separate internal components.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {TECH_SYSTEMS.map((item) => {
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => loadSystem(item.id, true)}
                className={`group text-left grid grid-cols-1 sm:grid-cols-12 border overflow-hidden transition-colors ${
                  active
                    ? 'bg-[#091220] border-[#5B9BD5]'
                    : 'bg-[#060B12] border-[#BBD4EC]/12 hover:border-[#BBD4EC]/45'
                }`}
              >
                <div className="sm:col-span-5 bg-[#080D15] overflow-hidden">
                  <ImageWithFallback
                    src={item.image}
                    alt={item.name}
                    fallbackTitle={item.name}
                    className="w-full h-full min-h-[190px] object-cover group-hover:scale-[1.05] transition-transform duration-700"
                  />
                </div>
                <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.12em]">
                      <span className="text-[#5B9BD5] uppercase">{item.category}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#6F8299] group-hover:text-[#5B9BD5] transition-colors" />
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl text-[#EEF3F8] group-hover:text-[#BBD4EC] transition-colors leading-tight">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#EEF3F8]/66 leading-relaxed">{item.description}</p>
                  </div>
                  <div className="flex items-center gap-6 pt-3 border-t border-[#BBD4EC]/12 font-mono text-[11px] tabular-nums">
                    <span className="text-[#BBD4EC]">{item.specs[0]?.value}</span>
                    <span className="text-[#6F8299]">{item.specs[1]?.value}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t border-[#BBD4EC]/14 pt-10">
          <p className="text-sm text-[#EEF3F8]/70">
            Track how our optical relay arrays connect ASTERION with ground stations around Earth.
          </p>
          <Link
            to="/explore-earth"
            className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#5B9BD5] hover:bg-[#74ADE2] text-[#04060A] font-medium text-sm tracking-[0.04em] transition-colors self-start sm:self-auto"
          >
            <span>Explore Earth Globe</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <SiteFooter />
    </PageShell>
  );
}
