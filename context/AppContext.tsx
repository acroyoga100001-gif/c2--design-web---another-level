'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { PageView, PriceStructure, TicketOption, Event, Facilitator, EventRegistration, EventStatus, StatusChangeNotification } from '../types';
import { TICKET_PRICES as DEFAULT_PRICES, EVENTS as DEFAULT_EVENTS } from '../constants';
import { calculateTimeStatus, calculateMarketingStatus } from '../utils/eventStatusCalculator';
import { convertToISO, convertDateRangeToISO } from '../utils/dateConverter';

export type Language = 'en' | 'no' | 'es';

interface AppContextType {
  isAdmin: boolean;
  toggleAdmin: () => void;
  isMobileView: boolean;
  toggleMobileView: () => void;
  cartCount: number;
  addToCart: () => void;
  currentPage: PageView;
  setCurrentPage: (page: PageView) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  
  // Dynamic Views State
  currentViewId: string | null;
  setViewId: (id: string | null) => void;

  // Ticket CMS
  allPrices: PriceStructure;
  updateTicketPrice: (category: string, ticketId: string, newPrice: number, updates?: Partial<TicketOption>) => void;
  updateTicketLabel: (category: string, ticketId: string, newLabel: string) => void;
  addTicket: (category: string, ticket: TicketOption) => void;
  removeTicket: (category: string, ticketId: string) => void;

  // Content CMS
  textContent: Record<string, string>;
  updateText: (id: string, text: string) => Promise<void>;
  resetText: (id: string) => void;

  // Event CMS
  events: Event[];
  addEvent: (event: Event) => void;
  updateEvent: (event: Event) => void;
  deleteEvent: (eventId: string) => void;
  getEvent: (id: string) => Event | undefined;

  // Facilitator CMS
  facilitators: Facilitator[];
  addFacilitator: (facilitator: Facilitator) => void;
  updateFacilitator: (facilitator: Facilitator) => void;
  deleteFacilitator: (id: string) => void;
  getFacilitator: (id: string) => Facilitator | undefined;

  // Registration CMS
  registrations: EventRegistration[];
  addRegistration: (reg: EventRegistration) => void;
  updateRegistrationStatus: (id: string, hasPaid: boolean) => void;
  getPaidRegistrationsCount: (eventId: string) => number;

  // Notifications
  notifications: StatusChangeNotification[];
  approveStatusChange: (notificationId: string) => void;
  rejectStatusChange: (notificationId: string) => void;
  dismissNotification: (notificationId: string) => void;
  unreadNotificationsCount: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Initial Seed Data for Facilitators
const SEED_FACILITATORS: Facilitator[] = [
    {
        id: 'karina-hoepers',
        name: 'Karina Hoepers',
        role: 'Self-mastery Coach',
        bio: 'Karina is a self-mastery coach and experienced workshop leader, working in non-hierarchical ways.',
        fullDescription: 'Karina Hoepers is an international lecturer about human potential since 1994, graduated in psychology in 2001, sexologist, Dzogchen teacher since 2008 (with 8 years teacher training in this Tantric lineage), priestess, ceremony facilitator, dance teacher & performer since 1993 and meditation/Reiki teacher and doula since 1995.',
        imageUrl: '[WEB_IMG: Portrait of Karina Hoepers, warm lighting, professional, spiritual vibe]',
        socials: { website: '#', facebook: '#', instagram: '#' }
    }
];

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(true);
  const [isMobileView, setIsMobileView] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [currentViewId, setViewId] = useState<string | null>(null);
  
  // Language state - default to English
  const [language, setLanguageState] = useState<Language>('en');
  
  // Load language from localStorage on mount (client-side only)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('al_language');
      if (saved === 'en' || saved === 'no' || saved === 'es') {
        setLanguageState(saved);
      }
    } catch (e) {
      // Ignore errors
    }
  }, []);
  
  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('al_language', lang);
    } catch (e) {
      // Ignore errors if localStorage is not available
    }
  };

  // --- PERSISTENT STATE ---
  
  // Prices
  const [allPrices, setAllPrices] = useState<PriceStructure>(() => {
      try {
          const saved = localStorage.getItem('al_ticket_prices');
          return saved ? JSON.parse(saved) : DEFAULT_PRICES;
      } catch (e) { return DEFAULT_PRICES; }
  });

  // Text Content
  const [textContent, setTextContent] = useState<Record<string, string>>(() => {
      try {
          const saved = localStorage.getItem('al_site_content');
          const parsed = saved ? JSON.parse(saved) : {};
          
          // Auto-translate Spanish texts to English on initialization
          // This ensures that when Spanish text is added, English version is created
          const { isSpanish, getEnglishId } = require('../utils/languageDetector');
          const translated: Record<string, string> = { ...parsed };
          
          Object.keys(parsed).forEach((id) => {
              const text = parsed[id];
              if (isSpanish(text)) {
                  const englishId = getEnglishId(id);
                  // Only create English version if it doesn't exist
                  if (!parsed[englishId]) {
                      // We'll translate it asynchronously, but set a placeholder for now
                      // The actual translation will happen when updateText is called
                  }
              }
          });
          
          return parsed;
      } catch (e) { return {}; }
  });

  // Events
  const [events, setEvents] = useState<Event[]>(() => {
      try {
          const saved = localStorage.getItem('al_events');
          return saved ? JSON.parse(saved) : DEFAULT_EVENTS;
      } catch (e) { return DEFAULT_EVENTS; }
  });

  // Facilitators
  const [facilitators, setFacilitators] = useState<Facilitator[]>(() => {
      try {
          const saved = localStorage.getItem('al_facilitators');
          return saved ? JSON.parse(saved) : SEED_FACILITATORS;
      } catch (e) { return SEED_FACILITATORS; }
  });

  // Registrations
  const [registrations, setRegistrations] = useState<EventRegistration[]>(() => {
      try {
          const saved = localStorage.getItem('al_registrations');
          return saved ? JSON.parse(saved) : [];
      } catch (e) { return []; }
  });

  // Notifications
  const [notifications, setNotifications] = useState<StatusChangeNotification[]>(() => {
      try {
          const saved = localStorage.getItem('al_notifications');
          return saved ? JSON.parse(saved) : [];
      } catch (e) { return []; }
  });

  // --- EFFECTS (Save on Change) ---
  useEffect(() => localStorage.setItem('al_ticket_prices', JSON.stringify(allPrices)), [allPrices]);
  useEffect(() => {
      localStorage.setItem('al_site_content', JSON.stringify(textContent));
      
      // Auto-translate Spanish texts to English when textContent changes
      // This runs asynchronously to avoid blocking and infinite loops
      const translateSpanishTexts = async () => {
          const { isSpanish, getEnglishId } = await import('../utils/languageDetector');
          const { translateText } = await import('../utils/textTranslator');
          
          const updates: Record<string, string> = {};
          
          for (const id of Object.keys(textContent)) {
              const text = textContent[id];
              if (isSpanish(text)) {
                  const englishId = getEnglishId(id);
                  // Only translate if English version doesn't exist
                  if (!textContent[englishId]) {
                      try {
                          const englishText = await translateText(text, 'es', 'en');
                          updates[englishId] = englishText;
                      } catch (error) {
                          console.error(`Failed to translate ${id}:`, error);
                      }
                  }
              }
          }
          
          // Apply all translations at once to avoid multiple re-renders
          if (Object.keys(updates).length > 0) {
              setTextContent(prev => {
                  // Double-check to avoid overwriting existing translations
                  const newContent = { ...prev };
                  Object.keys(updates).forEach(key => {
                      if (!newContent[key]) {
                          newContent[key] = updates[key];
                      }
                  });
                  return newContent;
              });
          }
      };
      
      // Run translation check, but debounce to avoid excessive calls
      const timeoutId = setTimeout(translateSpanishTexts, 500);
      return () => clearTimeout(timeoutId);
  }, [textContent]);
  useEffect(() => localStorage.setItem('al_events', JSON.stringify(events)), [events]);
  useEffect(() => localStorage.setItem('al_facilitators', JSON.stringify(facilitators)), [facilitators]);
  useEffect(() => localStorage.setItem('al_registrations', JSON.stringify(registrations)), [registrations]);
  useEffect(() => localStorage.setItem('al_notifications', JSON.stringify(notifications)), [notifications]);

  // Only update dateStart/dateEnd when needed, but DO NOT auto-update statuses
  useEffect(() => {
    setEvents(prevEvents => {
      let hasChanges = false;
      const updated = prevEvents.map(event => {
        // Ensure dateStart exists - convert from date if needed
        let eventWithDate = { ...event };
        let needsDateUpdate = false;
        
        if (!eventWithDate.dateStart && eventWithDate.date && eventWithDate.date !== 'TBD') {
          const isoDate = convertToISO(eventWithDate.date);
          if (isoDate) {
            eventWithDate.dateStart = isoDate;
            needsDateUpdate = true;
            hasChanges = true;
          }
        }
        
        // Also handle dateEnd for date ranges
        if (!eventWithDate.dateEnd && eventWithDate.date && eventWithDate.date.includes('-') && !eventWithDate.date.match(/^\d{4}-\d{2}-\d{2}/)) {
          const dateRange = convertDateRangeToISO(eventWithDate.date);
          if (dateRange && dateRange.end !== dateRange.start) {
            eventWithDate.dateEnd = dateRange.end;
            needsDateUpdate = true;
            hasChanges = true;
          }
        }
        
        // Only update dateStart/dateEnd, NOT the statuses
        if (needsDateUpdate) {
          return eventWithDate;
        }
        
        return event; // Return same object if no changes
      });
      
      // Only update if there are actual changes to prevent unnecessary re-renders
      return hasChanges ? updated : prevEvents;
    });
  }, [registrations]);
  
  // Separate useEffect for creating notifications (DOES NOT auto-update statuses, only notifies)
  useEffect(() => {
    // This effect only creates notifications, NEVER updates events automatically
    events.forEach(event => {
      const calculatedTimeStatus = calculateTimeStatus(event);
      const paidCount = registrations.filter(reg => reg.eventId === event.id && reg.hasPaid === true).length;
      const calculatedMarketingStatus = event.maxCapacity 
        ? calculateMarketingStatus(event, paidCount)
        : undefined;
      
      const currentTimeStatus = event.timeStatus;
      const currentMarketingStatus = event.marketingStatus;
      
      // TIME STATUS: Only notify if date passed and should be PAST EXPERIENCES
      // Only create notification if calculated status is PAST EXPERIENCES but current is not
      if (calculatedTimeStatus === 'PAST EXPERIENCES' && currentTimeStatus !== 'PAST EXPERIENCES') {
        const existingNotification = notifications.find(
          n => n.eventId === event.id && 
          n.statusField === 'timeStatus' && 
          n.newStatus === 'PAST EXPERIENCES' &&
          n.approved === null
        );
        
        if (!existingNotification) {
          const newNotification: StatusChangeNotification = {
            id: `notif-${Date.now()}-${Math.random()}`,
            type: 'status_change_time',
            eventId: event.id,
            eventTitle: event.title,
            oldStatus: currentTimeStatus || 'UPCOMING EXPERIENCES',
            newStatus: 'PAST EXPERIENCES',
            statusField: 'timeStatus',
            createdAt: new Date().toISOString(),
            approved: null
          };
          setNotifications(prev => [...prev, newNotification]);
        }
      }
      
      // MARKETING STATUS: Only notify if calculated status differs from current
      // Only create notification if there's a calculated status and it differs from current
      if (calculatedMarketingStatus && currentMarketingStatus !== calculatedMarketingStatus) {
        const existingNotification = notifications.find(
          n => n.eventId === event.id && 
          n.statusField === 'marketingStatus' && 
          n.newStatus === calculatedMarketingStatus &&
          n.approved === null
        );
        
        if (!existingNotification) {
          const newNotification: StatusChangeNotification = {
            id: `notif-${Date.now()}-${Math.random()}`,
            type: 'status_change_marketing',
            eventId: event.id,
            eventTitle: event.title,
            oldStatus: currentMarketingStatus || 'AVAILABLE',
            newStatus: calculatedMarketingStatus,
            statusField: 'marketingStatus',
            createdAt: new Date().toISOString(),
            approved: null
          };
          setNotifications(prev => [...prev, newNotification]);
        }
      }
    });
  }, [events, registrations, notifications]); // Run when events, registrations, or notifications change
  
  // Also check for status changes periodically (every minute) to handle date changes
  // This triggers the notification useEffect to check if statuses should be updated
  useEffect(() => {
    const interval = setInterval(() => {
      // Force a re-check by updating events reference (triggers notification useEffect)
      // This ensures notifications are created when dates pass
      setEvents(prevEvents => [...prevEvents]);
    }, 60000); // Check every minute
    
    return () => clearInterval(interval);
  }, []);

  // --- ACTIONS ---
  const toggleAdmin = async () => {
    if (!isAdmin) {
      setIsAdmin(true);
      return;
    }

    const { hasDirtyImageSlots, persistAllDirtyImageSlots } = await import('../utils/imageSlotRegistry');
    if (hasDirtyImageSlots()) {
      const shouldSave = window.confirm(
        'Hay cambios en las imágenes. ¿Guardarlos en el servidor y bloquearlos con el candado?'
      );
      if (shouldSave) {
        try {
          await persistAllDirtyImageSlots();
        } catch (error) {
          console.error(error);
          window.alert('No se pudieron guardar algunas imágenes. Sigue en modo administrador.');
          return;
        }
      }
    }

    setIsAdmin(false);
  };
  const toggleMobileView = () => setIsMobileView(prev => !prev);
  const addToCart = () => setCartCount(prev => prev + 1);

  // Ticket Actions
  const updateTicketPrice = (cat: string, id: string, p: number, updates?: Partial<TicketOption>) => {
    setAllPrices(prev => ({ 
      ...prev, 
      [cat]: prev[cat].map(t => t.id === id ? { ...t, price: p, ...updates } : t) 
    }));
  };
  const updateTicketLabel = (cat: string, id: string, l: string) => setAllPrices(prev => ({ ...prev, [cat]: prev[cat].map(t => t.id === id ? { ...t, label: l } : t) }));
  const addTicket = (cat: string, t: TicketOption) => setAllPrices(prev => ({ ...prev, [cat]: [...(prev[cat] || []), t] }));
  const removeTicket = (cat: string, id: string) => setAllPrices(prev => ({ ...prev, [cat]: prev[cat].filter(t => t.id !== id) }));

  // Text Actions
  const updateText = async (id: string, t: string) => {
    // Update the text immediately
    setTextContent(prev => ({ ...prev, [id]: t }));
    
    // Check if text is in Spanish and automatically translate to English
    const { isSpanish, getEnglishId } = await import('../utils/languageDetector');
    const { translateText } = await import('../utils/textTranslator');
    
    if (isSpanish(t)) {
      try {
        // Get the English equivalent ID
        const englishId = getEnglishId(id);
        
        // Translate the text to English
        const englishText = await translateText(t, 'es', 'en');
        
        // Update the English version
        setTextContent(prev => ({ ...prev, [englishId]: englishText }));
        
        console.log(`✅ Auto-translated Spanish text: "${id}" -> "${englishId}"`);
        console.log(`   ES: "${t.substring(0, 50)}${t.length > 50 ? '...' : ''}"`);
        console.log(`   EN: "${englishText.substring(0, 50)}${englishText.length > 50 ? '...' : ''}"`);
      } catch (error) {
        console.error('❌ Auto-translation failed:', error);
        // Continue even if translation fails - the Spanish text is already saved
      }
    }
  };
  const resetText = (id: string) => { const n = { ...textContent }; delete n[id]; setTextContent(n); };

  // Event Actions
  const addEvent = (e: Event) => setEvents(prev => [...prev, e]);
  const updateEvent = (e: Event) => setEvents(prev => prev.map(ev => ev.id === e.id ? e : ev));
  const deleteEvent = (id: string) => setEvents(prev => prev.filter(e => e.id !== id));
  const getEvent = (id: string) => events.find(e => e.id === id);

  // Facilitator Actions
  const addFacilitator = (f: Facilitator) => setFacilitators(prev => [...prev, f]);
  const updateFacilitator = (f: Facilitator) => setFacilitators(prev => prev.map(fac => fac.id === f.id ? f : fac));
  const deleteFacilitator = (id: string) => setFacilitators(prev => prev.filter(f => f.id !== id));
  const getFacilitator = (id: string) => facilitators.find(f => f.id === id);

  // Registration Actions
  const addRegistration = (reg: EventRegistration) => setRegistrations(prev => [...prev, reg]);
  const updateRegistrationStatus = (id: string, hasPaid: boolean) => setRegistrations(prev => prev.map(r => r.id === id ? { ...r, hasPaid } : r));
  const getPaidRegistrationsCount = (eventId: string) => {
    return registrations.filter(reg => reg.eventId === eventId && reg.hasPaid === true).length;
  };

  // Notification Actions
  const approveStatusChange = (notificationId: string) => {
    setNotifications(prev => prev.map(n => {
      if (n.id === notificationId && n.approved === null) {
        // Update the event with the new status
        setEvents(prevEvents => prevEvents.map(event => {
          if (event.id === n.eventId) {
            return {
              ...event,
              [n.statusField]: n.newStatus
            };
          }
          return event;
        }));
        
        return {
          ...n,
          approved: true,
          approvedAt: new Date().toISOString()
        };
      }
      return n;
    }));
  };

  const rejectStatusChange = (notificationId: string) => {
    setNotifications(prev => prev.map(n => {
      if (n.id === notificationId && n.approved === null) {
        return {
          ...n,
          approved: false,
          approvedAt: new Date().toISOString()
        };
      }
      return n;
    }));
  };

  const dismissNotification = (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  const unreadNotificationsCount = notifications.filter(n => n.approved === null).length;

  return (
    <AppContext.Provider value={{
      isAdmin, toggleAdmin, isMobileView, toggleMobileView, cartCount, addToCart, currentPage, setCurrentPage,
      currentViewId, setViewId,
      language, setLanguage,
      allPrices, updateTicketPrice, updateTicketLabel, addTicket, removeTicket,
      textContent, updateText, resetText,
      events, addEvent, updateEvent, deleteEvent, getEvent,
      facilitators, addFacilitator, updateFacilitator, deleteFacilitator, getFacilitator,
      registrations, addRegistration, updateRegistrationStatus, getPaidRegistrationsCount,
      notifications, approveStatusChange, rejectStatusChange, dismissNotification, unreadNotificationsCount
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) throw new Error('useAppContext must be used within an AppProvider');
  return context;
};
