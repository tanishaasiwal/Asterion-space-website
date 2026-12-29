import { Link } from 'react-router-dom';
import { NAV_ITEMS } from '@/src/data/asterionData';

export function SiteFooter() {
  return (
    <footer className="relative z-10 bg-[#04060A] border-t border-[#BBD4EC]/12">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <Link
              to="/"
              className="inline-block font-display text-4xl tracking-[0.2em] text-[#EEF3F8] hover:text-[#BBD4EC] transition-colors"
            >
              ASTERION
            </Link>
            <p className="text-sm text-[#EEF3F8]/65 leading-relaxed max-w-sm">
              A permanent orbital research platform orbiting 420 kilometers above Earth, dedicated to microgravity science, closed-loop living, and deep-space propulsion.
            </p>
            <p className="font-mono text-xs text-[#6F8299] tabular-nums">
              420 km · 51.6° Inclination · 7.66 km/s
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-mono text-xs tracking-[0.12em] text-[#6F8299] mb-4">
              Explore
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-6 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-[#EEF3F8]/72 hover:text-[#BBD4EC] transition-colors whitespace-nowrap"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-mono text-xs tracking-[0.12em] text-[#6F8299] mb-4">
              Program
            </h3>
            <p className="text-sm text-[#EEF3F8]/65 leading-relaxed">
              Alpine Flight Operations
              <br />
              Zurich, Switzerland
            </p>
            <div className="pt-2">
              <Link
                to="/missions"
                className="inline-block text-sm text-[#BBD4EC] border-b border-[#5B9BD5] pb-0.5 hover:text-[#EEF3F8] transition-colors"
              >
                View Active Missions
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#BBD4EC]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6F8299]">
          <span>© 2026 ASTERION Orbital Program. All rights reserved.</span>
          <span className="font-mono">Deep Orbital Design System</span>
        </div>
      </div>
    </footer>
  );
}
