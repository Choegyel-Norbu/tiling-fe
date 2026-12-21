import React from 'react';
import { ArrowRight, Phone, ClipboardCheck, ShieldCheck, Ruler, MapPin } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Link } from 'react-router-dom';
import { ContactSection } from '../components/layout/ContactSection';
import { SEO, SEO_CONFIG } from '../components/utils/SEO';
import { useServices } from '../hooks/useServices';
import { telHref, useSiteContent, useSiteSettings } from '../hooks/useSiteContent';

export function About() {
  const services = useServices();
  const { phone } = useSiteSettings();
  const fallbackTeam = [
    {
      name: "Rinchen Dorji",
      role: "Lead Tiler",
      image: "/leadtiler.jpeg",
      bio: "Lead tiler with extensive hands-on experience across residential and commercial projects."
    },
    {
      name: "Tandin Norbu",
      role: "Tiler",
      image: "/leadtiling1.jpeg",
      bio: "Detail-focused tiler specialising in waterproofing and precise finishes."
    },
    {
      name: "Tshering",
      role: "Tiler",
      image: "/tiling1.jpeg",
      bio: "Experienced tiler dedicated to clean lines and durable workmanship."
    }
  ];
  const teamContent = useSiteContent('team', null);
  const team = teamContent
    ? teamContent.map((member) => ({ ...member, image: member.photoUrl }))
    : fallbackTeam;

  const stats = [
    { value: '4+', label: 'Years in the trade' },
    { value: String(services.length), label: 'Specialist services' },
    { value: '1 yr', label: 'Workmanship warranty' },
    { value: 'Free', label: 'Inspection and quote' },
  ];

  const principles = [
    {
      icon: ClipboardCheck,
      title: 'We inspect before we quote',
      text: 'Every job starts with a free on-site inspection, so your quote reflects the real condition of the space.'
    },
    {
      icon: Ruler,
      title: 'Preparation done properly',
      text: 'Screeding, waterproofing and levelling are done right first, because a finish is only as good as what sits under it.'
    },
    {
      icon: ShieldCheck,
      title: 'Work that is backed',
      text: 'All work complies with Australian Standards and comes with a 1-year workmanship warranty.'
    },
  ];

  const scrollToContact = () => {
    const el = document.getElementById('about-contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-white min-h-screen font-sans text-slate-900">
      <SEO {...SEO_CONFIG.about} />

      {/* 1. Hero / Header Section */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-12 pb-16 md:pt-20 md:pb-24">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent mb-4">About Foskong</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1] mb-6">
              A Perth team dedicated to building your dream space.
            </h1>
            <p className="text-base md:text-lg text-slate-600 leading-relaxed mb-8 max-w-xl">
              We are a licensed tiling and construction crew working across Perth. From bathrooms and kitchens to floors and wet areas,
              we look after the whole job, from preparation and waterproofing to the final grout line.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/booking">
                <Button size="lg" className="w-full sm:w-auto h-12 px-7 text-base bg-accent text-white hover:bg-yellow-600 shadow-sm shadow-accent/30">
                  Book a consultation
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <Button
                variant="outline"
                size="lg"
                className="h-12 px-7 text-base border-slate-300 text-slate-700 hover:bg-slate-50"
                onClick={scrollToContact}
              >
                Get in touch
              </Button>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-slate-500">
              <MapPin className="h-4 w-4 text-accent" />
              Serving Perth and surrounding suburbs
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 md:gap-4">
            <img
              src="/bathroom1.jpeg"
              alt="Finished bathroom tiling"
              className="row-span-2 w-full h-full min-h-[320px] md:min-h-[460px] object-cover rounded-2xl"
            />
            <img
              src="/livingroom1.jpeg"
              alt="Living room floor tiling"
              className="w-full aspect-[4/3] object-cover rounded-2xl"
            />
            <img
              src="/waterproofing.jpeg"
              alt="Waterproofing membrane being applied"
              className="w-full aspect-[4/3] object-cover rounded-2xl"
            />
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <dl className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 divide-x divide-slate-200">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col py-8 px-4 md:px-8 text-center md:text-left">
              <dt className="text-sm text-slate-500 mt-1 order-2">{stat.label}</dt>
              <dd className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 order-1">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 2. Team Section */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid lg:grid-cols-3 gap-10 lg:gap-12">
          <div className="lg:pt-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent mb-3">Our team</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 mb-4">The people on your job</h2>
            <p className="text-slate-600 leading-relaxed">
              When you book with us, these are the tradespeople who turn up. No anonymous subcontractors, just a small crew
              that takes pride in clean lines and durable work.
            </p>
          </div>

          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
            {team.map((member) => (
              <article key={member.id ?? member.name}>
                <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-slate-100 mb-4">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <h3 className="font-semibold text-slate-900">{member.name}</h3>
                <p className="text-sm font-medium text-accent mb-2">{member.role}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{member.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-primary text-white">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent mb-3">How we work</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Quality you can see, and the parts you can't.</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-10">
            {principles.map((item) => (
              <div key={item.title} className="border-t border-white/15 pt-6">
                <item.icon className="h-6 w-6 text-accent mb-4" />
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-slate-400 leading-relaxed text-sm">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 pt-10 border-t border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="text-xl md:text-2xl font-semibold">Ready to start your project?</h3>
              <p className="text-slate-400 mt-1">Book a free inspection and we'll take it from there.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/booking">
                <Button size="lg" className="w-full sm:w-auto h-12 px-7 bg-accent text-white hover:bg-yellow-600">
                  Book a Job
                </Button>
              </Link>
              <a
                href={telHref(phone)}
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-md border border-white/20 font-medium hover:bg-white/10 transition-colors"
              >
                <Phone className="h-4 w-4" />
                {phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Contact & Form Section (shared with Contact page) */}
      <section id="about-contact" className="bg-white">
        <ContactSection />
      </section>

    </div>
  );
}
