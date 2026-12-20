import { projects } from './projects';

const clips = [
  {
    id: 'clip-membrane',
    title: 'Shower membrane, up close',
    category: 'Waterproofing',
    description: 'A slow look over the coated shower base, with the edges still taped off.',
    videoUrl: 'https://mj2duw9tdo.ufs.sh/f/BgASbCYvfENuUVcwkdLsOEefHAPda8cKo2nuRbytjVBxZF0T',
    image: '/clip-membrane.jpeg',
    length: '0:16',
    width: 480,
    height: 848,
  },
  {
    id: 'clip-bathroom',
    title: 'Tiled bathroom with a strip drain',
    category: 'Bathroom',
    description: 'Floor, walls and window reveal, walked through in one take.',
    videoUrl: 'https://mj2duw9tdo.ufs.sh/f/BgASbCYvfENuVNwKnZrzDiOQq2J7SCp5LuB6dxg4WPNRbTKs',
    image: '/clip-bathroom.jpeg',
    length: '0:24',
    width: 480,
    height: 848,
  },
  {
    id: 'clip-splashback',
    title: 'Splashback around a window',
    category: 'Kitchen',
    description: 'Marble-look pieces cut in around the window and down to the bench.',
    videoUrl: 'https://mj2duw9tdo.ufs.sh/f/BgASbCYvfENudB8EgeZcbpMF6hwnt0PKvBoeL1imS3RXjrgy',
    image: '/clip-splashback.jpeg',
    length: '0:21',
    width: 480,
    height: 848,
  },
  {
    id: 'clip-screeding',
    title: 'Screeding by hand',
    category: 'Waterproofing',
    description: 'Trowelling an outdoor screed flat before it sets.',
    videoUrl: 'https://mj2duw9tdo.ufs.sh/f/BgASbCYvfENuHFLy6MlLA2X1PZpQ3uF8kr6aUo0NICvVyOeE',
    image: '/clip-screeding.jpeg',
    length: '0:27',
    width: 848,
    height: 480,
  },
];

const displayOrder = [
  6, 8,
  17, 16, 13,
  'clip-screeding', 7,
  14, 'clip-bathroom', 11,
  9, 12, 'clip-splashback',
  4, 15, 10,
  19, 'clip-membrane', 5,
];

const position = (item) => {
  const index = displayOrder.indexOf(item.id);
  return index === -1 ? displayOrder.length : index;
};

export const galleryItems = [...projects, ...clips].sort((a, b) => position(a) - position(b));

const inCategory = (category) => (item) => item.category === category;

export const galleryFilters = [
  { slug: 'all', label: 'All', matches: () => true },
  { slug: 'bathrooms', label: 'Bathrooms', matches: inCategory('Bathroom') },
  { slug: 'kitchens', label: 'Kitchens', matches: inCategory('Kitchen') },
  { slug: 'living-rooms', label: 'Living rooms', matches: inCategory('Living Room') },
  { slug: 'steps-walkways', label: 'Steps & walkways', matches: inCategory('Corridors & Stairs') },
  { slug: 'waterproofing', label: 'Waterproofing & screed', matches: inCategory('Waterproofing') },
  { slug: 'video', label: 'Video', matches: (item) => Boolean(item.videoUrl) },
];
