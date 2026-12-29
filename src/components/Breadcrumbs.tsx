import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 font-mono text-xs text-[#6F8299]">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            {item.to && !isLast ? (
              <Link to={item.to} className="hover:text-[#BBD4EC] transition-colors whitespace-nowrap">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'text-[#BBD4EC]' : ''}>{item.label}</span>
            )}
            {!isLast && <ChevronRight className="w-3 h-3 text-[#6F8299]/60" aria-hidden="true" />}
          </span>
        );
      })}
    </nav>
  );
}
