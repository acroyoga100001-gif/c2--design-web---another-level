'use client';

import React from 'react';
import PageHeader from '../components/PageHeader';
import EventPageWrapper from '../components/EventPageWrapper';
import RegistrationForm from '../components/RegistrationForm';
import SmartText from '../components/SmartText';
import SmartImage from '../components/SmartImage';
import { useAppContext } from '../context/AppContext';
import { EventStatus } from '../types';
import { MapPin, Calendar, Clock, Sparkles } from 'lucide-react';

interface DynamicEventPageProps {
    eventId: string;
}

const DynamicEventPage: React.FC<DynamicEventPageProps> = ({ eventId }) => {
    const { getEvent, getFacilitator, setCurrentPage, setViewId } = useAppContext();
    const event = getEvent(eventId);

    if (!event) return <div className="pt-32 text-center">Event not found.</div>;

    const facilitatorList = event.facilitatorIds?.map(id => getFacilitator(id)).filter(Boolean) || [];

    const handleFacilitatorClick = (fid: string) => {
        setViewId(fid);
        setCurrentPage('facilitator-profile');
    };

    return (
        <EventPageWrapper>
            <PageHeader 
                title={event.title} 
                subtitle={event.subtitle || event.type}
                imagePrompt={event.imageUrl}
                buttonText="Register Now"
            />
            
            <div className="container mx-auto px-4 md:px-6 mt-10 md:mt-16 relative z-20 mb-24">
                <div className="glass-panel rounded-2xl md:rounded-3xl p-6 md:p-16 mb-12 shadow-xl border border-white/60">
                     
                     {/* Info Bar */}
                     <div className="flex flex-wrap gap-6 justify-center mb-10 text-brand-dark font-bold text-sm uppercase tracking-wide">
                        <div className="flex items-center gap-2"><Calendar className="text-brand-accent"/> {event.date}</div>
                        {event.startTime && <div className="flex items-center gap-2"><Clock className="text-brand-accent"/> {event.startTime} - {event.endTime}</div>}
                        <div className="flex items-center gap-2"><MapPin className="text-brand-accent"/> {event.address || event.location}</div>
                     </div>

                     <div className="text-center md:text-left mb-8 md:mb-10">
                         <h3 className="text-2xl md:text-3xl font-bold text-brand-dark leading-tight">
                            <SmartText id={`event_${event.id}_desc_header`} defaultText={event.subtitle || "Experience Something New"} />
                         </h3>
                         <div className="h-1 w-20 bg-brand-accent mt-4 md:mt-6 rounded-full mx-auto md:mx-0" />
                     </div>

                    <div className="prose prose-base md:prose-lg max-w-none text-brand-gray font-light leading-relaxed whitespace-pre-line">
                        {event.description}
                    </div>

                    {/* Program */}
                    {event.program && (
                        <div className="mt-12 p-8 bg-brand-teal/5 rounded-2xl">
                            <h4 className="font-heading font-bold text-xl mb-4 text-brand-dark">Program</h4>
                            <div className="whitespace-pre-line text-brand-gray">{event.program}</div>
                        </div>
                    )}

                    {/* Facilitators */}
                    {facilitatorList.length > 0 && (
                        <div className="mt-12">
                            <h4 className="font-heading font-bold text-xl mb-6 text-brand-dark text-center md:text-left">Facilitators</h4>
                            <div className="grid md:grid-cols-2 gap-6">
                                {facilitatorList.map(fac => fac && (
                                    <div key={fac.id} onClick={() => handleFacilitatorClick(fac.id)} className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-md cursor-pointer hover:shadow-lg transition-all group">
                                        <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-brand-accent">
                                            <SmartImage src={fac.imageUrl} className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <h5 className="font-bold text-brand-dark group-hover:text-brand-accent transition-colors">{fac.name}</h5>
                                            <p className="text-xs text-brand-gray">{fac.role}</p>
                                        </div>
                                        <Sparkles size={16} className="ml-auto text-brand-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                
                {event.timeStatus !== 'PAST EXPERIENCES' && (
                    <RegistrationForm 
                        eventName={event.title} 
                        ticketCategory={event.id} // This links to dynamic pricing in context
                        customTickets={[{ id: 'std', label: 'Standard Ticket', price: 0 }]} // Fallback
                    />
                )}
            </div>
        </EventPageWrapper>
    );
};

export default DynamicEventPage;
