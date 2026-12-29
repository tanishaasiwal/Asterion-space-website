import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Eye,
  EyeOff,
  Info,
  MapPin,
  Minus,
  Pause,
  Play,
  Plus,
  Radio,
  Search,
  Sun,
  X,
  ZoomIn,
} from 'lucide-react';
import { EARTH_MARKERS } from '@/src/data/asterionData';
import {
  formatCoordinates,
  WORLD_COUNTRIES,
  type WorldCountry,
} from '@/src/data/worldCountries';
import { EarthScene } from '@/src/components/scenes/EarthScene';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { PageShell } from '@/src/components/PageShell';
import { SiteFooter } from '@/src/components/SiteFooter';

export function ExploreEarthPage() {
  const [selectedId, setSelectedId] = useState<string>('atacama');
  const [selectedCountry, setSelectedCountry] = useState<WorldCountry | null>(null);
  const [query, setQuery] = useState<string>('');
  const [searchFocused, setSearchFocused] = useState<boolean>(false);
  const [sunAngle, setSunAngle] = useState<number>(36);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [zoomEnabled, setZoomEnabled] = useState<boolean>(false);
  const [zoomDeltaSignal, setZoomDeltaSignal] = useState<{ id: number; dir: -1 | 1 }>({
    id: 0,
    dir: -1,
  });
  const [hudVisible, setHudVisible] = useState<boolean>(true);
  const [infoOpen, setInfoOpen] = useState<boolean>(true);
  const stageRef = useRef<HTMLElement>(null);

  const activeMarker = EARTH_MARKERS.find((m) => m.id === selectedId) ?? EARTH_MARKERS[0];

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return WORLD_COUNTRIES.filter((c) =>
        ['India', 'United States', 'Japan', 'France', 'Australia', 'Brazil', 'Egypt'].includes(
          c.name,
        ),
      );
    }
    return WORLD_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q),
    ).slice(0, 7);
  }, [query]);

  const handleSelectCountry = (country: WorldCountry) => {
    setSelectedCountry(country);
    setQuery(country.name);
    setSearchFocused(false);
    setAutoRotate(false);
    setHudVisible(true);
    setInfoOpen(true);
    stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const clearCountry = () => {
    setSelectedCountry(null);
    setQuery('');
    setAutoRotate(true);
  };

  const focusNode = (id: string, scrollUp = false) => {
    setSelectedCountry(null);
    setQuery('');
    setSelectedId(id);
    setHudVisible(true);
    setInfoOpen(true);
    if (scrollUp) {
      stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && suggestions.length > 0) {
      e.preventDefault();
      handleSelectCountry(suggestions[0]);
    } else if (e.key === 'Escape') {
      setSearchFocused(false);
    }
  };

  return (
    <PageShell enableLenis={false}>
      {/* Full-bleed real NASA Blue Marble 3D Earth Globe */}
      <section
        ref={stageRef}
        className="relative w-full h-[calc(100dvh-4rem)] min-h-[380px] sm:min-h-[580px] bg-[#04060A] overflow-hidden border-b border-[#BBD4EC]/12"
      >
        <EarthScene
          selectedMarkerId={selectedId}
          onSelectMarker={(id) => focusNode(id, false)}
          selectedCountry={
            selectedCountry
              ? { name: selectedCountry.name, lat: selectedCountry.lat, lon: selectedCountry.lon }
              : null
          }
          sunAngleDeg={sunAngle}
          autoRotate={autoRotate}
          zoomEnabled={zoomEnabled}
          zoomDeltaSignal={zoomDeltaSignal}
        />

        {/* Top-center Country Search Bar */}
        {hudVisible && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-30 w-[min(360px,calc(100vw-2rem))] hidden sm:block">
            <div className="relative">
              <Search className="pointer-events-none w-3.5 h-3.5 text-[#5B9BD5] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search any country (e.g. India, Japan)..."
                aria-label="Search country on 3D globe"
                className="w-full pl-9 pr-9 py-2 bg-[#04060A]/88 border border-[#BBD4EC]/24 focus:border-[#5B9BD5] focus:outline-none text-xs text-[#EEF3F8] placeholder:text-[#6F8299] font-mono"
              />
              {query && (
                <button
                  type="button"
                  onClick={clearCountry}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6F8299] hover:text-[#EEF3F8] p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {searchFocused && suggestions.length > 0 && (
                <ul
                  role="listbox"
                  aria-label="Country search results"
                  className="absolute left-0 right-0 top-full mt-1 bg-[#04060A]/96 border border-[#BBD4EC]/22 max-h-64 overflow-y-auto divide-y divide-[#BBD4EC]/10"
                >
                  {suggestions.map((country) => (
                    <li key={country.name}>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleSelectCountry(country);
                        }}
                        className="w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-[#0D1A2B] transition-colors"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-[#5B9BD5] shrink-0" />
                          <span className="text-xs text-[#EEF3F8] font-medium truncate">
                            {country.name}
                          </span>
                        </span>
                        <span className="font-mono text-[10px] text-[#6F8299] shrink-0">
                          {country.capital}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Desktop Top-left Inspector Card */}
        {hudVisible && infoOpen && (
          <aside className="hidden sm:block absolute top-6 left-10 w-[300px] z-20 bg-[#04060A]/78 border border-[#BBD4EC]/18 p-4 space-y-3">
            {selectedCountry ? (
              <>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] text-[#5B9BD5] uppercase">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      {selectedCountry.region}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={clearCountry}
                        className="text-[#6F8299] hover:text-[#EEF3F8]"
                      >
                        Clear
                      </button>
                      <button
                        type="button"
                        onClick={() => setInfoOpen(false)}
                        aria-label="Close card"
                        className="text-[#6F8299] hover:text-[#EEF3F8]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <h1 className="font-display text-3xl text-[#EEF3F8] leading-tight">
                    {selectedCountry.name}
                  </h1>
                  <p className="text-xs text-[#EEF3F8]/72">
                    Capital: {selectedCountry.capital}
                  </p>
                </div>
                <dl className="grid grid-cols-1 gap-2 border-t border-[#BBD4EC]/14 pt-2.5 font-mono text-[11px] tabular-nums">
                  <div>
                    <dt className="text-[10px] text-[#6F8299] uppercase">Coordinates</dt>
                    <dd className="text-[#EEF3F8] mt-0.5">
                      {formatCoordinates(selectedCountry.lat, selectedCountry.lon)}
                    </dd>
                  </div>
                </dl>
              </>
            ) : (
              <>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] text-[#5B9BD5] uppercase">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Radio className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{activeMarker.role}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setInfoOpen(false)}
                      aria-label="Close card"
                      className="text-[#6F8299] hover:text-[#EEF3F8] shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h1 className="font-display text-3xl text-[#EEF3F8] leading-tight">
                    {activeMarker.name}
                  </h1>
                  <p className="text-xs text-[#EEF3F8]/70 leading-relaxed line-clamp-2">
                    {activeMarker.description}
                  </p>
                </div>
                <dl className="grid grid-cols-2 gap-3 border-t border-[#BBD4EC]/14 pt-2.5 font-mono text-[11px] tabular-nums">
                  <div>
                    <dt className="text-[10px] text-[#6F8299] uppercase">Coordinates</dt>
                    <dd className="text-[#EEF3F8] mt-0.5">{activeMarker.coordinates}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-[#6F8299] uppercase">Elevation</dt>
                    <dd className="text-[#EEF3F8] mt-0.5">{activeMarker.altitudeInfo}</dd>
                  </div>
                </dl>
              </>
            )}
          </aside>
        )}

        {/* Mobile Country Search Bar */}
        {hudVisible && (
          <div className="sm:hidden absolute top-3 left-3 right-24 z-30">
            <div className="relative">
              <Search className="pointer-events-none w-3.5 h-3.5 text-[#5B9BD5] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search country..."
                aria-label="Search country"
                className="w-full pl-8 pr-7 py-1.5 bg-[#04060A]/90 border border-[#BBD4EC]/24 focus:border-[#5B9BD5] focus:outline-none text-xs text-[#EEF3F8] font-mono"
              />
              {searchFocused && suggestions.length > 0 && (
                <ul className="absolute left-0 right-0 top-full mt-1 bg-[#04060A]/96 border border-[#BBD4EC]/22 max-h-52 overflow-y-auto divide-y divide-[#BBD4EC]/10">
                  {suggestions.map((country) => (
                    <li key={country.name}>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleSelectCountry(country);
                        }}
                        className="w-full px-3 py-2 text-left text-xs text-[#EEF3F8]"
                      >
                        {country.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Top-right Info, Zoom 3D & Hide UI controls */}
        <div className="absolute top-3 sm:top-6 right-3 sm:right-10 z-20 flex items-center gap-1 sm:gap-1.5">
          {hudVisible && (
            <>
              <button
                type="button"
                onClick={() => setInfoOpen((v) => !v)}
                aria-label={infoOpen ? 'Hide station card' : 'Show station card'}
                className={`hidden sm:inline-flex items-center justify-center p-1.5 bg-[#04060A]/86 border transition-colors ${
                  infoOpen ? 'border-[#5B9BD5] text-[#BBD4EC]' : 'border-[#BBD4EC]/20 text-[#EEF3F8]/78'
                }`}
              >
                <Info className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoomEnabled((v) => !v)}
                aria-label={zoomEnabled ? 'Disable 3D zoom' : 'Enable 3D zoom'}
                className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 bg-[#04060A]/86 border font-mono text-[11px] transition-colors ${
                  zoomEnabled
                    ? 'border-[#5B9BD5] text-[#BBD4EC]'
                    : 'border-[#BBD4EC]/20 text-[#EEF3F8]/78 hover:border-[#BBD4EC]/50'
                }`}
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{zoomEnabled ? 'Zoom On' : 'Zoom 3D'}</span>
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

        {/* Right-edge Terminator / Rotation control card */}
        {hudVisible && (
          <div className="hidden md:flex flex-col gap-4 absolute right-10 bottom-6 z-20 w-[235px] bg-[#04060A]/86 border border-[#BBD4EC]/16 p-5">
            <label className="space-y-2 font-mono text-[11px]">
              <div className="flex items-center justify-between text-[#6F8299]">
                <span className="inline-flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-[#5B9BD5]" />
                  SOLAR ANGLE
                </span>
                <span className="text-[#BBD4EC] tabular-nums">{sunAngle}°</span>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                value={sunAngle}
                onChange={(e) => setSunAngle(parseInt(e.target.value, 10))}
                aria-label="Solar illumination angle"
                className="asterion-slider w-full"
              />
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomDeltaSignal((s) => ({ id: s.id + 1, dir: -1 }))}
                aria-label="Zoom in Earth"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 font-mono text-[11px] border border-[#BBD4EC]/20 text-[#EEF3F8] hover:border-[#5B9BD5] hover:text-[#BBD4EC] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>In</span>
              </button>
              <button
                type="button"
                onClick={() => setZoomDeltaSignal((s) => ({ id: s.id + 1, dir: 1 }))}
                aria-label="Zoom out Earth"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 font-mono text-[11px] border border-[#BBD4EC]/20 text-[#EEF3F8] hover:border-[#5B9BD5] hover:text-[#BBD4EC] transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
                <span>Out</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 font-mono text-[11px] border border-[#BBD4EC]/20 text-[#EEF3F8] hover:border-[#5B9BD5] hover:text-[#BBD4EC] transition-colors"
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{autoRotate ? 'Pause Rotation' : 'Resume Spin'}</span>
            </button>

            {!zoomEnabled && (
              <div className="flex items-center justify-center gap-1.5 font-mono text-[10px] text-[#6F8299]">
                <ChevronDown className="w-3 h-3 text-[#5B9BD5]" />
                <span>Scroll for Network</span>
              </div>
            )}
          </div>
        )}

        {/* Bottom-left slim mobile info card + wrapped region filter dock (zero scroll) */}
        {hudVisible && (
          <div className="absolute bottom-3 inset-x-3 sm:bottom-6 sm:left-10 sm:right-auto sm:max-w-[calc(100vw-320px)] z-20 flex flex-col gap-1.5">
            {infoOpen && (
              <aside className="sm:hidden bg-[#04060A]/76 border border-[#BBD4EC]/18 px-3 py-2 space-y-1.5">
                {selectedCountry ? (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-[9px] tracking-[0.14em] text-[#5B9BD5] uppercase truncate">
                          {selectedCountry.region} · {selectedCountry.capital}
                        </p>
                        <h1 className="font-display text-lg text-[#EEF3F8] leading-tight truncate">
                          {selectedCountry.name}
                        </h1>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={clearCountry}
                          className="font-mono text-[9.5px] text-[#6F8299] hover:text-[#EEF3F8]"
                        >
                          Clear
                        </button>
                        <button
                          type="button"
                          onClick={() => setInfoOpen(false)}
                          aria-label="Close card"
                          className="text-[#6F8299] hover:text-[#EEF3F8] p-0.5"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="font-mono text-[9.5px] text-[#EEF3F8]/80 tabular-nums border-t border-[#BBD4EC]/12 pt-1">
                      {formatCoordinates(selectedCountry.lat, selectedCountry.lon)}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-[9px] tracking-[0.14em] text-[#5B9BD5] uppercase truncate">
                          {activeMarker.role}
                        </p>
                        <h1 className="font-display text-lg text-[#EEF3F8] leading-tight truncate">
                          {activeMarker.name}
                        </h1>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInfoOpen(false)}
                        aria-label="Close card"
                        className="text-[#6F8299] hover:text-[#EEF3F8] p-0.5 shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <dl className="grid grid-cols-2 gap-2 border-t border-[#BBD4EC]/12 pt-1.5 font-mono text-[9.5px] tabular-nums">
                      <div className="min-w-0">
                        <dt className="text-[8px] text-[#6F8299] uppercase">COORD</dt>
                        <dd className="text-[#EEF3F8] truncate">{activeMarker.coordinates}</dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-[8px] text-[#6F8299] uppercase">ELEV</dt>
                        <dd className="text-[#EEF3F8] truncate">{activeMarker.altitudeInfo}</dd>
                      </div>
                    </dl>
                  </>
                )}
              </aside>
            )}

            <div className="bg-[#04060A]/86 border border-[#BBD4EC]/16 p-1.5 sm:px-2 sm:py-2 flex flex-wrap sm:flex-nowrap justify-center sm:justify-start items-center gap-1">
              {EARTH_MARKERS.map((marker) => {
                const active = !selectedCountry && marker.id === selectedId;
                return (
                  <button
                    key={marker.id}
                    type="button"
                    onClick={() => focusNode(marker.id, false)}
                    className={`px-2 sm:px-3 py-1 sm:py-1.5 font-mono text-[10px] sm:text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#5B9BD5] text-[#04060A] font-bold'
                        : 'text-[#EEF3F8]/74 hover:text-[#EEF3F8] hover:bg-[#0E1724]'
                    }`}
                  >
                    {marker.region}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setInfoOpen((v) => !v)}
                className={`sm:hidden inline-flex items-center gap-1 px-2 py-1 font-mono text-[10px] whitespace-nowrap shrink-0 transition-colors ${
                  infoOpen ? 'text-[#5B9BD5]' : 'text-[#EEF3F8]/75 hover:text-[#BBD4EC]'
                }`}
              >
                <Info className="w-3 h-3" />
                <span>Info</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Balanced below-fold Ground Network Directory & Atmospheric Stats */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-24 space-y-16">
        <div className="space-y-8">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Explore Earth' }]} />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end border-b border-[#BBD4EC]/14 pb-12">
            <div className="lg:col-span-7 space-y-4">
              <p className="font-mono text-xs tracking-[0.16em] text-[#5B9BD5] uppercase">
                Global Downlink Network
              </p>
              <h2 className="font-display text-4xl sm:text-6xl text-[#EEF3F8] leading-[0.9]">
                Seven Ground Nodes Across Five Continents
              </h2>
              <p className="text-sm sm:text-base text-[#EEF3F8]/72 leading-relaxed max-w-2xl">
                Real NASA Blue Marble imagery renders every continent, desert, mountain range, and night-side city cluster. Use the search bar above to inspect any country on Earth, or select a relay hub below.
              </p>
            </div>
            <dl className="lg:col-span-5 grid grid-cols-3 gap-6 font-mono tabular-nums">
              {[
                { v: '185+', k: 'Countries' },
                { v: '10 Gbps', k: 'Optical Link' },
                { v: '51.6°', k: 'Inclination' },
              ].map((stat) => (
                <div key={stat.k} className="border-l border-[#5B9BD5]/45 pl-4">
                  <dd className="font-display text-3xl sm:text-4xl text-[#EEF3F8] leading-none">
                    {stat.v}
                  </dd>
                  <dt className="mt-1.5 text-[10px] tracking-[0.1em] text-[#6F8299] uppercase">
                    {stat.k}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="divide-y divide-[#BBD4EC]/12 border-y border-[#BBD4EC]/12">
          {EARTH_MARKERS.map((node) => {
            const active = !selectedCountry && node.id === selectedId;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => focusNode(node.id, true)}
                className={`group w-full text-left py-6 px-3 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline transition-colors ${
                  active ? 'bg-[#091220]' : 'hover:bg-[#080D15]'
                }`}
              >
                <span className="md:col-span-3 font-display text-2xl text-[#EEF3F8] group-hover:text-[#BBD4EC] transition-colors">
                  {node.name}
                </span>
                <span className="md:col-span-2 font-mono text-xs text-[#5B9BD5]">
                  {node.region}
                </span>
                <span className="md:col-span-3 font-mono text-xs text-[#6F8299]">
                  {node.role}
                </span>
                <span className="md:col-span-3 font-mono text-xs text-[#BBD4EC]/80 tabular-nums">
                  {node.coordinates} · {node.altitudeInfo}
                </span>
                <span className="md:col-span-1 flex md:justify-end">
                  <ArrowUpRight className="w-4 h-4 text-[#6F8299] group-hover:text-[#5B9BD5] transition-colors" />
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t border-[#BBD4EC]/14 pt-10">
          <p className="text-sm text-[#EEF3F8]/70">
            Browse curated orbital stills, cupola night passes, and hardware test imagery.
          </p>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#5B9BD5] hover:bg-[#74ADE2] text-[#04060A] font-medium text-sm tracking-[0.04em] transition-colors self-start sm:self-auto"
          >
            <span>Open Gallery</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <SiteFooter />
    </PageShell>
  );
}
