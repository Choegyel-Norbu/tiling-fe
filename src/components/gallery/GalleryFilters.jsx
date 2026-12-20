import React from 'react';
import { cn } from '../../utils/cn';

export function GalleryFilters({ filters, activeSlug, onSelect }) {
  return (
    <div className="sticky top-16 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div
          role="group"
          aria-label="Filter work by type"
          className="no-scrollbar flex gap-6 overflow-x-auto px-4 sm:px-0 lg:gap-8"
        >
          {filters.map(({ slug, label, count }) => {
            const isActive = slug === activeSlug;
            return (
              <button
                key={slug}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect(slug)}
                className={cn(
                  'shrink-0 cursor-pointer whitespace-nowrap border-b-2 py-4 text-sm transition-colors',
                  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-slate-900',
                  isActive
                    ? 'border-accent font-semibold text-slate-900'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                )}
              >
                {label}
                <span className="ml-1.5 font-normal tabular-nums text-slate-500">{count}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
