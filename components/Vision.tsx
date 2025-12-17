'use client';

import React, { useRef } from 'react';
import { Sparkles, Edit3, Upload, Download } from 'lucide-react';
import SmartImage from './SmartImage';
import SmartText from './SmartText';
import { VISION_IMG } from '../constants';
import { AIWebImageHandle } from './AIWebImage';
import { useAppContext } from '../context/AppContext';

const Vision: React.FC = () => {
  const { isAdmin } = useAppContext();
  const imageRef = useRef<AIWebImageHandle>(null);

  return (
    <section id="vision" className="py-24 relative overflow-hidden bg-tone-teal">
      
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white rounded-full blur-[120px] pointer-events-none opacity-60" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-tone-purple rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col lg:flex-row gap-16 items-center">
            
            {/* Image Column */}
            <div className="lg:w-1/2 w-full">
                <div className="relative group">
                    
                    {/* ADMIN CONTROLS */}
                    {isAdmin && (
                        <div className="absolute top-4 right-4 z-50 flex gap-2 animate-[fadeIn_0.5s_ease-out]">
                             <button 
                                onClick={(e) => { e.stopPropagation(); imageRef.current?.openEditor(); }}
                                className="p-2.5 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-lg border border-gray-200 transition-all hover:scale-105"
                                title="Edit Image"
                            >
                                <Edit3 size={16} />
                            </button>
                            <button 
                                onClick={(e) => { e.stopPropagation(); imageRef.current?.openUpload(); }}
                                className="p-2.5 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-lg border border-gray-200 transition-all hover:scale-105"
                                title="Upload Image"
                            >
                                <Upload size={16} />
                            </button>
                            <button 
                                onClick={(e) => { e.stopPropagation(); imageRef.current?.downloadImage(); }}
                                className="p-2.5 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-lg border border-gray-200 transition-all hover:scale-105"
                                title="Download Image"
                            >
                                <Download size={16} />
                            </button>
                        </div>
                    )}

                    <div className="absolute inset-0 bg-brand-accent rounded-3xl blur opacity-20 group-hover:opacity-40 transition-opacity duration-700" />
                    <div className="relative">
                        <SmartImage 
                            ref={imageRef}
                            src={VISION_IMG}
                            type="CARD"
                            alt="Meditation Group" 
                            className="relative w-full h-[500px] object-cover rounded-3xl shadow-2xl border border-white z-10 transition-transform duration-700 group-hover:scale-[1.01]"
                            hideDefaultButton={true}
                        />
                    </div>
                    
                    {/* Floating Badge */}
                    <div className="absolute -bottom-6 -right-6 z-20 bg-white/90 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-white/50 hidden md:block animate-[bounce_3s_infinite]">
                        <Sparkles className="text-brand-accent w-8 h-8 mb-2" />
                        <span className="text-xs font-bold uppercase tracking-widest text-brand-gray block">
                            <SmartText id="vision_badge_top" defaultText="Transform Your" />
                        </span>
                        <span className="text-lg font-heading font-bold text-brand-dark block">
                            <SmartText id="vision_badge_bot" defaultText="Mindset" />
                        </span>
                    </div>
                </div>
            </div>

            {/* Content Column */}
            <div className="lg:w-1/2 w-full text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-brand-teal/10 mb-6 shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-brand-accent animate-pulse"></span>
                    <span className="text-brand-accent font-bold text-xs tracking-[0.2em] uppercase">
                        <SmartText id="vision_pill" defaultText="Our Vision" />
                    </span>
                </div>
                
                <h2 className="font-heading text-4xl md:text-5xl lg:text-6xl text-brand-dark mb-8 leading-tight font-bold">
                    <SmartText id="vision_h2_1" defaultText="Creating Spaces for" as="span" /> <br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-accent to-brand-teal">
                        <SmartText id="vision_h2_2" defaultText="Radical Transformation" as="span" />
                    </span>
                </h2>
                
                <div className="space-y-6 text-brand-gray font-sans text-lg font-light leading-relaxed">
                    <p>
                        <SmartText id="vision_p1" defaultText="Another Level is more than just events; it is a movement towards deeper connection, emotional resilience, and shared joy. We curate experiences that blend ancient wisdom with modern psychology." multiline />
                    </p>
                    <p>
                        <SmartText id="vision_p2" defaultText="Whether through dance, meditation, or immersive festivals, our goal is to help you design a life of purpose and authentic connection." multiline />
                    </p>
                </div>
            </div>
        </div>
      </div>
    </section>
  );
};

export default Vision;