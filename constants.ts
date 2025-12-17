import { Event, EventStatus, NavItem } from './types';

export const LOGO_URL = "https://anotherlevel.no/wp-content/uploads/2024/12/ANOTHER_LEVEL-removebg-preview-e1734292467254.png";

export const SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/groups/anotherlevelcommunity',
  instagram: 'https://www.instagram.com/another_level_events/',
  email: 'connection@anotherlevel.no',
  phone: '+47 406 31 564'
};

export const COMPANY_INFO = {
  name: "Another Level",
  orgNr: "931164201",
  address: "Kongens gate 9, 0153 Oslo, Norway",
  mission: "Creating spaces for Radical Transformation. We blend ancient wisdom with modern psychology to foster deep connection, emotional resilience, and shared joy.",
  ...SOCIAL_LINKS
};

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', view: 'home' },
  { label: 'Connection Party', view: 'connection-party' },
  { label: 'Emotional Strength', view: 'emotional-strength' },
  { label: 'Vision', view: 'vision' },
  { label: 'About Us', view: 'about' },
  { label: 'Contact', view: 'contact' },
];

export const EVENTS: Event[] = [
  {
    id: '1',
    title: 'Connection Party',
    subtitle: 'Deep Human Connection',
    date: '22 NOV 2025',
    dateStart: '2025-11-22', // Convertido de "22 NOV 2025"
    location: 'Oslo, Norway',
    imageUrl: '[WEB_IMG: Ethereal shot of two people connecting. Soft focus, dreamy atmosphere. Background is a haze of pastel teal and emerald light. No darkness, just soft, emotional light.]', 
    status: EventStatus.FULLY_BOOKED,
    link: '#',
    isPublished: true,
    category: 'PARTY'
  },
  {
    id: '2',
    title: 'Emotional Strength',
    subtitle: 'Designing Your Life\'s Joy',
    date: '15 NOV 2025',
    dateStart: '2025-11-15', // Convertido de "15 NOV 2025"
    location: 'Oslo, Norway',
    imageUrl: '[WEB_IMG: Person standing on a mountain peak surrounded by soft, pastel clouds. Sunlight breaking through in fresh teal and purple beams. Feeling of freedom and airiness. High-key lighting.]',
    status: EventStatus.UPCOMING,
    link: '#',
    isPublished: true,
    category: 'ACTIVIDAD'
  },
  {
    id: '3',
    title: 'Erogenous Zones',
    subtitle: '& LBB Massage',
    date: '09 NOV 2025',
    dateStart: '2025-11-09', // Convertido de "09 NOV 2025"
    location: 'Oslo, Norway',
    imageUrl: '[WEB_IMG: Macro abstract of white and pale lilac silk fabric. Soft ripples, gentle light. Sensual, elegant, and bright. Clean texture.]',
    status: EventStatus.FULLY_BOOKED,
    link: '#',
    isPublished: true,
    category: 'TRAINING'
  },
  {
    id: '4',
    title: 'Tantra Infinity',
    subtitle: 'Festival',
    date: '27-29 JUNE 2025',
    dateStart: '2025-06-27', // Fecha de inicio del rango
    dateEnd: '2025-06-29', // Fecha de fin del rango
    location: 'Oslo, Norway',
    imageUrl: '[WEB_IMG: Festival scene in soft evening twilight (magic hour). Glowing purple and emerald lanterns. Blurred happy people in white clothing. Magical, dreamy vibe.]',
    status: EventStatus.ENDED,
    link: '#',
    isPublished: true,
    category: 'FESTIVAL'
  },
  {
    id: '5',
    title: 'Connection Party III',
    subtitle: 'Summer Edition',
    date: '22 JUNE 2025',
    dateStart: '2025-06-22', // Convertido de "22 JUNE 2025"
    location: 'Oslo, Norway',
    imageUrl: '[WEB_IMG: Summer golden hour party. Lens flares, soft pastel bokeh. People celebrating outdoors. Airy, warm, and joyful atmosphere.]',
    status: EventStatus.ENDED,
    link: '#',
    isPublished: true,
    category: 'PARTY'
  },
  {
    id: '6',
    title: '6Quality Festival',
    subtitle: 'Mindset & Movement',
    date: '04 APRIL 2025',
    dateStart: '2025-04-04', // Convertido de "04 APRIL 2025"
    location: 'Oslo, Norway',
    imageUrl: '[WEB_IMG: Artistic dancer in motion against a white/pale grey background. Trails of teal and magenta light. Clean, modern, high-fashion editorial style.]',
    status: EventStatus.ENDED,
    link: '#',
    isPublished: true,
    category: 'FESTIVAL'
  }
];

// Hero: The Aspirational Outcome
export const HERO_BG = '[WEB_IMG: Cinematic wide shot of a euphoric crowd in a bright, airy venue. Soft daylight streaming in. Confetti in teal and purple tones. Joyful, high energy, but visually light and clean.]';

// Vision: The Guide/Growth
export const VISION_IMG = '[WEB_IMG: Close-up of a hand holding a crystal compass against a blurred pastel nature background. Soft greens and lavenders. Hopeful and bright.]';

// About Us: Profile Placeholder
export const EDUARDO_IMG = '[WEB_IMG: Portrait of a man in a modern, bright studio. Soft window light. Wearing smart casual. Background is out of focus white/grey. approachable and professional.]';

// --- CENTRALIZED DATA FOR CHATBOT & APP ---

export const TICKET_PRICES = {
  default: [
    { id: 'full', label: 'FULL PASS', price: 299 },
    { id: 'workshop', label: 'CACAO & WORKSHOP', price: 199 },
    { id: 'party', label: 'DANCE & PARTY', price: 189 }
  ],
  massage: [
    { id: 'massage', label: 'Meditative Massage Session', price: 1800 }
  ],
  holistic: [
    { id: 'holistic-session', label: 'Holistic Therapy Session', price: 1500 }
  ]
};

export const WORKSHOP_LIST = [
    "Connecting with My True Self", "I Am", "Acroyoga Beginners", "Acroyoga Intermediate", "Acroyoga Advanced",
    "Challenging Your Perceptions", "Law of Attraction", "Self Confidence", "Acrodance", 
    "From My Desire to My Destiny", "Catatumbo: Multi-Orgasmic Human", "Pleasure Mapping"
];

export const SERVICE_DETAILS = {
  makeBook: {
    title: "Make Your Own Book",
    description: "Everyone has a story worth telling. Our mentorship program guides you through the creative process, from the first spark of an idea to holding your printed manuscript."
  },
  massage: {
    title: "Meditative Massage Ritual",
    description: "Ideal for our emotional well-being, which will gradually give way to greater physical health.\nGenerates endorphins and reduces stress, muscle tension, and pain.\nImproves circulation and oxygenation of the body, promotes good mood and reduces anxiety.",
    details: "Breathing and meditative guidance. Full body relaxing massage.",
    duration: "80 minutes",
    price: "1800 kr"
  },
  acroyoga: {
    title: "Acroyoga Class",
    description: "Find balance in the air. Acroyoga combines the spiritual wisdom of yoga, the loving kindness of Thai massage, and the dynamic power of acrobatics. No partner required to join."
  },
  holistic: {
    title: "Holistic Therapy",
    description: "Mind, Body & Spirit. True healing is not just the absence of pain, but the return to wholeness.",
    components: [
       { title: "Mind", text: "We use cognitive reframing and emotional intelligence techniques to identify limiting beliefs." },
       { title: "Body", text: "Trauma and stress are often stored in the fascia and muscles. Our somatic release sessions use gentle movement." },
       { title: "Spirit", text: "Connect with deeper meaning through guided meditation and energy alignment." }
    ],
    price: "1500 kr"
  }
};