'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Menu, X, ShoppingBag, ChevronDown, Lock, User, Monitor, Smartphone, Shield, ShieldOff, Bell } from 'lucide-react';
import { LOGO_URL } from '../constants';
import { PageView, EventStatus, NavItem } from '../types';
import { useAppContext } from '../context/AppContext';
import NotificationsPanel from './NotificationsPanel';

const Navbar: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { cartCount, isMobileView, events, isAdmin, toggleAdmin, toggleMobileView, unreadNotificationsCount } = useAppContext();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  // Dynamic Navigation Logic: Get last 2 non-ended events
  const upcomingEvents = events
    .filter(e => e.status !== EventStatus.ENDED && e.addToMenu)
    .slice(0, 3);
  
  const dynamicNavItems: NavItem[] = [
    { label: 'Home', view: 'home' as PageView },
    // Inject Upcoming Events Directly into Menu
    ...upcomingEvents.map(event => ({
        label: event.title,
        view: (event.id === '1' ? 'connection-party' : event.id === '2' ? 'emotional-strength' : 'dynamic-event') as PageView,
        eventId: event.id
    })),
    { label: 'Vision', view: 'vision' as PageView },
    { label: 'About Us', view: 'about' as PageView },
    { label: 'Contact', view: 'contact' as PageView },
    { label: 'Books', view: 'books' as PageView },
    { 
        label: 'Services', 
        view: 'services' as PageView,
        subItems: [
            { label: 'Make your own book', view: 'service-make-book' as PageView },
            { label: 'Meditative Massage', view: 'service-massage' as PageView },
            { label: 'Acroyoga Class', view: 'service-acroyoga' as PageView },
            { label: 'Holistic Therapy', view: 'service-holistic' as PageView },
            { label: 'Workshops', view: 'service-workshops' as PageView },
        ]
    },
    { label: 'Form Editor', view: 'form-editor' as PageView },
  ];

  if (isAdmin) {
      dynamicNavItems.push({ label: 'ADMIN DASHBOARD', view: 'admin-dashboard' as PageView });
  }

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Helper function to get href from view
  const getHref = (view: PageView, id?: string): string => {
    if (view === 'home') return '/';
    if (view === 'dynamic-event' && id) {
      // Try to find event and use smart routing
      const event = events.find(e => e.id === id);
      if (event) {
        const title = event.title.toLowerCase();
        if (title.includes('connection party iv') || id === '1') return '/events/connection-party';
        if (title.includes('emotional strength') || id === '2') return '/events/emotional-strength';
        if (title.includes('connection party iii') || title.includes('connection party 3')) return '/events/connection-party-iii';
        if (title.includes('tantra infinity')) return '/events/tantra-infinity-festival';
        if (title.includes('erogenous zones') || title.includes('lbb massage')) return '/events/erogenous-zones';
        if (title.includes('6quality') || title.includes('6 quality')) return '/events/6quality-festival';
      }
      return `/events/${id}`;
    }
    if (view === 'connection-party') return '/events/connection-party';
    if (view === 'emotional-strength') return '/events/emotional-strength';
    if (view === 'vision') return '/vision';
    if (view === 'about') return '/about';
    if (view === 'contact') return '/contact';
    if (view === 'books') return '/books';
    if (view === 'services') return '/services';
    if (view === 'service-make-book') return '/services/make-book';
    if (view === 'service-massage') return '/services/massage';
    if (view === 'service-acroyoga') return '/services/acroyoga';
    if (view === 'service-holistic') return '/services/holistic';
    if (view === 'service-workshops') return '/services/workshops';
    if (view === 'admin-dashboard') return '/admin/dashboard';
    if (view === 'form-editor') return '/form-editor';
    return '/';
  };

  const handleNavClick = (view: PageView, id?: string) => {
      setIsMobileMenuOpen(false);
      setActiveDropdown(null);
      // Para navegación programática (después de acciones), usar router.push
      const href = getHref(view, id);
      router.push(href);
      window.scrollTo(0, 0);
  };

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-[100] transition-all duration-300 ease-in-out ${
        isScrolled
          ? 'bg-white/70 backdrop-blur-lg py-3 border-b border-white/20 shadow-sm'
          : 'bg-transparent py-6'
      }`}
    >
      <div className="container mx-auto px-6 flex justify-between items-center relative">
        {/* Logo and Switches Container */}
        <div className="flex flex-col items-start gap-3">
          <Link href="/" className="relative z-50 group block focus:outline-none">
              <div className="relative">
                  <Image 
                      src={LOGO_URL} 
                      alt="ANOTHER LEVEL" 
                      width={200}
                      height={56}
                      className="h-12 md:h-14 w-auto object-contain brightness-0 opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                      priority
                  />
              </div>
          </Link>
          
          {/* Admin/User and Mobile/Desktop Toggles - Outside menu, below logo */}
          <div className="flex items-center gap-2">
            {/* Admin/User Toggle */}
            <button
              onClick={toggleAdmin}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all text-xs ${
                isAdmin 
                  ? 'bg-red-500/10 border-red-500/30 text-red-600 hover:bg-red-500/20' 
                  : 'bg-white/40 border-white/60 text-brand-dark hover:bg-brand-accent hover:border-brand-accent hover:text-white'
              }`}
              title={isAdmin ? 'Switch to User Mode' : 'Switch to Admin Mode'}
            >
              {isAdmin ? <Shield size={14} /> : <ShieldOff size={14} />}
              <span className="font-heading font-bold uppercase tracking-wider hidden sm:inline">
                {isAdmin ? 'Admin' : 'User'}
              </span>
            </button>

            {/* Mobile/Desktop Toggle */}
            <button
              onClick={toggleMobileView}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all text-xs ${
                isMobileView 
                  ? 'bg-blue-500/10 border-blue-500/30 text-blue-600 hover:bg-blue-500/20' 
                  : 'bg-white/40 border-white/60 text-brand-dark hover:bg-brand-accent hover:border-brand-accent hover:text-white'
              }`}
              title={isMobileView ? 'Switch to Desktop View' : 'Switch to Mobile View'}
            >
              {isMobileView ? <Smartphone size={14} /> : <Monitor size={14} />}
              <span className="font-heading font-bold uppercase tracking-wider hidden sm:inline">
                {isMobileView ? 'Mobile' : 'Desktop'}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Menu - Hidden if isMobileView is true */}
        <div className={`${isMobileView ? 'hidden' : 'hidden lg:flex'} items-center space-x-5 xl:space-x-7`}>
          {dynamicNavItems.map((item) => (
            <div key={item.label} className="relative group/nav">
                {!item.subItems ? (
                  <Link
                    href={getHref(item.view, item.eventId)}
                    className={`flex items-center gap-1 text-sm font-heading font-medium tracking-wide transition-all duration-300 relative py-2 ${
                        pathname === '/' && item.view === 'home' || pathname.includes(item.view.toLowerCase().replace(/\s+/g, '-'))
                        ? 'text-brand-accent' 
                        : item.label === 'ADMIN DASHBOARD' ? 'text-red-500 font-bold' : 'text-brand-dark hover:text-brand-teal'
                    }`}
                  >
                    {item.label}
                    <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-brand-accent transform scale-x-0 transition-transform duration-300 origin-left ${pathname === '/' && item.view === 'home' || pathname.includes(item.view.toLowerCase().replace(/\s+/g, '-')) ? 'scale-x-100' : 'group-hover/nav:scale-x-100'}`}></span>
                  </Link>
                ) : (
                  <>
                    <button
                      className={`flex items-center gap-1 text-sm font-heading font-medium tracking-wide transition-all duration-300 relative py-2 ${
                          pathname.includes(item.view.toLowerCase().replace(/\s+/g, '-')) || (item.subItems && item.subItems.some(sub => pathname.includes(sub.view.toLowerCase().replace(/\s+/g, '-'))))
                          ? 'text-brand-accent' 
                          : 'text-brand-dark hover:text-brand-teal'
                      }`}
                    >
                      {item.label}
                      <ChevronDown size={14} className="group-hover/nav:rotate-180 transition-transform duration-300"/>
                      <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-brand-accent transform scale-x-0 transition-transform duration-300 origin-left ${pathname.includes(item.view.toLowerCase().replace(/\s+/g, '-')) ? 'scale-x-100' : 'group-hover/nav:scale-x-100'}`}></span>
                    </button>

                    {/* Dropdown */}
                    <div className="absolute top-full left-0 w-64 pt-2 opacity-0 translate-y-2 pointer-events-none group-hover/nav:opacity-100 group-hover/nav:translate-y-0 group-hover/nav:pointer-events-auto transition-all duration-300 ease-out">
                        <div className="bg-white/95 backdrop-blur-xl border border-brand-teal/10 rounded-lg shadow-xl p-2 flex flex-col gap-1">
                            {item.subItems.map((sub) => (
                                <Link
                                    key={sub.label}
                                    href={getHref(sub.view)}
                                    className={`text-left px-4 py-3 rounded-md text-sm font-sans transition-colors flex items-center justify-between group/sub ${pathname.includes(sub.view.toLowerCase().replace(/\s+/g, '-')) ? 'bg-brand-accent/10 text-brand-accent' : 'text-brand-dark hover:bg-brand-teal/5 hover:text-brand-teal'}`}
                                >
                                    {sub.label}
                                </Link>
                            ))}
                        </div>
                    </div>
                  </>
                )}
            </div>
          ))}
          
          <button 
            onClick={() => handleNavClick('cart')}
            className="relative flex items-center gap-2 px-5 py-2 rounded-full bg-white/40 border border-white/60 text-brand-dark hover:bg-brand-accent hover:border-brand-accent hover:text-white hover:shadow-[0_0_20px_rgba(42,157,143,0.4)] transition-all duration-300 transform hover:-translate-y-0.5 group backdrop-blur-sm ml-2"
          >
            <ShoppingBag size={16} className="text-brand-dark group-hover:text-white" />
            <span className="text-xs font-heading font-bold uppercase tracking-wider">Cart</span>
            {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-accent text-[10px] text-white font-bold border-2 border-white group-hover:bg-white group-hover:text-brand-accent animate-bounce">
                    {cartCount}
                </span>
            )}
             {cartCount > 0 && (
                <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full animate-ping opacity-75"></span>
             )}
          </button>
        </div>

        {/* Mobile Toggle - Shown if lg:hidden OR isMobileView is true */}
        <button
          className={`${isMobileView ? 'block' : 'lg:hidden'} relative z-50 text-brand-dark p-2 rounded-lg hover:bg-white/20 transition-colors`}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 bg-white/98 backdrop-blur-xl z-40 flex flex-col pt-24 pb-8 px-8 overflow-y-auto transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
          isMobileMenuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-full pointer-events-none'
        }`}
      >
        <div className="flex flex-col items-center space-y-6">
            {dynamicNavItems.map((item) => (
                <div key={item.label} className="w-full text-center">
                    <button
                        onClick={() => {
                            if (item.subItems) {
                                setActiveDropdown(activeDropdown === item.label ? null : item.label);
                            } else {
                                handleNavClick(item.view, item.eventId);
                            }
                        }}
                        className={`text-2xl font-heading font-semibold transition-colors tracking-tight flex items-center justify-center gap-2 mx-auto ${pathname === '/' && item.view === 'home' || pathname.includes(item.view.toLowerCase().replace(/\s+/g, '-')) ? 'text-brand-accent' : 'text-brand-dark'}`}
                    >
                        {item.label}
                        {item.subItems && <ChevronDown size={20} className={`transition-transform duration-300 ${activeDropdown === item.label ? 'rotate-180' : ''}`}/>}
                    </button>
                    
                    {/* Mobile Submenu */}
                    {item.subItems && (
                        <div className={`overflow-hidden transition-all duration-300 ${activeDropdown === item.label ? 'max-h-96 mt-4 opacity-100' : 'max-h-0 opacity-0'}`}>
                            <div className="flex flex-col gap-4 bg-brand-accent/5 rounded-2xl p-6 border border-brand-accent/10">
                                {item.subItems.map(sub => (
                                    <button
                                        key={sub.label}
                                        onClick={() => handleNavClick(sub.view)}
                                        className="text-lg text-brand-gray font-medium hover:text-brand-accent"
                                    >
                                        {sub.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            ))}
            
            <button 
                onClick={() => handleNavClick('cart')}
                className="w-full max-w-xs px-10 py-4 mt-8 rounded-full bg-brand-accent text-white font-bold tracking-widest uppercase shadow-xl hover:shadow-[0_0_30px_rgba(42,157,143,0.6)] transition-all flex items-center justify-center gap-3 relative"
            >
                <ShoppingBag size={20} />
                View Cart
                {cartCount > 0 && (
                    <span className="bg-white text-brand-accent px-2 py-0.5 rounded-full text-xs font-bold absolute top-3 right-8">{cartCount}</span>
                )}
            </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;