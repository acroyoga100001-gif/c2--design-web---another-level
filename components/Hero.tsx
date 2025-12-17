'use client';

import React, { useRef } from 'react';
import { ChevronDown, ArrowRight, Edit3, Upload, Download } from 'lucide-react';
import SmartImage from './SmartImage';
import SmartText from './SmartText'; // Imported SmartText
import { HERO_BG } from '../constants';
import { AIWebImageHandle } from './AIWebImage';
import { useAppContext } from '../context/AppContext';

const Hero: React.FC = () => {
  const { isAdmin } = useAppContext();
  const imageRef = useRef<AIWebImageHandle>(null);

  return (
    <section className="relative w-full h-screen overflow-hidden flex items-center group/hero">
      
      {/* ADMIN CONTROLS */}
      {isAdmin && (
        <div className="absolute top-28 right-4 z-50 flex flex-col gap-2 animate-[fadeIn_0.5s_ease-out]">
            <button 
                onClick={(e) => { e.stopPropagation(); imageRef.current?.openEditor(); }}
                className="p-3 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-lg border border-gray-200 transition-all hover:scale-105"
                title="Edit Image"
            >
                <Edit3 size={18} />
            </button>
            <button 
                onClick={(e) => { e.stopPropagation(); imageRef.current?.openUpload(); }}
                className="p-3 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-lg border border-gray-200 transition-all hover:scale-105"
                title="Upload Image"
            >
                <Upload size={18} />
            </button>
            <button 
                onClick={(e) => { e.stopPropagation(); imageRef.current?.downloadImage(); }}
                className="p-3 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-lg border border-gray-200 transition-all hover:scale-105"
                title="Download Image"
            >
                <Download size={18} />
            </button>
        </div>
      )}

      {/* Background Image Wrapper */}
      <div className="absolute inset-0 z-0 bg-tone-teal">
         <SmartImage 
            ref={imageRef}
            src={HERO_BG}
            type="HERO"
            className="w-full h-full object-cover transform scale-105"
            alt="Hero Background"
            hideDefaultButton={true}
         />
      </div>
      
      {/* Light Overlay */}
      <div className="absolute inset-0 z-0 bg-gradient-to-r from-white/90 md:from-white/80 via-white/60 md:via-white/40 to-transparent pointer-events-none" />
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-white/60 via-transparent to-transparent opacity-80 pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 md:px-6 pt-32 md:pt-48 pointer-events-none">
        <div className="max-w-3xl text-left pointer-events-auto">
            <div className="inline-block px-4 py-1.5 rounded-full bg-brand-accent/10 backdrop-blur-sm border border-brand-accent/20 mb-6 md:mb-8 animate-[fadeIn_1s_ease-out]">
                <SmartText 
                    id="hero_badge" 
                    defaultText="Connect • Grow • Celebrate" 
                    as="span" 
                    className="text-brand-accent font-heading text-[10px] md:text-xs font-bold uppercase tracking-[0.2em]" 
                />
            </div>
            
            <h1 className="font-heading text-4xl md:text-7xl lg:text-8xl text-brand-dark font-extrabold leading-[1.1] mb-6 md:mb-8 tracking-tight drop-shadow-sm break-words">
                <SmartText id="hero_title_1" defaultText="ELEVATE YOUR" as="span" /> <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-accent to-brand-teal">
                    <SmartText id="hero_title_2" defaultText="REALITY" as="span" />
                </span>
            </h1>
            
            <p className="max-w-xl text-brand-gray font-sans text-base md:text-xl leading-relaxed mb-8 md:mb-10 font-normal pr-4 md:pr-0">
                <SmartText 
                    id="hero_desc" 
                    defaultText="Join a community dedicated to authentic connection and personal growth. Experience events that matter." 
                    multiline={true}
                />
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                <a 
                    href="#upcoming-experiences" 
                    className="group relative px-6 md:px-8 py-3.5 md:py-4 bg-brand-accent text-white font-heading font-bold rounded-lg overflow-hidden shadow-[0_10px_30px_rgba(42,157,143,0.3)] hover:shadow-[0_10px_40px_rgba(42,157,143,0.5)] transition-all duration-300 transform hover:-translate-y-1 text-center sm:text-left flex items-center justify-center sm:justify-start gap-2 text-sm md:text-base"
                >
                    <span className="relative z-10 flex items-center gap-2">
                        <SmartText id="hero_btn_explore" defaultText="EXPLORE EVENTS" /> <ArrowRight size={18} />
                    </span>
                    <div className="absolute inset-0 bg-white/20 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out" />
                </a>
                
                <a 
                    href="#vision" 
                    className="px-6 md:px-8 py-3.5 md:py-4 bg-white/40 md:bg-transparent border border-brand-dark/20 text-brand-dark font-heading font-bold rounded-lg hover:bg-brand-accent hover:border-brand-accent hover:text-white hover:shadow-[0_10px_30px_rgba(42,157,143,0.3)] transition-all duration-300 backdrop-blur-sm text-center text-sm md:text-base flex items-center justify-center"
                >
                     <SmartText id="hero_btn_vision" defaultText="OUR VISION" />
                </a>
            </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-6 md:bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce z-10">
        <a href="#upcoming-experiences" className="p-3 rounded-full bg-white/80 border border-brand-dark/10 hover:bg-brand-accent hover:border-brand-accent transition-colors cursor-pointer block shadow-lg">
             <ChevronDown className="text-brand-dark hover:text-white" size={24} />
        </a>
      </div>
    </section>
  );
};

export default Hero;