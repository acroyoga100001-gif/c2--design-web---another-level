

export enum EventStatus {
  UPCOMING = 'UPCOMING',
  ONGOING = 'ONGOING',
  FULLY_BOOKED = 'FULLY_BOOKED',
  ENDED = 'ENDED'
}

export enum MarketingStatus {
  AVAILABLE = 'AVAILABLE',
  FEW_SPOTS_LEFT = 'FEW SPOTS LEFT',
  TEN_SPOTS_LEFT = '10 SPOTS LEFT',
  SIX_SPOTS_LEFT = '6 SPOTS LEFT',
  FOUR_SPOTS_LEFT = '4 SPOTS LEFT',
  TWO_SPOTS_LEFT = '2 SPOTS LEFT',
  FULLY_BOOKED = 'FULLY BOOKED'
}

export type EventType = 'festival' | 'party' | 'workshop' | 'training' | 'activity' | 'class';

export type TimeStatus = 'UPCOMING EXPERIENCES' | 'ONGOING' | 'PAST EXPERIENCES';

export interface EventMarketing {
    // --- 1. VARIABLES GENERALES ---
    eventName?: string; // NOMBRE_DEL_EVENTO
    eventType?: string; // TIPO_DE_EVENTO
    dateFormatted?: string; // FECHA_FORMATEADA (Example: Saturday, 06 Nov)
    dateFull?: string; // FECHA_COMPLETA_FB (Example: 17/01/2025)
    startTime?: string; // HORA_INICIO
    endTime?: string; // HORA_FIN
    city?: string; // CIUDAD
    locationFull?: string; // EVENT_LOCATION_FULL
    availability?: 'Available' | 'limited spots' | 'Few Spots Left' | 'Fully Booked'; // ESTADO_DISPONIBILIDAD
    qrCodeUrl?: string; // URL_CODIGO_QR
    logoUrl?: string; // URL_LOGO_ANOTHER_LEVEL

    // --- 2. FACEBOOK EVENT FIELDS ---
    limitedSpotsDesc?: string; // LIMITED_SPOTS_DESCRIPTION
    workshopTheme?: string; // TEMA_DEL_TALLER
    facilitatorName?: string; // NOMBRE_DEL_FACILITADOR
    workshopDetails?: string; // WORKSHOP_DETAILS
    programSchedule?: string; // PROGRAM_SCHEDULE
    priceTiers?: string; // PRICE_TIERS
    foodDrinksInfo?: string; // FOOD_DRINKS_INFO
    artistGuests?: string; // ARTISTAS_INVITADOS (DJ / Artist)
    additionalActivities?: string; // ADDITIONAL_ACTIVITIES
    meditativeFacePainting?: string; // MEDITATIVE_FACE_PAINTING (New)
    registrationUrl?: string; // REGISTRATION_URL
    facebookPageUrl?: string; // FACEBOOK_PAGE_URL
    
    // --- 3. TEXTOS CORTOS ---
    shortDescription?: string; // DESCRIPCION_CORTA
    mainActivity?: string; // ACTIVIDAD_PRINCIPAL
    lookForwardSentence?: string; // LOOK_FORWARD_SENTENCE

    // --- 4. EMAIL PRE-EVENTO ---
    classification?: 'festival' | 'party' | 'workshop' | 'training' | 'activity' | 'custom class'; // Event Classification
    emailPreSubject?: string; // EMAIL_PRE_SUBJECT
    emailPreWelcome?: string; // EMAIL_PRE_WELCOME_MESSAGE
    emailPreGuidelinesTitle?: string; // EMAIL_PRE_GUIDELINES_TITLE
    emailPreEssentialSetup?: string; // EMAIL_PRE_ESSENTIAL_SETUP
    emailPreFreshness?: string; // EMAIL_PRE_FRESHNESS
    emailPreSafety?: string; // EMAIL_PRE_SAFETY
    emailPreTogetherTime?: string; // EMAIL_PRE_TOGETHER_TIME
    emailPreCoffeeCorner?: string; // EMAIL_PRE_COFFEE_CORNER
    emailPreSacredSpace?: string; // EMAIL_PRE_SACRED_SPACE
    emailPreClosingMessage?: string; // EMAIL_PRE_CLOSING_MESSAGE
    emailPreContactInfo?: string; // EMAIL_PRE_CONTACT_INFO
    emailPreClothingPolicy?: string; // EMAIL_PRE_CLOTHING_POLICY
    emailPreAttachmentsInfo?: string; // EMAIL_PRE_ATTACHMENTS_INFO

    // --- 5. EMAIL POST-EVENTO ---
    emailPostSubject?: string; // EMAIL_POST_SUBJECT
    emailPostMainMessage?: string; // EMAIL_POST_MAIN_MESSAGE
    urlPresentation?: string; // URL_PRESENTATION
    urlCommunityGroup?: string; // URL_COMMUNITY_GROUP
    urlSpotifyPlaylist?: string; // URL_SPOTIFY_PLAYLIST
    emailPostAttachmentsInfo?: string; // EMAIL_POST_ATTACHMENTS_INFO
    emailPostClosingMessage?: string; // EMAIL_POST_CLOSING_MESSAGE
    emailPostContactInfo?: string; // EMAIL_POST_CONTACT_INFO
}

export interface Event {
  id: string;
  title: string;
  subtitle?: string;
  date: string; // Display date (e.g., "22 NOV 2025", "27-29 JUNE 2025")
  dateStart?: string; // ISO date string (YYYY-MM-DD) for calculations - REQUIRED for proper status calculation
  dateEnd?: string; // ISO date string (YYYY-MM-DD) for end date calculations
  location: string;
  imageUrl: string;
  status: EventStatus;
  link: string;
  // Extended CMS Fields
  type?: EventType;
  category?: string; // Event category (FESTIVALES, FIESTAS, etc.)
  description?: string;
  targetAudience?: string; // Target audience
  program?: string;
  aboutTeacher?: string; 
  guidelines?: string;
  foodInfo?: string;
  priceInfo?: string;
  facilitatorIds?: string[];
  address?: string;
  isPublished?: boolean;
  addToMenu?: boolean;
  
  // Specifics
  individuallyOrWithSomeone?: string; 

  startTime?: string;
  endTime?: string;
  
  // Stripe Integration (Automated)
  stripeProductId?: string; // Stripe Product ID for this event
  stripePriceIds?: Record<string, string>; // Mapping: ticketId -> stripePriceId (e.g., { 'std': 'price_123abc', 'vip': 'price_456def' })
  
  // Capacity and Status
  maxCapacity?: number; // Maximum number of participants
  timeStatus?: TimeStatus; // Automatically calculated: UPCOMING, ONGOING, ENDED
  marketingStatus?: MarketingStatus; // Suggested by system, editable by admin
  
  // Field Edit Tracking
  fieldEditStatus?: Record<string, 'template' | 'edited'>; // Track which fields were edited vs pre-filled
  
  // Marketing Data Protocol X
  marketing?: EventMarketing;
}

export interface Facilitator {
    id: string;
    name: string;
    role: string;
    bio: string; 
    fullDescription: string; 
    imageUrl: string;
    socials: {
        youtube?: string;
        website?: string;
        facebook?: string;
        instagram?: string;
    };
}

export interface EventRegistration {
    id: string;
    eventId: string;
    eventName: string;
    name: string;
    email: string;
    phone: string;
    gender: string;
    hasPaid: boolean;
    amountPaid: number;
    registrationDate: string;
    ticketType: string;
    status: 'confirmed' | 'pending' | 'cancelled';
}

export interface NavItem {
  label: string;
  view: PageView;
  subItems?: NavItem[];
  eventId?: string; 
}

export type PageView = 
  | 'home' 
  | 'connection-party' 
  | 'emotional-strength' 
  | 'vision' 
  | 'about' 
  | 'contact' 
  | 'cart'
  | 'books'
  | 'services'
  | 'service-make-book'
  | 'service-massage'
  | 'service-acroyoga'
  | 'service-holistic'
  | 'service-workshops'
  | 'admin-dashboard' 
  | 'dynamic-event' 
  | 'facilitator-profile'
  | 'facilitator-register'
  | 'form-editor';

export interface TicketOption {
    id: string;
    label: string;
    price: number;
    priceSingle?: number; // Price for 1 person
    priceCouple?: number; // Price for 2 people
    couplePriceEdited?: boolean; // Track if couple price was manually edited
}

export interface PriceStructure {
    default: TicketOption[];
    massage: TicketOption[];
    holistic: TicketOption[];
    [key: string]: TicketOption[];
}

// ============================================
// Books Types
// ============================================

export type BookStatus = 'draft' | 'published' | 'archived';

export interface BookContent {
  outline: Array<{
    chapter: number;
    title: string;
    summary: string;
  }>;
  chapters: Array<{
    number: number;
    title: string;
    content: string;
  }>;
  characters?: Array<{
    name: string;
    description: string;
  }>;
  settings?: Array<{
    name: string;
    description: string;
  }>;
}

export interface Book {
  id: string;
  userId?: string;
  userEmail: string;
  title: string;
  description?: string;
  coverImageUrl?: string;
  content: BookContent;
  status: BookStatus;
  aiGenerated: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// Subscriptions Types
// ============================================

export type SubscriptionStatus = 
  | 'active' 
  | 'canceled' 
  | 'past_due' 
  | 'trialing' 
  | 'incomplete' 
  | 'incomplete_expired';

export type PlanType = 'monthly' | 'yearly';

export interface Subscription {
  id: string;
  userEmail: string;
  stripeSubscriptionId?: string;
  stripeCustomerId?: string;
  status: SubscriptionStatus;
  planType: PlanType;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// AI Usage Types
// ============================================

export type AIUsageType = 'text_generation' | 'image_generation' | 'book_creation';

export interface AIUsage {
  id: string;
  userEmail: string;
  bookId?: string;
  usageType: AIUsageType;
  tokensUsed: number;
  cost: number;
  createdAt: string;
}

// ============================================
// Payment Types
// ============================================

export type PaymentStatus = 'pending' | 'succeeded' | 'failed' | 'canceled' | 'refunded';

export interface Payment {
  id: string;
  registrationId?: string;
  stripePaymentIntentId?: string;
  stripeCheckoutSessionId?: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod?: string;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// Updated EventRegistration with payment fields
// ============================================

export interface EventRegistration {
    id: string;
    eventId: string;
    eventName: string;
    name: string;
    email: string;
    phone: string;
    gender: string;
    hasPaid: boolean;
    amountPaid: number;
    registrationDate: string;
    ticketType: string;
    status: 'confirmed' | 'pending' | 'cancelled';
    stripeCheckoutSessionId?: string;
    paymentId?: string;
}

// ============================================
// Notifications Types
// ============================================

export type NotificationType = 'status_change_time' | 'status_change_marketing';

export interface StatusChangeNotification {
  id: string;
  type: NotificationType;
  eventId: string;
  eventTitle: string;
  oldStatus: string;
  newStatus: string;
  statusField: 'timeStatus' | 'marketingStatus';
  createdAt: string;
  approved: boolean | null; // null = pending, true = approved, false = rejected
  approvedAt?: string;
}

// ============================================
// Book Editor Types
// ============================================

export enum Genre {
  FANTASY = "Fantasy",
  SCI_FI = "Science Fiction",
  THRILLER = "Thriller",
  ROMANCE = "Romance",
  MYSTERY = "Mystery / Crime",
  HORROR = "Horror",
  HISTORICAL = "Historical Fiction",
  SELF_HELP = "Personal Development",
  BUSINESS = "Business",
  BIOGRAPHY = "Biography",
  SCIENCE = "Science",
  CHILDREN = "Children's Literature",
}

export type ThinkingLevel = 'FAST' | 'DEEP' | 'MASTERPIECE';

export interface TitleOption {
  title: string;
  justification: string;
  rank: number; // 1-11 (11 is usually user's original)
  isOriginal?: boolean;
}

export interface BuyerPersona {
  id: string;
  type: 'enthusiast' | 'crisis'; // New field for classification
  name: string; // Archetype name
  description: string;
  motivation: string;
}

export interface StylePreferences {
  fontFamily: 'serif' | 'sans' | 'mono';
  fontSize: number; // Base size in px (e.g., 16, 18, 20)
  alignment: 'justify' | 'left';
}

export interface ChapterOutline {
  chapterNumber: number;
  title: string;
  description: string;
  hook: string;
  keyMoment: string;
  content?: string; // Filled during generation
  illustration?: string; // Base64 image data
  imagePrompt?: string; // The prompt used to generate the illustration
  isGenerated?: boolean;
}

export interface WorldBible {
  rules: string[];
  protagonist: string;
  antagonist: string;
  conflict: string;
}

export interface BookProject {
  id: string;
  originalTitle: string;
  authorName: string;
  authorBio: string;
  dedication?: string;
  selectedTitle: TitleOption | null;
  genre: Genre;
  language: string; // Target language for the book
  pageCount: number;
  persona: BuyerPersona | null;
  bible: WorldBible | null;
  outline: ChapterOutline[];
  currentStep: number; // 1: Idea, 2: Persona, 3: Structure, 4: Generation, 5: Complete
  thinkingLevel: ThinkingLevel;
  coverImage?: string; // Base64 cover image
  coverPrompt?: string; 
  sourceMaterial?: string; // OPTIONAL: User provided raw text, notes, thesis, etc.
  stylePreferences: StylePreferences; // Typography settings
}
