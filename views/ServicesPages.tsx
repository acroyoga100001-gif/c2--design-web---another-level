'use client';

import React from 'react';
import PageHeader from '../components/PageHeader';
import EventPageWrapper from '../components/EventPageWrapper';
import RegistrationForm from '../components/RegistrationForm';
import SmartText from '../components/SmartText';
import { SERVICE_DETAILS, WORKSHOP_LIST } from '../constants';
import { useAppContext } from '../context/AppContext';
import { Book, Feather, Activity, Sparkles, Brain, Check, Clock, Ticket, Send } from 'lucide-react';
import { PageView } from '../types';

export const ServicesPage: React.FC = () => {
    const { setCurrentPage } = useAppContext();
    return (
        <div className="pt-24 md:pt-32 pb-20 container mx-auto px-4 md:px-6">
            <h1 className="text-3xl md:text-6xl font-heading font-bold text-brand-dark text-center mb-4 md:mb-6">
                <SmartText id="services_main_title" defaultText="Our Services" />
            </h1>
            <p className="text-base md:text-xl text-brand-gray text-center max-w-2xl mx-auto mb-12 md:mb-20 font-light px-4">
                <SmartText id="services_main_desc" defaultText="Discover our curated offerings designed to nurture your mind, body, and creative spirit." multiline />
            </p>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {[
                    { title: SERVICE_DETAILS.makeBook.title, desc: "Craft your legacy. A guided journey from idea to manuscript.", icon: <Book />, view: 'service-make-book' },
                    { title: SERVICE_DETAILS.massage.title, desc: "A ritual of harmony. Ideal for emotional well-being.", icon: <Feather />, view: 'service-massage' },
                    { title: SERVICE_DETAILS.acroyoga.title, desc: "Build trust, strength, and community through playful movement.", icon: <Activity />, view: 'service-acroyoga' },
                    { title: SERVICE_DETAILS.holistic.title, desc: "Integrated healing for Mind, Body, and Spirit.", icon: <Sparkles />, view: 'service-holistic' },
                    { title: "Workshops", desc: "Deep dive learning experiences for personal growth.", icon: <Brain />, view: 'service-workshops' },
                ].map((s, idx) => (
                    <div key={s.title} onClick={() => setCurrentPage(s.view as PageView)} className="p-8 md:p-10 rounded-3xl bg-white border border-gray-100 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer group relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent/5 rounded-bl-[100px] transition-transform group-hover:scale-150 duration-500 ease-out" />
                        
                        <div className="w-14 h-14 rounded-2xl bg-brand-accent/10 flex items-center justify-center text-brand-accent mb-6 md:mb-8 group-hover:bg-brand-accent group-hover:text-white transition-colors relative z-10 shadow-sm">
                            {React.cloneElement(s.icon as React.ReactElement<any>, { size: 28 })}
                        </div>
                        
                        <h3 className="text-xl md:text-2xl font-bold text-brand-dark mb-3 relative z-10">
                            {/* Note: In lists, ideally we use stable IDs. Here using idx for simplicity of bulk implementation */}
                            <SmartText id={`service_card_title_${idx}`} defaultText={s.title} />
                        </h3>
                        <p className="text-sm md:text-base text-brand-gray leading-relaxed relative z-10">
                             <SmartText id={`service_card_desc_${idx}`} defaultText={s.desc} multiline />
                        </p>
                        
                        <div className="mt-8 flex items-center text-sm font-bold text-brand-accent uppercase tracking-widest opacity-0 transform translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                            Learn More <Check size={16} className="ml-2" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const SimpleServicePage: React.FC<{ 
    title: string; 
    desc: string; 
    icon: React.ReactNode; 
    imagePrompt: string; 
    children?: React.ReactNode;
    ticketCategory?: string;
}> = ({ title, desc, icon, imagePrompt, children, ticketCategory }) => {
    
    const { isAdmin } = useAppContext();
    // Unique ID base for sub-pages
    const pageId = title.toLowerCase().replace(/\s+/g, '_');

    const handleBuyClick = () => {
         document.getElementById('registration')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <EventPageWrapper>
             <PageHeader 
                title={title} 
                subtitle="Service" 
                imagePrompt={imagePrompt} 
                onBuyClick={handleBuyClick} 
                buttonText={`Buy ${title}`}
            />
             <div className="container mx-auto px-4 md:px-6 mt-10 md:mt-20 mb-20">
                 <div className="max-w-4xl mx-auto glass-panel p-6 md:p-20 rounded-2xl md:rounded-3xl text-center relative overflow-hidden">
                     <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-accent via-purple-400 to-brand-teal" />
                     
                     <div className="w-16 h-16 md:w-20 md:h-20 mx-auto bg-brand-accent/5 rounded-full flex items-center justify-center text-brand-accent mb-6 md:mb-8">
                        {React.cloneElement(icon as React.ReactElement<any>, { size: 32 })}
                     </div>
                     
                     <h2 className="text-2xl md:text-3xl font-heading font-bold text-brand-dark mb-6 md:mb-8">
                        <SmartText id={`subpage_title_${pageId}`} defaultText={title} />
                     </h2>
                     <p className="text-base md:text-xl text-brand-gray leading-relaxed font-light mb-8 md:mb-12 whitespace-pre-line px-2">
                        <SmartText id={`subpage_desc_${pageId}`} defaultText={desc} multiline />
                     </p>
                     
                     {children}
                     
                     {/* Always show registration form at bottom */}
                     <div className="mt-8 md:mt-12 text-left animate-[fadeIn_0.5s_ease-out]">
                        <RegistrationForm eventName={title} ticketCategory={ticketCategory} />
                     </div>
                 </div>
             </div>
        </EventPageWrapper>
    );
};

export const MassagePage: React.FC = () => {
    return (
        <SimpleServicePage 
            title={SERVICE_DETAILS.massage.title}
            desc={SERVICE_DETAILS.massage.description}
            icon={<Feather />} 
            imagePrompt="[WEB_IMG: HERO | Meditative massage, spa, soft light, crystals, relaxing atmosphere, pastel teal and lavender]" 
            ticketCategory="massage"
        >
            <div className="grid md:grid-cols-2 gap-6 md:gap-8 text-left max-w-2xl mx-auto mb-12 bg-white/50 p-6 md:p-8 rounded-2xl border border-brand-teal/10">
                <div>
                    <h4 className="font-bold text-brand-dark uppercase tracking-widest text-xs mb-3">Consist In</h4>
                    <ul className="space-y-3 text-brand-gray font-light text-sm md:text-base">
                        <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 bg-brand-accent rounded-full mt-2 flex-shrink-0"/><SmartText id="massage_li_1" defaultText="Breathing and meditative guidance to improve harmony." /></li>
                        <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 bg-brand-accent rounded-full mt-2 flex-shrink-0"/><SmartText id="massage_li_2" defaultText="Full body relaxing massage." /></li>
                    </ul>
                </div>
                <div className="mt-4 md:mt-0">
                     <h4 className="font-bold text-brand-dark uppercase tracking-widest text-xs mb-3">Details</h4>
                     <div className="flex items-center gap-3 text-brand-dark mb-2 text-sm md:text-base">
                        <Clock size={16} className="text-brand-accent"/> <span className="font-bold">Total: {SERVICE_DETAILS.massage.duration}</span>
                     </div>
                     <div className="flex items-center gap-3 text-brand-dark text-sm md:text-base">
                        <Ticket size={16} className="text-brand-accent"/> <span className="font-bold">Price: {SERVICE_DETAILS.massage.price}</span>
                     </div>
                </div>
            </div>
        </SimpleServicePage>
    );
};

export const HolisticTherapyPage: React.FC = () => {
    const { isAdmin } = useAppContext();
    const handleBookClick = () => {
        document.getElementById('registration')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <EventPageWrapper>
            <PageHeader 
                title={SERVICE_DETAILS.holistic.title} 
                subtitle="Mind, Body & Spirit" 
                imagePrompt="[WEB_IMG: HERO | Holistic therapy session, soft lighting, spiritual connection, peaceful, crystals, incense smoke, pastel teal]" 
                onBuyClick={handleBookClick}
                buttonText="Book a Session"
            />
            <div className="container mx-auto px-4 md:px-6 mt-16 md:mt-20 mb-24">
                <div className="text-center max-w-3xl mx-auto mb-12 md:mb-20">
                    <p className="text-xl md:text-2xl text-brand-dark font-heading leading-relaxed italic">
                        "<SmartText id="holistic_quote" defaultText="True healing is not just the absence of pain, but the return to wholeness." />"
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-6 md:gap-8 mb-16">
                    {SERVICE_DETAILS.holistic.components.map((item, i) => (
                        <div key={item.title} className="p-8 md:p-10 bg-white rounded-3xl shadow-xl border border-gray-100 hover:scale-105 transition-transform duration-300">
                            <div className={`w-14 h-14 md:w-16 md:h-16 mx-auto rounded-2xl flex items-center justify-center mb-6 md:mb-8 ${i === 0 ? "bg-blue-50 text-blue-600" : i === 1 ? "bg-teal-50 text-teal-600" : "bg-purple-50 text-purple-600"}`}>
                                {i === 0 ? <Brain size={32}/> : i === 1 ? <Activity size={32}/> : <Sparkles size={32}/>}
                            </div>
                            <h3 className="text-xl md:text-2xl font-bold text-brand-dark mb-4 text-center">
                                <SmartText id={`holistic_card_title_${i}`} defaultText={item.title} />
                            </h3>
                            <p className="text-sm md:text-base text-brand-gray leading-relaxed text-center font-light">
                                <SmartText id={`holistic_card_text_${i}`} defaultText={item.text} multiline />
                            </p>
                        </div>
                    ))}
                </div>

                <RegistrationForm 
                    eventName="Holistic Therapy" 
                    ticketCategory="holistic"
                />
            </div>
        </EventPageWrapper>
    );
};

export const MakeBookPage: React.FC = () => {
    const MakeBookEditor = React.lazy(() => import('@/components/book-editor/MakeBookEditor').then(m => ({ default: m.default })));
    
    return (
        <React.Suspense fallback={
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-accent mx-auto mb-4"></div>
                    <p className="text-brand-gray">Loading editor...</p>
                </div>
            </div>
        }>
            <MakeBookEditor />
        </React.Suspense>
    );
};

export const WorkshopsPage: React.FC = () => {
    return (
        <EventPageWrapper>
             <PageHeader 
                title="WORKSHOPS" 
                subtitle="Expand Your Horizons" 
                imagePrompt="[WEB_IMG: HERO | Group workshop, learning, acroyoga, bright airy studio, people laughing, soft focus]" 
             />
             <div className="container mx-auto px-4 md:px-6 mt-16 md:mt-20 mb-24">
                 <div className="grid lg:grid-cols-3 gap-10 md:gap-16">
                     
                     {/* Workshop List */}
                     <div className="lg:col-span-2">
                         <div className="flex items-center gap-4 mb-8 md:mb-10">
                             <div className="p-3 bg-brand-accent/10 rounded-lg text-brand-accent">
                                 <Brain size={24} className="md:w-7 md:h-7" />
                             </div>
                             <h3 className="text-2xl md:text-3xl font-heading font-bold text-brand-dark">
                                 <SmartText id="workshops_list_title" defaultText="Curriculum & Experiences" />
                             </h3>
                         </div>
                         
                         <div className="grid md:grid-cols-2 gap-4 md:gap-6">
                             {WORKSHOP_LIST.map((w, idx) => (
                                 <div key={w} className="flex items-center gap-3 md:gap-4 p-4 md:p-5 bg-white rounded-xl border border-gray-100 shadow-sm hover:border-brand-accent/30 hover:shadow-md transition-all group cursor-default">
                                     <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-brand-accent group-hover:scale-150 transition-transform flex-shrink-0" />
                                     <span className="text-sm md:text-base text-brand-dark font-medium group-hover:text-brand-accent transition-colors">
                                         <SmartText id={`workshop_item_${idx}`} defaultText={w} />
                                     </span>
                                 </div>
                             ))}
                         </div>
                     </div>

                     {/* Request Form */}
                     <div className="bg-gradient-to-br from-brand-teal to-brand-dark text-white p-8 md:p-10 rounded-3xl shadow-2xl h-fit sticky top-32">
                         <h3 className="text-xl md:text-2xl font-bold mb-4 flex items-center gap-2">
                             <Sparkles className="text-brand-accent" /> Custom Request
                         </h3>
                         <p className="text-white/70 mb-8 font-light leading-relaxed text-sm md:text-base">
                             Do you have a specific topic or need a personalized session for your group? Let's co-create something magical.
                         </p>
                         <form className="space-y-4">
                             <div>
                                <label className="text-xs uppercase font-bold tracking-wider text-white/50 mb-1 block">Your Name</label>
                                <input type="text" className="w-full p-3 md:p-4 bg-white/10 border border-white/20 rounded-xl focus:outline-none focus:border-brand-accent text-white placeholder-white/30 text-sm" placeholder="Name" />
                             </div>
                             <div>
                                <label className="text-xs uppercase font-bold tracking-wider text-white/50 mb-1 block">Your Email</label>
                                <input type="email" className="w-full p-3 md:p-4 bg-white/10 border border-white/20 rounded-xl focus:outline-none focus:border-brand-accent text-white placeholder-white/30 text-sm" placeholder="Email" />
                             </div>
                             <div>
                                <label className="text-xs uppercase font-bold tracking-wider text-white/50 mb-1 block">Your Vision</label>
                                <textarea rows={4} className="w-full p-3 md:p-4 bg-white/10 border border-white/20 rounded-xl focus:outline-none focus:border-brand-accent text-white placeholder-white/30 resize-none text-sm" placeholder="Describe your idea..."></textarea>
                             </div>
                             <button className="w-full py-3 md:py-4 bg-brand-accent text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-white hover:text-brand-accent transition-all shadow-lg mt-4 text-sm md:text-base">
                                 <Send size={18} /> Send Request
                             </button>
                         </form>
                     </div>
                 </div>
             </div>
        </EventPageWrapper>
    );
};