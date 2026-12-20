import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Clock, Hammer, ArrowRight, X, Phone, Expand, CalendarCheck, ClipboardCheck, FileText, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useServices } from '../hooks/useServices';
import { SEO, SEO_CONFIG } from '../components/utils/SEO';
import { telHref, useSiteSettings } from '../hooks/useSiteContent';

const processSteps = [
  { icon: CalendarCheck, title: 'Book online', text: 'Tell us about the job in under 2 minutes, or give us a call.' },
  { icon: ClipboardCheck, title: 'Free inspection', text: 'We visit the site, check the surfaces and talk through options.' },
  { icon: FileText, title: 'Clear quote', text: 'You get a detailed quote up front, before any work begins.' },
  { icon: Sparkles, title: 'We do the work', text: 'Preparation, installation and a clean finish, done by our own team.' },
];

const scrollToService = (id) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const ServiceSection = ({ service, index, total, setPreviewImage }) => {
  const isEven = index % 2 === 0;
  const image = service.image;

  return (
    <article
      id={service.id}
      className="scroll-mt-36 py-14 lg:py-20 border-b border-slate-200 last:border-0"
    >
      <div className={`flex flex-col ${isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'} gap-10 lg:gap-16 items-center`}>
        {/* Image Column */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="w-full lg:w-1/2"
        >
          <button
            type="button"
            className="relative block w-full group cursor-pointer overflow-hidden rounded-2xl bg-slate-100 text-left"
            onClick={() => image && setPreviewImage(image)}
            aria-label={`View ${service.title} photo`}
          >
            <div className="aspect-[4/3]">
              {image ? (
                <img
                  src={image}
                  alt={service.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-slate-300">
                  <service.icon className="w-20 h-20" />
                </div>
              )}
            </div>

            <span className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-semibold text-slate-900 shadow-sm">
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            {/* Hover Overlay */}
            <span className="absolute bottom-4 right-4 flex items-center gap-1.5 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-medium text-slate-700 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
              <Expand className="h-3.5 w-3.5" />
              View larger
            </span>
          </button>
        </motion.div>

        {/* Content Column */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="w-full lg:w-1/2"
        >
          <div className="flex items-center gap-3 mb-4">
            <span className="h-10 w-10 rounded-lg bg-accent/10 text-accent flex items-center justify-center">
              <service.icon className="w-5 h-5" />
            </span>
            <span className="flex items-center gap-1.5 text-sm text-slate-500">
              <Clock className="w-4 h-4" />
              Typically {service.timeframe}
            </span>
          </div>

          <h2 className="text-2xl lg:text-3xl font-bold text-slate-900 mb-4 leading-tight">
            {service.title}
          </h2>

          <p className="text-slate-600 mb-8 leading-relaxed">
            {service.description}
          </p>

          <div className="rounded-xl border border-slate-200 divide-y divide-slate-200 mb-8">
            <div className="p-5">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2 mb-3">
                <Check className="w-4 h-4" /> Ideal for
              </h3>
              <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
                {service.useCases.map(u => (
                  <li key={u} className="text-sm text-slate-700 flex items-start gap-2">
                    <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                    {u}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-5">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2 mb-3">
                <Hammer className="w-4 h-4" /> Materials we work with
              </h3>
              <div className="flex flex-wrap gap-2">
                {service.materials.map(m => (
                  <span key={m} className="text-xs font-medium px-2.5 py-1 bg-slate-50 text-slate-700 rounded-md border border-slate-200">
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link to={`/booking?service=${service.id}`}>
              <Button size="lg" className="w-full sm:w-auto px-6 shadow-sm shadow-accent/30">
                Book this service <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link to="/gallery">
              <Button variant="outline" size="lg" className="w-full sm:w-auto px-6 border-slate-300 text-slate-700 hover:bg-slate-50">
                See our work
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </article>
  );
};

export function Services() {
  const services = useServices();
  const { phone } = useSiteSettings();
  const [previewImage, setPreviewImage] = useState(null);
  const location = useLocation();

  // Scroll to hash handling
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 300);
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [location]);

  return (
    <div className="min-h-screen bg-white">
      <SEO {...SEO_CONFIG.services} />
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-12 pb-14 md:pt-20 md:pb-20">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-12 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent mb-4">Our services</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1] mb-6">
              Craftsmanship in every detail.
            </h1>
            <p className="text-base md:text-lg text-slate-600 leading-relaxed mb-8 max-w-xl">
              From precision tiling to complete bathroom renovations, we bring professional excellence to every project.
              Every job starts with a free on-site inspection.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/booking">
                <Button size="lg" className="w-full sm:w-auto h-12 px-7 text-base shadow-sm shadow-accent/30">
                  Book a free inspection
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <a
                href={telHref(phone)}
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-md border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 transition-colors"
              >
                <Phone className="h-4 w-4" />
                {phone}
              </a>
            </div>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="grid sm:grid-cols-2 gap-3"
          >
            {services.map((service, index) => (
              <li key={service.id} className={index === services.length - 1 && services.length % 2 === 1 ? 'sm:col-span-2' : ''}>
                <a
                  href={`#${service.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToService(service.id);
                  }}
                  className="group flex items-center gap-4 h-full p-4 rounded-xl border border-slate-200 hover:border-accent hover:shadow-md transition-all"
                >
                  <span className="h-11 w-11 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-accent group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                    <service.icon className="h-5 w-5" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold text-slate-900 leading-snug">{service.title}</span>
                    <span className="block text-xs text-slate-500 mt-0.5">Typically {service.timeframe}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-accent group-hover:translate-x-0.5 transition-all shrink-0" />
                </a>
              </li>
            ))}
          </motion.ul>
        </div>
      </section>

      {/* Sticky Navigation */}
      <div className="sticky top-16 z-30 bg-white/90 backdrop-blur-md border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-center gap-1 py-2.5 overflow-x-auto no-scrollbar">
            {services.map((service) => (
              <a
                key={service.id}
                href={`#${service.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToService(service.id);
                }}
                className="px-3.5 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors whitespace-nowrap"
              >
                {service.title}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Services List */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        {services.map((service, index) => (
          <ServiceSection
            key={service.id}
            service={service}
            index={index}
            total={services.length}
            setPreviewImage={setPreviewImage}
          />
        ))}
      </section>

      <section className="bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent mb-3">How it works</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">From first call to finished job</h2>
          </div>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {processSteps.map((step, index) => (
              <li key={step.title} className="bg-white rounded-2xl border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-5">
                  <span className="h-10 w-10 rounded-lg bg-accent/10 text-accent flex items-center justify-center">
                    <step.icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-semibold text-slate-300">0{index + 1}</span>
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{step.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-20 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Ready to transform your space?</h2>
            <p className="text-slate-400 mt-2 max-w-xl">
              Book a consultation today and let our team bring your vision to life with precision and care.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link to="/booking">
              <Button size="lg" className="w-full sm:w-auto h-12 px-7">
                Book a consultation
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" size="lg" className="w-full sm:w-auto h-12 px-7 bg-transparent border-white/25 text-white hover:bg-white/10 hover:text-white">
                Get a quote
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Image Preview Modal */}
      <AnimatePresence>
        {previewImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
            onClick={() => setPreviewImage(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-7xl w-full max-h-[90vh]"
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setPreviewImage(null)}
                aria-label="Close preview"
                className="absolute -top-12 right-0 p-2 text-white/70 hover:text-white transition-colors"
              >
                <X className="w-8 h-8" />
              </button>
              <img
                src={previewImage}
                alt="Service preview"
                className="w-full h-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
