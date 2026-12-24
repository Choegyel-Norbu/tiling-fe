import { useEffect } from 'react';

/**
 * SEO component for managing page-specific meta tags
 * Updates document title and meta tags dynamically per page
 * 
 * @param {Object} props
 * @param {string} props.title - Page title (will be appended with site name)
 * @param {string} props.description - Meta description for the page
 * @param {string} props.canonical - Canonical URL path (e.g., "/services")
 * @param {string} props.type - Open Graph type (default: "website")
 * @param {string} props.image - Open Graph image URL
 * @param {Object} props.schema - Additional JSON-LD schema object
 */
export function SEO({
  title,
  description,
  canonical,
  type = 'website',
  image = '/og-image.jpg',
  schema = null,
}) {
  const siteName = 'Foskong Tiling and Construction';
  const siteUrl = 'https://www.foskongtiling.com.au';
  const fullTitle = title ? `${title} | ${siteName}` : `${siteName} | Tiler in Perth, WA`;
  const fullUrl = canonical ? `${siteUrl}${canonical}` : siteUrl;
  const fullImage = image.startsWith('http') ? image : `${siteUrl}${image}`;

  useEffect(() => {
    // Update document title
    document.title = fullTitle;

    // Helper to update or create meta tag
    const setMetaTag = (attribute, value, content) => {
      let element = document.querySelector(`meta[${attribute}="${value}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, value);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    // Update meta description
    if (description) {
      setMetaTag('name', 'description', description);
      setMetaTag('property', 'og:description', description);
      setMetaTag('name', 'twitter:description', description);
    }

    // Update title meta tags
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('name', 'twitter:title', fullTitle);

    // Update URL meta tags
    setMetaTag('property', 'og:url', fullUrl);
    setMetaTag('name', 'twitter:url', fullUrl);

    // Update image meta tags
    setMetaTag('property', 'og:image', fullImage);
    setMetaTag('name', 'twitter:image', fullImage);

    // Update type
    setMetaTag('property', 'og:type', type);

    // Update canonical link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', fullUrl);

    // Add page-specific schema if provided
    if (schema) {
      const existingSchema = document.getElementById('page-schema');
      if (existingSchema) {
        existingSchema.remove();
      }
      const schemaScript = document.createElement('script');
      schemaScript.id = 'page-schema';
      schemaScript.type = 'application/ld+json';
      schemaScript.textContent = JSON.stringify(schema);
      document.head.appendChild(schemaScript);
    }

    // Cleanup on unmount
    return () => {
      const pageSchema = document.getElementById('page-schema');
      if (pageSchema) {
        pageSchema.remove();
      }
    };
  }, [fullTitle, description, fullUrl, fullImage, type, schema]);

  return null; // This component doesn't render anything
}

// Pre-configured SEO data for each page
export const SEO_CONFIG = {
  home: {
    title: null, // Uses default
    description: "Perth tiler for bathroom and kitchen renovations, floor and wall tiling, waterproofing, screeding, grouting and vinyl & hybrid flooring. Free quotes across the Perth metro area.",
    canonical: '/',
  },
  services: {
    title: 'Our Services',
    description: 'Tiling services in Perth: bathroom and kitchen renovations, floor and wall tiling, waterproofing for showers and wet areas, screeding, grouting, and vinyl and hybrid flooring.',
    canonical: '/services',
  },
  booking: {
    title: 'Book a Service',
    description: 'Book your tiling service online. Free inspections and quotes available. Professional tiling, waterproofing, and flooring services in Perth.',
    canonical: '/booking',
  },
  gallery: {
    title: 'Project Gallery',
    description: 'Browse our portfolio of completed tiling projects in Perth. Bathroom renovations, floor tiling, waterproofing, and more. See our quality craftsmanship.',
    canonical: '/gallery',
  },
  about: {
    title: 'About Us',
    description: 'About Foskong Tiling and Construction, an owner-operated tiling business in Perth, WA. See how we work, from quote and preparation to the finished floor.',
    canonical: '/about',
  },
  contact: {
    title: 'Contact Us',
    description: 'Get in touch with Foskong Tiling and Construction for a free quote. Professional tiling services across Perth. Call us or fill out our contact form.',
    canonical: '/contact',
  },
  reviews: {
    title: 'Customer Reviews',
    description: 'Read what Perth homeowners say about Foskong Tiling and Construction\'s tiling, waterproofing and flooring work.',
    canonical: '/reviews',
  },
  leaveReview: {
    title: 'Leave a Review',
    description: 'Worked with Foskong Tiling and Construction? Tell us how we did.',
    canonical: '/review',
  },
};

export default SEO;

