import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { aspectRatio, packRows } from '../../utils/packRows';

const rowLayout = (width) => {
  if (width < 640) return { targets: [1.33, 2.08], maxPerRow: 2 };
  if (width < 960) return { targets: [2.1], maxPerRow: 3 };
  return { targets: [2.08, 3.4, 2.6], maxPerRow: 4 };
};

function GalleryTile({ item, eager, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(item.id)}
      className="group block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900"
    >
      <span className="relative block overflow-hidden bg-slate-200" style={{ aspectRatio: aspectRatio(item) }}>
        <img
          src={item.image}
          alt=""
          width={item.width}
          height={item.height}
          loading={eager ? 'eager' : 'lazy'}
          className="h-full w-full object-cover transition-opacity duration-200 group-hover:opacity-90"
        />
        {item.videoUrl && (
          <span className="absolute bottom-0 left-0 flex items-center gap-1.5 bg-primary px-2.5 py-1.5 text-xs font-medium tabular-nums text-white">
            <Play className="h-3 w-3" fill="currentColor" aria-hidden="true" />
            <span className="sr-only">Video, </span>
            {item.length}
          </span>
        )}
      </span>
      <span className="mt-2.5 block text-sm leading-snug text-slate-700 underline-offset-4 group-hover:text-slate-900 group-hover:underline">
        {item.title}
      </span>
    </button>
  );
}

export function GalleryGrid({ items, onOpen }) {
  const containerRef = useRef(null);
  const [width, setWidth] = useState(() => window.innerWidth);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const rows = useMemo(() => packRows(items, rowLayout(width)), [items, width]);

  return (
    <div ref={containerRef} className="space-y-8 lg:space-y-10">
      {rows.map((row, rowIndex) => (
        <div key={row.items[0].id} className="flex items-start gap-2 sm:gap-3">
          {row.items.map((item) => (
            <div key={item.id} className="min-w-0" style={{ flex: `${aspectRatio(item)} 1 0px` }}>
              <GalleryTile item={item} eager={rowIndex === 0} onOpen={onOpen} />
            </div>
          ))}
          {row.spare > 0 && <div aria-hidden="true" style={{ flex: `${row.spare} 1 0px` }} />}
        </div>
      ))}
    </div>
  );
}
