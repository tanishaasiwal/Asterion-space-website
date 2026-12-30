import { ReactNode, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/src/lib/webgl';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

interface PageShellProps {
  children: ReactNode;
  enableLenis?: boolean;
}

export function PageShell({ children, enableLenis = true }: PageShellProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!enableLenis || prefersReducedMotion()) return;
    const isTouchOrMobile =
      window.innerWidth < 1024 ||
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    if (isTouchOrMobile) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tickerCb = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCb);

    return () => {
      gsap.ticker.remove(tickerCb);
      lenis.destroy();
    };
  }, [enableLenis, pathname]);

  return <main className="min-h-screen pt-16 bg-[#04060A] text-[#EEF3F8]">{children}</main>;
}
