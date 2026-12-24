import { useEffect, useState } from 'react';
import { contentAPI } from '../services/api';

export const DEFAULT_SETTINGS = {
  phone: '0451 270 951',
  email: 'drdrinchhendorji@gmail.com',
  address: 'Perth Western Australia',
  licence_number: '123456C',
  abn: '12 345 678 901',
  hours_weekdays: 'Monday - Friday: 7:00 AM - 5:00 PM',
  hours_saturday: 'Saturday: 8:00 AM - 1:00 PM',
  hours_sunday: 'Sunday: Closed',
  facebook_url: '',
  instagram_url: '',
  tiktok_url: '',
  youtube_url: '',
};

const fetchers = {
  gallery: () => contentAPI.getGallery(),
  team: () => contentAPI.getTeam(),
  testimonials: () => contentAPI.getTestimonials(),
  settings: () => contentAPI.getSettings(),
  services: () => contentAPI.getServices(),
  galleryCategories: () => contentAPI.getGalleryCategories(),
};

const cache = new Map();

function load(key) {
  if (!cache.has(key)) {
    cache.set(key, fetchers[key]().then((response) => response.data ?? null).catch(() => null));
  }
  return cache.get(key);
}

export function clearSiteContentCache() {
  cache.clear();
}

export function useSiteContent(key, fallback) {
  const [data, setData] = useState(fallback);

  useEffect(() => {
    let active = true;
    load(key).then((result) => {
      if (active && result) setData(result);
    });
    return () => {
      active = false;
    };
  }, [key]);

  return data;
}

export function useSiteSettings() {
  return { ...DEFAULT_SETTINGS, ...useSiteContent('settings', DEFAULT_SETTINGS) };
}

export function telHref(phone) {
  const digits = (phone || '').replace(/[^\d+]/g, '');
  return `tel:${digits.startsWith('0') ? `+61${digits.slice(1)}` : digits}`;
}
