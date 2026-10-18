'use client';

import React, { useEffect, useState } from 'react';
import { BuyerPersona, TitleOption, Genre } from '@/types';
import { generateBuyerPersonas } from '@/utils/bookEditorService';
import { Loader2, Users, Target, HeartPulse } from 'lucide-react';

interface Props {
  selectedTitle: TitleOption;
  genre: Genre;
  language: string;
  onComplete: (persona: BuyerPersona) => void;
  translations?: any;
}

const Step2Persona: React.FC<Props> = ({ selectedTitle, genre, language, onComplete, translations }) => {
  const [personas, setPersonas] = useState<BuyerPersona[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchPersonas = async () => {
      try {
        const results = await generateBuyerPersonas(selectedTitle.title, genre, language);
        if (mounted) {
          const sorted = [
             ...results.filter(p => p.type === 'crisis'),
             ...results.filter(p => p.type === 'enthusiast')
          ];
          setPersonas(sorted);
          setLoading(false);
        }
      } catch (e) {
        console.error(e);
        if (mounted) setLoading(false);
      }
    };
    fetchPersonas();
    return () => { mounted = false; };
  }, [selectedTitle, genre, language]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-12 h-12 text-brand-accent animate-spin mb-4" />
        <h2 className="text-xl font-heading font-semibold text-brand-dark">{translations?.loading || "Decoding Reader Psychology..."}</h2>
        <p className="text-brand-gray mt-2">Identifying Enthusiasts & Crisis Archetypes for "{selectedTitle.title}" ({language})</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-brand-accent/10 rounded-lg">
            <Users className="text-brand-accent w-6 h-6" />
          </div>
          <h2 className="text-3xl font-heading font-bold text-brand-dark">{translations?.title || "Target Audience Archetypes"}</h2>
        </div>
        <p className="text-brand-gray max-w-2xl">
          {translations?.subtitle || "Who is this book for? You can target Enthusiasts or Crisis Personas."}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {personas.map((persona) => {
          const isCrisis = persona.type === 'crisis';
          return (
            <button
              key={persona.id || persona.name}
              onClick={() => onComplete(persona)}
              className={`flex flex-col text-left h-full border-2 rounded-xl p-6 transition-all duration-300 group hover:-translate-y-1 relative overflow-hidden glass-card
                ${isCrisis 
                  ? 'border-red-400/50 hover:shadow-xl hover:shadow-red-400/20' 
                  : 'border-brand-accent/30 hover:border-brand-accent hover:shadow-xl hover:shadow-brand-accent/20'
                }
              `}
            >
              <div className="mb-4 flex justify-between items-start w-full">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-heading font-bold uppercase tracking-wide border
                  ${isCrisis 
                    ? 'bg-red-500 text-white border-red-600' 
                    : 'bg-brand-accent/20 text-brand-dark border-brand-accent/30'}
                `}>
                  {isCrisis ? 'High Stakes Need' : 'Enthusiast'}
                </span>
                {isCrisis && <HeartPulse className="w-5 h-5 text-red-500 animate-pulse" />}
              </div>

              <h3 className={`text-xl font-heading font-bold mb-3 transition-colors
                ${isCrisis ? 'text-red-600' : 'text-brand-dark group-hover:text-brand-accent'}
              `}>
                {persona.name}
              </h3>
              
              <p className="text-brand-gray text-sm mb-4 flex-grow">{persona.description}</p>
              
              <div className={`mt-4 pt-4 border-t ${isCrisis ? 'border-red-200' : 'border-brand-accent/30'}`}>
                <div className="flex items-start gap-2">
                  <Target className={`w-4 h-4 mt-1 flex-shrink-0 ${isCrisis ? 'text-red-500' : 'text-brand-accent'}`} />
                  <p className={`text-xs italic ${isCrisis ? 'text-red-600' : 'text-brand-gray'}`}>"{persona.motivation}"</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Step2Persona;





