/**
 * EVENT TEMPLATES
 * 
 * Pre-filled templates for different event categories.
 * These templates are used to pre-fill event fields when creating a new event.
 */

import { Event, EventStatus } from '../types';

export interface EventTemplate {
  category: string;
  fields: Partial<Event>;
  editableFields: string[]; // Fields that should be marked as editable (not from template)
}

// PARTY Template (based on Connection Party IV)
export const PARTY_TEMPLATE: EventTemplate = {
  category: 'PARTIES',
  fields: {
    type: 'party',
    location: 'Oslo, Norway',
    address: 'Welhavens gate 1b, 0166 Oslo, Norge',
    startTime: '17:30',
    endTime: '00:00',
    description: `Let's enjoy and feel warmer with connected hearts.
The evening begins with a cacao ritual, opening pathways of heart.
Afterwards, we'll have two spaces:

- Dance Floor: Organic/tribal house and melodic techno
- Social Zone: A space where meaningful conversations, and human warmth awaken the simple pleasure of being connected together.`,
    program: `17:30-18:00 – Arrival & Welcome Vibes
18:00-20:00 – Workshop
20:00-00:00 – Music & Dance – Dinner – Connection`,
    aboutTeacher: `DJ Ray of Light weaves together organic rhythms, tribal grooves, and afro house with celestial melodies and melodic techno. Guided by a deep love for music that moves both body and soul, he creates journeys that engage, uplift, and touch the heart. Each set is an invitation to feel the rhythm, open your heart, and flow into an unforgettable dance journey.

ABOUT THE WORKSHOP:
CACAO RITUAL, opening pathways of heart, unearthing new layers of connection through creative storytelling, symbolism & embodied anchors you can carry with you long after. Guided by gentle movement, somatic mapping & play of imagination.

A DECK OF HEARTS: at this workshop you will meet Connection in ways you never have before. Explore its myths, its mirrors, sensations.

If Connection was a person, a character, a being… what would it be like?

That Presence that midwifed you into life & will one day carry you beyond. The ancient archetype that rose with your earliest experiences & keeps holding you through every meeting with life. The Connection you long for the moment you open your eyes. The Connection you search for in another's gaze, in your goals, your visions, your dreams. That mysterious force your heart aches for, your breath reaches for, your body vibrates with.

Facilitated by Feva Kristina

Feva Kristina - Founder of Cosmic ASSplorations, a sassy ceremonial playground where cosmic wisdom weaves into body-based liberation through play & pleasure. A Reiki Master, creative storyteller, tantric astrologer & somatic trauma therapy student, Feva has guided hundreds of clients & groups through powerful personal metamorphosis.`,
    individuallyOrWithSomeone: `Come solo or with a companion or invite your group of friends, either way, it's the perfect chance to spark new connections and friendships!`,
    foodInfo: `Feel free to bring your alcoholic or non-alcoholic drinks, snacks or dinner, and enjoy meaningful conversations in our chill zone.`,
    guidelines: `Wear whatever makes you feel alive, beautiful and connected.`,
    priceInfo: `Workshop –––––– 150 NOK
Party –––––– 150 NOK
Workshop + Party – 290 NOK`,
    status: EventStatus.UPCOMING
  },
  editableFields: ['title', 'subtitle', 'date', 'location', 'address', 'startTime', 'endTime', 'facilitatorIds']
};

// FESTIVAL Template (based on Tantra Infinity and 6Quality)
export const FESTIVAL_TEMPLATE: EventTemplate = {
  category: 'FESTIVALS',
  fields: {
    type: 'festival',
    location: 'Oslo, Norway',
    address: 'Sognsveien 220, 0863 Oslo',
    startTime: '09:00',
    endTime: '22:00',
    description: `A portal to your most authentic essence. This time, we'll have outdoors activities together. Let's make it unforgettable.`,
    program: `Day 1:
09:00 - Arrival & Welcome
10:00 - Opening Circle
11:00 - Workshop Session 1
13:00 - Lunch Break
14:00 - Workshop Session 2
17:00 - Integration & Sharing
19:00 - Dinner
20:00 - Evening Activities

Day 2:
09:00 - Morning Practice
10:00 - Workshop Session 3
13:00 - Lunch Break
14:00 - Workshop Session 4
17:00 - Integration & Sharing
19:00 - Dinner
20:00 - Evening Activities

Day 3:
09:00 - Morning Practice
10:00 - Final Workshop Session
13:00 - Closing Circle
14:00 - Integration & Goodbyes`,
    individuallyOrWithSomeone: `You don't need to come with a companion. At the Festival, spirit is to embrace new connections and embark on fresh friendships! And, of course, if you choose to come with a companion, it will be perfect opportunity to strengthen new connections together.`,
    guidelines: `- Intercourse is not permitted in the festival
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
- Self-care is emphasized`,
    foodInfo: `Right after you buy a ticket for the festival, you will receive an e-mail with a link to buy meals (Make sure the email is from anotherlevel.no).

Savor a delightful experience with our dishes made from exquisite flavors.

Options:
- Vegan, gluten-free
- Meat

The meals do not include juice.`,
    priceInfo: `Pricing information will be available soon. Please check the event page for current ticket prices.`,
    status: EventStatus.UPCOMING
  },
  editableFields: ['title', 'subtitle', 'date', 'location', 'address', 'startTime', 'endTime', 'program', 'facilitatorIds', 'priceInfo']
};

// TRAINING Template (based on Erogenous Zones)
export const TRAINING_TEMPLATE: EventTemplate = {
  category: 'TRAINING',
  fields: {
    type: 'training',
    location: 'Oslo, Norway',
    address: 'Welhavens gate 1b, 0166 Oslo, Norge',
    startTime: '15:30',
    endTime: '21:00',
    description: `This practice does not include intercourse or genital exploration.

Are there more erogenous zones than you think?

As a facilitator or an explorer, this teacher training module hands you to brush to create your own masterpiece in erotic massage, painting on the canvas of the body.

Through the lens of neuroscience and anatomy, you'll understand why these zones are so responsive and powerful.`,
    program: `15:30: Arrival & Welcome Gathering
15:55: Doors Close
16:00: Opening Circle, Neurobiology of Sensory Reward Systems, Mechanoreceptors in Skin, Somatosensory Cortex Mapping of Erogenous Zones, The Science of Arousal States
17:00: Special Sensory Awakening
17:30: LBB Massage & Erogenous Zones Exploration
19:00: Break, Snacks, Light Dinner
19:30: LBB Massage & Erogenous Zones Exploration
20:30: Closing Gathering & Sharing
21:00: Event Concludes

Note: We will start on time, but the times between activities may shift slightly.`,
    targetAudience: `ARE YOU CURIOUS ABOUT WHAT LBB MEANS?

Through a captivating LBB (Licking, Blowing, Biting) massage practice, you will learn to identify the type of stimulation most suitable for each area, enhancing both connection and sensory experience.

As the journey unfolds, we will reveal a special method to awaken the senses, an art long forgotten in the play of encounters, now revived to intensify arousal and deepen the experience.

FOR WHOM?

Whether this is your very first step or you are already guiding others on the path, this module is for anyone ready to enrich intimacy, refine the language of the body, and expand the art of pleasure.

More than just training, it's designed for those aspiring to become master facilitators in Tantric Sexquality as well as experienced facilitators who wish to deepen their artistry.

Choose modules that call to you, or immerse yourself in the full journey, each step opening new dimensions of connection, creativity, and ecstasy.`,
    aboutTeacher: `ABOUT THE TRAININGS FOR TEACHERS

We are creating a high-quality Trainings, bringing together neuroscience, psychology, biology, neuro-linguistic programming, spirituality, and energy work, integrated into living practices that will expand your experience and capacities.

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

This module of Tantric 6Quality Training is designed for facilitators who want to bring more depth, mastery, and excellence into their teachings.`,
    individuallyOrWithSomeone: `You don't need to come with a companion. The spirit is to embrace new connections and embark on fresh friendships!

And, of course, if you choose to come with a companion, it will be the perfect opportunity to strengthen new connections together.`,
    guidelines: `- This workshop does not involve sexual intercourse, We aim to create learning and self-discovery, focusing on other ways of intimacy beyond the genitals.
- All genders are welcome, we emphasize mutual respect, open communication, and a judgment-free environment.
- Boundaries, consent, and respectful interaction will be covered, At no point are participants pressured to engage in actions they are uncomfortable with.
- Comfort Levels: Whether you're an extrovert or prefer a more introspective experience, you are welcome to participate in a way that feels right for you.
- Beginners and Advanced: From beginners who are new to tantra and conscious sexuality, to those with more experience looking to deepen their practice.
- No Photography or Recording: To respect everyone's privacy and create a secure environment, photography and video recording are strictly prohibited unless otherwise specified.
- Confidentiality: Participants are encouraged to respect each other's privacy. What is shared in workshop and discussions should remain confidential to foster trust and safety among attendees.
- Self-Care: Participants are encouraged to prioritize their well-being throughout the workshop. Take breaks as needed, hydrate, and ensure you are caring for your mental, emotional, and physical health.`,
    foodInfo: `Snacks will be on hand, but bringing your own goodies is highly encouraged. More flavors, more fun! Don't forget your water bottle.`,
    priceInfo: `Single Ticket: 990 NOK
Couple Ticket: 1690 NOK
Single (If you're on a budget): 690 NOK`,
    status: EventStatus.UPCOMING
  },
  editableFields: ['title', 'subtitle', 'date', 'location', 'address', 'startTime', 'endTime', 'program', 'facilitatorIds', 'priceInfo']
};

// ACTIVITY Template (based on Emotional Strength)
export const ACTIVITY_TEMPLATE: EventTemplate = {
  category: 'ACTIVITY',
  fields: {
    type: 'activity',
    location: 'Oslo, Norway',
    address: 'Welhavens gate 1b, 0166 Oslo, Norge',
    startTime: '17:30',
    endTime: '21:00',
    description: `Take Control of Your Well-being

We will learn to take conscious control of your well-being with proven mind refocusing techniques to identify and release emotional blocks, alongside powerful reprogramming tools to replace limiting beliefs with programs that propel you toward authentic joy and success. It's time to intentionally design the reality you truly desire!`,
    foodInfo: `Feel free to bring snacks or dinner, and enjoy meaningful conversations during the break.`,
    guidelines: `This event is for Patrons and members of Third Place.`,
    status: EventStatus.UPCOMING
  },
  editableFields: ['title', 'subtitle', 'date', 'location', 'address', 'startTime', 'endTime', 'program', 'facilitatorIds', 'guidelines', 'priceInfo']
};

// WORKSHOP Template (generic)
export const WORKSHOP_TEMPLATE: EventTemplate = {
  category: 'WORKSHOPS',
  fields: {
    type: 'workshop',
    location: 'Oslo, Norway',
    address: 'Welhavens gate 1b, 0166 Oslo, Norge',
    startTime: '18:00',
    endTime: '21:00',
    description: `Join us for an immersive workshop experience designed to deepen your understanding and practice.`,
    individuallyOrWithSomeone: `You don't need to come with a companion. The spirit is to embrace new connections and embark on fresh friendships!`,
    guidelines: `- All genders are welcome
- Emphasis on mutual respect, open communication, and a judgment-free environment
- Boundaries, consent, and respectful interaction will be covered
- No photography or recording allowed
- Confidentiality is encouraged`,
    status: EventStatus.UPCOMING
  },
  editableFields: ['title', 'subtitle', 'date', 'location', 'address', 'startTime', 'endTime', 'program', 'description', 'facilitatorIds', 'priceInfo']
};

// CLASSES Template (generic)
export const CLASSES_TEMPLATE: EventTemplate = {
  category: 'CLASSES',
  fields: {
    type: 'class',
    location: 'Oslo, Norway',
    address: 'Welhavens gate 1b, 0166 Oslo, Norge',
    startTime: '18:00',
    endTime: '20:00',
    description: `Join our regular class sessions designed to support your growth and development.`,
    status: EventStatus.UPCOMING
  },
  editableFields: ['title', 'subtitle', 'date', 'location', 'address', 'startTime', 'endTime', 'program', 'description', 'facilitatorIds', 'priceInfo', 'guidelines']
};

// PRIVATE SESSIONS Template (generic)
export const PRIVATE_SESSIONS_TEMPLATE: EventTemplate = {
  category: 'PRIVATE SESSIONS',
  fields: {
    type: 'class',
    location: 'Oslo, Norway',
    address: 'Welhavens gate 1b, 0166 Oslo, Norge',
    startTime: '10:00',
    endTime: '12:00',
    description: `Private session tailored to your individual needs and goals.`,
    status: EventStatus.UPCOMING
  },
  editableFields: ['title', 'subtitle', 'date', 'location', 'address', 'startTime', 'endTime', 'description', 'facilitatorIds', 'priceInfo']
};

// Template map
export const TEMPLATE_MAP: Record<string, EventTemplate> = {
  'FESTIVAL': FESTIVAL_TEMPLATE,
  'PARTY': PARTY_TEMPLATE,
  'WORKSHOP': WORKSHOP_TEMPLATE,
  'ACTIVIDAD': ACTIVITY_TEMPLATE,
  'TRAINING': TRAINING_TEMPLATE,
  'CLASS': CLASSES_TEMPLATE,
  'PRIVATE SESSION': PRIVATE_SESSIONS_TEMPLATE
};

/**
 * Get template for a category
 */
export const getTemplateForCategory = (category: string): EventTemplate | null => {
  return TEMPLATE_MAP[category.toUpperCase()] || null;
};

/**
 * Apply template to event
 * @param forceApply - If true, will apply template fields even if they have values (useful for editing/duplicating)
 */
export const applyTemplateToEvent = (event: Event, template: EventTemplate, forceApply: boolean = false): Event => {
  const updatedEvent = { ...event };
  const fieldEditStatus: Record<string, 'template' | 'edited'> = { ...(event.fieldEditStatus || {}) };
  
  // Content & Experience fields that should always be pre-filled from template when forceApply is true
  const contentFields = ['description', 'program', 'aboutTeacher', 'individuallyOrWithSomeone', 'targetAudience'];
  
  // Apply template fields
  Object.keys(template.fields).forEach(key => {
    const fieldKey = key as keyof Event;
    if (template.fields[fieldKey] !== undefined) {
      const currentValue = (updatedEvent as any)[fieldKey];
      const isContentField = contentFields.includes(key);
      const isEmpty = !currentValue || currentValue === '';
      const notEdited = fieldEditStatus[key] !== 'edited';
      
      // Apply template if:
      // 1. Field is empty, OR
      // 2. Field hasn't been edited by user (not marked as 'edited'), OR
      // 3. forceApply is true and it's a content field (for editing/duplicating - always pre-fill Content & Experience)
      const shouldApply = isEmpty || (notEdited && (!forceApply || isContentField));
      
      if (shouldApply) {
        (updatedEvent as any)[fieldKey] = template.fields[fieldKey];
        // Mark as template if it's not in editableFields list
        if (!template.editableFields.includes(key)) {
          fieldEditStatus[key] = 'template';
        } else {
          // For editable fields, mark as template initially (user can edit later)
          // If forceApply and it's a content field, always mark as template
          if (!fieldEditStatus[key] || (forceApply && isContentField)) {
            fieldEditStatus[key] = 'template';
          }
        }
      }
    }
  });
  
  updatedEvent.fieldEditStatus = fieldEditStatus;
  updatedEvent.category = template.category;
  
  return updatedEvent;
};

/**
 * Get list of unedited template fields
 */
export const getUneditedFields = (event: Event): string[] => {
  if (!event.fieldEditStatus) return [];
  
  return Object.entries(event.fieldEditStatus)
    .filter(([_, status]) => status === 'template')
    .map(([field]) => field);
};


