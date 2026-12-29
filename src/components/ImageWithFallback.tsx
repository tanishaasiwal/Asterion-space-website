import { useState } from 'react';
import { Orbit } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ImageWithFallback({ src, alt, className = '', fallbackTitle }: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0D1624] via-[#120d10] to-[#04060A] text-[#BBD4EC]/75 p-6 text-center ${className}`}
      >
        <Orbit className="w-8 h-8 text-[#5B9BD5]" aria-hidden="true" />
        {fallbackTitle && (
          <span className="font-mono text-xs tracking-[0.1em] text-[#EEF3F8]/80">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
