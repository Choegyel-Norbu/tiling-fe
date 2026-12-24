import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Facebook, Instagram, Youtube } from 'lucide-react';
import { telHref, useSiteSettings } from '../../hooks/useSiteContent';

export function Footer() {
  const { phone, email, address, abn, licence_number, facebook_url, instagram_url, tiktok_url, youtube_url } = useSiteSettings();
  return (
    <footer className="bg-primary text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Company Info */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-white px-1.5 py-1 rounded-md">
                <img src="/logo.png" alt="" width="512" height="337" className="h-6 w-auto" />
              </div>
              <span className="font-bold text-xl text-white tracking-tight">Foskong Tiling and Construction</span>
            </div>
            <p className="text-sm leading-relaxed mb-4">
              Professional tiling and household services across Australia. Quality craftsmanship, guaranteed.
            </p>
            {(facebook_url || instagram_url || tiktok_url || youtube_url) && (
              <div className="flex space-x-4">
                {facebook_url && (
                  <a href={facebook_url} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:text-accent transition-colors"><Facebook className="h-5 w-5" /></a>
                )}
                {instagram_url && (
                  <a href={instagram_url} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-accent transition-colors"><Instagram className="h-5 w-5" /></a>
                )}
                {tiktok_url && (
                  <a href={tiktok_url} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="hover:text-accent transition-colors">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" />
                    </svg>
                  </a>
                )}
                {youtube_url && (
                  <a href={youtube_url} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="hover:text-accent transition-colors"><Youtube className="h-5 w-5" /></a>
                )}
              </div>
            )}
          </div>

          {/* Services */}
          <div>
            <h3 className="text-white font-semibold mb-4">Services</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/services#tiling-renovation" className="hover:text-accent transition-colors">Tiling and Renovation</Link></li>
              <li><Link to="/services#waterproofing" className="hover:text-accent transition-colors">Waterproofing</Link></li>
              <li><Link to="/services#screeding" className="hover:text-accent transition-colors">Screeding</Link></li>
              <li><Link to="/services#grouting" className="hover:text-accent transition-colors">Grouting</Link></li>
              <li><Link to="/services#vinyl-hybrid-flooring" className="hover:text-accent transition-colors">Vinyls and Hybrid Flooring</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Company</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-accent transition-colors">About Us</Link></li>
              <li><Link to="/gallery" className="hover:text-accent transition-colors">Our Work</Link></li>
              <li><Link to="/reviews" className="hover:text-accent transition-colors">Reviews</Link></li>
              <li><Link to="/contact" className="hover:text-accent transition-colors">Contact</Link></li>
              <li><Link to="/admin" className="hover:text-accent transition-colors">Admin Login</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-accent shrink-0" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-accent shrink-0" />
                <a href={telHref(phone)} className="hover:text-accent">{phone}</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-accent shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-accent">{email}</a>
              </li>
            </ul>
            <div className="mt-6 pt-6 border-t border-slate-700 text-xs text-slate-500">
              <p>ABN: {abn}</p>
              <p>Lic: {licence_number}</p>
            </div>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-slate-800 text-center text-sm text-slate-500">
          <p>&copy; {new Date().getFullYear()} Foskong Tiling and Construction. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

