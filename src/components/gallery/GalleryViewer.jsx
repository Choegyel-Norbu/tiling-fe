import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

const SWIPE_DISTANCE = 50;

const controlClass =
  'flex h-11 w-11 cursor-pointer items-center justify-center text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white';

export function GalleryViewer({ items, initialIndex, onStep, onClose }) {
  const dialogRef = useRef(null);
  const touchStart = useRef(null);
  const latestIndex = useRef(initialIndex);
  const [index, setIndex] = useState(initialIndex);
  const item = items[index];
  const hasMultiple = items.length > 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    dialog.showModal();
    dialog.focus();
    return () => {
      document.documentElement.style.overflow = previousOverflow;
      dialog.close();
    };
  }, []);

  const step = (offset) => {
    if (!hasMultiple) return;
    latestIndex.current = (latestIndex.current + offset + items.length) % items.length;
    setIndex(latestIndex.current);
    onStep(latestIndex.current);
  };

  const handleKeyDown = (event) => {
    if (event.target.tagName === 'VIDEO') return;
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  };

  const handleTouchStart = (event) => {
    const isSingleTouch = event.touches.length === 1 && event.target.tagName !== 'VIDEO';
    touchStart.current = isSingleTouch
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
      : null;
  };

  const handleTouchEnd = (event) => {
    if (!touchStart.current) return;
    const deltaX = event.changedTouches[0].clientX - touchStart.current.x;
    const deltaY = event.changedTouches[0].clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(deltaX) < SWIPE_DISTANCE || Math.abs(deltaX) < Math.abs(deltaY)) return;
    step(deltaX > 0 ? -1 : 1);
  };

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby="gallery-viewer-title"
      onClose={() => {
        if (!dialogRef.current?.open) onClose();
      }}
      onKeyDown={handleKeyDown}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-slate-950 text-white outline-none"
    >
      <div className="flex h-full flex-col lg:flex-row">
        <div
          className="flex min-h-0 flex-1 items-center justify-center lg:p-8"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {item.videoUrl ? (
            <video
              key={item.id}
              src={item.videoUrl}
              poster={item.image}
              aria-label={item.title}
              controls
              autoPlay
              muted
              loop
              playsInline
              className="h-full w-full object-contain"
            />
          ) : (
            <img key={item.id} src={item.image} alt={item.title} className="h-full w-full object-contain" />
          )}
        </div>

        <div className="flex shrink-0 flex-col border-t border-white/15 lg:w-80 lg:border-l lg:border-t-0">
          <div className="flex items-center border-b border-white/15 pl-5 lg:pl-6">
            <p className="mr-auto text-sm tabular-nums text-slate-400" aria-live="polite">
              {index + 1} of {items.length}
            </p>
            {hasMultiple && (
              <>
                <button type="button" onClick={() => step(-1)} aria-label="Previous" className={controlClass}>
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Next" className={controlClass}>
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
            <button type="button" onClick={() => dialogRef.current.close()} aria-label="Close" className={controlClass}>
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="min-h-40 p-5 lg:flex lg:flex-1 lg:flex-col lg:p-6">
            <h2 id="gallery-viewer-title" className="text-lg leading-snug lg:text-xl">
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.description}</p>
            <Link
              to="/booking"
              className="mt-4 inline-block text-sm font-medium text-white underline decoration-accent decoration-2 underline-offset-4 hover:decoration-white lg:mt-auto"
            >
              Book a job like this
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  );
}
