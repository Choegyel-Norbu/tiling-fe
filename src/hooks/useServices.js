import { useMemo } from 'react';
import {
  Bath, BrickWall, Construction, Drill, Droplets, Grid3X3, Hammer, House,
  Layers, PaintRoller, Paintbrush, Ruler, ShowerHead, Sparkles, Square, Wrench,
} from 'lucide-react';
import { services as fallbackServices } from '../data/services';
import { useSiteContent } from './useSiteContent';

export const SERVICE_ICONS = {
  Grid3X3, Droplets, Layers, Paintbrush, Square, Hammer, Wrench, Ruler,
  Bath, PaintRoller, BrickWall, House, Sparkles, ShowerHead, Construction, Drill,
};

const toService = (item) => ({
  id: item.slug,
  title: item.title,
  summary: item.summary || item.description,
  description: item.description,
  timeframe: item.timeframe,
  image: item.imageUrl,
  materials: item.materials ?? [],
  useCases: item.idealFor ?? [],
  icon: SERVICE_ICONS[item.icon] ?? Hammer,
});

export function useServices() {
  const content = useSiteContent('services', null);
  return useMemo(() => (content ? content.map(toService) : fallbackServices), [content]);
}

export function serviceTitle(services, id) {
  const known = services.find((service) => service.id === id) ?? fallbackServices.find((service) => service.id === id);
  if (known) return known.title;
  if (!id) return '';
  const words = id.replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}
