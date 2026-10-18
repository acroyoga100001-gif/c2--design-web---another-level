'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface AccordionItem {
  title: string;
  content: string | React.ReactNode;
  imageUrl?: string;
}

interface EventAccordionProps {
  items: AccordionItem[];
  className?: string;
}

const EventAccordion: React.FC<EventAccordionProps> = ({ items, className = '' }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0); // First item open by default

  const toggleItem = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {items.map((item, index) => (
        <div
          key={index}
          className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
        >
          <button
            onClick={() => toggleItem(index)}
            className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-50 transition-colors"
          >
            <h3 className="font-heading font-bold text-lg text-brand-dark pr-4">
              {item.title}
            </h3>
            <div className="flex-shrink-0">
              {openIndex === index ? (
                <ChevronUp className="text-brand-accent" size={24} />
              ) : (
                <ChevronDown className="text-gray-400" size={24} />
              )}
            </div>
          </button>
          
          {openIndex === index && (
            <div className="px-6 pb-6 animate-fade-in">
              {item.imageUrl && (
                <div className="mb-4 rounded-lg overflow-hidden">
                  <img 
                    src={item.imageUrl} 
                    alt={item.title}
                    className="w-full h-auto object-cover"
                  />
                </div>
              )}
              <div className="prose prose-sm max-w-none text-brand-gray">
                {typeof item.content === 'string' ? (
                  <div className="whitespace-pre-line">{item.content}</div>
                ) : (
                  item.content
                )}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default EventAccordion;








