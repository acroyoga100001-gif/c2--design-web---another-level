'use client';

import React, { useRef } from 'react';
import { Ticket, Edit3, Upload, Download } from 'lucide-react';
import SmartImage from './SmartImage';
import SmartText from './SmartText';
import { AIWebImageHandle } from './AIWebImage';
import { useAppContext } from '../context/AppContext';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    imagePrompt: string;
    onBuyClick?: () => void;
    buttonText?: string;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, imagePrompt, onBuyClick, buttonText }) => {
    const { isAdmin } = useAppContext();
    const imageRef = useRef<AIWebImageHandle>(null);

    // Create unique IDs based on title to avoid collisions if multiple headers exist
    const safeId = title.toLowerCase().replace(/\s+/g, '_');

    // Default button text if not provided
    const finalButtonText = buttonText || `Buy ${title} Ticket`;

    const handleScrollToRegistration = () => {
        if (onBuyClick) {
            onBuyClick();
        } else {
             const element = document.getElementById('registration');
             if (element) {
                 element.scrollIntoView({ behavior: 'smooth' });
             }
        }
    };

    return (
        <div className="relative min-h-[60vh] md:min-h-[70vh] w-full overflow-hidden flex items-center justify-center py-32 md:py-0">
             {/* ADMIN CONTROLS */}
             {isAdmin && (
                <div className="absolute top-28 right-4 z-50 flex gap-2 animate-[fadeIn_0.5s_ease-out]">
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

            <div className="absolute inset-0 bg-tone-teal">
                 <SmartImage 
                    ref={imageRef}
                    src={imagePrompt} 
                    type="HERO" 
                    className="w-full h-full object-cover" 
                    hideDefaultButton={true}
                    readOnly={!isAdmin}
                />
            </div>
             <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent" />
             
             <div className="relative z-10 text-center px-4 max-w-4xl flex flex-col items-center animate-[fadeIn_0.8s_ease-out]">
                 <h1 className="font-heading text-3xl md:text-5xl lg:text-7xl font-bold text-brand-dark mb-3 md:mb-4 drop-shadow-sm leading-tight break-words max-w-full">
                    <SmartText id={`header_title_${safeId}`} defaultText={title} />
                 </h1>
                 {subtitle && (
                    <p className="font-sans text-xs md:text-lg lg:text-xl text-brand-accent uppercase tracking-[0.2em] md:tracking-[0.3em] font-bold mb-8 md:mb-10">
                        <SmartText id={`header_sub_${safeId}`} defaultText={subtitle} />
                    </p>
                 )}
                 <button 
                    onClick={handleScrollToRegistration}
                    className="px-8 py-3 md:px-10 md:py-4 bg-brand-accent text-white font-bold uppercase tracking-widest rounded-full hover:bg-brand-accent/90 shadow-2xl hover:shadow-brand-accent/50 transition-all duration-300 transform hover:-translate-y-1 flex items-center gap-2 text-xs md:text-base mt-2"
                >
                    <Ticket size={18} className="md:w-5 md:h-5" /> 
                    <SmartText id={`header_btn_${safeId}`} defaultText={finalButtonText} />
                </button>
             </div>
        </div>
    );
};

export default PageHeader;