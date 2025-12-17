'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Facebook, Instagram, Mail, Phone, MapPin, ArrowUp } from 'lucide-react';
import { SOCIAL_LINKS, LOGO_URL } from '../constants';
import { useAppContext } from '../context/AppContext';
import SmartText from './SmartText';

const Footer: React.FC = () => {
  const { isAdmin } = useAppContext();

  // Helper to render red dot on empty links
  const RedDot = ({ link }: { link: string }) => {
    if (isAdmin && (link === '#' || link === '')) {
        return <span className="inline-block w-2 h-2 bg-red-500 rounded-full animate-pulse ml-2 align-middle border border-white" title="Admin Alert: Link is empty"></span>;
    }
    return null;
  };

  return (
    <footer id="contact" className="relative bg-brand-teal text-white border-t border-white/10">
      <div className="pt-20 pb-10">
          <div className="container mx-auto px-6 relative z-10">
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
              
              {/* Brand */}
              <div className="md:col-span-1">
                <Image 
                    src={LOGO_URL} 
                    alt="ANOTHER LEVEL" 
                    width={200}
                    height={64}
                    className="h-16 w-auto object-contain brightness-0 invert opacity-90 mb-6"
                    priority
                />
                <p className="text-white/70 text-sm font-sans mb-6 leading-relaxed">
                  <SmartText id="footer_brand_desc" defaultText="Org.nr. 931164201. Professional events for authentic connection and growth." multiline />
                </p>
                <div className="flex gap-4">
                  <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer" className="p-3 bg-white/10 rounded-full border border-white/10 hover:bg-brand-accent hover:text-white transition-all duration-300 group shadow-sm">
                    <Facebook size={18} className="text-white group-hover:text-white transition-colors" />
                  </a>
                  <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" className="p-3 bg-white/10 rounded-full border border-white/10 hover:bg-brand-accent hover:text-white transition-all duration-300 group shadow-sm">
                    <Instagram size={18} className="text-white group-hover:text-white transition-colors" />
                  </a>
                </div>
              </div>

              {/* Quick Links */}
              <div>
                <h4 className="font-heading text-sm font-bold uppercase tracking-widest text-brand-accent mb-6">
                    <SmartText id="footer_h_explore" defaultText="Explore" />
                </h4>
                <ul className="space-y-3 text-sm text-white/70">
                  {['Upcoming Events', 'Our Vision', 'About Us', 'Cart'].map((item, idx) => (
                      <li key={item}>
                          <a href="#" className="hover:text-white hover:translate-x-1 inline-block transition-all duration-300">
                              <SmartText id={`footer_link_${idx}`} defaultText={item} /> <RedDot link="#" />
                          </a>
                      </li>
                  ))}
                </ul>
              </div>

              {/* Contact */}
              <div>
                <h4 className="font-heading text-sm font-bold uppercase tracking-widest text-brand-accent mb-6">
                    <SmartText id="footer_h_contact" defaultText="Contact" />
                </h4>
                <ul className="space-y-4 text-sm text-white/70">
                  <li className="flex items-start gap-3 group cursor-pointer">
                    <div className="p-1.5 bg-white/10 rounded-md border border-white/10 group-hover:bg-brand-accent transition-colors shadow-sm">
                        <Mail size={14} className="text-white group-hover:text-white" />
                    </div>
                    <a href={`mailto:${SOCIAL_LINKS.email}`} className="hover:text-white transition-colors pt-0.5">{SOCIAL_LINKS.email}</a>
                  </li>
                  <li className="flex items-start gap-3 group cursor-pointer">
                    <div className="p-1.5 bg-white/10 rounded-md border border-white/10 group-hover:bg-brand-accent transition-colors shadow-sm">
                        <Phone size={14} className="text-white group-hover:text-white" />
                    </div>
                    <span className="pt-0.5">{SOCIAL_LINKS.phone}</span>
                  </li>
                  <li className="flex items-start gap-3 group">
                    <div className="p-1.5 bg-white/10 rounded-md border border-white/10 group-hover:bg-brand-accent transition-colors shadow-sm">
                        <MapPin size={14} className="text-white group-hover:text-white" />
                    </div>
                    <div className="pt-0.5">
                        <SmartText id="footer_address" defaultText="Kongens gate 9, 0153 Oslo, Norway" multiline />
                        <p className="mt-2 text-xs text-white/40 italic font-light tracking-wide">
                            <SmartText id="footer_address_note" defaultText="Events may not be at this address; check details." />
                        </p>
                    </div>
                  </li>
                </ul>
              </div>

               {/* Newsletter / CTA */}
               <div>
                <h4 className="font-heading text-sm font-bold uppercase tracking-widest text-brand-accent mb-6">
                    <SmartText id="footer_h_community" defaultText="Community" />
                </h4>
                <div className="bg-white/5 rounded-lg p-6 border border-white/10 shadow-md">
                    <p className="text-white/70 text-sm mb-4">
                        <SmartText id="footer_community_desc" defaultText="Join our private community for exclusive updates." multiline />
                    </p>
                    <a 
                        href={SOCIAL_LINKS.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full text-center py-3 rounded-lg bg-brand-accent text-white text-xs font-bold uppercase tracking-widest hover:bg-brand-accent/90 hover:shadow-lg transition-all duration-300"
                    >
                        <SmartText id="footer_btn_fb" defaultText="Join Facebook Group" />
                    </a>
                </div>
               </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-white/40 font-normal">
              <p>
                  &copy; {new Date().getFullYear()} <SmartText id="footer_copyright" defaultText="Another Level AS. All rights reserved." />
              </p>
              <div className="flex gap-8 mt-4 md:mt-0">
                <a href="#" className="hover:text-white transition-colors"><SmartText id="footer_privacy" defaultText="Privacy Policy" /> <RedDot link="#" /></a>
                <a href="#" className="hover:text-white transition-colors"><SmartText id="footer_terms" defaultText="Terms of Sale" /> <RedDot link="#" /></a>
              </div>
              
              <button onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} className="absolute right-6 -top-6 p-4 bg-brand-teal rounded-full text-white shadow-xl hover:-translate-y-1 transition-transform border border-white/20">
                  <ArrowUp size={20} />
              </button>
            </div>
          </div>
      </div>
    </footer>
  );
};

export default Footer;