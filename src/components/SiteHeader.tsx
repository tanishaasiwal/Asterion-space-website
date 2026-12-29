import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { HEADER_NAV_PATHS, NAV_ITEMS } from '@/src/data/asterionData';

export function SiteHeader() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const primaryLinks = NAV_ITEMS.filter((item) => HEADER_NAV_PATHS.includes(item.path));

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-[60] h-16 bg-[#04060A]/96 border-b border-[#BBD4EC]/16 shadow-[0_4px_24px_rgba(0,0,0,0.45)] transform-gpu">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-element display wordmark */}
          <Link
            to="/"
            className="font-display text-xl sm:text-[26px] tracking-[0.18em] sm:tracking-[0.22em] text-[#EEF3F8] hover:text-[#BBD4EC] transition-colors whitespace-nowrap shrink-0"
          >
            ASTERION
          </Link>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {primaryLinks.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative py-1 text-[13px] tracking-[0.06em] transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-[#BBD4EC]' : 'text-[#EEF3F8]/75 hover:text-[#EEF3F8]'
                  }`}
                >
                  {item.shortLabel}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1px] bg-[#5B9BD5] transition-transform duration-200 origin-left ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action opening full 8-page directory */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="site-directory-drawer"
            className="inline-flex items-center gap-2 px-4 py-2 text-[12px] font-mono tracking-[0.08em] text-[#EEF3F8] border border-[#BBD4EC]/25 hover:border-[#5B9BD5] hover:text-[#BBD4EC] bg-[#080D15] transition-colors whitespace-nowrap shrink-0"
          >
            {menuOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
            <span>{menuOpen ? 'Close' : 'Menu'}</span>
          </button>
        </div>
      </header>

      {/* Click-away backdrop (keeps underlying 3D scene visible) */}
      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 top-16 z-[50] bg-[#020408]/45"
        />
      )}

      {/* Full-width compact navigation panel */}
      <div
        id="site-directory-drawer"
        aria-hidden={!menuOpen}
        className={`fixed top-16 inset-x-0 z-[55] max-h-[calc(100vh-4rem)] overflow-y-auto bg-[#060B14]/98 border-b border-[#BBD4EC]/22 shadow-[0_24px_64px_rgba(0,0,0,0.75)] transition-all duration-200 ${
          menuOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-2 pointer-events-none'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-3.5 sm:py-6">
          <div className="flex items-center justify-between gap-4 pb-2.5 sm:pb-3 border-b border-[#BBD4EC]/12">
            <p className="font-mono text-[11px] tracking-[0.14em] text-[#6F8299]">
              Site Directory
            </p>
            <span className="font-mono text-[11px] text-[#6F8299] hidden sm:inline">
              08 Pages · LEO 420 km
            </span>
          </div>

          <nav aria-label="Full site navigation" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 lg:gap-x-8 gap-y-0 sm:gap-y-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMenuOpen(false)}
                  className={`group flex items-center justify-between gap-3 py-2 sm:py-3 border-b transition-colors ${
                    active ? 'border-[#5B9BD5]' : 'border-[#BBD4EC]/12 hover:border-[#BBD4EC]/35'
                  }`}
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono text-[11px] text-[#6F8299] tabular-nums shrink-0">
                      {item.index}
                    </span>
                    <div className="min-w-0">
                      <span
                        className={`block font-display text-[20px] sm:text-2xl leading-tight tracking-[0.06em] transition-colors ${
                          active ? 'text-[#BBD4EC]' : 'text-[#EEF3F8] group-hover:text-[#BBD4EC]'
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="block text-[11px] leading-snug text-[#EEF3F8]/55 truncate">
                        {item.summary}
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#5B9BD5] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 pt-2.5 flex items-center justify-between gap-3 text-[11px] font-mono text-[#6F8299]">
            <span>Low Earth Orbit · 420 km Altitude · 51.6° Inclination</span>
            <span className="hidden sm:inline">ASTERION Orbital Research Program</span>
          </div>
        </div>
      </div>
    </>
  );
}
