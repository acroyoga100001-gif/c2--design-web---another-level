'use client';

import React from 'react';
import Hero from '../components/Hero';
import Vision from '../components/Vision';
import EventCard from '../components/EventCard';
import SmartText from '../components/SmartText';
import { EventStatus } from '../types';
import { useAppContext } from '../context/AppContext';
import { calculateTimeStatus, parseEventDateForSorting } from '../utils/eventStatusCalculator';

const SectionHeading: React.FC<{ title: string; subtitle?: string; idPrefix: string }> = ({ title, subtitle, idPrefix }) => (
    <div className="text-center mb-10 md:mb-16">
        {subtitle && (
            <span className="text-brand-accent font-bold text-[10px] md:text-xs tracking-[0.2em] uppercase block mb-3">
                <SmartText id={`${idPrefix}_sub`} defaultText={subtitle} />
            </span>
        )}
        <h2 className="font-heading text-3xl md:text-5xl text-brand-dark font-bold px-2">
            <SmartText id={`${idPrefix}_title`} defaultText={title} />
        </h2>
        <div className="w-12 md:w-16 h-1 bg-gradient-to-r from-transparent via-brand-accent to-transparent mx-auto mt-4 md:mt-6 rounded-full" />
    </div>
);

const HomePage: React.FC = () => {
    // CRITICAL CHANGE: Get events from Context (Live Database), NOT from constants file.
    const { isAdmin, events } = useAppContext();

    // Helper function to get event URL based on event title or ID
    const getEventUrl = (event: { id: string; title: string }): string => {
        const title = event.title.toLowerCase();
        
        // Map specific events to their routes
        if (event.id === '1' || title.includes('connection party iv')) {
            return '/events/connection-party';
        }
        if (event.id === '2' || title.includes('emotional strength')) {
            return '/events/emotional-strength';
        }
        if (title.includes('connection party iii') || title.includes('connection party 3')) {
            return '/events/connection-party-iii';
        }
        if (title.includes('tantra infinity')) {
            return '/events/tantra-infinity-festival';
        }
        if (title.includes('erogenous zones') || title.includes('lbb massage')) {
            return '/events/erogenous-zones';
        }
        if (title.includes('6quality') || title.includes('6 quality')) {
            return '/events/6quality-festival';
        }
        
        // For all other events, use dynamic route
        return `/events/${event.id}`;
    };

    // Helper function to get the current timeStatus for an event
    // Always recalculates to ensure accuracy based on current date
    const getCurrentTimeStatus = (event: any): string => {
        // Always recalculate timeStatus in real-time (it's dynamic based on current date)
        const calculatedStatus = calculateTimeStatus(event);
        
        // Map old database values to new format for compatibility
        const oldStatus = event.timeStatus;
        if (oldStatus === 'UPCOMING') {
            return calculatedStatus; // Recalculate to get correct status
        }
        if (oldStatus === 'ENDED') {
            return 'PAST EXPERIENCES'; // Map old value
        }
        
        // Use calculated status (most reliable)
        return calculatedStatus;
    };

    // Filter events from the Live Database
    // Only show published events, and use timeStatus for categorization
    // Handle undefined isPublished as true (for legacy events) or false (for new drafts)
    const publishedEvents = events.filter(e => {
      // If isPublished is explicitly false, exclude it
      // If isPublished is undefined or true, include it (undefined = legacy events that should be shown)
      return e.isPublished !== false;
    });

    // Calculate timeStatus for each event and categorize
    // Note: Ongoing events stay in "Upcoming Experiences" until the date has ended
    // IMPORTANT: Always recalculate timeStatus in real-time, don't rely on stored value
    const upcomingEvents = publishedEvents
        .filter(e => {
            const timeStatus = getCurrentTimeStatus(e);
            return timeStatus === 'UPCOMING EXPERIENCES' || timeStatus === 'ONGOING';
        })
        .sort((a, b) => {
            // Sort by date (upcoming first - closest dates first)
            const dateA = parseEventDateForSorting(a);
            const dateB = parseEventDateForSorting(b);
            return dateA.getTime() - dateB.getTime();
        });

    const pastEvents = publishedEvents
        .filter(e => {
            const timeStatus = getCurrentTimeStatus(e);
            return timeStatus === 'PAST EXPERIENCES';
        })
        .sort((a, b) => {
            // Sort by date (most recent first)
            const dateA = parseEventDateForSorting(a);
            const dateB = parseEventDateForSorting(b);
            return dateB.getTime() - dateA.getTime();
        });

    return (
        <>
            <Hero />
            
            {/* UPCOMING EVENTS SECTION */}
            <section className="py-16 md:py-24 relative bg-gray-50/50">
                <div className="container mx-auto px-4 md:px-6 relative z-10">
                     <SectionHeading title="Upcoming Experiences" idPrefix="home_upcoming" />
                     
                     {upcomingEvents.length === 0 ? (
                         <div className="text-center text-gray-400 py-10">
                             <p>No upcoming events scheduled at the moment.</p>
                         </div>
                     ) : (
                         <div id="upcoming-experiences" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10 scroll-mt-32">
                            {upcomingEvents.map((event, i) => {
                                // Determine route based on event title or ID
                                const eventUrl = getEventUrl(event);
                                return (
                                    <EventCard 
                                        key={event.id}
                                        event={event} 
                                        index={i}
                                        isAdmin={isAdmin}
                                        onDragStart={() => {}} 
                                        onDragEnter={() => {}}
                                        onDragEnd={() => {}}
                                        href={eventUrl}
                                    />
                                );
                            })}
                         </div>
                     )}
                </div>
            </section>

             {/* PAST EVENTS SECTION */}
            <section className="py-16 relative bg-gray-100">
                <div className="container mx-auto px-4 md:px-6 relative z-10">
                     <div className="mb-10 text-center opacity-70">
                         <h2 className="font-heading text-2xl md:text-3xl text-brand-dark font-bold">
                             <SmartText id="home_past_title" defaultText="Past Experiences" />
                         </h2>
                         <p className="text-brand-gray mt-2 text-sm md:text-base">
                             <SmartText id="home_past_sub" defaultText="Memories of previous gatherings" />
                         </p>
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10 opacity-70 hover:opacity-100 transition-opacity">
                        {pastEvents.length === 0 ? (
                            <div className="text-center text-gray-400 py-10 col-span-full">
                                <p>No past events to display.</p>
                            </div>
                        ) : (
                            pastEvents.map((event, i) => (
                                <EventCard 
                                    key={event.id}
                                    event={event} 
                                    index={i + 10}
                                    isAdmin={isAdmin}
                                    onDragStart={() => {}} 
                                    onDragEnter={() => {}}
                                    onDragEnd={() => {}}
                                    href={getEventUrl(event)}
                                />
                            ))
                        )}
                     </div>
                </div>
            </section>

            <Vision />
        </>
    );
};

export default HomePage;
