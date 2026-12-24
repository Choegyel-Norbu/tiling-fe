import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowLeft, Phone, Mail, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { telHref, useSiteSettings } from '../../hooks/useSiteContent';

function countryName(code) {
  if (!code) return null;
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code);
  } catch {
    return null;
  }
}

export function ServiceNotAvailable({ country }) {
  const { phone, email } = useSiteSettings();
  const visitorCountry = countryName(country);

  return (
    <div className="bg-white min-h-screen font-sans text-slate-900">
      <section className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-12 pb-16 md:pt-20 md:pb-24">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent mb-4">Online booking</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1] mb-6">
              Online booking is only open in Australia.
            </h1>
            <p className="text-base md:text-lg text-slate-600 leading-relaxed mb-8 max-w-xl">
              {visitorCountry ? `It looks like you're visiting from ${visitorCountry}. ` : ''}
              Our crew works on homes across Perth and the surrounding suburbs, so bookings are limited to Australia.
              If you're in Australia or booking for a property here, contact us directly and we'll set up your inspection.
            </p>

            <div className="grid gap-3 mb-8 max-w-md">
              <a
                href={telHref(phone)}
                className="group flex items-center gap-4 rounded-2xl border border-slate-200 p-4 hover:border-accent hover:bg-accent/5 transition"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Phone className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">Call us</span>
                  <span className="block font-semibold text-slate-900 group-hover:text-accent">{phone}</span>
                </span>
              </a>
              <a
                href={`mailto:${email}`}
                className="group flex items-center gap-4 rounded-2xl border border-slate-200 p-4 hover:border-accent hover:bg-accent/5 transition"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Mail className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">Email us</span>
                  <span className="block break-all font-semibold text-slate-900 group-hover:text-accent">{email}</span>
                </span>
              </a>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/gallery">
                <Button size="lg" className="w-full sm:w-auto h-12 px-7 text-base bg-accent text-white hover:bg-yellow-600 shadow-sm shadow-accent/30">
                  View our work
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <Link to="/">
                <Button variant="outline" size="lg" className="w-full sm:w-auto h-12 px-7 text-base border-slate-300 text-slate-700 hover:bg-slate-50">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to home
                </Button>
              </Link>
            </div>

            <p className="mt-6 flex items-center gap-2 text-sm text-slate-500">
              <MapPin className="h-4 w-4 text-accent" />
              Serving Perth and surrounding suburbs
            </p>
          </div>

          <div className="relative hidden lg:block">
            <img
              src="/bathroom4.jpeg"
              alt="Finished walk-in shower tiling by Foskong"
              className="w-full h-[520px] object-cover rounded-2xl"
            />
            <div className="absolute bottom-5 left-5 right-5 rounded-xl bg-white/95 backdrop-blur-sm p-4 shadow-lg">
              <p className="font-semibold text-slate-900">Licensed tilers based in Perth, WA</p>
              <p className="text-sm text-slate-600">Bathrooms, kitchens, floors, waterproofing and screeding.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
