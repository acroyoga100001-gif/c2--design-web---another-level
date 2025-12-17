/**
 * MARKETING TEMPLATES
 * 
 * Pre-filled templates for Facebook & Marketing Copy and Email Content
 * based on event categories.
 */

import { EventMarketing } from '../types';

export interface MarketingTemplate {
  category: string;
  facebookCopy: Partial<EventMarketing>;
  emailPre: Partial<EventMarketing>;
  emailPost: Partial<EventMarketing>;
}

// PARTY Template (based on Connection Party IV)
export const PARTY_MARKETING_TEMPLATE: MarketingTemplate = {
  category: 'PARTIES',
    facebookCopy: {
        limitedSpotsDesc: `LIMITED SPOTS
The evening begins with cacao, to open the channels of the heart.
Through dynamic exercises like introductions in motion and story circles, we will explore new layers of trust. An experience with love shower and fully clothed conscious massage techniques to anchor the connection. Facilitated by Kirill & Sonia
Afterwards, we'll have two spaces:
Dance Floor: Organic/tribal house and melodic techno.
Social Zone: A space where meaningful conversations, and human warmth awaken the simple pleasure of being connected together.`,
        artistGuests: `DJ
ÆLTRØ`,
        workshopDetails: `WORKSHOP
We will begin with cacao to open the channels of the heart. Through dynamic exercises like "Conscious Walks," "Introductions in Motion," and "Story Circles," we will explore new layers of trust. The experience will culminate with "Love Shower" and fully clothed conscious massage techniques to anchor the connection. Facilitated by Kirill & Sonia`,
        programSchedule: `PROGRAM
17:30-18:00 – Arrival & Welcome Vibes
18:00-20:00 – Workshop
20:00-20:30 – 2nd Arrival
20:30-00:00 – Music & Dance - Dinner - Connection`,
        priceTiers: `PRICE
Cacao & Workshop + Guided dance + Party –––– 299 NOK
Cacao & Workshop ––––––––––––––––––––––––– 199 NOK
Guided dance & Party ––––––––––––––––––––––– 189 NOK`,
        foodDrinksInfo: `FOOD & DRINKS
For the party, feel free to bring your alcoholic or none alcoholic drinks, snacks or dinner, and enjoy meaningful conversations in our social zone.`,
        meditativeFacePainting: `MEDITATIVE FACE PAINTING
Our wonderful Eva Skogman will offer meditative face painting for only 111 kr!`,
        lookForwardSentence: `We look forward to dancing, moving, and enjoying together in this unique party
We are going to post more similar events on:
https://www.facebook.com/connection.another.level/`
    },
    emailPre: {
        emailPreSubject: `Connection Party`,
        emailPreWelcome: `We're excited to welcome you to this Connection Party! A warm, heart-opening space where cacao, movement, and authentic presence bring us closer together. Let's enjoy the evening and make the most of this beautiful shared experience.`,
        emailPreGuidelinesTitle: `Guidelines`,
        emailPreTogetherTime: `Arrival 1 (Workshop or Full Pass): 17:30, doors close at 17:55, so we can begin our journey together without interruption.
Arrival 2 (Party Pass): Doors open again at 20:00. If you're arriving later, please let us know by SMS at least 30 minutes in advance so we can be ready to open the door for you.`,
        emailPreFreshness: `We kindly ask that you arrive with hygiene, including clean clothes.`,
        emailPreEssentialSetup: `Feel free to bring snacks or dinner and enjoy meaningful conversations in the social zone.

Bring whatever you like to drink, alcoholic or not. Stay present and avoid intoxication to keep the energy clear and flowing.

Wear whatever makes you feel alive, beautiful and connected.`,
    emailPreContactInfo: `+47 40631564`,
    emailPreClosingMessage: `If you have any questions, feel free to send us an SMS at +47 40631564.

With warmth,

Another Level
Team`
  },
  emailPost: {
    emailPostSubject: `Thank You!`,
    emailPostMainMessage: `We are absolutely delighted with the beautiful energy and connections we shared during our amazing workshop. It was so cool, special and transformative.

The journey it's just beginning!

We're excited to continue supporting your growth and exploration.`,
    urlPresentation: `#`,
    urlCommunityGroup: `https://www.facebook.com/groups/anotherlevelcommunity`,
    urlSpotifyPlaylist: `#`,
    emailPostClosingMessage: `With gratitude and warmth,

Another Level Team`,
    emailPostContactInfo: `connection@anotherlevel.no`
  }
};

// FESTIVAL Template (based on Tantra Infinity Festival)
export const FESTIVAL_MARKETING_TEMPLATE: MarketingTemplate = {
  category: 'FESTIVALS',
  facebookCopy: {
    limitedSpotsDesc: `LIMITED SPOTS
A portal to your most authentic essence. This time, we'll have outdoors activities together. Let's make it unforgettable.`,
    lookForwardSentence: `We look forward to welcoming you to this transformative experience.
We are going to post more similar events on:
https://www.facebook.com/connection.another.level/`
  },
    emailPre: {
        emailPreSubject: `Tantra Infinity Festival`,
        emailPreWelcome: `We are looking forward to welcoming you to Tantra infinity Festival!`,
        emailPreGuidelinesTitle: `Check-in and Instructions:`,
        emailPreTogetherTime: `Pre-check in: Make sure you eat before arriving on Friday, no meals will be provided. 
The registration desk will be open only during the following times:

Friday:       16:00 – 18:50

Saturday:  09:40 – 11:50

Sunday:    09:40 – 11:50

In the exceptional circumstance that you cannot check in during these times, you must send an SMS to our coordinator by Friday morning at the latest, informing her of the time you can arrive. She will do her best to receive you then. +46 3033309

Please note that if you arrive to check in less than 5 minutes before a workshop starts, you may not be allowed to enter the workshop. Make sure to check in in advance.

No Ticket Code: This time, you will not receive a ticket code. You can enter the festival using your ID and the email you received during registration.`,
        emailPreEssentialSetup: `Bring your Blanket & Pillow.

Warm clothes for outdoor activities.

Feel free to bring something for the altar.

To help reduce waste, we encourage you to bring your own cup or glass for coffee and water.

You are responsible for your valuables; please keep them with you.

Meals:

Meals are served only during the first 30 minutes of the scheduled dining time; after that, you cannot claim your meals.

Meals are personalized and assigned to your name. They cannot be transferred or picked up by someone else.

Meals tickets are no longer available.

At the moment of registration at the venue, you will confirm the meals you purchased. However, we will not be able to make changes to the meals.

If you purchased the 3-meal package, it includes: Saturday lunch and dinner, and Sunday lunch.
On Sunday during the party, we'll have a picnic, please bring food for yourself or to share with others.`,
        emailPreSafety: `Boundaries:

Prohibited: Physical sexual penetration, fellatio, cunnilingus, or any form of intercourse or oral sex are strictly prohibited at the festival.

Clothing: If you choose to remove your clothing during workshops, you must keep the lower part of your underwear on.

In no workshop will the facilitator instruct you to remove your clothes in order to attend.

You must be fully dressed outside of the workshops.

Alcohol and drugs are not allowed at the event.`,
        emailPreFreshness: `Maintain personal hygiene and wear clean clothes, as we will be interacting with others.

Bring comfortable clothing for the workshops.

The Party: If the weather allows, the party will be outdoors. Bring a swimsuit and comfortable clothes.`,
    emailPreCoffeeCorner: `After each workshop, please assist the facilitator in returning the room to its original condition.

Respect & Conduct:

Discriminatory behavior or negative attitudes will not be tolerated. Everyone is expected to be respectful.

Coffee Area Usage Rules
Access to the coffee area is permitted only during breaks or meal times. Please refrain from entering at any other time.
Keep everything clean and organized.`,
    emailPreAttachmentsInfo: `If you feel we are missing any important details or if you have any questions, feel free to contact us. +47 40631564

Privacy & Photography Policy:

Your privacy is important to us.

It is strictly prohibited for participants, artists, facilitators, and volunteers to take photos or videos during the event.

With Your Consent: Only with your explicit consent will Another Level's cameraman take photos or videos at specific moments. Permission will always be asked in advance.

By consenting to have your photos taken, you grant us permission to use them for promotional purposes.

Feel free to request pictures from the cameraman when he is available.

Important Notes:

We reserve the right to refuse admission or remove individuals from the festival without a refund if these rules are not followed or if inappropriate conduct is engaged in.

Address:
Sognsveien 220, Oslo
Attached Documents:

Directions: Attached is a photo of how to get to the event.

Program: Attached in both PDF and JPG formats.


We are going to update information on: TANTRA INFINITY FACEBOOK EVENT (link)
This message was sent from:

ANOTHER LEVEL AS.

+47 40631564`,
        emailPreContactInfo: `+47 40631564`
  },
  emailPost: {
    emailPostSubject: `Thank You!`,
    emailPostMainMessage: `We are absolutely delighted with the beautiful energy and connections we shared during our amazing festival. It was so cool, special and transformative.

The journey it's just beginning!

We're excited to continue supporting your growth and exploration.`,
    urlPresentation: `#`,
    urlCommunityGroup: `https://www.facebook.com/groups/anotherlevelcommunity`,
    urlSpotifyPlaylist: `#`,
    emailPostClosingMessage: `With gratitude and warmth,

Another Level Team`,
    emailPostContactInfo: `connection@anotherlevel.no`
  }
};

// TRAINING Template (based on Erogenous Zones)
export const TRAINING_MARKETING_TEMPLATE: MarketingTemplate = {
  category: 'TRAINING',
  facebookCopy: {
    limitedSpotsDesc: `LIMITED SPOTS
This practice does not include intercourse or genital exploration.

Are there more erogenous zones than you think?

As a facilitator or an explorer, this teacher training module hands you to brush to create your own masterpiece in erotic massage, painting on the canvas of the body.

Through the lens of neuroscience and anatomy, you'll understand why these zones are so responsive and powerful.`,
    lookForwardSentence: `We look forward to welcoming you to this transformative training experience.
We are going to post more similar events on:
https://www.facebook.com/connection.another.level/`
  },
    emailPre: {
        emailPreSubject: `Erogenous Zones`,
        emailPreWelcome: `We're so excited to welcome you to this connected experience, where you'll be actively learning how to enhance your connection and pleasure. Let's have fun and make the most of this beautiful encounter!`,
        emailPreGuidelinesTitle: `Guidelines`,
        emailPreTogetherTime: `Arrival 15:30, doors close at 15:55, so we can begin our journey together without interruption.`,
        emailPreEssentialSetup: `Please bring your own sheets, a blanket, warm socks and food.`,
        emailPreFreshness: `We kindly ask that you arrive with high hygiene, including clean clothes.`,
        emailPreSafety: `Together, we will establish an environment of trust and safety.`,
        emailPreCoffeeCorner: `Access to the coffee area is permitted only during breaks or meal times.`,
        emailPreSacredSpace: `To create a comfortable atmosphere, we ask all participants to keep phones and cameras away`,
    emailPreContactInfo: `+47 40631564`,
    emailPreClosingMessage: `If you have any questions, feel free to send us an SMS at +47 40631564.

With warmth,
Another Level Team`
  },
  emailPost: {
    emailPostSubject: `Thank You!`,
    emailPostMainMessage: `We are absolutely delighted with the beautiful energy and connections we shared during our amazing training. It was so cool, special and transformative.

The journey it's just beginning!

We're excited to continue supporting your growth and exploration.`,
    urlPresentation: `#`,
    urlCommunityGroup: `https://www.facebook.com/groups/anotherlevelcommunity`,
    urlSpotifyPlaylist: `#`,
    emailPostClosingMessage: `With gratitude and warmth,

Another Level Team`,
    emailPostContactInfo: `connection@anotherlevel.no`
  }
};

// Template map
export const MARKETING_TEMPLATE_MAP: Record<string, MarketingTemplate> = {
  'PARTY': PARTY_MARKETING_TEMPLATE,
  'FESTIVAL': FESTIVAL_MARKETING_TEMPLATE,
  'TRAINING': TRAINING_MARKETING_TEMPLATE,
  'WORKSHOP': TRAINING_MARKETING_TEMPLATE, // Use training template for workshops
  'ACTIVIDAD': PARTY_MARKETING_TEMPLATE, // Use party template for activities
  'CLASS': TRAINING_MARKETING_TEMPLATE, // Use training template for classes
  'PRIVATE SESSION': TRAINING_MARKETING_TEMPLATE // Use training template for private sessions
};

/**
 * Get marketing template for a category
 */
export const getMarketingTemplateForCategory = (category: string): MarketingTemplate | null => {
  return MARKETING_TEMPLATE_MAP[category.toUpperCase()] || null;
};

/**
 * Apply marketing template to event marketing data
 * @param forceApply - If true, will always apply template fields even if they have values
 */
export const applyMarketingTemplate = (currentMarketing: EventMarketing, template: MarketingTemplate, section: 'facebook' | 'emailPre' | 'emailPost', forceApply: boolean = true): EventMarketing => {
  const updated = { ...currentMarketing };
  
  if (section === 'facebook') {
    Object.keys(template.facebookCopy).forEach(key => {
      const fieldKey = key as keyof EventMarketing;
      if (template.facebookCopy[fieldKey] !== undefined) {
        // Always apply if forceApply is true, or if field is empty
        if (forceApply || !updated[fieldKey]) {
          (updated as any)[fieldKey] = template.facebookCopy[fieldKey];
        }
      }
    });
  } else if (section === 'emailPre') {
    Object.keys(template.emailPre).forEach(key => {
      const fieldKey = key as keyof EventMarketing;
      if (template.emailPre[fieldKey] !== undefined) {
        // Always apply if forceApply is true, or if field is empty
        if (forceApply || !updated[fieldKey]) {
          (updated as any)[fieldKey] = template.emailPre[fieldKey];
        }
      }
    });
  } else if (section === 'emailPost') {
    Object.keys(template.emailPost).forEach(key => {
      const fieldKey = key as keyof EventMarketing;
      if (template.emailPost[fieldKey] !== undefined) {
        // Always apply if forceApply is true, or if field is empty
        if (forceApply || !updated[fieldKey]) {
          (updated as any)[fieldKey] = template.emailPost[fieldKey];
        }
      }
    });
  }
  
  return updated;
};

