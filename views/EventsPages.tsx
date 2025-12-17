'use client';

import React from 'react';
import PageHeader from '../components/PageHeader';
import EventPageWrapper from '../components/EventPageWrapper';
import RegistrationForm from '../components/RegistrationForm';
import EventAccordion from '../components/EventAccordion';
import MapButtons from '../components/MapButtons';
import SmartText from '../components/SmartText';
import SmartImage from '../components/SmartImage';
import { EVENTS } from '../constants';
import { useAppContext } from '../context/AppContext';
import { Music, Heart, Users, Calendar, Clock, MapPin, Share2 } from 'lucide-react';

export const ConnectionPartyPage: React.FC = () => {
    return (
        <EventPageWrapper>
            <PageHeader 
                title="CONNECTION PARTY" 
                subtitle="Cacao, Connection & Movement"
                imagePrompt={EVENTS[0].imageUrl}
                buttonText="Buy Party Ticket"
            />
            
            <div className="container mx-auto px-4 md:px-6 mt-10 md:mt-16 relative z-20 mb-24">
                <div className="glass-panel rounded-2xl md:rounded-3xl p-6 md:p-16 mb-12 shadow-xl border border-white/60">
                     <div className="text-center md:text-left mb-8 md:mb-10">
                         <h3 className="text-2xl md:text-3xl font-bold text-brand-dark leading-tight">
                            <SmartText id="cp_intro_h3" defaultText="Let’s enjoy and feel warmer with connected hearts." />
                         </h3>
                         <div className="h-1 w-20 bg-brand-accent mt-4 md:mt-6 rounded-full mx-auto md:mx-0" />
                     </div>

                    <div className="prose prose-base md:prose-lg max-w-none text-brand-gray font-light leading-relaxed text-justify md:text-left">
                        <p className="mb-8">
                            <SmartText id="cp_desc_p1" defaultText="This isn't just a party; it's a journey into the heart of human connection. The evening begins with a Sacred Cacao Ritual, designed to gently open the emotional pathways and ground us in the present moment." multiline />
                        </p>
                        
                        <div className="grid md:grid-cols-2 gap-6 md:gap-8 mt-12">
                            <div className="bg-white/80 p-6 md:p-8 rounded-2xl border border-gray-100 shadow-lg hover:shadow-xl transition-shadow group text-center md:text-left">
                                <div className="w-12 h-12 bg-purple-50 rounded-full flex items-center justify-center text-purple-600 mb-4 mx-auto md:mx-0 group-hover:scale-110 transition-transform">
                                    <Music size={24} />
                                </div>
                                <strong className="text-brand-dark text-lg md:text-xl block mb-2">
                                    <SmartText id="cp_card1_title" defaultText="Ecstatic Dance Floor" />
                                </strong>
                                <span className="text-sm md:text-base text-brand-gray">
                                    <SmartText id="cp_card1_desc" defaultText="A judgment-free space driven by organic tribal house and melodic techno. Move as you feel, without words, allowing your body to express what your voice cannot." multiline />
                                </span>
                            </div>
                            
                            <div className="bg-white/80 p-6 md:p-8 rounded-2xl border border-gray-100 shadow-lg hover:shadow-xl transition-shadow group text-center md:text-left">
                                <div className="w-12 h-12 bg-teal-50 rounded-full flex items-center justify-center text-brand-accent mb-4 mx-auto md:mx-0 group-hover:scale-110 transition-transform">
                                    <Heart size={24} />
                                </div>
                                <strong className="text-brand-dark text-lg md:text-xl block mb-2">
                                    <SmartText id="cp_card2_title" defaultText="Social Connection Zone" />
                                </strong>
                                <span className="text-sm md:text-base text-brand-gray">
                                    <SmartText id="cp_card2_desc" defaultText="A dedicated softer space for meaningful conversations, facilitated exercises, and simply resting in the warmth of community." multiline />
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <RegistrationForm eventName="Connection Party" ticketCategory="default" />
            </div>
        </EventPageWrapper>
    );
};

export const EmotionalStrengthPage: React.FC = () => {
    return (
        <EventPageWrapper>
            <PageHeader 
                title="EMOTIONAL STRENGTH" 
                subtitle="Designing Your Life's Joy"
                imagePrompt={EVENTS[1].imageUrl}
                buttonText="Buy Strength Ticket"
            />
            <div className="container mx-auto px-4 md:px-6 mt-10 md:mt-16 relative z-20 mb-24">
                <div className="glass-panel rounded-2xl md:rounded-3xl p-6 md:p-16 shadow-xl border border-white/60 mb-12">
                    <div className="flex flex-wrap gap-6 justify-center mb-10 text-brand-dark font-bold text-sm uppercase tracking-wide">
                        <div className="flex items-center gap-2"><Calendar className="text-brand-accent"/> 15.11.2025</div>
                        <div className="flex items-center gap-2"><Clock className="text-brand-accent"/> 17:30 - 21:00</div>
                    </div>

                    <div className="text-center mb-8 md:mb-12">
                         <h2 className="text-2xl md:text-3xl font-heading font-bold text-brand-dark mb-4">
                             <SmartText id="es_intro_title" defaultText="Take Control of Your Well-being" />
                         </h2>
                         <div className="h-1 w-20 bg-brand-accent mx-auto rounded-full" />
                     </div>
                     <div className="text-brand-gray font-light text-base md:text-lg leading-relaxed space-y-6 text-center max-w-3xl mx-auto px-2">
                         <p>
                             <SmartText id="es_desc_p1" defaultText="We will learn to take conscious control of your well-being with proven mind refocusing techniques to identify and release emotional blocks, alongside powerful reprogramming tools to replace limiting beliefs with programs that propel you toward authentic joy and success. It's time to intentionally design the reality you truly desire!" multiline />
                         </p>
                     </div>

                     <EventAccordion items={[
                         {
                             title: 'ABOUT FOOD',
                             content: `Feel free to bring snacks or dinner, and enjoy meaningful conversations during the break.`
                         },
                         {
                             title: 'EVENT FOR',
                             content: `Patrons and members of Third Place.`
                         }
                     ]} className="mt-8" />
                </div>
                
                <RegistrationForm eventName="Emotional Strength" ticketCategory="default" />
            </div>
        </EventPageWrapper>
    );
};

// Connection Party IV - Updated with full content
export const ConnectionPartyIVPage: React.FC = () => {
    return (
        <EventPageWrapper>
            <PageHeader 
                title="CONNECTION PARTY IV" 
                subtitle="Cacao, Connection & Movement"
                imagePrompt="[WEB_IMG: Ethereal shot of two people connecting. Soft focus, dreamy atmosphere. Background is a haze of pastel teal and emerald light.]"
                buttonText="Buy Party Ticket"
            />
            
            <div className="container mx-auto px-4 md:px-6 mt-10 md:mt-16 relative z-20 mb-24">
                <div className="glass-panel rounded-2xl md:rounded-3xl p-6 md:p-16 mb-12 shadow-xl border border-white/60">
                    {/* Event Info */}
                    <div className="flex flex-wrap gap-6 justify-center mb-10 text-brand-dark font-bold text-sm uppercase tracking-wide">
                        <div className="flex items-center gap-2"><Calendar className="text-brand-accent"/> SATURDAY, 22 NOV 2025</div>
                        <div className="flex items-center gap-2"><Clock className="text-brand-accent"/> 17:30 - 00:00</div>
                    </div>

                    <div className="text-center mb-8">
                        <span className="px-4 py-2 bg-red-100 text-red-700 rounded-full text-sm font-bold">FULLY BOOKED</span>
                    </div>

                    <div className="text-center md:text-left mb-8 md:mb-10">
                        <h3 className="text-2xl md:text-3xl font-bold text-brand-dark leading-tight mb-4">
                            CONNECTION PARTY
                        </h3>
                        <p className="text-lg text-brand-gray mb-6">CACAO, CONNECTION AND MOVEMENT</p>
                        <div className="h-1 w-20 bg-brand-accent mt-4 md:mt-6 rounded-full mx-auto md:mx-0" />
                    </div>

                    <div className="prose prose-base md:prose-lg max-w-none text-brand-gray font-light leading-relaxed">
                        <p className="mb-8">
                            Let's enjoy and feel warmer with connected hearts.<br/>
                            The evening begins with a cacao ritual, opening pathways of heart.<br/>
                            Afterwards, we'll have two spaces:
                        </p>
                        
                        <ul className="list-disc list-inside mb-8 space-y-2">
                            <li><strong>Dance Floor:</strong> Organic/tribal house and melodic techno</li>
                            <li><strong>Social Zone:</strong> A space where meaningful conversations, and human warmth awaken the simple pleasure of being connected together.</li>
                        </ul>

                        <EventAccordion items={[
                            {
                                title: 'PROGRAM',
                                content: `17:30-18:00 – Arrival & Welcome Vibes
18:00-20:00 – Workshop
20:00-00:00 – Music & Dance – Dinner – Connection`
                            },
                            {
                                title: 'DJ',
                                content: `Ray of Light weaves together organic rhythms, tribal grooves, and afro house with celestial melodies and melodic techno. Guided by a deep love for music that moves both body and soul, he creates journeys that engage, uplift, and touch the heart. Each set is an invitation to feel the rhythm, open your heart, and flow into an unforgettable dance journey.\n\n[Click here to check out my tracks](https://soundcloud.com/rayoflightforever)`
                            },
                            {
                                title: 'ABOUT THE WORKSHOP',
                                content: `CACAO RITUAL, opening pathways of heart, unearthing new layers of connection through creative storytelling, symbolism & embodied anchors you can carry with you long after. Guided by gentle movement, somatic mapping & play of imagination.

A DECK OF HEARTS: at this workshop you will meet Connection in ways you never have before. Explore its myths, its mirrors, sensations.

If Connection was a person, a character, a being… what would it be like?

That Presence that midwifed you into life & will one day carry you beyond. The ancient archetype that rose with your earliest experiences & keeps holding you through every meeting with life. The Connection you long for the moment you open your eyes. The Connection you search for in another's gaze, in your goals, your visions, your dreams. That mysterious force your heart aches for, your breath reaches for, your body vibrates with.\n\nFacilitated by Feva Kristina`
                            },
                            {
                                title: 'PRICES',
                                content: `Workshop –––––– 150 NOK
Party –––––– 150 NOK
Workshop + Party – 290 NOK`
                            },
                            {
                                title: 'INDIVIDUALLY OR WITH SOMEONE?',
                                content: `Come solo or with a companion or invite your group of friends, either way, it's the perfect chance to spark new connections and friendships!`
                            },
                            {
                                title: 'ABOUT FOOD & DRINKS',
                                content: `Feel free to bring your alcoholic or non-alcoholic drinks, snacks or dinner, and enjoy meaningful conversations in our chill zone.`
                            },
                            {
                                title: 'DRESS CODE',
                                content: `Wear whatever makes you feel alive, beautiful and connected.`
                            },
                            {
                                title: 'ABOUT THE WORKSHOP FACILITATOR',
                                content: `**Feva Kristina**

Founder of Cosmic ASSplorations, a sassy ceremonial playground where cosmic wisdom weaves into body-based liberation through play & pleasure. A Reiki Master, creative storyteller, tantric astrologer & somatic trauma therapy student, Feva has guided hundreds of clients & groups through powerful personal metamorphosis. Known as a cosmic architect & sensual shadow alchemist, her artful approach to deeper intimacy with multidimensional aspects of Self & Life blends ancient mysticism with modern embodiment modalities.

[My Instagram](https://www.instagram.com/fevakristina/)
[My Web page](https://www.fevakristina.com/)`
                            }
                        ]} className="mb-8" />

                        <div className="mt-8 p-6 bg-brand-teal/5 rounded-xl">
                            <h4 className="font-bold text-lg mb-4">PARTY LOCATION</h4>
                            <p className="mb-4">Welhavens gate 1b, 0166 Oslo, Norge</p>
                            <MapButtons address="Welhavens gate 1b, 0166 Oslo, Norge" />
                        </div>
                    </div>
                </div>
                
                <RegistrationForm eventName="Connection Party IV" ticketCategory="default" />
            </div>
        </EventPageWrapper>
    );
};

// Tantra Infinity Festival
export const TantraInfinityFestivalPage: React.FC = () => {
    return (
        <EventPageWrapper>
            <PageHeader 
                title="TANTRA INFINITY FESTIVAL" 
                subtitle="Another Level"
                imagePrompt="[WEB_IMG: Festival scene in soft evening twilight. Glowing purple and emerald lanterns. Blurred happy people in white clothing. Magical, dreamy vibe.]"
                buttonText="Buy a Ticket"
            />
            
            <div className="container mx-auto px-4 md:px-6 mt-10 md:mt-16 relative z-20 mb-24">
                <div className="glass-panel rounded-2xl md:rounded-3xl p-6 md:p-16 mb-12 shadow-xl border border-white/60">
                    <div className="flex flex-wrap gap-6 justify-center mb-10 text-brand-dark font-bold text-sm uppercase tracking-wide">
                        <div className="flex items-center gap-2"><Calendar className="text-brand-accent"/> 27-29 JUNE 2025</div>
                        <div className="flex items-center gap-2"><MapPin className="text-brand-accent"/> OSLO</div>
                    </div>

                    <div className="text-center md:text-left mb-8 md:mb-10">
                        <h3 className="text-2xl md:text-3xl font-bold text-brand-dark leading-tight mb-4">
                            TANTRA INFINITY FESTIVAL
                        </h3>
                        <p className="text-lg text-brand-gray mb-6">A portal to your most authentic essence. This time, we'll have outdoors activities together. Let's make it unforgettable.</p>
                        <div className="h-1 w-20 bg-brand-accent mt-4 md:mt-6 rounded-full mx-auto md:mx-0" />
                    </div>

                    <EventAccordion items={[
                        {
                            title: 'PROGRAM',
                            imageUrl: 'REAL-Sexquality3.png',
                            content: 'Program details will be available soon.'
                        },
                        {
                            title: 'PRICES',
                            imageUrl: 'Prices-Connection-1.png',
                            content: 'Pricing information will be available soon.'
                        },
                        {
                            title: 'INDIVIDUALLY OR WITH SOMEONE?',
                            content: `You don't need to come with a companion. At the Festival, spirit is to embrace new connections and embark on fresh friendships! And, of course, if you choose to come with a companion, it will be perfect opportunity to strengthen new connections together.`
                        },
                        {
                            title: 'FESTIVAL GUIDELINES AND ESSENTIAL INFORMATION',
                            content: `- Intercourse is not permitted in the festival
- Participants can choose to engage individually or with others
- All genders are welcome
- Emphasis on mutual respect, open communication, and judgment-free environment
- Boundaries, consent, and respectful interaction will be taught
- Participants are never pressured to engage in uncomfortable activities
- Comfort levels should be honored
- Workshops for beginners and advanced participants
- No photography or recording allowed
- Community support teams available
- Post-festival integration resources
- Confidentiality is encouraged
- Self-care is emphasized`
                        },
                        {
                            title: 'ABOUT FOOD',
                            content: `Meals can be purchased after buying a ticket.
Options: Vegan, gluten-free; Meat
Meals do not include juice.`
                        },
                        {
                            title: 'FACILITATORS',
                            content: `DOMINIKA MURAT
EDUARDO ROSALES
LOUISE VON BAHR
MALIN
KARINA HOEPERS
PHILIP DONS
LINA LIND
LEVI VERBAAN
KRISTINA MANPRIYA
SINDRE
VICTOR
ALEXANDRA RADKEVICH
BENJAMIN`
                        }
                    ]} className="mb-8" />

                    <div className="mt-8 p-6 bg-brand-teal/5 rounded-xl">
                        <h4 className="font-bold text-lg mb-4">LOCATION</h4>
                        <p className="mb-4">Sognsveien 220, 0863 Oslo</p>
                        <MapButtons address="Sognsveien 220, 0863 Oslo" />
                    </div>

                    <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                        <button className="px-6 py-3 bg-brand-accent text-white rounded-full font-bold hover:bg-brand-accent/90 transition-colors">
                            Workshops Descriptions
                        </button>
                        <button className="px-6 py-3 bg-white border-2 border-brand-accent text-brand-accent rounded-full font-bold hover:bg-brand-accent/10 transition-colors flex items-center justify-center gap-2">
                            <Share2 size={18} />
                            GO TO THE FACEBOOK EVENT
                        </button>
                        <button className="px-6 py-3 bg-white border-2 border-brand-accent text-brand-accent rounded-full font-bold hover:bg-brand-accent/10 transition-colors flex items-center justify-center gap-2">
                            <Users size={18} />
                            BE A VOLUNTEER
                        </button>
                    </div>
                </div>
                
                <RegistrationForm eventName="Tantra Infinity Festival" ticketCategory="default" />
            </div>
        </EventPageWrapper>
    );
};

// Erogenous Zones Training
export const ErogenousZonesPage: React.FC = () => {
    return (
        <EventPageWrapper>
            <PageHeader 
                title="EROGENOUS ZONES" 
                subtitle="& LBB Massage"
                imagePrompt="[WEB_IMG: Macro abstract of white and pale lilac silk fabric. Soft ripples, gentle light. Sensual, elegant, and bright. Clean texture.]"
                buttonText="Buy a Ticket"
            />
            
            <div className="container mx-auto px-4 md:px-6 mt-10 md:mt-16 relative z-20 mb-24">
                <div className="glass-panel rounded-2xl md:rounded-3xl p-6 md:p-16 mb-12 shadow-xl border border-white/60">
                    <div className="flex flex-wrap gap-6 justify-center mb-10 text-brand-dark font-bold text-sm uppercase tracking-wide">
                        <div className="flex items-center gap-2"><Calendar className="text-brand-accent"/> 09 NOV 2025</div>
                        <div className="flex items-center gap-2"><MapPin className="text-brand-accent"/> OSLO</div>
                    </div>

                    <div className="text-center md:text-left mb-8 md:mb-10">
                        <h3 className="text-2xl md:text-3xl font-bold text-brand-dark leading-tight mb-4">
                            Erogenous Zones & LBB Massage
                        </h3>
                        <div className="h-1 w-20 bg-brand-accent mt-4 md:mt-6 rounded-full mx-auto md:mx-0" />
                    </div>

                    <div className="prose prose-base md:prose-lg max-w-none text-brand-gray font-light leading-relaxed mb-8">
                        <p className="mb-4 font-bold text-brand-dark">This practice does not include intercourse or genital exploration.</p>
                        <p className="mb-4"><strong>Are there more erogenous zones than you think?</strong></p>
                        <p className="mb-4">As a facilitator or an explorer, this teacher training module hands you to brush to create your own masterpiece in erotic massage, painting on the canvas of the body.</p>
                        <p className="mb-8">Through the lens of neuroscience and anatomy, you'll understand why these zones are so responsive and powerful.</p>
                    </div>

                    <EventAccordion items={[
                        {
                            title: 'ARE YOU CURIOUS ABOUT WHAT LBB MEANS?',
                            content: `Through a captivating LBB (Licking, Blowing, Biting) massage practice, you will learn to identify the type of stimulation most suitable for each area, enhancing both connection and sensory experience.

As the journey unfolds, we will reveal a special method to awaken the senses, an art long forgotten in the play of encounters, now revived to intensify arousal and deepen the experience.`
                        },
                        {
                            title: 'FOR WHOM?',
                            content: `Whether this is your very first step or you are already guiding others on the path, this module is for anyone ready to enrich intimacy, refine the language of the body, and expand the art of pleasure.

More than just training, it's designed for those aspiring to become master facilitators in Tantric Sexquality as well as experienced facilitators who wish to deepen their artistry.

Choose modules that call to you, or immerse yourself in the full journey, each step opening new dimensions of connection, creativity, and ecstasy.`
                        },
                        {
                            title: 'ABOUT THE TRAININGS FOR TEACHERS',
                            content: `We are creating a high-quality Trainings, bringing together neuroscience, psychology, biology, neuro-linguistic programming, spirituality, and energy work, integrated into living practices that will expand your experience and capacities.

Focus Areas in Tantra and Sexuality:
- Therapeutic Healing Techniques – Psychology, trauma-informed practices, cognitive and emotional processing, practical tools for shifting mental patterns, emotional intelligence & regulation, professional standards for strengthening vulnerable populations, and Neuro-Linguistic Programming applications.
- Spirituality & Energy Work – Rituals, sacred practices, ceremonies, intention-setting, liberation from judgment, cultivating intuition, and integrating spiritual wisdom into modern life.
- Bodywork, Somatic Practices – Neuroscience & biology of transformation, sensory refinement, brain, nervous system, and embodiment awareness.
- Facilitation Mastery, Leadership & Communication – Workshop design, guiding experiences, mastering your voice, presence, holding space and group dynamics.

This Training model gives you the opportunity to:
- Choose specific modules to strengthen your skills.
- Access top-level training at an affordable price.
- Adapt your formation to your lifestyle and responsibilities, designed to match your available time.
- Learn at a sustainable pace, with time to practice and integrate each step.

This module of Tantric 6Quality Training is designed for facilitators who want to bring more depth, mastery, and excellence into their teachings.`
                        },
                        {
                            title: 'PROGRAM',
                            content: `15:30: Arrival & Welcome Gathering
15:55: Doors Close
16:00: Opening Circle, Neurobiology of Sensory Reward Systems, Mechanoreceptors in Skin, Somatosensory Cortex Mapping of Erogenous Zones, The Science of Arousal States
17:00: Special Sensory Awakening
17:30: LBB Massage & Erogenous Zones Exploration
19:00: Break, Snacks, Light Dinner
19:30: LBB Massage & Erogenous Zones Exploration
20:30: Closing Gathering & Sharing
21:00: Event Concludes

Note: We will start on time, but the times between activities may shift slightly.`
                        },
                        {
                            title: 'INDIVIDUALLY OR WITH SOMEONE?',
                            content: `You don't need to come with a companion. The spirit is to embrace new connections and embark on fresh friendships!

And, of course, if you choose to come with a companion, it will be the perfect opportunity to strengthen new connections together.`
                        },
                        {
                            title: 'PRICES',
                            content: `Single Ticket: 990 NOK
Couple Ticket: 1690 NOK
Single (If you're on a budget): 690 NOK`
                        },
                        {
                            title: 'GUIDELINES AND ESSENTIAL INFORMATION',
                            content: `- This workshop does not involve sexual intercourse, We aim to create learning and self-discovery, focusing on other ways of intimacy beyond the genitals.
- All genders are welcome, we emphasize mutual respect, open communication, and a judgment-free environment.
- Boundaries, consent, and respectful interaction will be covered, At no point are participants pressured to engage in actions they are uncomfortable with.
- Comfort Levels: Whether you're an extrovert or prefer a more introspective experience, you are welcome to participate in a way that feels right for you.
- Beginners and Advanced: From beginners who are new to tantra and conscious sexuality, to those with more experience looking to deepen their practice.
- No Photography or Recording: To respect everyone's privacy and create a secure environment, photography and video recording are strictly prohibited unless otherwise specified.
- Confidentiality: Participants are encouraged to respect each other's privacy. What is shared in workshop and discussions should remain confidential to foster trust and safety among attendees.
- Self-Care: Participants are encouraged to prioritize their well-being throughout the workshop. Take breaks as needed, hydrate, and ensure you are caring for your mental, emotional, and physical health.`
                        },
                        {
                            title: 'ABOUT DRINKS AND FOOD',
                            content: `Snacks will be on hand, but bringing your own goodies is highly encouraged. More flavors, more fun! Don't forget your water bottle.`
                        },
                        {
                            title: 'FACILITATORS',
                            content: `This module will be facilitated by: EDUARDO ROSALES (Click here for more info)`
                        }
                    ]} className="mb-8" />

                    <div className="mt-8 p-6 bg-brand-teal/5 rounded-xl">
                        <h4 className="font-bold text-lg mb-4">ADDRESS</h4>
                        <p className="mb-4">Welhavens gate 1b, 0166 Oslo, Norge</p>
                        <MapButtons address="Welhavens gate 1b, 0166 Oslo, Norge" />
                    </div>

                    <div className="mt-8 text-center">
                        <a href="#" className="text-brand-accent hover:underline font-bold">
                            GO TO OUR FACEBOOK EVENT - CLICK HERE
                        </a>
                    </div>
                </div>
                
                <RegistrationForm eventName="Erogenous Zones" ticketCategory="default" />
            </div>
        </EventPageWrapper>
    );
};

// 6Quality Festival
export const SixQualityFestivalPage: React.FC = () => {
    return (
        <EventPageWrapper>
            <PageHeader 
                title="6QUALITY FESTIVAL" 
                subtitle="This is not a festival for intercourse, but the course you'll take will make you embrace a beautiful and enriching sexuality."
                imagePrompt="[WEB_IMG: Artistic dancer in motion against a white/pale grey background. Trails of teal and magenta light. Clean, modern, high-fashion editorial style.]"
                buttonText="Buy a Ticket"
            />
            
            <div className="container mx-auto px-4 md:px-6 mt-10 md:mt-16 relative z-20 mb-24">
                <div className="glass-panel rounded-2xl md:rounded-3xl p-6 md:p-16 mb-12 shadow-xl border border-white/60">
                    <div className="flex flex-wrap gap-6 justify-center mb-10 text-brand-dark font-bold text-sm uppercase tracking-wide">
                        <div className="flex items-center gap-2"><Calendar className="text-brand-accent"/> 04-06 APRIL 2025</div>
                        <div className="flex items-center gap-2"><MapPin className="text-brand-accent"/> OSLO</div>
                    </div>

                    <EventAccordion items={[
                        {
                            title: 'PROGRAM',
                            imageUrl: 'Program image',
                            content: 'Program details will be available soon.'
                        },
                        {
                            title: 'PRICES',
                            imageUrl: 'Prices image',
                            content: 'Pricing information will be available soon.'
                        },
                        {
                            title: 'INDIVIDUALLY OR WITH SOMEONE?',
                            content: `You don't need to come with a companion.
At the Festival, the spirit is to embrace new connections and embark on fresh friendships!

And, of course, if you choose to come with a companion, it will be the perfect opportunity to strengthen new connections together.`
                        },
                        {
                            title: 'FESTIVAL GUIDELINES AND ESSENTIAL INFORMATION',
                            content: `- Intercourse is not permitted in the festival, as we aim to create a safe space for learning and self-discovery, focusing on other ways of intimacy.
- Whether participating individually or with others, throughout the variety of workshops, you are always free to decide whether to engage with participants or explore on your own.
- All genders are welcome, we emphasize mutual respect, open communication, and a judgment-free environment. Boundaries, consent, and respectful interaction will be taught. At no point are participants pressured to engage in activities they are uncomfortable with.
- Comfort Levels: Participants are encouraged to honor their own comfort levels. Whether you're an extrovert or prefer a more introspective experience, you are welcome to participate in a way that feels right for you.
- Workshops for Beginners and Advanced: The festival offers workshops tailored for various levels, from beginners who are new to tantra and conscious sexuality, to those with more experience looking to deepen their practice.
- No Photography or Recording: To respect everyone's privacy and create a secure environment, photography and video recording are strictly prohibited unless otherwise specified.
- Community and Support: There will be community support teams and designated guides available throughout the event for anyone who needs assistance or emotional support during their experience.
- Post-Festival Integration: We offer post-festival resources to help participants integrate their experiences into daily life.
- Confidentiality: Participants are encouraged to respect each other's privacy. What is shared in workshops and discussions should remain confidential to foster trust and safety among attendees.
- Self-Care: Participants are encouraged to prioritize their well-being throughout the festival. Take breaks as needed, hydrate, and ensure you are caring for your mental, emotional, and physical health.`
                        },
                        {
                            title: 'ABOUT FOOD',
                            content: `Right after you buy a ticket for the festival, you will receive an e-mail with a link to buy meals (Make sure the email is from anotherlevel.no).

Savor a delightful experience with our dishes made from exquisite flavors.

Options:
- Vegan, gluten-free
- Meat

The meals do not include juice.`
                        },
                        {
                            title: 'FACILITATORS',
                            content: `ANDREA DYBVIK
DANIELA TORP
ROBERT HAGALA
KRISTINA MANPRIYA
MOLLY & BENJAMIN
KARINA HOEPERS
PHILIP DONS
EDUARDO ROSALES
SINDRE
VICTOR
ANNA PERRY
THOMAS DEHN
JACQUELINE ÉLOQUENCE
HENRIK & JESSICA`
                        }
                    ]} className="mb-8" />

                    <div className="mt-8 p-6 bg-brand-teal/5 rounded-xl">
                        <h4 className="font-bold text-lg mb-4">LOCATION</h4>
                        <p className="mb-4">Sognsveien 220, 0863 Oslo</p>
                        <MapButtons address="Sognsveien 220, 0863 Oslo" />
                    </div>

                    <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                        <button className="px-6 py-3 bg-brand-accent text-white rounded-full font-bold hover:bg-brand-accent/90 transition-colors">
                            BUY A TICKET
                        </button>
                        <button className="px-6 py-3 bg-white border-2 border-brand-accent text-brand-accent rounded-full font-bold hover:bg-brand-accent/10 transition-colors flex items-center justify-center gap-2">
                            <Share2 size={18} />
                            GO TO THE FACEBOOK EVENT
                        </button>
                        <button className="px-6 py-3 bg-white border-2 border-brand-accent text-brand-accent rounded-full font-bold hover:bg-brand-accent/10 transition-colors flex items-center justify-center gap-2">
                            <Users size={18} />
                            BE A VOLUNTEER
                        </button>
                    </div>
                </div>
                
                <RegistrationForm eventName="6Quality Festival" ticketCategory="default" />
            </div>
        </EventPageWrapper>
    );
};

// Connection Party III
export const ConnectionPartyIIIPage: React.FC = () => {
    return (
        <EventPageWrapper>
            <PageHeader 
                title="CONNECTION PARTY III" 
                subtitle="Summer Edition"
                imagePrompt="[WEB_IMG: Summer golden hour party. Lens flares, soft pastel bokeh. People celebrating outdoors. Airy, warm, and joyful atmosphere.]"
                buttonText="Free Tickets"
            />
            
            <div className="container mx-auto px-4 md:px-6 mt-10 md:mt-16 relative z-20 mb-24">
                <div className="glass-panel rounded-2xl md:rounded-3xl p-6 md:p-16 mb-12 shadow-xl border border-white/60">
                    <div className="flex flex-wrap gap-6 justify-center mb-10 text-brand-dark font-bold text-sm uppercase tracking-wide">
                        <div className="flex items-center gap-2"><Calendar className="text-brand-accent"/> 22 JUNE 2025</div>
                        <div className="flex items-center gap-2"><Clock className="text-brand-accent"/> 13:00 – 20:00</div>
                        <div className="flex items-center gap-2"><MapPin className="text-brand-accent"/> OSLO</div>
                    </div>

                    <div className="text-center md:text-left mb-8 md:mb-10">
                        <h3 className="text-2xl md:text-3xl font-bold text-brand-dark leading-tight mb-4">
                            CONNECTION PARTY III
                        </h3>
                        <p className="text-lg text-brand-gray mb-6">Everyone is welcome to join our incredible free party full of energy and fun!</p>
                        <p className="text-base text-brand-gray mb-6">It's Eduardo Rosales' birthday and we are going to celebrate it with dance, move, and vibe with bachata, yoga, and acroyoga! Learn new steps, find your balance, and have fun with amazing instructors. 🎶🎸🎭⚽</p>
                        <p className="text-base text-brand-gray mb-6">No prior experience is needed! The workshops are designed for all levels, from beginners to advanced. So bring your friends, family, or that special someone and join us for an unforgettable afternoon.</p>
                        <div className="h-1 w-20 bg-brand-accent mt-4 md:mt-6 rounded-full mx-auto md:mx-0" />
                    </div>

                    <div className="prose prose-base md:prose-lg max-w-none text-brand-gray font-light leading-relaxed mb-8">
                        <ul className="list-disc list-inside space-y-2 mb-6">
                            <li>Bring your mat or towel if you are going to join the Yoga or Acroyoga classes.</li>
                            <li>Bring your food and your drinks 🍽</li>
                        </ul>
                        <p className="mb-4">Don't forget to wear comfortable clothes and come with a lot of enthusiasm to have a great time! Spaces are limited for the classes. So please confirm your attendance as soon as possible signing up on the free tickets.</p>
                        <p className="mb-8">We look forward to dancing, moving, and enjoying together in this unique party.</p>
                    </div>

                    <EventAccordion items={[
                        {
                            title: 'PROGRAM',
                            content: `13:00 – 14:00 Yoga. (Bring your mat or towel)
14:00 – 15:00 Acroyoga Class beginners/open level. (Bring your mat/towel)
15:00 – 16:00 Bachata Class beginners/open level.
16:00 Free party, for everyone, enjoy dancing and jamming.`
                        },
                        {
                            title: 'INDIVIDUALLY OR WITH SOMEONE?',
                            content: `You don't need to come with a companion.

At Connection Party, the spirit is to embrace new connections and embark on fresh friendships!

And, of course, if you choose to come with a companion, it will be the perfect opportunity to strengthen new connections together.`
                        }
                    ]} className="mb-8" />

                    <div className="mt-8 p-6 bg-brand-teal/5 rounded-xl">
                        <h4 className="font-bold text-lg mb-4">LOCATION</h4>
                        <p className="mb-4">Operastranda</p>
                        <MapButtons address="Operastranda, Oslo" />
                    </div>
                </div>
                
                <RegistrationForm eventName="Connection Party III" ticketCategory="default" />
            </div>
        </EventPageWrapper>
    );
};