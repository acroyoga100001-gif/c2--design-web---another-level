'use client';

import React from 'react';
import { MapPin, ExternalLink } from 'lucide-react';

interface MapButtonsProps {
  address: string;
  className?: string;
}

const MapButtons: React.FC<MapButtonsProps> = ({ address, className = '' }) => {
  if (!address) return null;

  // Generate Google Maps URL
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  
  // Generate Apple Maps URL
  const appleMapsUrl = `http://maps.apple.com/?q=${encodeURIComponent(address)}`;

  return (
    <div className={`flex flex-col sm:flex-row gap-3 ${className}`}>
      <a
        href={googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 border-gray-200 rounded-xl font-bold text-sm text-gray-700 hover:bg-gray-50 hover:border-brand-accent transition-all shadow-sm"
      >
        <MapPin size={18} className="text-red-500" />
        Open in Google Maps
        <ExternalLink size={14} />
      </a>
      <a
        href={appleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 border-gray-200 rounded-xl font-bold text-sm text-gray-700 hover:bg-gray-50 hover:border-brand-accent transition-all shadow-sm"
      >
        <MapPin size={18} className="text-blue-500" />
        Open in Apple Maps
        <ExternalLink size={14} />
      </a>
    </div>
  );
};

export default MapButtons;








