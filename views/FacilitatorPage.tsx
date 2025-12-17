'use client';

import React from 'react';
import EventPageWrapper from '../components/EventPageWrapper';
import PageHeader from '../components/PageHeader';
import SmartImage from '../components/SmartImage';
import { useAppContext } from '../context/AppContext';
import { Facebook, Globe, Instagram, Youtube } from 'lucide-react';

interface FacilitatorPageProps {
    facilitatorId: string;
}

const FacilitatorPage: React.FC<FacilitatorPageProps> = ({ facilitatorId }) => {
    const { getFacilitator } = useAppContext();
    const facilitator = getFacilitator(facilitatorId);

    if (!facilitator) return <div>Facilitator not found.</div>;

    return (
        <EventPageWrapper>
            <PageHeader 
                title={facilitator.name.toUpperCase()} 
                subtitle={facilitator.role} 
                imagePrompt={facilitator.imageUrl}
                buttonText="View Events"
                onBuyClick={() => document.getElementById('bio')?.scrollIntoView({behavior:'smooth'})}
            />
            
            <div id="bio" className="container mx-auto px-4 md:px-6 mt-16 mb-24">
                <div className="flex flex-col md:flex-row gap-12 items-start">
                    {/* Left: Image & Socials */}
                    <div className="w-full md:w-1/3 sticky top-32">
                        <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white mb-8">
                            <SmartImage src={facilitator.imageUrl} className="w-full aspect-[3/4] object-cover" />
                        </div>
                        <div className="flex justify-center gap-4">
                            {facilitator.socials.website && <a href={facilitator.socials.website} target="_blank" className="p-3 bg-white shadow-md rounded-full text-brand-dark hover:text-brand-accent transition-colors"><Globe size={20}/></a>}
                            {facilitator.socials.facebook && <a href={facilitator.socials.facebook} target="_blank" className="p-3 bg-white shadow-md rounded-full text-brand-dark hover:text-blue-600 transition-colors"><Facebook size={20}/></a>}
                            {facilitator.socials.instagram && <a href={facilitator.socials.instagram} target="_blank" className="p-3 bg-white shadow-md rounded-full text-brand-dark hover:text-pink-600 transition-colors"><Instagram size={20}/></a>}
                            {facilitator.socials.youtube && <a href={facilitator.socials.youtube} target="_blank" className="p-3 bg-white shadow-md rounded-full text-brand-dark hover:text-red-600 transition-colors"><Youtube size={20}/></a>}
                        </div>
                    </div>

                    {/* Right: Bio */}
                    <div className="w-full md:w-2/3">
                        <h2 className="font-heading text-4xl font-bold text-brand-dark mb-6">About {facilitator.name.split(' ')[0]}</h2>
                        <div className="w-20 h-1.5 bg-brand-accent rounded-full mb-8" />
                        
                        <div className="prose prose-lg text-brand-gray font-light leading-relaxed whitespace-pre-line">
                            {facilitator.fullDescription}
                        </div>
                    </div>
                </div>
            </div>
        </EventPageWrapper>
    );
};

export default FacilitatorPage;
