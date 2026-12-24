import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Phone, ChevronDown, LogOut, User, Calendar, Star, Shield, AlertTriangle, MapPin, BadgeCheck, ArrowRight, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { cn } from '../../utils/cn';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useServices } from '../../hooks/useServices';
import { telHref, useSiteSettings } from '../../hooks/useSiteContent';

function BrandMark() {
  return (
    <Link to="/" className="flex-shrink-0 flex items-center gap-3 cursor-pointer min-w-0">
      <img src="/logo.png" alt="" width="512" height="337" className="h-8 md:h-10 w-auto" />
      <span className="flex flex-col leading-none min-w-0">
        <span className="font-bold text-lg md:text-xl text-brand tracking-tight">Foskong</span>
        <span className="mt-1 text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500 truncate">
          Tiling and Construction
        </span>
      </span>
    </Link>
  );
}

export function Navbar() {
  const services = useServices();
  const { phone } = useSiteSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, isAdmin, isUser } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    setShowLogoutDialog(true);
    setIsUserMenuOpen(false);
  };

  const confirmLogout = () => {
    logout();
    setShowLogoutDialog(false);
    setIsOpen(false);
    showToast('You have been successfully signed out', 'success', 3000);
    navigate('/');
  };

  const servicesMenu = services.map((service) => ({
    name: service.title,
    path: `/services#${service.id}`,
    icon: service.icon,
    timeframe: service.timeframe,
  }));

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'About', path: '/about' },
  ];

  const isActive = (path) => {
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname.startsWith(path);
  };

  const desktopLinkClass = (active) => cn(
    'relative inline-flex items-center gap-1 h-16 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer',
    'after:absolute after:left-0 after:right-0 after:bottom-0 after:h-0.5 after:rounded-full after:transition-colors',
    active ? 'text-primary after:bg-accent' : 'text-slate-600 hover:text-primary after:bg-transparent'
  );

  return (
    <>
      <div className="hidden lg:block bg-primary text-slate-300 text-xs">
        <div className="max-w-7xl mx-auto px-8 h-9 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-accent" />
              Serving Perth &amp; surrounds
            </span>
            <span className="flex items-center gap-1.5">
              <BadgeCheck className="h-3.5 w-3.5 text-accent" />
              Free inspections and quotes
            </span>
          </div>
          <a href={telHref(phone)} className="flex items-center gap-1.5 hover:text-white transition-colors">
            <Phone className="h-3.5 w-3.5 text-accent" />
            {phone}
          </a>
        </div>
      </div>

      <nav className={cn(
        'bg-white/95 backdrop-blur-md border-b sticky top-0 z-50 transition-shadow',
        isScrolled ? 'border-slate-200 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.15)]' : 'border-slate-200/80'
      )}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 gap-4">
            <BrandMark />

            {/* Desktop Menu */}
            <div className="hidden md:flex md:items-center md:gap-6 lg:gap-8">
              {navLinks.map((link) => (
                <Link key={link.name} to={link.path} className={desktopLinkClass(isActive(link.path))}>
                  {link.name}
                </Link>
              ))}

              {/* Services Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setIsServicesOpen(true)}
                onMouseLeave={() => setIsServicesOpen(false)}
                onFocus={() => setIsServicesOpen(true)}
                onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setIsServicesOpen(false)}
              >
                <Link to="/services" className={desktopLinkClass(isActive('/services'))} aria-expanded={isServicesOpen}>
                  Services
                  <ChevronDown className={cn('h-4 w-4 transition-transform duration-200', isServicesOpen && 'rotate-180')} />
                </Link>

                <AnimatePresence>
                  {isServicesOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15, ease: 'easeOut' }}
                      className="absolute top-full left-1/2 -translate-x-1/2 w-[560px] bg-white rounded-xl shadow-xl ring-1 ring-slate-200 z-50"
                    >
                      <div className="grid grid-cols-2 gap-1 p-3">
                        {servicesMenu.map((service) => (
                          <Link
                            key={service.path}
                            to={service.path}
                            onClick={() => setIsServicesOpen(false)}
                            className="flex items-start gap-3 rounded-lg p-3 hover:bg-slate-50 transition-colors cursor-pointer group"
                          >
                            <span className="h-9 w-9 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-accent group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                              <service.icon className="h-4 w-4" />
                            </span>
                            <span>
                              <span className="block text-sm font-semibold text-slate-900">{service.name}</span>
                              <span className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                                <Clock className="h-3 w-3" />
                                Typically {service.timeframe}
                              </span>
                            </span>
                          </Link>
                        ))}
                      </div>
                      <div className="border-t border-slate-100 px-6 py-3 bg-slate-50 rounded-b-xl flex items-center justify-between">
                        <span className="text-xs text-slate-500">Not sure what you need? We'll inspect for free.</span>
                        <Link to="/services" onClick={() => setIsServicesOpen(false)} className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:text-yellow-700">
                          View all services
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-3 lg:gap-4 flex-shrink-0">
              <Link to="/booking" className="cursor-pointer">
                <Button className="bg-accent text-white hover:bg-yellow-600 text-sm px-5 shadow-sm shadow-accent/30">Book a Job</Button>
              </Link>

              {/* User Menu - Desktop */}
              {isAuthenticated && user && (
                <div
                  className="relative"
                  onMouseEnter={() => setIsUserMenuOpen(true)}
                  onMouseLeave={() => setIsUserMenuOpen(false)}
                >
                  <button
                    onClick={() => setIsUserMenuOpen((open) => !open)}
                    aria-expanded={isUserMenuOpen}
                    className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer"
                  >
                    {user.picture ? (
                      <img
                        src={user.picture}
                        alt={user.name || 'User'}
                        className="h-8 w-8 rounded-full flex-shrink-0"
                      />
                    ) : (
                      <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 text-sm font-semibold">
                        {(user.name || user.email || '?').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <ChevronDown className={cn(
                      'h-4 w-4 text-slate-400 transition-transform duration-200 flex-shrink-0',
                      isUserMenuOpen && 'rotate-180'
                    )} />
                  </button>

                  <AnimatePresence>
                    {isUserMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full pt-2 w-60 z-50"
                      >
                        <div className="bg-white rounded-xl shadow-xl ring-1 ring-slate-200">
                          <div className="px-4 py-3 border-b border-slate-100">
                            <p className="text-sm font-semibold text-slate-900 truncate">{user.name || 'User'}</p>
                            <p className="text-xs text-slate-500 mt-0.5 truncate">{user.email}</p>
                          </div>
                          <div className="p-1.5">
                            {isUser && (
                              <Link
                                to="/my-bookings"
                                onClick={() => setIsUserMenuOpen(false)}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                              >
                                <Calendar className="h-4 w-4 text-slate-400" />
                                <span>My Bookings</span>
                              </Link>
                            )}
                            {isUser && (
                              <Link
                                to="/review"
                                onClick={() => setIsUserMenuOpen(false)}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                              >
                                <Star className="h-4 w-4 text-slate-400" />
                                <span>My Review</span>
                              </Link>
                            )}
                            {isAdmin && (
                              <Link
                                to="/admin"
                                onClick={() => setIsUserMenuOpen(false)}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                              >
                                <Shield className="h-4 w-4 text-slate-400" />
                                <span>Admin Dashboard</span>
                              </Link>
                            )}
                            <button
                              onClick={handleLogout}
                              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <LogOut className="h-4 w-4" />
                              <span>Sign Out</span>
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="flex items-center md:hidden">
              <button
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                className="inline-flex items-center justify-center p-2 rounded-lg text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-accent cursor-pointer"
              >
                <span className="sr-only">Open main menu</span>
                {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden bg-white border-t border-slate-200 max-h-[calc(100vh-4rem)] overflow-y-auto">
            <div className="px-4 py-3 space-y-1">
              <Link
                to="/"
                onClick={() => setIsOpen(false)}
                className={cn(
                  'block px-3 py-2.5 rounded-lg text-base font-medium cursor-pointer',
                  isActive('/') ? 'bg-accent/10 text-primary' : 'text-slate-700 hover:bg-slate-50'
                )}
              >
                Home
              </Link>

              {/* Services Dropdown for Mobile */}
              <div>
                <button
                  onClick={() => setIsServicesOpen(!isServicesOpen)}
                  aria-expanded={isServicesOpen}
                  className={cn(
                    'w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-base font-medium cursor-pointer',
                    isActive('/services') ? 'bg-accent/10 text-primary' : 'text-slate-700 hover:bg-slate-50'
                  )}
                >
                  <span>Services</span>
                  <ChevronDown className={cn('h-4 w-4 transition-transform duration-200', isServicesOpen && 'rotate-180')} />
                </button>

                <AnimatePresence>
                  {isServicesOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="pl-3 py-1 space-y-0.5">
                        {servicesMenu.map((service) => (
                          <Link
                            key={service.path}
                            to={service.path}
                            onClick={() => {
                              setIsOpen(false);
                              setIsServicesOpen(false);
                            }}
                            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 cursor-pointer"
                          >
                            <service.icon className="h-4 w-4 text-slate-400" />
                            {service.name}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {navLinks.slice(1).map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'block px-3 py-2.5 rounded-lg text-base font-medium cursor-pointer',
                    isActive(link.path) ? 'bg-accent/10 text-primary' : 'text-slate-700 hover:bg-slate-50'
                  )}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="px-4 py-4 border-t border-slate-100 space-y-3">
              <Link to="/booking" onClick={() => setIsOpen(false)} className="block cursor-pointer">
                <Button className="w-full bg-accent text-white hover:bg-yellow-600">Book a Job</Button>
              </Link>
              <a href={telHref(phone)} className="flex items-center justify-center gap-2 h-10 rounded-lg border border-slate-200 text-slate-700 font-medium cursor-pointer">
                <Phone className="h-4 w-4" />
                {phone}
              </a>
            </div>

            {/* User Menu - Mobile */}
            {isAuthenticated && user && (
              <div className="px-4 py-4 border-t border-slate-100">
                <div className="flex items-center gap-3 px-3 mb-3">
                  {user.picture ? (
                    <img
                      src={user.picture}
                      alt={user.name || 'User'}
                      className="h-10 w-10 rounded-full"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center font-semibold">
                      {(user.name || user.email || '?').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{user.name || 'User'}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                </div>
                {isUser && (
                  <Link
                    to="/my-bookings"
                    onClick={() => setIsOpen(false)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Calendar className="h-4 w-4 text-slate-400" />
                    <span>My Bookings</span>
                  </Link>
                )}
                {isUser && (
                  <Link
                    to="/review"
                    onClick={() => setIsOpen(false)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Star className="h-4 w-4 text-slate-400" />
                    <span>My Review</span>
                  </Link>
                )}
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setIsOpen(false)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Shield className="h-4 w-4 text-slate-400" />
                    <span>Admin Dashboard</span>
                  </Link>
                )}
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Sign Out Confirmation Dialog */}
        <Dialog
          isOpen={showLogoutDialog}
          onClose={() => setShowLogoutDialog(false)}
          maxWidth="sm"
          position="top"
        >
          <div className="text-center py-6 px-4">
            {/* Title and Message */}
            <h2 className="text-2xl font-bold text-slate-900 mb-3">
              Sign Out?
            </h2>
            <p className="text-slate-600 mb-8 text-sm leading-relaxed">
              Are you sure you want to sign out? You'll need to sign in again to access your bookings.
            </p>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                variant="outline"
                onClick={() => setShowLogoutDialog(false)}
                className="flex-1 sm:flex-none sm:px-6"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmLogout}
                className="flex-1 sm:flex-none sm:px-6 bg-red-600 text-white hover:bg-red-700"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </Dialog>
      </nav>
    </>
  );
}
