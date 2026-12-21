import React, { useMemo, useRef } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { GalleryFilters } from '../components/gallery/GalleryFilters';
import { GalleryGrid } from '../components/gallery/GalleryGrid';
import { GalleryViewer } from '../components/gallery/GalleryViewer';
import { SEO, SEO_CONFIG } from '../components/utils/SEO';
import { galleryFilters, galleryItems as fallbackGalleryItems } from '../data/gallery';
import { telHref, useSiteContent, useSiteSettings } from '../hooks/useSiteContent';

const toGalleryItem = (item) => ({
  ...item,
  image: item.imageUrl,
  length: item.videoLength,
});

export function Gallery() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const workRef = useRef(null);
  const content = useSiteContent('gallery', null);
  const { phone } = useSiteSettings();
  const galleryItems = useMemo(() => (content ? content.map(toGalleryItem) : fallbackGalleryItems), [content]);
  const categories = useSiteContent('galleryCategories', null);
  const filters = useMemo(() => (categories
    ? [
        galleryFilters[0],
        ...categories.map((category) => ({
          slug: category.slug,
          label: category.name,
          matches: (item) => item.category === category.name,
        })),
        galleryFilters[galleryFilters.length - 1],
      ]
    : galleryFilters), [categories]);
  const filtersWithCounts = filters.map((filter) => ({
    ...filter,
    count: galleryItems.filter(filter.matches).length,
  }));

  const activeFilter =
    filters.find((filter) => filter.slug === searchParams.get('type')) ?? filters[0];
  const items = useMemo(() => galleryItems.filter(activeFilter.matches), [activeFilter, galleryItems]);
  const viewedIndex = items.findIndex((item) => String(item.id) === searchParams.get('view'));

  const selectFilter = (slug) => {
    setSearchParams(slug === 'all' ? {} : { type: slug }, { replace: true });
    if (workRef.current.getBoundingClientRect().top < 0) workRef.current.scrollIntoView();
  };

  const paramsWithView = (id) => {
    const params = new URLSearchParams(searchParams);
    params.set('view', id);
    return params;
  };

  const openItem = (id) => setSearchParams(paramsWithView(id), { state: { openedFromGrid: true } });

  const stepTo = (index) =>
    setSearchParams(paramsWithView(items[index].id), { replace: true, state: location.state });

  const closeViewer = () => {
    if (location.state?.openedFromGrid) {
      navigate(-1);
      return;
    }
    const params = new URLSearchParams(searchParams);
    params.delete('view');
    setSearchParams(params, { replace: true });
  };

  return (
    <div className="bg-white">
      <SEO {...SEO_CONFIG.gallery} />

      <header className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 lg:flex lg:items-end lg:justify-between lg:gap-16 lg:px-8 lg:pb-10 lg:pt-14">
        <h1 className="max-w-xl text-balance text-3xl leading-tight text-slate-900 sm:text-4xl lg:text-5xl lg:leading-[1.08]">
          Tiling work, finished and in progress
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-slate-600 lg:mt-0">
          Floors, showers, splashbacks and steps, photographed on site. The rougher shots show the
          screed and membrane that end up under the tile.
        </p>
      </header>

      <div ref={workRef} className="scroll-mt-16">
        <GalleryFilters filters={filtersWithCounts} activeSlug={activeFilter.slug} onSelect={selectFilter} />
        <section aria-label={`${activeFilter.label} work`} className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pb-24 lg:pt-8">
          <GalleryGrid items={items} onOpen={openItem} />
        </section>
      </div>

      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:flex lg:items-center lg:justify-between lg:gap-16 lg:px-8 lg:py-16">
          <div>
            <h2 className="text-2xl text-slate-900 lg:text-3xl">Have a room in mind?</h2>
            <p className="mt-2 max-w-lg text-base leading-relaxed text-slate-600">
              Book a free inspection and we'll come and look at the job.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 lg:mt-0 lg:shrink-0">
            <Button asChild size="lg" className="bg-slate-900 hover:bg-slate-700 focus-visible:ring-slate-900">
              <Link to="/booking">Book a free inspection</Link>
            </Button>
            <a
              href={telHref(phone)}
              className="py-2 text-base font-medium tabular-nums text-slate-900 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-900"
            >
              {phone}
            </a>
          </div>
        </div>
      </section>

      {viewedIndex !== -1 && (
        <GalleryViewer items={items} initialIndex={viewedIndex} onStep={stepTo} onClose={closeViewer} />
      )}
    </div>
  );
}
