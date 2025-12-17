'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, MapPin, GripHorizontal, Edit3, Upload, Download } from 'lucide-react';
import { Event, EventStatus, TimeStatus, MarketingStatus } from '../types';
import SmartImage from './SmartImage';
import { AIWebImageHandle } from './AIWebImage';

interface EventCardProps {
  event: Event;
  index: number;
  onDragStart: (index: number) => void;
  onDragEnter: (index: number) => void;
  onDragEnd: () => void;
  onClick?: () => void;
  href?: string;
  isAdmin: boolean;
}

const EventCard: React.FC<EventCardProps> = ({ event, index, onDragStart, onDragEnter, onDragEnd, onClick, href, isAdmin }) => {
  // Use timeStatus if available, otherwise fall back to status
  const timeStatus: TimeStatus = event.timeStatus || (event.status === EventStatus.ENDED ? 'ENDED' : event.status === EventStatus.ONGOING ? 'ONGOING' : 'UPCOMING');
  const isPast = timeStatus === 'ENDED';
  const isOngoing = timeStatus === 'ONGOING';
  const isFullyBooked = event.marketingStatus === MarketingStatus.FULLY_BOOKED || event.status === EventStatus.FULLY_BOOKED;
  const [isDragging, setIsDragging] = useState(false);
  const [canDrag, setCanDrag] = useState(false);
  const imageRef = useRef<AIWebImageHandle>(null);

  // Red Dot Indicator Logic
  const isLinkEmpty = !href && (!event.link || event.link === '#' || event.link.trim() === '');
  const hasEmptyAction = isLinkEmpty && !onClick;
  const showRedDot = isAdmin && hasEmptyAction;
  
  // Use href if provided, otherwise fall back to onClick
  const cardHref = href || (event.link && event.link !== '#' ? event.link : undefined);

  // Drag Handlers
  const handleDragStart = (e: React.DragEvent) => {
    if (!canDrag) {
        e.preventDefault();
        return;
    }
    setIsDragging(true);
    onDragStart(index);
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => {
        const target = e.target as HTMLElement;
        target.style.opacity = '0.5';
    }, 0);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    setIsDragging(false);
    onDragEnd();
    const target = e.target as HTMLElement;
    target.style.opacity = '1';
  };

  const handleClick = (e: React.MouseEvent) => {
    if (canDrag) {
      e.preventDefault();
      return;
    }
    if (!cardHref && onClick) {
      onClick();
    }
  };

  const cardClassName = `group relative h-[450px] md:h-[500px] w-full rounded-xl overflow-hidden shadow-xl bg-white border border-gray-100 transition-all duration-300 cursor-pointer
    ${isDragging ? 'scale-95 ring-4 ring-brand-accent border-dashed border-2' : 'hover:-translate-y-2 hover:shadow-2xl hover:shadow-brand-accent/10'}
    ${isPast ? 'opacity-80 hover:opacity-100 grayscale hover:grayscale-0' : ''}`;

  const cardContent = (
    <>
      {/* --- ADMIN: RED DOT INDICATOR (Center) --- */}
      {showRedDot && (
        <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
            <span className="w-4 h-4 bg-red-500 rounded-full border-2 border-white animate-pulse shadow-lg" title="Admin Alert: No Link or Action Assigned" />
        </div>
      )}

      {/* --- DRAG HANDLE (TOP LEFT) --- */}
      {isAdmin && (
        <div 
            className="absolute top-0 left-0 z-40 bg-brand-teal text-white p-3 rounded-br-2xl cursor-grab active:cursor-grabbing hover:bg-brand-accent transition-colors shadow-lg group-hover:scale-105 opacity-0 group-hover:opacity-100 duration-300"
            title="Drag to move this module"
            onMouseEnter={() => setCanDrag(true)}
            onMouseLeave={() => setCanDrag(false)}
            onMouseDown={(e) => {
                e.stopPropagation(); 
                setCanDrag(true);
            }}
            onClick={(e) => e.stopPropagation()}
        >
            <GripHorizontal size={20} />
        </div>
      )}

      {/* --- STATUS BADGES (Moved to Top Left area under drag handle or next to it to free Top Right for Admin Controls) --- */}
      <div className={`absolute top-4 ${isAdmin ? 'left-16' : 'right-4'} z-20 flex flex-col items-start gap-2 pointer-events-auto opacity-100 transition-opacity`}>
        {/* Time Status */}
        {timeStatus === 'ENDED' && (
            <span className="px-3 py-1.5 bg-gray-400 rounded-md text-white/90 text-[10px] font-bold uppercase tracking-widest">
                Ended
            </span>
        )}
        {timeStatus === 'ONGOING' && (
            <span className="px-3 py-1.5 bg-blue-500 rounded-md text-white text-[10px] font-bold uppercase tracking-widest shadow-md">
                Ongoing
            </span>
        )}
        {timeStatus === 'UPCOMING' && !isAdmin && (
            <span className="px-3 py-1.5 bg-brand-accent rounded-md text-white text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-brand-accent/30">
                Upcoming
            </span>
        )}
        
        {/* Marketing Status */}
        {event.marketingStatus && !isPast && (
            <span className={`px-3 py-1.5 rounded-md text-white text-[10px] font-bold uppercase tracking-widest shadow-md ${
                event.marketingStatus === MarketingStatus.FULLY_BOOKED ? 'bg-red-500' :
                event.marketingStatus === MarketingStatus.TWO_SPOTS_LEFT || event.marketingStatus === MarketingStatus.FOUR_SPOTS_LEFT ? 'bg-orange-500' :
                event.marketingStatus === MarketingStatus.SIX_SPOTS_LEFT || event.marketingStatus === MarketingStatus.TEN_SPOTS_LEFT ? 'bg-yellow-500' :
                event.marketingStatus === MarketingStatus.FEW_SPOTS_LEFT ? 'bg-yellow-400' :
                'bg-green-500'
            }`}>
                {event.marketingStatus}
            </span>
        )}
        {isFullyBooked && !event.marketingStatus && (
            <span className="px-3 py-1.5 bg-red-500 rounded-md text-white text-[10px] font-bold uppercase tracking-widest shadow-md">
                Fully Booked
            </span>
        )}
      </div>

       {/* --- ADMIN CONTROLS (Restored White Buttons - Top Right) --- */}
       {isAdmin && (
        <div className="absolute top-4 right-4 z-50 flex gap-2 animate-[fadeIn_0.5s_ease-out]">
            <button 
                onClick={(e) => { e.stopPropagation(); imageRef.current?.openEditor(); }}
                className="p-2 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-md border border-gray-200 transition-all hover:scale-105"
                title="Edit Image"
            >
                <Edit3 size={14} />
            </button>
            <button 
                onClick={(e) => { e.stopPropagation(); imageRef.current?.openUpload(); }}
                className="p-2 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-md border border-gray-200 transition-all hover:scale-105"
                title="Upload Image"
            >
                <Upload size={14} />
            </button>
            <button 
                onClick={(e) => { e.stopPropagation(); imageRef.current?.downloadImage(); }}
                className="p-2 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-md border border-gray-200 transition-all hover:scale-105"
                title="Download Image"
            >
                <Download size={14} />
            </button>
        </div>
      )}

      {/* Image Background */}
      <div className="absolute inset-0 z-0 bg-gray-100">
        <SmartImage 
            ref={imageRef}
            src={event.imageUrl} 
            type="CARD"
            className={`w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 ${isPast ? 'grayscale opacity-60' : 'opacity-100'}`}
            alt={event.title}
            hideDefaultButton={true} // Manual controls
            readOnly={!isAdmin}
        />
      </div>
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-white via-white/20 to-transparent opacity-90 transition-opacity duration-300 pointer-events-none" />

      {/* Content Area */}
      <div className="absolute bottom-0 left-0 w-full p-4 md:p-6 z-20 pointer-events-none">
        <div className="bg-white/80 backdrop-blur-xl rounded-lg p-5 md:p-6 border border-white/50 group-hover:bg-white/95 transition-colors duration-300 pointer-events-auto shadow-lg">
            {/* Date & Location */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-brand-accent text-[10px] md:text-xs font-bold tracking-wide mb-3 uppercase">
                <div className="flex items-center gap-1.5">
                    <Calendar size={12} className="md:w-[14px] md:h-[14px]" />
                    <span>{event.date}</span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-500">
                    <MapPin size={12} className="md:w-[14px] md:h-[14px]" />
                    <span>{event.location}</span>
                </div>
            </div>
            
            <h3 className="font-heading text-xl md:text-2xl font-bold text-brand-dark mb-2 leading-tight group-hover:text-brand-accent transition-colors duration-300 line-clamp-2">
                {event.title}
            </h3>
            
            {event.subtitle && (
                <p className="text-brand-gray font-sans text-xs md:text-sm font-normal mb-4 line-clamp-2">
                    {event.subtitle}
                </p>
            )}

            <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
                <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-brand-dark">View Details</span>
                <div className="p-1.5 md:p-2 rounded-full bg-brand-accent text-white transform translate-x-0 group-hover:translate-x-2 transition-transform duration-300 shadow-md">
                    <ArrowRight size={14} className="md:w-4 md:h-4" />
                </div>
            </div>
        </div>
      </div>
    </>
  );

  // Wrap in Link if href is provided and not dragging
  if (cardHref && !canDrag) {
    return (
      <Link
        href={cardHref}
        draggable={canDrag}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={(e) => {
          e.preventDefault();
          onDragEnter(index);
        }}
        className={cardClassName}
      >
        {cardContent}
      </Link>
    );
  }

  return (
    <div
      draggable={canDrag}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={(e) => {
        e.preventDefault();
        onDragEnter(index);
      }}
      onClick={handleClick}
      className={cardClassName}
    >
      {cardContent}
    </div>
  );
};

export default EventCard;



