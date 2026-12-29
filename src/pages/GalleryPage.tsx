import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Film, Grid2x2, LayoutGrid, X } from 'lucide-react';
import { GALLERY_ITEMS, GalleryItem } from '@/src/data/asterionData';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { ImageWithFallback } from '@/src/components/ImageWithFallback';
import { PageShell } from '@/src/components/PageShell';
import { SiteFooter } from '@/src/components/SiteFooter';

type GalleryFilter = 'All' | GalleryItem['category'];
type ViewMode = 'editorial' | 'grid';

const CATEGORIES: GalleryFilter[] = ['All', 'Exterior', 'Interior', 'Missions', 'Engineering'];

function getEditorialSpan(idx: number, totalRemaining: number): { cols: string; aspect: string } {
  if (totalRemaining <= 2) {
    return { cols: 'lg:col-span-6', aspect: 'aspect-[16/10] lg:aspect-auto lg:h-[340px] xl:h-[370px]' };
  }
  const slot = idx % 11;
  switch (slot) {
    case 0:
      return { cols: 'lg:col-span-7', aspect: 'aspect-[16/10] lg:aspect-auto lg:h-[360px] xl:h-[395px]' };
    case 1:
      return { cols: 'lg:col-span-5', aspect: 'aspect-[16/10] lg:aspect-auto lg:h-[360px] xl:h-[395px]' };
    case 2:
      return { cols: 'lg:col-span-5', aspect: 'aspect-[16/10] lg:aspect-auto lg:h-[360px] xl:h-[395px]' };
    case 3:
      return { cols: 'lg:col-span-7', aspect: 'aspect-[16/10] lg:aspect-auto lg:h-[360px] xl:h-[395px]' };
    case 4:
    case 5:
    case 6:
      return { cols: 'lg:col-span-4', aspect: 'aspect-[16/10] lg:aspect-auto lg:h-[285px] xl:h-[310px]' };
    case 7:
      return { cols: 'lg:col-span-7', aspect: 'aspect-[16/10] lg:aspect-auto lg:h-[360px] xl:h-[395px]' };
    case 8:
      return { cols: 'lg:col-span-5', aspect: 'aspect-[16/10] lg:aspect-auto lg:h-[360px] xl:h-[395px]' };
    case 9:
    case 10:
      return { cols: 'lg:col-span-6', aspect: 'aspect-[16/10] lg:aspect-auto lg:h-[340px] xl:h-[370px]' };
    default:
      return { cols: 'lg:col-span-6', aspect: 'aspect-[16/10] lg:aspect-auto lg:h-[340px] xl:h-[370px]' };
  }
}

export function GalleryPage() {
  const [filter, setFilter] = useState<GalleryFilter>('All');
  const [viewMode, setViewMode] = useState<ViewMode>('editorial');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const items = useMemo(
    () => (filter === 'All' ? GALLERY_ITEMS : GALLERY_ITEMS.filter((g) => g.category === filter)),
    [filter],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<GalleryFilter, number> = {
      All: GALLERY_ITEMS.length,
      Exterior: 0,
      Interior: 0,
      Missions: 0,
      Engineering: 0,
    };
    for (const item of GALLERY_ITEMS) {
      counts[item.category] += 1;
    }
    return counts;
  }, []);

  const activeItem = activeIndex !== null ? items[activeIndex] ?? null : null;
  const leadItem = viewMode === 'editorial' ? items[0] ?? null : null;
  const gridItems = viewMode === 'editorial' ? items.slice(1) : items;

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') setActiveIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
      if (e.key === 'ArrowLeft') setActiveIndex((prev) => (prev === null ? null : (prev - 1 + items.length) % items.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, items.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [activeIndex]);

  return (
    <PageShell>
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 pt-8 sm:pt-14 pb-16 sm:pb-24">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Gallery' }]} />

        {/* Editorial Masthead */}
        <header className="mt-5 sm:mt-8 pb-8 sm:pb-10 border-b border-[#BBD4EC]/14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-10">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] tracking-[0.14em] text-[#BBD4EC]/75 mb-3">
                <span>Orbital Image Archive</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{GALLERY_ITEMS.length} Unique Plates</span>
                <span aria-hidden="true">·</span>
                <span>4 Disciplines</span>
              </div>
              <h1 className="font-display text-[clamp(2.8rem,5.8vw,5.2rem)] text-[#EEF3F8] leading-[0.9] text-balance">
                Orbital Gallery
              </h1>
              <p className="mt-3.5 text-sm sm:text-base text-[#EEF3F8]/70 leading-relaxed max-w-xl">
                Every photograph in the archive documents a distinct moment across ASTERION’s exterior truss, habitat corridors, flight approaches, and propulsion chambers.
              </p>
            </div>

            {/* Filter & View Controls — wrapped cleanly for zero mobile horizontal scroll */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 self-start lg:self-end w-full lg:w-auto">
              <div
                role="tablist"
                aria-label="Filter gallery plates"
                className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#080D15] border border-[#BBD4EC]/15"
              >
                {CATEGORIES.map((tab) => {
                  const active = filter === tab;
                  return (
                    <button
                      key={tab}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => {
                        setFilter(tab);
                        setActiveIndex(null);
                      }}
                      className={`min-h-[40px] sm:min-h-[36px] px-3.5 py-1.5 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#5B9BD5] text-[#04060A] font-bold'
                          : 'text-[#EEF3F8]/75 hover:text-[#EEF3F8] hover:bg-[#0D1624]/60'
                      }`}
                    >
                      <span>{tab}</span>
                      <span className={`tabular-nums text-[10px] ${active ? 'text-[#04060A]/75' : 'text-[#6F8299]'}`}>
                        {categoryCounts[tab]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                role="group"
                aria-label="Gallery layout view"
                className="inline-flex items-center p-1.5 bg-[#080D15] border border-[#BBD4EC]/15 self-start shrink-0 gap-1"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('editorial')}
                  aria-pressed={viewMode === 'editorial'}
                  aria-label="Editorial layout"
                  className={`min-h-[40px] sm:min-h-[36px] px-3.5 py-1.5 inline-flex items-center gap-1.5 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === 'editorial'
                      ? 'bg-[#0D1624] text-[#BBD4EC] border border-[#5B9BD5]/50'
                      : 'text-[#6F8299] hover:text-[#EEF3F8]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Editorial</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-pressed={viewMode === 'grid'}
                  aria-label="Contact sheet layout"
                  className={`min-h-[40px] sm:min-h-[36px] px-3.5 py-1.5 inline-flex items-center gap-1.5 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === 'grid'
                      ? 'bg-[#0D1624] text-[#BBD4EC] border border-[#5B9BD5]/50'
                      : 'text-[#6F8299] hover:text-[#EEF3F8]'
                  }`}
                >
                  <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Grid</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Lead Feature Plate (Editorial mode only) */}
        {leadItem && (
          <div className="mt-8 sm:mt-10">
            <button
              type="button"
              onClick={() => setActiveIndex(0)}
              className="group w-full text-left grid grid-cols-1 lg:grid-cols-12 items-stretch bg-[#060B12] border border-[#BBD4EC]/14 hover:border-[#5B9BD5] transition-colors overflow-hidden"
            >
              <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:h-[400px] xl:h-[420px] overflow-hidden bg-[#080D15]">
                <ImageWithFallback
                  src={leadItem.image}
                  alt={leadItem.title}
                  fallbackTitle={leadItem.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04060A]/60 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-[#EEF3F8]/90 tracking-[0.12em]">
                    Featured Plate · {leadItem.plate}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#BBD4EC]">
                    <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Inspect Plate</span>
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 p-6 sm:p-8 lg:p-9 flex flex-col justify-center gap-5 border-t lg:border-t-0 lg:border-l border-[#BBD4EC]/10">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#6F8299]">
                    <span className="text-[#BBD4EC]">{leadItem.plate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadItem.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadItem.date}</span>
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl text-[#EEF3F8] group-hover:text-[#BBD4EC] transition-colors leading-[0.98] text-balance">
                    {leadItem.title}
                  </h2>
                  <p className="text-sm sm:text-[15px] text-[#EEF3F8]/72 leading-relaxed">
                    {leadItem.caption}
                  </p>
                </div>

                <dl className="pt-4 border-t border-[#BBD4EC]/10 grid grid-cols-2 gap-x-5 gap-y-3 font-mono text-[11px]">
                  <div>
                    <dt className="text-[#6F8299] mb-1">Optics</dt>
                    <dd className="text-[#EEF3F8]/88">{leadItem.camera}</dd>
                  </div>
                  <div>
                    <dt className="text-[#6F8299] mb-1">Exposure</dt>
                    <dd className="text-[#EEF3F8]/88 tabular-nums">{leadItem.exif}</dd>
                  </div>
                  <div>
                    <dt className="text-[#6F8299] mb-1">Orbital Geometry</dt>
                    <dd className="text-[#BBD4EC] tabular-nums">{leadItem.orbit}</dd>
                  </div>
                  <div>
                    <dt className="text-[#6F8299] mb-1">Captured</dt>
                    <dd className="text-[#EEF3F8]/88">{leadItem.date}</dd>
                  </div>
                </dl>
              </div>
            </button>
          </div>
        )}

        {/* Archive Plates Grid */}
        <div
          className={`mt-6 sm:mt-8 grid gap-6 sm:gap-8 items-stretch ${
            viewMode === 'editorial'
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-12'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {gridItems.map((item, idx) => {
            const actualIndex = viewMode === 'editorial' ? idx + 1 : idx;
            const layout =
              viewMode === 'editorial'
                ? getEditorialSpan(idx, gridItems.length)
                : { cols: '', aspect: 'aspect-[16/10]' };

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(actualIndex)}
                className={`group text-left flex flex-col bg-[#060B12] border border-[#BBD4EC]/12 hover:border-[#5B9BD5] transition-colors overflow-hidden ${layout.cols}`}
              >
                <div className={`relative w-full overflow-hidden bg-[#080D15] shrink-0 ${layout.aspect}`}>
                  <ImageWithFallback
                    src={item.image}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#04060A]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="pointer-events-none absolute bottom-3.5 right-4 inline-flex items-center gap-1.5 font-mono text-[10px] text-[#EEF3F8] opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <Expand className="w-3 h-3 text-[#BBD4EC]" aria-hidden="true" />
                    <span>View</span>
                  </span>
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1 gap-3">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-[#6F8299]">
                      <span className="text-[#BBD4EC] tabular-nums">{item.plate}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.date}</span>
                      {item.motionStudy && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-[#BBD4EC]/85">
                            <Film className="w-3 h-3" aria-hidden="true" />
                            <span>Sequence</span>
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-2xl sm:text-[1.65rem] text-[#EEF3F8] group-hover:text-[#BBD4EC] transition-colors leading-[1.04] text-balance">
                      {item.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#EEF3F8]/68 leading-relaxed line-clamp-2">
                      {item.caption}
                    </p>
                  </div>
                  <div className="mt-auto pt-3 border-t border-[#BBD4EC]/8 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-[#6F8299] tabular-nums">
                    <span>{item.camera}</span>
                    <span>{item.orbit}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Fullscreen Lightbox with Filmstrip Selector */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-[90] bg-[#04060A]/96 flex flex-col justify-between p-4 sm:p-6 lg:p-8"
        >
          {/* Top Lightbox Header */}
          <div className="flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0 font-mono text-[11px] sm:text-xs text-[#6F8299] tabular-nums truncate">
              <span className="text-[#EEF3F8]">{String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="text-[#BBD4EC]">{activeItem.plate}</span>
              <span className="hidden sm:inline mx-2" aria-hidden="true">·</span>
              <span className="hidden sm:inline">{activeItem.camera}</span>
              <span className="hidden md:inline mx-2" aria-hidden="true">·</span>
              <span className="hidden md:inline">{activeItem.exif}</span>
            </div>

            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close fullscreen view"
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#BBD4EC]/25 text-[#EEF3F8] hover:border-[#5B9BD5] hover:text-[#BBD4EC] font-mono text-xs transition-colors shrink-0 whitespace-nowrap"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>

          {/* Center Canvas & Navigation */}
          <div className="relative flex-1 flex items-center justify-center my-3 sm:my-4 min-h-0 gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => setActiveIndex((activeIndex - 1 + items.length) % items.length)}
              aria-label="Previous image"
              className="hidden sm:flex items-center justify-center w-11 h-11 border border-[#BBD4EC]/20 text-[#EEF3F8] hover:border-[#5B9BD5] hover:text-[#BBD4EC] shrink-0 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex-1 h-full flex items-center justify-center min-w-0 min-h-0">
              <ImageWithFallback
                key={activeItem.id}
                src={activeItem.image}
                alt={activeItem.title}
                fallbackTitle={activeItem.title}
                className="max-h-full max-w-full w-auto object-contain"
              />
            </div>

            <button
              type="button"
              onClick={() => setActiveIndex((activeIndex + 1) % items.length)}
              aria-label="Next image"
              className="hidden sm:flex items-center justify-center w-11 h-11 border border-[#BBD4EC]/20 text-[#EEF3F8] hover:border-[#5B9BD5] hover:text-[#BBD4EC] shrink-0 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Caption & Interactive Thumbnail Strip */}
          <div className="shrink-0 space-y-3 sm:space-y-4">
            <div className="max-w-3xl mx-auto text-center space-y-1">
              <div className="flex items-center justify-center gap-3 sm:hidden pb-1">
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex - 1 + items.length) % items.length)}
                  aria-label="Previous image"
                  className="inline-flex items-center gap-1 px-3.5 py-2 border border-[#BBD4EC]/20 text-[#EEF3F8] font-mono text-[11px] min-h-[40px]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex + 1) % items.length)}
                  aria-label="Next image"
                  className="inline-flex items-center gap-1 px-3.5 py-2 border border-[#BBD4EC]/20 text-[#EEF3F8] font-mono text-[11px] min-h-[40px]"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl text-[#EEF3F8] leading-tight">
                {activeItem.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#EEF3F8]/70 leading-relaxed">
                {activeItem.caption}
              </p>
              <p className="font-mono text-[10px] sm:text-[11px] text-[#6F8299] tabular-nums">
                {activeItem.category} · {activeItem.date} · {activeItem.orbit}
              </p>
            </div>

            {/* Quick-jump Filmstrip */}
            <div
              className="hidden sm:flex items-center justify-center gap-2 overflow-x-auto no-scrollbar pt-1"
              aria-label="Gallery quick navigation"
            >
              {items.map((thumb, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={thumb.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Inspect ${thumb.title}`}
                    className={`relative w-16 h-10 shrink-0 overflow-hidden border transition-all ${
                      isSelected
                        ? 'border-[#5B9BD5] opacity-100 scale-105'
                        : 'border-[#BBD4EC]/15 opacity-50 hover:opacity-90'
                    }`}
                  >
                    <ImageWithFallback
                      src={thumb.image}
                      alt={thumb.title}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <SiteFooter />
    </PageShell>
  );
}
