import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { EventMarketing } from '../types';
import { rewriteTextWithAI } from '../utils/textGenerator';
import { getBaseStyleString } from '../utils/imageStyleConfig';
import { Sparkles, Copy, Facebook, Mail, RefreshCw, Palette, Instagram, FileText, Download, QrCode, Upload, X, Link as LinkIcon, Edit3 } from 'lucide-react';
import { LOGO_URL } from '../constants';
import AIWebImage, { AIWebImageHandle } from './AIWebImage';

// Dynamic imports for libraries added to importmap
// @ts-ignore
import { jsPDF } from 'jspdf';
// @ts-ignore
import QRCode from 'qrcode';

// --- HELPER: DATE & CITY PARSERS ---
const parseDateString = (dateStr: string): Date | null => {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) return d;
    return null;
};

const formatDateForDisplay = (dateStr: string): string => {
    const d = parseDateString(dateStr);
    if (!d) return dateStr;
    // Format: "Saturday, 06 Nov"
    return d.toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'short' });
};

const formatDateFullFB = (dateStr: string): string => {
    const d = parseDateString(dateStr);
    if (!d) return dateStr;
    // Format: "17/01/2025"
    return d.toLocaleDateString('en-GB'); // DD/MM/YYYY
};

const extractCity = (address: string): string => {
    if (!address) return "Oslo";
    if (address.includes("Oslo")) return "Oslo";
    const parts = address.split(',');
    return parts.length > 1 ? parts[parts.length - 1].trim().split(' ')[1] || parts[parts.length - 1].trim() : address;
};

const SocialMediaGenerator: React.FC = () => {
    const { events, updateEvent, facilitators, isAdmin } = useAppContext();
    const [selectedEventId, setSelectedEventId] = useState<string>('');
    const [activeTab, setActiveTab] = useState<'inputs' | 'social-medias' | 'email-pre' | 'email-post' | 'flyer'>('inputs');
    const [loadingAI, setLoadingAI] = useState<string | null>(null);
    const [flyerImageBase64, setFlyerImageBase64] = useState<string | null>(null);
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
    
    // Custom Static QR State
    const [customQrImage, setCustomQrImage] = useState<string | null>(null);
    
    // Refs for image editing controls
    const fbEventImageRef = useRef<AIWebImageHandle>(null);
    const fbPostImageRef = useRef<AIWebImageHandle>(null);
    const igReelImageRef = useRef<AIWebImageHandle>(null);
    const storyImageRef = useRef<AIWebImageHandle>(null);

    const selectedEvent = events.find(e => e.id === selectedEventId);
    const mData = selectedEvent?.marketing || {};

    // --- 1. PROTOCOL X: AUTOMATIC DATA FILLING ---
    useEffect(() => {
        if (selectedEvent) {
            const currentM = selectedEvent.marketing || {};
            
            // Auto-detect Facilitator Names
            const facilitatorNames = selectedEvent.facilitatorIds
                ?.map(id => facilitators.find(f => f.id === id)?.name)
                .filter(Boolean)
                .join(' & ') || "";

            // Determine classification
            let classification: EventMarketing['classification'] = currentM.classification || 'actividad';
            if (!currentM.classification) {
                const titleLower = selectedEvent.title.toLowerCase();
                if (titleLower.includes('festival')) classification = 'festival';
                else if (titleLower.includes('party')) classification = 'fiesta';
                else if (titleLower.includes('workshop')) classification = 'workshop';
                else if (titleLower.includes('training')) classification = 'training';
            }

            // Only autofill missing fields
            const newMData: EventMarketing = {
                ...currentM,
                // Core Vars
                eventName: currentM.eventName || selectedEvent.title,
                eventType: currentM.eventType || selectedEvent.subtitle || 'Event',
                dateFormatted: currentM.dateFormatted || formatDateForDisplay(selectedEvent.date),
                dateFull: currentM.dateFull || formatDateFullFB(selectedEvent.date),
                startTime: currentM.startTime || selectedEvent.startTime || '18:00',
                endTime: currentM.endTime || selectedEvent.endTime || '21:00',
                city: currentM.city || extractCity(selectedEvent.location),
                locationFull: currentM.locationFull || selectedEvent.address || selectedEvent.location,
                availability: currentM.availability || (selectedEvent.status === 'UPCOMING' ? 'Available' : 'limited spots'),
                qrCodeUrl: currentM.qrCodeUrl || currentM.registrationUrl || `https://anotherlevel.no/events/${selectedEvent.id}/`,
                logoUrl: currentM.logoUrl || LOGO_URL,
                classification: classification,
                
                // Content Defaults
                facilitatorName: currentM.facilitatorName || facilitatorNames,
                programSchedule: currentM.programSchedule || selectedEvent.program || "",
                workshopDetails: currentM.workshopDetails || selectedEvent.description || "",
                priceTiers: currentM.priceTiers || selectedEvent.priceInfo || "",
                foodDrinksInfo: currentM.foodDrinksInfo || selectedEvent.foodInfo || "",
                registrationUrl: currentM.registrationUrl || `https://anotherlevel.no/events/${selectedEvent.id}/`,
                facebookPageUrl: currentM.facebookPageUrl || "https://www.facebook.com/connection.another.level/",
                
                // Defaults for AI Gen fields
                limitedSpotsDesc: currentM.limitedSpotsDesc || "Join us for a transformative experience. Spots are limited.",
                emailPreContactInfo: currentM.emailPreContactInfo || "connection@anotherlevel.no",
                emailPreGuidelinesTitle: currentM.emailPreGuidelinesTitle || "Guidelines",
                // Fill newly requested fields if empty
                emailPreClothingPolicy: currentM.emailPreClothingPolicy || "Comfortable clothes for movement.",
                emailPreAttachmentsInfo: currentM.emailPreAttachmentsInfo || "No attachments for this event.",
                
                // Post Event Defaults (PROTOCOL X UPDATE)
                emailPostSubject: currentM.emailPostSubject || `Thank you for joining ${selectedEvent.title}!`,
                urlCommunityGroup: currentM.urlCommunityGroup || "https://www.facebook.com/groups/anotherlevelcommunity",
                emailPostContactInfo: currentM.emailPostContactInfo || "connection@anotherlevel.no",
                emailPostClosingMessage: currentM.emailPostClosingMessage || "We hope to see you at the next level.",
                emailPostAttachmentsInfo: currentM.emailPostAttachmentsInfo || "Photos from the event will be shared in the community group."
            };

            // Check if we actually changed anything to avoid infinite loop
            if (JSON.stringify(newMData) !== JSON.stringify(currentM)) {
                updateEvent({ ...selectedEvent, marketing: newMData });
            }
        }
    }, [selectedEventId, selectedEvent, events, facilitators, updateEvent]);

    const handleUpdate = (field: keyof EventMarketing, value: string) => {
        if (!selectedEvent) return;
        updateEvent({
            ...selectedEvent,
            marketing: { ...selectedEvent.marketing, [field]: value }
        });
    };

    // --- AI PROMPT RESOLVER ---
    const resolvePrompt = (rawPrompt: string): string => {
        let p = rawPrompt;
        p = p.replace('[NOMBRE_DEL_EVENTO]', mData.eventName || '');
        p = p.replace('[CLASIFICACION_EVENTO]', mData.classification || '');
        p = p.replace('[HORA_INICIO]', mData.startTime || '');
        p = p.replace('[FECHA_FORMATEADA]', mData.dateFormatted || '');
        p = p.replace('[CIUDAD]', mData.city || '');
        return p;
    };

    const handleAI = async (field: keyof EventMarketing, rawInstruction: string) => {
        if (!selectedEvent) return;
        setLoadingAI(field);
        
        // Context enriched for better results (Context Mode)
        const contextData = `
            Event Name: ${mData.eventName}
            Event Type: ${mData.classification}
            Date: ${mData.dateFormatted} | Time: ${mData.startTime} - ${mData.endTime}
            Facilitator: ${mData.facilitatorName}
            Theme: ${mData.workshopTheme}
            Location: ${mData.locationFull}
        `;
        
        const finalInstruction = resolvePrompt(rawInstruction);

        try {
            // "True" for contextMode ensures we follow the instruction strictly using the context
            const result = await rewriteTextWithAI(contextData, finalInstruction, true);
            handleUpdate(field, result);
        } catch (e) {
            alert("AI Generation Failed");
        } finally {
            setLoadingAI(null);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        alert("Copied to clipboard!");
    };

    // --- QR UPLOAD HANDLER ---
    const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setCustomQrImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // --- 3. EXACT HTML TEMPLATES ---
    const generateEmailHTML = (type: 'pre' | 'post') => {
        if (!selectedEvent) return '';
        
        // Dictionary replacement
        const variables: Record<string, string> = {
            '[NOMBRE_DEL_EVENTO]': mData.eventName || '',
            '[CLASIFICACION_EVENTO]': mData.classification || '',
            '[EMAIL_PRE_WELCOME_MESSAGE]': mData.emailPreWelcome || '',
            '[EMAIL_PRE_TOGETHER_TIME]': mData.emailPreTogetherTime || '',
            '[PROGRAM_SCHEDULE]': mData.programSchedule ? mData.programSchedule.replace(/\n/g, '<br>') : '',
            '[EMAIL_PRE_CONTACT_INFO]': mData.emailPreContactInfo || '',
            '[EMAIL_PRE_ESSENTIAL_SETUP]': mData.emailPreEssentialSetup ? `<li>${mData.emailPreEssentialSetup.replace(/\n/g, '</li><li>')}</li>` : '',
            '[EMAIL_PRE_SAFETY]': mData.emailPreSafety || '',
            '[EMAIL_PRE_CLOTHING_POLICY]': mData.emailPreClothingPolicy || '',
            '[EMAIL_PRE_FRESHNESS]': mData.emailPreFreshness || '',
            '[FOOD_DRINKS_INFO]': mData.foodDrinksInfo || '',
            '[EMAIL_PRE_COFFEE_CORNER]': mData.emailPreCoffeeCorner || '',
            '[EMAIL_PRE_ATTACHMENTS_INFO]': mData.emailPreAttachmentsInfo || '',
            '[EMAIL_PRE_SACRED_SPACE]': mData.emailPreSacredSpace || '',
            '[EVENT_LOCATION_FULL]': mData.locationFull || '',
            '[FECHA_FORMATEADA]': mData.dateFormatted || '',
            '[HORA_INICIO]': mData.startTime || '',
            '[HORA_FIN]': mData.endTime || '',
            '[URL_LOGO_ANOTHER_LEVEL]': mData.logoUrl || '',
            '[EMAIL_POST_MAIN_MESSAGE]': mData.emailPostMainMessage || '',
            '[URL_PRESENTATION]': mData.urlPresentation || '#',
            '[URL_COMMUNITY_GROUP]': mData.urlCommunityGroup || '#',
            '[URL_SPOTIFY_PLAYLIST]': mData.urlSpotifyPlaylist || '#',
            '[EMAIL_POST_CLOSING_MESSAGE]': mData.emailPostClosingMessage || '',
            '[EMAIL_POST_CONTACT_INFO]': mData.emailPostContactInfo || mData.emailPreContactInfo || '',
            '[EMAIL_PRE_GUIDELINES_TITLE]': mData.emailPreGuidelinesTitle || 'Guidelines',
            '[EMAIL_POST_ATTACHMENTS_INFO]': mData.emailPostAttachmentsInfo || ''
        };

        const replaceVars = (template: string) => {
            let res = template;
            for (const [key, val] of Object.entries(variables)) {
                res = res.split(key).join(val);
            }
            return res;
        };

        // Styles matching "Plantilla HTML Maestra" exactly
        const masterStyles = `
            :root {
                --color-primario: #2C5F61; /* Color principal de la web */
                --color-secundario: #3A7A7C; /* Color secundario/acentos */
                --color-terciario: #4A2C4E; /* Color terciario/degradado */
            }
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f4f4f4; margin: 0; padding: 20px; }
            .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
            .header { background: var(--color-primario); color: white; padding: 20px; text-align: center; }
            .header h1 { margin: 0; font-size: 24px; }
            .content { padding: 30px; }
            .content h2 { color: var(--color-primario); border-bottom: 2px solid var(--color-secundario); padding-bottom: 10px; }
            .content h3 { color: var(--color-terciario); }
            .footer { background: var(--color-secundario); color: white; text-align: center; padding: 15px; font-size: 12px; }
        `;

        const masterTemplate = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>${masterStyles}</style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <img src="[URL_LOGO_ANOTHER_LEVEL]" alt="Another Level" style="max-width: 150px;">
                    <h1>[NOMBRE_DEL_EVENTO] - ${type === 'pre' ? 'Important Information' : 'Thank You'}</h1>
                </div>
                <div class="content">
                    <!-- CONTENIDO DINAMICO -->
                </div>
                <div class="footer">
                    <p>This message was sent from: ANOTHER LEVEL AS. ${type === 'pre' ? '[EMAIL_PRE_CONTACT_INFO]' : '[EMAIL_POST_CONTACT_INFO]'}</p>
                </div>
            </div>
        </body>
        </html>`;

        let content = "";
        
        if (type === 'pre') {
            if (mData.classification === 'festival') {
                content = `
                <div style="font-family: sans-serif; color: #333;">
                    <h2 style="color: var(--color-primario);">We are looking forward to welcoming you to [NOMBRE_DEL_EVENTO]!</h2>
                    <p><strong>Please respond to this email with the confirmation: "I received it and I have read it."</strong></p>
                    
                    <h3>Check-in and Instructions:</h3>
                    <p>[EMAIL_PRE_TOGETHER_TIME]</p>
                    <p><strong>Pre-check in:</strong> Make sure you eat before arriving on Friday, no meals will be provided. The registration desk will be open only during the following times: [PROGRAM_SCHEDULE]</p>
                    <p>In the exceptional circumstance that you cannot check in during these times, you must send an SMS to our coordinator by Friday morning at the latest. [EMAIL_PRE_CONTACT_INFO]</p>
                    <p>Please note that if you arrive to check in less than 5 minutes before a workshop starts, you may not be allowed to enter. Make sure to check in in advance.</p>
                    <p><strong>No Ticket Code:</strong> You can enter the festival using your ID and the email you received during registration.</p>

                    <h3>Bringing Items:</h3>
                    <ul>[EMAIL_PRE_ESSENTIAL_SETUP]</ul>
                    
                    <h3>Festival Guidelines & Expectations:</h3>
                    <p><strong>Boundaries:</strong> [EMAIL_PRE_SAFETY]</p>
                    <p><strong>Clothing:</strong> [EMAIL_PRE_CLOTHING_POLICY]</p>
                    <p><strong>Alcohol and drugs are not allowed at the event.</strong></p>
                    <p><strong>Personal Attire:</strong> [EMAIL_PRE_FRESHNESS]</p>
                    <p><strong>The Party:</strong> If the weather allows, the party will be outdoors. Bring a swimsuit and comfortable clothes.</p>
                    <p><strong>Meals:</strong> [FOOD_DRINKS_INFO]</p>
                    <p><strong>Workshop Etiquette:</strong> After each workshop, please assist the facilitator in returning the room to its original condition.</p>
                    <p><strong>Respect & Conduct:</strong> Discriminatory behavior or negative attitudes will not be tolerated.</p>
                    <p><strong>Coffee Area Usage Rules:</strong> [EMAIL_PRE_COFFEE_CORNER]</p>
                    
                    <h3>Additional Information:</h3>
                    <p>[EMAIL_PRE_ATTACHMENTS_INFO]</p>
                    <p><strong>Privacy & Photography Policy:</strong> [EMAIL_PRE_SACRED_SPACE]</p>
                    <p><strong>Address:</strong> [EVENT_LOCATION_FULL]</p>
                </div>`;
            } else if (['workshop', 'training'].includes(mData.classification || '')) {
                content = `
                <div style="font-family: sans-serif; color: #333;">
                    <h2 style="color: var(--color-primario);">Welcome to Another Level</h2>
                    <p>[EMAIL_PRE_WELCOME_MESSAGE]</p>
                    <p><strong>Please respond to this email with the confirmation: "I received it and I have read it"</strong></p>
                    
                    <h3>[EMAIL_PRE_GUIDELINES_TITLE]</h3>
                    <p><strong>Essential Setup:</strong><br><ul>[EMAIL_PRE_ESSENTIAL_SETUP]</ul></p>
                    <p><strong>Freshness:</strong><br>[EMAIL_PRE_FRESHNESS]</p>
                    <p><strong>Safety:</strong><br>[EMAIL_PRE_SAFETY]</p>
                    <p><strong>Together Time:</strong><br>[EMAIL_PRE_TOGETHER_TIME]</p>
                    <p><strong>Coffee Corner:</strong><br>[EMAIL_PRE_COFFEE_CORNER]</p>
                    <p><strong>Our Sacred Space:</strong><br>[EMAIL_PRE_SACRED_SPACE]</p>
                    <p>If you have any questions, feel free to send us an SMS at [EMAIL_PRE_CONTACT_INFO].</p>
                    
                    <p><strong>With warmth,</strong><br>Another Level Team</p>
                </div>`;
            } else {
                content = `
                <div style="font-family: sans-serif; color: #333;">
                    <h2 style="color: var(--color-primario);">Get Ready for [NOMBRE_DEL_EVENTO]!</h2>
                    <p>[EMAIL_PRE_WELCOME_MESSAGE]</p>
                    
                    <h3>Event Details</h3>
                    <p><strong>Date:</strong> [FECHA_FORMATEADA]</p>
                    <p><strong>Time:</strong> [HORA_INICIO] - [HORA_FIN]</p>
                    <p><strong>Location:</strong> [EVENT_LOCATION_FULL]</p>
                    
                    <h3>What to Bring</h3>
                    <p><ul>[EMAIL_PRE_ESSENTIAL_SETUP]</ul></p>
                    <p><strong>Food & Drinks:</strong> [FOOD_DRINKS_INFO]</p>
                    
                    <h3>Guidelines</h3>
                    <p>[EMAIL_PRE_SAFETY]</p>
                    <p>[EMAIL_PRE_SACRED_SPACE]</p>
                    
                    <p>We can't wait to see you there!</p>
                    <p>For questions, contact us at [EMAIL_PRE_CONTACT_INFO].</p>
                </div>`;
            }
        } else {
             content = `
             <h2>Thank you for joining [NOMBRE_DEL_EVENTO]</h2>
             <p>[EMAIL_POST_MAIN_MESSAGE]</p>
             <h3>Resources</h3>
             <ul>
                <li><a href="[URL_PRESENTATION]">Presentation / Resources</a></li>
                <li><a href="[URL_COMMUNITY_GROUP]">Community Group</a></li>
                <li><a href="[URL_SPOTIFY_PLAYLIST]">Spotify Playlist</a></li>
             </ul>
             <h3>Attachments & Info</h3>
             <p>[EMAIL_POST_ATTACHMENTS_INFO]</p>
             
             <hr style="border:0; border-top:1px solid #eee; margin:20px 0;">
             
             <p>[EMAIL_POST_CLOSING_MESSAGE]</p>
             `;
        }

        return replaceVars(masterTemplate.replace('<!-- CONTENIDO DINAMICO -->', content));
    };

    // --- 3. EXACT PROMPT TEMPLATES & SOCIAL COPIES ---
    
    // 3.1 Prompts
    const generatePrompt = (type: 'fb_event' | 'story' | 'post' | 'reel') => {
        if (!selectedEvent) return '';
        const base = {
            '[TIPO_DE_EVENTO]': mData.eventType,
            '[NOMBRE_DEL_EVENTO]': mData.eventName,
            '[FECHA_FORMATEADA]': mData.dateFormatted,
            '[HORA_INICIO]': mData.startTime,
            '[HORA_FIN]': mData.endTime,
            '[CIUDAD]': mData.city,
            '[ESTADO_DISPONIBILIDAD]': mData.availability
        };

        let template = "";
        
        if (type === 'fb_event') {
            const baseStyle = getBaseStyleString('FB_EVENT');
            template = `${baseStyle}.
            Crucial Composition: ALL text and logos are placed strictly within the central 60% of the image's height to avoid being cropped by the Facebook UI.
            Overlay a subtle, dark, semi-transparent gradient overlay at the bottom for text readability.
            Text is center-aligned, using a modern sans-serif font like 'Montserrat'.
            - Event Title: "[NOMBRE_DEL_EVENTO]", Font: Montserrat Bold, Size: 48px, Color: #FFFFFF.
            - Date & Time: "[FECHA_FORMATEADA] | [HORA_INICIO] - [HORA_FIN]", Font: Montserrat Medium, Size: 32px, Color: #F0F0F0.
            - Location: "📍 [CIUDAD]", Font: Montserrat Medium, Size: 28px, Color: #F0F0F0.
            - Status: "[ESTADO_DISPONIBILIDAD]", Font: Montserrat SemiBold, Size: 26px. Color: #4CAF50 (Available), #FFC107 (limited spots), #FF9800 (Few Spots Left), #F44336 (Fully Booked).
            - Logo: Inserta el logo de "Another Level" de forma sutil en la esquina superior izquierda.
            --ar 120:62`;
        } else if (type === 'story') {
            const baseStyle = getBaseStyleString('STORY');
            template = `${baseStyle}. Vertical format optimized.
            On the left side, overlay a semi-transparent, soft blur panel covering 40% of the image width.
            Text is left-aligned within this panel, using a clean font like 'Poppins'.
            - Logo: Inserta el logo de "Another Level" en la parte superior del panel.
            - Event Title: "[NOMBRE_DEL_EVENTO]", Font: Poppins Bold, Size: 52px, Color: #FFFFFF.
            - Date: "[FECHA_FORMATEADA]", Font: Poppins SemiBold, Size: 36px, Color: #FFFFFF.
            - Time: "[HORA_INICIO] - [HORA_FIN]", Font: Poppins Medium, Size: 30px, Color: #E0E0E0.
            - Location: "📍 [CIUDAD]", Font: Poppins Medium, Size: 30px, Color: #E0E0E0.
            - Status: A rounded rectangle pill at the bottom of the panel. Background color: #4CAF50 (Available), #FFC107 (limited spots), #FF9800 (Few Spots Left), #F44336 (Fully Booked). Text: "[ESTADO_DISPONIBILIDAD]", Font: Poppins Bold, Size: 24px, Color: #FFFFFF.
            --ar 9:16`;
        } else if (type === 'post') {
            const baseStyle = getBaseStyleString('FB_POST');
            template = `${baseStyle}. Square format.
            Create a clean, solid color bar at the bottom of the image, occupying the bottom 25% of the height. Color: #1A1A1A.
            Text is center-aligned within this bar, using a sophisticated font like 'Futura' or 'Avenir'.
            - Event Title: "[NOMBRE_DEL_EVENTO]", Font: Futura Bold, Size: 42px, Color: #FFFFFF, Uppercase.
            - Date & Location: "[FECHA_FORMATEADA] | [CIUDAD]", Font: Avenir Medium, Size: 24px, Color: #CCCCCC.
            - Status: "[ESTADO_DISPONIBILIDAD]", Font: Avenir Bold, Size: 20px. Color: #4CAF50 (Available), #FFC107 (limited spots), #FF9800 (Few Spots Left), #F44336 (Fully Booked).
            - Logo: Inserta un logo pequeño de "Another Level" en la esquina inferior derecha de la barra de color.
            --ar 1:1`;
        } else if (type === 'reel') {
            const baseStyle = getBaseStyleString('IG_REEL');
            template = `${baseStyle}. High-energy candid action shot.
            Crucial Composition: The main action is on the left and center. The right third of the image must be kept clear to avoid being covered by the Instagram UI.
            Minimalist Text Overlay:
            - Logo: Inserta el logo de "Another Level" de forma discreta en la esquina inferior izquierda.
            - Event Title (Optional): "[NOMBRE_DEL_EVENTO]" in the top-left corner. Use a clean, bold, white font like 'Montserrat Bold' with a black text shadow for readability.
            --ar 9:16`;
        }

        let res = template;
        for (const [key, val] of Object.entries(base)) {
            res = res.split(key).join(val || '');
        }
        return res;
    };

    // 3.2 Social Copies (Facebook Post & Insta Reel)
    const generateSocialCopy = (type: 'fb_post' | 'insta_reel') => {
        if (!selectedEvent) return '';
        const base: Record<string, string | undefined> = {
            '[NOMBRE_DEL_EVENTO]': mData.eventName,
            '[INDUSTRIA O TEMA DEL EVENTO]': mData.eventType,
            '[DESCRIPCION_CORTA]': mData.shortDescription,
            '[FECHA_FORMATEADA]': mData.dateFormatted,
            '[HORA_INICIO]': mData.startTime,
            '[HORA_FIN]': mData.endTime,
            '[CIUDAD]': mData.city,
            '[ESTADO_DISPONIBILIDAD]': mData.availability,
            '[TemaDelEvento]': mData.workshopTheme ? mData.workshopTheme.replace(/\s+/g, '') : 'Connection',
            '[INDUSTRIA]': 'Wellness'
        };

        let template = "";

        if (type === 'fb_post') {
            template = `🚀 ¿Listo para llevar tus habilidades al siguiente nivel? 🚀
Te invitamos a [NOMBRE_DEL_EVENTO], el evento imperdible para todos los apasionados de [INDUSTRIA O TEMA DEL EVENTO].
✨ **¿Qué te espera?**
[DESCRIPCION_CORTA]. Conecta con expertos, aprende de los mejores y expande tu red de contactos en un ambiente inspirador.
🗓️ **Fecha:** [FECHA_FORMATEADA]
⏰ **Hora:** [HORA_INICIO] - [HORA_FIN]
📍 **Lugar:** [CIUDAD]
🎟️ **Estado:** [ESTADO_DISPONIBILIDAD]
¡No te quedes fuera! Las plazas son limitadas.
👇 Reserva tu entrada ahora a través del enlace en nuestra página o contáctanos para más información.
#AnotherLevel #[NOMBRE_DEL_EVENTO] #[CIUDAD]Eventos #[INDUSTRIA] #Networking #[TemaDelEvento] #EventosProfesionales`;
        } else if (type === 'insta_reel') {
            template = `¡La energía de [NOMBRE_DEL_EVENTO] está por llegar! 🔥
Prepárate para una experiencia única donde [DESCRIPCION_CORTA]. Este es tu momento para conectar, aprender y crecer.
¿Cuándo? 🗓️ [FECHA_FORMATEADA]
¿A qué hora? ⏰ [HORA_INICIO]
¿Dónde? 📍 [CIUDAD]
¡Los cupos son [ESTADO_DISPONIBILIDAD]! Guarda este video para no olvidarte y etiqueta a esa persona que tiene que ir contigo. 👇
#Reels #[NOMBRE_DEL_EVENTO] #AnotherLevel #[CIUDAD] #Eventos #[TemaDelEvento] #Inspiration #NoTeLoPierdas`;
        }

        let res = template;
        for (const [key, val] of Object.entries(base)) {
            res = res.split(key).join(val || '');
        }
        return res;
    }

    // --- 3.3 FLYER GENERATION (PDF) ---
    const handleGeneratePDF = async () => {
        if (!flyerImageBase64) {
            alert("Please generate or upload the Flyer Image first.");
            return;
        }
        
        setIsGeneratingPDF(true);
        try {
            // 1. QR CODE LOGIC (Updated for Protocol X: Specific QR Priority)
            let qrDataUrl = '';
            
            if (customQrImage) {
                // FORCE: Use uploaded specific QR
                qrDataUrl = customQrImage;
            } else {
                // DEFAULT: Generate from URL
                const qrUrl = mData.qrCodeUrl || `https://anotherlevel.no/events/${selectedEventId}`;
                qrDataUrl = await QRCode.toDataURL(qrUrl, { margin: 1, width: 300 });
            }

            // 2. Create PDF (A4 Size)
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();

            // --- PAGE 1: FULL FLYER ---
            // Assuming the image is vertical (Story format approx 9:16). 
            // We'll scale it to fit the page with margins.
            const margin = 10;
            const imgWidth = pageWidth - (margin * 2);
            const imgHeight = (imgWidth * 16) / 9; // Approx aspect ratio from image
            
            // Add Main Image
            pdf.addImage(flyerImageBase64, 'PNG', margin, margin, imgWidth, imgHeight);

            // Add QR Code Overlay (Bottom Right of Image)
            const qrSize = 35;
            const qrX = margin + imgWidth - qrSize - 10;
            const qrY = margin + imgHeight - qrSize - 20; // 20mm padding from bottom of image
            
            // Draw White Background for QR
            pdf.setFillColor(255, 255, 255);
            pdf.rect(qrX - 2, qrY - 2, qrSize + 4, qrSize + 4, 'F');
            pdf.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

            // --- PAGE 2: GRID FOR PRINTING (2x3) ---
            pdf.addPage();
            
            const cols = 2;
            const rows = 3;
            const cellWidth = pageWidth / cols;
            const cellHeight = pageHeight / rows;
            const padding = 5;

            // Fit image into cell keeping aspect ratio
            const miniImgWidth = cellWidth - (padding * 2);
            const miniImgHeight = (miniImgWidth * 16) / 9;
            
            // Make sure height fits
            const finalMiniH = Math.min(miniImgHeight, cellHeight - (padding * 2));
            const finalMiniW = (finalMiniH * 9) / 16;

            for (let i = 0; i < rows; i++) {
                for (let j = 0; j < cols; j++) {
                    const x = (j * cellWidth) + ((cellWidth - finalMiniW) / 2);
                    const y = (i * cellHeight) + ((cellHeight - finalMiniH) / 2);
                    
                    pdf.addImage(flyerImageBase64, 'PNG', x, y, finalMiniW, finalMiniH);
                    
                    // Mini QR
                    const miniQrSize = finalMiniW * 0.25;
                    const miniQrX = x + finalMiniW - miniQrSize - 2;
                    const miniQrY = y + finalMiniH - miniQrSize - 5;
                    
                    pdf.setFillColor(255, 255, 255);
                    pdf.rect(miniQrX - 1, miniQrY - 1, miniQrSize + 2, miniQrSize + 2, 'F');
                    pdf.addImage(qrDataUrl, 'PNG', miniQrX, miniQrY, miniQrSize, miniQrSize);
                }
            }
            
            // Draw Cut Lines
            pdf.setDrawColor(200, 200, 200);
            pdf.line(pageWidth / 2, 0, pageWidth / 2, pageHeight); // Vert
            pdf.line(0, pageHeight / 3, pageWidth, pageHeight / 3); // Horiz 1
            pdf.line(0, (pageHeight / 3) * 2, pageWidth, (pageHeight / 3) * 2); // Horiz 2

            // Save
            pdf.save(`Flyer-${mData.eventName?.replace(/\s+/g, '-')}.pdf`);

        } catch (e) {
            console.error(e);
            alert("Error generating PDF. Please ensure image is loaded.");
        } finally {
            setIsGeneratingPDF(false);
        }
    };


    if (!selectedEvent) {
        return (
            <div className="p-12 text-center bg-gray-50 rounded-xl border border-gray-200 min-h-[500px] flex flex-col justify-center items-center">
                <Sparkles className="w-12 h-12 text-brand-accent mb-4" />
                <h2 className="text-2xl font-bold mb-2 text-brand-dark">Protocol X: Automation Center</h2>
                <p className="text-gray-500 mb-8 max-w-md">Select an event to automatically populate marketing materials, emails, and design prompts.</p>
                <div className="w-full max-w-md">
                    <select 
                        className="w-full p-4 border rounded-xl bg-white shadow-lg text-lg font-bold text-brand-dark focus:ring-2 focus:ring-brand-accent focus:outline-none"
                        onChange={(e) => setSelectedEventId(e.target.value)}
                        value={selectedEventId}
                    >
                        <option value="">-- Select Event --</option>
                        <optgroup label="Eventos Futuros">
                            {events.filter(e => e.status !== 'ENDED').map(e => (
                                <option key={e.id} value={e.id}>{e.title} - {formatDateForDisplay(e.date)}</option>
                            ))}
                        </optgroup>
                        <optgroup label="Eventos Pasados">
                            {events.filter(e => e.status === 'ENDED').map(e => (
                                <option key={e.id} value={e.id}>{e.title} - {formatDateForDisplay(e.date)}</option>
                            ))}
                        </optgroup>
                    </select>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-white rounded-xl shadow-xl overflow-hidden border border-gray-200">
             {/* Header */}
             <div className="bg-brand-dark text-white p-4 flex justify-between items-center shadow-md z-10">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-brand-accent rounded-lg"><Sparkles size={20} className="text-white"/></div>
                    <div>
                        <h2 className="font-bold text-lg leading-none">{mData.eventName}</h2>
                        <p className="text-xs text-white/50 uppercase tracking-widest mt-1">{mData.classification?.toUpperCase()} • {mData.dateFormatted}</p>
                    </div>
                </div>
                <button onClick={() => setSelectedEventId('')} className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded transition-colors">Change Event</button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 overflow-x-auto bg-gray-50">
                {[
                    {id: 'inputs', label: '1. EDIT DATA', icon: <RefreshCw size={14}/>},
                    {id: 'social-medias', label: '2. SOCIAL MEDIAS', icon: <Facebook size={14}/>},
                    {id: 'email-pre', label: '3. EMAIL PRE', icon: <Mail size={14}/>},
                    {id: 'email-post', label: '4. EMAIL POST', icon: <Mail size={14}/>},
                    {id: 'flyer', label: '5. FLYER PDF', icon: <FileText size={14}/>},
                ].map(t => (
                    <button 
                        key={t.id} 
                        onClick={() => setActiveTab(t.id as any)}
                        className={`flex-1 min-w-[140px] py-4 text-xs font-bold flex items-center justify-center gap-2 border-r border-gray-200 transition-colors ${activeTab === t.id ? 'bg-white text-brand-accent shadow-[inset_0_2px_0_0_#2A9D8F]' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        {t.icon} {t.label}
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto bg-white p-6 md:p-8 h-[800px]">
                
                {/* --- TAB 1: INPUTS --- */}
                {activeTab === 'inputs' && (
                    <div className="animate-fade-in max-w-6xl mx-auto space-y-8">
                        {/* GENERAL */}
                        <InputSection title="General Information">
                            <MarketingInput label="NOMBRE DEL EVENTO" value={mData.eventName} onChange={v => handleUpdate('eventName', v)} />
                            <MarketingInput label="TIPO DE EVENTO" value={mData.eventType} onChange={v => handleUpdate('eventType', v)} />
                            <MarketingInput label="FACILITADOR (Auto)" value={mData.facilitatorName} onChange={v => handleUpdate('facilitatorName', v)} />
                            <div className="grid grid-cols-2 gap-4">
                                <MarketingInput label="FECHA FORMATEADA" value={mData.dateFormatted} onChange={v => handleUpdate('dateFormatted', v)} />
                                <MarketingInput label="FECHA COMPLETA FB" value={mData.dateFull} onChange={v => handleUpdate('dateFull', v)} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <MarketingInput label="HORA INICIO" value={mData.startTime} onChange={v => handleUpdate('startTime', v)} />
                                <MarketingInput label="HORA FIN" value={mData.endTime} onChange={v => handleUpdate('endTime', v)} />
                            </div>
                            <MarketingInput label="CIUDAD" value={mData.city} onChange={v => handleUpdate('city', v)} />
                            <MarketingInput label="EVENT LOCATION FULL" value={mData.locationFull} onChange={v => handleUpdate('locationFull', v)} />
                            <div className="col-span-1">
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">CLASIFICACION EVENTO</label>
                                <select 
                                    className="w-full p-2 border rounded text-sm bg-gray-50"
                                    value={mData.classification}
                                    onChange={(e) => handleUpdate('classification', e.target.value)}
                                >
                                    <option value="festival">Festival</option>
                                    <option value="workshop">Workshop</option>
                                    <option value="fiesta">Fiesta</option>
                                    <option value="actividad">Actividad</option>
                                    <option value="training">Training</option>
                                    <option value="clase personalizada">Clase Personalizada</option>
                                </select>
                            </div>
                            <div className="col-span-1">
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">ESTADO DISPONIBILIDAD</label>
                                <select 
                                    className="w-full p-2 border rounded text-sm bg-gray-50"
                                    value={mData.availability}
                                    onChange={(e) => handleUpdate('availability', e.target.value)}
                                >
                                    <option value="Available">Available</option>
                                    <option value="limited spots">Limited spots</option>
                                    <option value="Few Spots Left">Few Spots Left</option>
                                    <option value="Fully Booked">Fully Booked</option>
                                </select>
                            </div>
                            <MarketingInput label="URL CODIGO QR (Default)" value={mData.qrCodeUrl} onChange={v => handleUpdate('qrCodeUrl', v)} />
                            <MarketingInput label="URL LOGO ANOTHER LEVEL" value={mData.logoUrl} onChange={v => handleUpdate('logoUrl', v)} />
                            <MarketingInput label="FACEBOOK PAGE URL" value={mData.facebookPageUrl} onChange={v => handleUpdate('facebookPageUrl', v)} />
                        </InputSection>

                        {/* FACEBOOK SPECIFIC */}
                        <InputSection title="Facebook & Marketing Copy">
                            <MarketingInput label="LIMITED SPOTS DESC" value={mData.limitedSpotsDesc} onChange={v => handleUpdate('limitedSpotsDesc', v)} textarea 
                                onAI={() => handleAI('limitedSpotsDesc', 'Generate a short and powerful initial description (1200x628px).')} loading={loadingAI==='limitedSpotsDesc'}/>
                            
                            <MarketingInput label="TEMA DEL TALLER" value={mData.workshopTheme} onChange={v => handleUpdate('workshopTheme', v)} 
                                onAI={() => handleAI('workshopTheme', 'Suggest a workshop theme title.')} loading={loadingAI==='workshopTheme'}/>

                            <MarketingInput label="WORKSHOP DETAILS" value={mData.workshopDetails} onChange={v => handleUpdate('workshopDetails', v)} textarea 
                                onAI={() => handleAI('workshopDetails', 'Generate a detailed description of the workshop.')} loading={loadingAI==='workshopDetails'}/>
                                
                            <MarketingInput label="PROGRAM SCHEDULE" value={mData.programSchedule} onChange={v => handleUpdate('programSchedule', v)} textarea />
                            <MarketingInput label="PRICE TIERS" value={mData.priceTiers} onChange={v => handleUpdate('priceTiers', v)} textarea />
                            <MarketingInput label="FOOD & DRINKS INFO" value={mData.foodDrinksInfo} onChange={v => handleUpdate('foodDrinksInfo', v)} textarea />
                            
                            <MarketingInput label="ARTISTAS INVITADOS" value={mData.artistGuests} onChange={v => handleUpdate('artistGuests', v)} 
                                onAI={() => handleAI('artistGuests', 'Generate a short biography for artist [ARTIST_NAME] playing at [NOMBRE_DEL_EVENTO].')} loading={loadingAI==='artistGuests'}/>
                                
                            <MarketingInput label="ADDITIONAL ACTIVITIES" value={mData.additionalActivities} onChange={v => handleUpdate('additionalActivities', v)} textarea 
                                onAI={() => handleAI('additionalActivities', 'Generate information about additional activities.')} loading={loadingAI==='additionalActivities'}/>

                            <MarketingInput label="REGISTRATION URL" value={mData.registrationUrl} onChange={v => handleUpdate('registrationUrl', v)} />
                             <MarketingInput label="LOOK FORWARD SENTENCE" value={mData.lookForwardSentence} onChange={v => handleUpdate('lookForwardSentence', v)} 
                                onAI={() => handleAI('lookForwardSentence', 'Generate the closing sentence for the FB event.')} loading={loadingAI==='lookForwardSentence'}/>
                        </InputSection>

                        {/* SHORT TEXTS */}
                        <InputSection title="Textos Cortos">
                            <MarketingInput label="DESCRIPCION CORTA" value={mData.shortDescription} onChange={v => handleUpdate('shortDescription', v)} textarea
                                onAI={() => handleAI('shortDescription', 'Generate a descriptive phrase for posts.')} loading={loadingAI==='shortDescription'}/>
                            <MarketingInput label="ACTIVIDAD PRINCIPAL" value={mData.mainActivity} onChange={v => handleUpdate('mainActivity', v)} 
                                onAI={() => handleAI('mainActivity', 'E.g., dancing, moving, and enjoying.')} loading={loadingAI==='mainActivity'}/>
                        </InputSection>

                         {/* EMAIL SPECIFIC */}
                         <InputSection title="Email Content Generation">
                             <h4 className="col-span-1 md:col-span-2 font-bold text-gray-400 text-xs uppercase border-b pb-2 mb-2">Pre-Event Configuration</h4>
                             
                             <MarketingInput label="EMAIL PRE SUBJECT" value={mData.emailPreSubject} onChange={v => handleUpdate('emailPreSubject', v)} 
                                onAI={() => handleAI('emailPreSubject', "Generate a clear and informative subject line for a pre-event email. The event is '[NOMBRE_DEL_EVENTO]', a '[CLASIFICACION_EVENTO]'. The tone should be welcoming and professional. Include the event name.")} loading={loadingAI==='emailPreSubject'}/>
                             
                             <MarketingInput label="EMAIL PRE WELCOME" value={mData.emailPreWelcome} onChange={v => handleUpdate('emailPreWelcome', v)} textarea
                                onAI={() => handleAI('emailPreWelcome', "Generate a warm and welcoming message for a pre-event email. The event is '[NOMBRE_DEL_EVENTO]', a '[CLASIFICACION_EVENTO]'. The tone should be exciting and set clear expectations for a learning and connecting experience. Mention that it will be fun. Limit to 3-4 sentences.")} loading={loadingAI==='emailPreWelcome'}/>
                             
                             <MarketingInput label="EMAIL PRE GUIDELINES TITLE" value={mData.emailPreGuidelinesTitle} onChange={v => handleUpdate('emailPreGuidelinesTitle', v)} />

                             <MarketingInput label="EMAIL PRE ESSENTIAL SETUP" value={mData.emailPreEssentialSetup} onChange={v => handleUpdate('emailPreEssentialSetup', v)} textarea
                                onAI={() => handleAI('emailPreEssentialSetup', "Generate a list of essential items to bring for a '[CLASIFICACION_EVENTO]' event called '[NOMBRE_DEL_EVENTO]'. Be specific and practical. Use bullet points. For example: 'Your own sheets and blanket', 'Comfortable clothing', 'Water bottle'.")} loading={loadingAI==='emailPreEssentialSetup'}/>
                             
                             <MarketingInput label="EMAIL PRE SAFETY" value={mData.emailPreSafety} onChange={v => handleUpdate('emailPreSafety', v)} textarea
                                onAI={() => handleAI('emailPreSafety', "Generate a brief statement about safety for a '[CLASIFICACION_EVENTO]' event. The tone should be reassuring and collaborative, emphasizing creating a safe environment together. Mention trust.")} loading={loadingAI==='emailPreSafety'}/>
                             
                             <MarketingInput label="EMAIL PRE TOGETHER TIME" value={mData.emailPreTogetherTime} onChange={v => handleUpdate('emailPreTogetherTime', v)} textarea
                                onAI={() => handleAI('emailPreTogetherTime', "Generate a clear instruction about arrival times for '[NOMBRE_DEL_EVENTO]'. Mention that doors open at [HORA_INICIO] and close at a specific time (e.g., 25 minutes later) to start on time. Emphasize the importance of punctuality.")} loading={loadingAI==='emailPreTogetherTime'}/>
                            
                             <MarketingInput label="EMAIL PRE SACRED SPACE" value={mData.emailPreSacredSpace} onChange={v => handleUpdate('emailPreSacredSpace', v)} textarea
                                onAI={() => handleAI('emailPreSacredSpace', "Generate a polite request for participants to keep phones and cameras away during the '[CLASIFICACION_EVENTO]' to maintain a sacred and comfortable atmosphere.")} loading={loadingAI==='emailPreSacredSpace'}/>

                             <MarketingInput label="EMAIL PRE FRESHNESS" value={mData.emailPreFreshness} onChange={v => handleUpdate('emailPreFreshness', v)} textarea
                                onAI={() => handleAI('emailPreFreshness', 'Generate info about hygiene for the event.')} loading={loadingAI==='emailPreFreshness'}/>
                             <MarketingInput label="EMAIL PRE COFFEE CORNER" value={mData.emailPreCoffeeCorner} onChange={v => handleUpdate('emailPreCoffeeCorner', v)} textarea
                                onAI={() => handleAI('emailPreCoffeeCorner', 'Generate rules for the coffee area.')} loading={loadingAI==='emailPreCoffeeCorner'}/>
                             <MarketingInput label="EMAIL PRE CLOTHING POLICY" value={mData.emailPreClothingPolicy} onChange={v => handleUpdate('emailPreClothingPolicy', v)} textarea />
                             <MarketingInput label="EMAIL PRE ATTACHMENTS INFO" value={mData.emailPreAttachmentsInfo} onChange={v => handleUpdate('emailPreAttachmentsInfo', v)} textarea />
                             <MarketingInput label="EMAIL PRE CLOSING" value={mData.emailPreClosingMessage} onChange={v => handleUpdate('emailPreClosingMessage', v)} textarea
                                onAI={() => handleAI('emailPreClosingMessage', 'Generate a closing message for the pre-event email.')} loading={loadingAI==='emailPreClosingMessage'}/>

                             {/* POST EVENT CONFIGURATION ADDED HERE */}
                             <h4 className="col-span-1 md:col-span-2 font-bold text-gray-400 text-xs uppercase border-b pb-2 mt-6 mb-2">Post-Event Configuration</h4>

                             <MarketingInput label="EMAIL POST SUBJECT" value={mData.emailPostSubject} onChange={v => handleUpdate('emailPostSubject', v)} 
                                onAI={() => handleAI('emailPostSubject', "Generate a thank you subject line for after the event '[NOMBRE_DEL_EVENTO]'.")} loading={loadingAI==='emailPostSubject'}/>

                             <MarketingInput label="EMAIL POST MAIN MESSAGE" value={mData.emailPostMainMessage} onChange={v => handleUpdate('emailPostMainMessage', v)} textarea
                                onAI={() => handleAI('emailPostMainMessage', "Generate a heartfelt thank you message for attending '[NOMBRE_DEL_EVENTO]'.")} loading={loadingAI==='emailPostMainMessage'}/>

                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 col-span-1 md:col-span-2">
                                <MarketingInput label="URL PRESENTATION" value={mData.urlPresentation} onChange={v => handleUpdate('urlPresentation', v)} />
                                <MarketingInput label="URL COMMUNITY GROUP" value={mData.urlCommunityGroup} onChange={v => handleUpdate('urlCommunityGroup', v)} />
                                <MarketingInput label="URL SPOTIFY PLAYLIST" value={mData.urlSpotifyPlaylist} onChange={v => handleUpdate('urlSpotifyPlaylist', v)} />
                                <MarketingInput label="CONTACT INFO (POST)" value={mData.emailPostContactInfo} onChange={v => handleUpdate('emailPostContactInfo', v)} />
                             </div>

                             <MarketingInput label="EMAIL POST ATTACHMENTS INFO" value={mData.emailPostAttachmentsInfo} onChange={v => handleUpdate('emailPostAttachmentsInfo', v)} textarea />
                             
                             <MarketingInput label="EMAIL POST CLOSING" value={mData.emailPostClosingMessage} onChange={v => handleUpdate('emailPostClosingMessage', v)} textarea
                                onAI={() => handleAI('emailPostClosingMessage', "Generate a closing message inviting them to the next event.")} loading={loadingAI==='emailPostClosingMessage'}/>
                         </InputSection>
                    </div>
                )}

                {/* --- TAB 2: SOCIAL MEDIAS (Unified) --- */}
                {activeTab === 'social-medias' && (
                    <div className="max-w-5xl mx-auto animate-fade-in space-y-10">
                        {/* FB EVENT */}
                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 shadow-sm">
                            <h3 className="font-bold text-blue-900 mb-4 flex items-center gap-2"><Facebook size={18}/> FB EVENT</h3>
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="bg-white rounded-lg border border-gray-200 relative">
                                    {/* ADMIN CONTROLS */}
                                    {isAdmin && (
                                        <div className="absolute top-4 right-4 z-50 flex gap-2 animate-[fadeIn_0.5s_ease-out]">
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); fbEventImageRef.current?.openEditor(); }}
                                                className="p-2 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-md border border-gray-200 transition-all hover:scale-105"
                                                title="Edit Image"
                                            >
                                                <Edit3 size={14} />
                                            </button>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); fbEventImageRef.current?.openUpload(); }}
                                                className="p-2 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-md border border-gray-200 transition-all hover:scale-105"
                                                title="Upload Image"
                                            >
                                                <Upload size={14} />
                                            </button>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); fbEventImageRef.current?.downloadImage(); }}
                                                className="p-2 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-md border border-gray-200 transition-all hover:scale-105"
                                                title="Download Image"
                                            >
                                                <Download size={14} />
                                            </button>
                                        </div>
                                    )}
                                    <div className="aspect-[120/62] w-full bg-gray-100 overflow-hidden rounded-lg">
                                        <AIWebImage 
                                            ref={fbEventImageRef}
                                            type="FB_EVENT"
                                            description={generatePrompt('fb_event')}
                                            className="w-full h-full object-cover"
                                            hideDefaultButton={true}
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col">
                                    <label className="text-xs font-bold text-gray-500 uppercase mb-2">Facebook Event Description</label>
                                    <textarea 
                                        readOnly 
                                        className="flex-1 w-full p-4 text-sm font-sans border rounded-lg bg-white text-gray-800 resize-none"
                                        value={`LIMITED SPOTS\n${mData.limitedSpotsDesc || ''}\n\nDJ\n${mData.artistGuests || ''}\n\nWORKSHOP\n${mData.workshopDetails || ''}\n\nPROGRAM\n${mData.programSchedule || ''}\n\nPRICE\n${mData.priceTiers || ''}\n\nFOOD & DRINKS\n${mData.foodDrinksInfo || ''}\n\nREGISTER:\n${mData.registrationUrl}\n\n➝ Date: ${mData.dateFull}\n➝ Time: ${mData.startTime} - ${mData.endTime}\n➝ Location: ${mData.locationFull}\n\n${mData.lookForwardSentence || ''}`}
                                    />
                                    <button onClick={() => copyToClipboard(`LIMITED SPOTS\n${mData.limitedSpotsDesc || ''}\n\nDJ\n${mData.artistGuests || ''}\n\nWORKSHOP\n${mData.workshopDetails || ''}\n\nPROGRAM\n${mData.programSchedule || ''}\n\nPRICE\n${mData.priceTiers || ''}\n\nFOOD & DRINKS\n${mData.foodDrinksInfo || ''}\n\nREGISTER:\n${mData.registrationUrl}\n\n➝ Date: ${mData.dateFull}\n➝ Time: ${mData.startTime} - ${mData.endTime}\n➝ Location: ${mData.locationFull}\n\n${mData.lookForwardSentence || ''}`)} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 flex items-center justify-center gap-2">
                                        <Copy size={16}/> Copy Description
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* FB POST */}
                        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 shadow-sm">
                            <h3 className="font-bold text-indigo-900 mb-4 flex items-center gap-2"><Facebook size={18}/> FB POST</h3>
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="bg-white rounded-lg border border-gray-200 relative">
                                    {/* ADMIN CONTROLS */}
                                    {isAdmin && (
                                        <div className="absolute top-4 right-4 z-50 flex gap-2 animate-[fadeIn_0.5s_ease-out]">
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); fbPostImageRef.current?.openEditor(); }}
                                                className="p-2 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-md border border-gray-200 transition-all hover:scale-105"
                                                title="Edit Image"
                                            >
                                                <Edit3 size={14} />
                                            </button>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); fbPostImageRef.current?.openUpload(); }}
                                                className="p-2 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-md border border-gray-200 transition-all hover:scale-105"
                                                title="Upload Image"
                                            >
                                                <Upload size={14} />
                                            </button>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); fbPostImageRef.current?.downloadImage(); }}
                                                className="p-2 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-md border border-gray-200 transition-all hover:scale-105"
                                                title="Download Image"
                                            >
                                                <Download size={14} />
                                            </button>
                                        </div>
                                    )}
                                    <div className="aspect-square w-full bg-gray-100 overflow-hidden rounded-lg">
                                        <AIWebImage 
                                            ref={fbPostImageRef}
                                            type="FB_POST"
                                            description={generatePrompt('post')}
                                            className="w-full h-full object-cover"
                                            hideDefaultButton={true}
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col">
                                    <label className="text-xs font-bold text-gray-500 uppercase mb-2">Facebook Post Caption</label>
                                    <textarea 
                                        readOnly 
                                        className="flex-1 w-full p-4 text-sm font-sans border rounded-lg bg-white text-gray-800 resize-none"
                                        value={generateSocialCopy('fb_post')}
                                    />
                                    <button onClick={() => copyToClipboard(generateSocialCopy('fb_post'))} className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded font-bold hover:bg-indigo-700 flex items-center justify-center gap-2">
                                        <Copy size={16}/> Copy Caption
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* IG REEL */}
                        <div className="bg-pink-50 border border-pink-100 rounded-xl p-6 shadow-sm">
                            <h3 className="font-bold text-pink-900 mb-4 flex items-center gap-2"><Instagram size={18}/> IG REEL</h3>
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="bg-white rounded-lg border border-gray-200 relative">
                                    {/* ADMIN CONTROLS */}
                                    {isAdmin && (
                                        <div className="absolute top-4 right-4 z-50 flex gap-2 animate-[fadeIn_0.5s_ease-out]">
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); igReelImageRef.current?.openEditor(); }}
                                                className="p-2 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-md border border-gray-200 transition-all hover:scale-105"
                                                title="Edit Image"
                                            >
                                                <Edit3 size={14} />
                                            </button>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); igReelImageRef.current?.openUpload(); }}
                                                className="p-2 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-md border border-gray-200 transition-all hover:scale-105"
                                                title="Upload Image"
                                            >
                                                <Upload size={14} />
                                            </button>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); igReelImageRef.current?.downloadImage(); }}
                                                className="p-2 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-md border border-gray-200 transition-all hover:scale-105"
                                                title="Download Image"
                                            >
                                                <Download size={14} />
                                            </button>
                                        </div>
                                    )}
                                    <div className="aspect-[9/16] w-full bg-gray-100 overflow-hidden rounded-lg">
                                        <AIWebImage 
                                            ref={igReelImageRef}
                                            type="IG_REEL"
                                            description={generatePrompt('reel')}
                                            className="w-full h-full object-cover"
                                            hideDefaultButton={true}
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col">
                                    <label className="text-xs font-bold text-gray-500 uppercase mb-2">Instagram Reel Caption</label>
                                    <textarea 
                                        readOnly 
                                        className="flex-1 w-full p-4 text-sm font-sans border rounded-lg bg-white text-gray-800 resize-none"
                                        value={generateSocialCopy('insta_reel')}
                                    />
                                    <button onClick={() => copyToClipboard(generateSocialCopy('insta_reel'))} className="mt-4 px-6 py-2 bg-pink-600 text-white rounded font-bold hover:bg-pink-700 flex items-center justify-center gap-2">
                                        <Copy size={16}/> Copy Caption
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* STORY */}
                        <div className="bg-purple-50 border border-purple-100 rounded-xl p-6 shadow-sm">
                            <h3 className="font-bold text-purple-900 mb-4 flex items-center gap-2"><Instagram size={18}/> STORY</h3>
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="bg-white rounded-lg border border-gray-200 relative">
                                    {/* ADMIN CONTROLS */}
                                    {isAdmin && (
                                        <div className="absolute top-4 right-4 z-50 flex gap-2 animate-[fadeIn_0.5s_ease-out]">
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); storyImageRef.current?.openEditor(); }}
                                                className="p-2 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-md border border-gray-200 transition-all hover:scale-105"
                                                title="Edit Image"
                                            >
                                                <Edit3 size={14} />
                                            </button>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); storyImageRef.current?.openUpload(); }}
                                                className="p-2 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-md border border-gray-200 transition-all hover:scale-105"
                                                title="Upload Image"
                                            >
                                                <Upload size={14} />
                                            </button>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); storyImageRef.current?.downloadImage(); }}
                                                className="p-2 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-md border border-gray-200 transition-all hover:scale-105"
                                                title="Download Image"
                                            >
                                                <Download size={14} />
                                            </button>
                                        </div>
                                    )}
                                    <div className="aspect-[9/16] w-full bg-gray-100 overflow-hidden rounded-lg">
                                        <AIWebImage 
                                            ref={storyImageRef}
                                            type="STORY"
                                            description={generatePrompt('story')}
                                            className="w-full h-full object-cover"
                                            hideDefaultButton={true}
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col">
                                    <label className="text-xs font-bold text-gray-500 uppercase mb-2">Facebook Post Caption</label>
                                    <textarea 
                                        readOnly 
                                        className="flex-1 w-full p-4 text-sm font-sans border rounded-lg bg-white text-gray-800 resize-none"
                                        value={generateSocialCopy('fb_post')}
                                    />
                                    <button onClick={() => copyToClipboard(generateSocialCopy('fb_post'))} className="mt-4 px-6 py-2 bg-purple-600 text-white rounded font-bold hover:bg-purple-700 flex items-center justify-center gap-2">
                                        <Copy size={16}/> Copy Caption
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                 {/* --- TAB 4 & 5: EMAILS --- */}
                 {['email-pre', 'email-post'].includes(activeTab) && (
                     <div className="flex flex-col lg:flex-row gap-6 h-full animate-fade-in">
                         {/* Controls */}
                         <div className="lg:w-1/3 space-y-6">
                             <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-sm">
                                 <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                     <Mail size={18}/> {activeTab === 'email-pre' ? 'Pre-Event Email' : 'Post-Event Email'}
                                 </h3>
                                 
                                 {activeTab === 'email-pre' && (
                                     <div className="mb-4">
                                         <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Template Type</label>
                                         <div className="p-3 bg-gray-50 rounded border border-gray-200 font-mono text-sm">
                                             {mData.classification || 'actividad'}
                                         </div>
                                     </div>
                                 )}

                                 <div className="mb-6">
                                     <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Subject Line</label>
                                     <input 
                                        className="w-full p-2 border rounded bg-gray-50 text-sm" 
                                        readOnly 
                                        value={activeTab === 'email-pre' ? mData.emailPreSubject : mData.emailPostSubject} 
                                    />
                                     <button onClick={() => copyToClipboard(activeTab === 'email-pre' ? mData.emailPreSubject || '' : mData.emailPostSubject || '')} className="text-xs text-brand-accent mt-1 hover:underline">Copy Subject</button>
                                 </div>

                                 <button 
                                    onClick={() => copyToClipboard(generateEmailHTML(activeTab === 'email-pre' ? 'pre' : 'post'))}
                                    className="w-full py-3 bg-brand-accent text-white rounded-lg font-bold shadow-lg hover:bg-brand-accent/90 flex items-center justify-center gap-2"
                                 >
                                     <Copy size={18}/> Copy HTML Code
                                 </button>
                             </div>
                         </div>

                         {/* Preview */}
                         <div className="lg:w-2/3 bg-gray-100 rounded-xl border border-gray-300 p-8 overflow-hidden flex flex-col">
                             <div className="bg-white shadow-2xl rounded mx-auto max-w-[600px] h-full w-full overflow-y-auto">
                                 <div dangerouslySetInnerHTML={{ __html: generateEmailHTML(activeTab === 'email-pre' ? 'pre' : 'post') }} />
                             </div>
                         </div>
                     </div>
                 )}

                 {/* --- TAB 6: FLYER --- */}
                 {activeTab === 'flyer' && (
                     <div className="animate-fade-in max-w-4xl mx-auto flex flex-col items-center">
                         <h2 className="text-2xl font-bold text-brand-dark mb-2">Flyer Generator</h2>
                         <p className="text-brand-gray mb-8">Generate printable flyers with integrated QR codes.</p>
                         
                         <div className="grid md:grid-cols-2 gap-8 w-full">
                            {/* Left: Image Generator */}
                            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
                                <h3 className="font-bold mb-4 flex items-center gap-2"><Palette size={16}/> 1. Generate Image</h3>
                                <p className="text-xs text-gray-400 mb-4">Using 'Story' prompt style (Vertical).</p>
                                <div className="aspect-[9/16] w-full bg-gray-100 rounded-lg overflow-hidden border border-gray-200 relative">
                                    <AIWebImage 
                                        type="CARD" // Reuse generic type but pass specific description
                                        description={generatePrompt('story')}
                                        className="w-full h-full object-cover"
                                        onImageLoad={(base64) => setFlyerImageBase64(base64)}
                                    />
                                </div>
                            </div>
                            
                            {/* Right: PDF Action */}
                            <div className="flex flex-col gap-6">
                                <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 flex-1">
                                    <h3 className="font-bold mb-4 flex items-center gap-2"><QrCode size={16}/> 2. QR Code Configuration</h3>
                                    
                                    {/* STATIC QR UPLOAD SECTION */}
                                    <div className="mb-6 bg-brand-accent/5 p-4 rounded-xl border border-brand-accent/20">
                                        <label className="text-xs font-bold text-brand-accent uppercase block mb-2 flex justify-between">
                                            GLOBAL STATIC QR CODE 
                                            {customQrImage && <span className="text-green-600 flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> ACTIVE</span>}
                                        </label>
                                        <p className="text-[10px] text-gray-500 mb-3">
                                            Upload your specific QR code here. If active, it will override the URL generation below for ALL flyers.
                                        </p>
                                        
                                        {!customQrImage ? (
                                            <div className="relative border-2 border-dashed border-brand-accent/30 rounded-lg hover:bg-white transition-colors cursor-pointer group">
                                                <input 
                                                    type="file" 
                                                    onChange={handleQrUpload} 
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                    accept="image/*"
                                                />
                                                <div className="p-4 flex flex-col items-center justify-center text-brand-accent/70 group-hover:text-brand-accent">
                                                    <Upload size={24} className="mb-2" />
                                                    <span className="text-xs font-bold">CLICK TO UPLOAD QR IMAGE</span>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-4 bg-white p-2 rounded-lg border border-gray-200">
                                                <img src={customQrImage} alt="Custom QR" className="w-12 h-12 object-contain border rounded" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-bold text-brand-dark truncate">Custom QR Loaded</p>
                                                    <p className="text-[10px] text-gray-400">Used for all PDF generations</p>
                                                </div>
                                                <button 
                                                    onClick={() => setCustomQrImage(null)}
                                                    className="p-2 text-red-400 hover:bg-red-50 rounded-full"
                                                    title="Remove Custom QR"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* DYNAMIC URL FALLBACK */}
                                    <div className={customQrImage ? "opacity-40 pointer-events-none grayscale" : ""}>
                                        <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Target URL (Fallback)</label>
                                        <input 
                                            className="w-full p-3 border rounded-lg text-sm bg-gray-50 mb-4"
                                            value={mData.qrCodeUrl}
                                            onChange={(e) => handleUpdate('qrCodeUrl', e.target.value)}
                                            placeholder="https://anotherlevel.no/events/..."
                                        />
                                        <p className="text-xs text-gray-400 mb-6">
                                            Only used if no static QR image is uploaded above.
                                        </p>
                                    </div>
                                </div>

                                <div className="bg-brand-accent/5 p-6 rounded-2xl shadow-lg border border-brand-accent/20 flex-1 flex flex-col justify-center items-center text-center">
                                    <h3 className="font-bold text-brand-accent mb-2">Ready to Print?</h3>
                                    <p className="text-sm text-brand-dark/70 mb-6 max-w-xs">
                                        Generates a 2-page PDF: <br/> Page 1: Full Size Flyer <br/> Page 2: 6x Grid for cutting.
                                    </p>
                                    <button 
                                        onClick={handleGeneratePDF}
                                        disabled={isGeneratingPDF || !flyerImageBase64}
                                        className="px-8 py-4 bg-brand-accent text-white font-bold rounded-xl shadow-xl hover:bg-brand-accent/90 hover:scale-105 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isGeneratingPDF ? <RefreshCw className="animate-spin"/> : <Download />} 
                                        {isGeneratingPDF ? "Generating PDF..." : "Download PDF Flyer"}
                                    </button>
                                </div>
                            </div>
                         </div>
                     </div>
                 )}

            </div>
        </div>
    );
};

const InputSection = ({ title, children }: any) => (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
        <div className="bg-gray-50 p-4 border-b border-gray-200 font-bold text-gray-700 flex justify-between items-center text-sm uppercase tracking-wide">
            {title}
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {children}
        </div>
    </div>
);

const MarketingInput = ({ label, value, onChange, onAI, loading, textarea }: any) => (
    <div className="col-span-1">
        <label className="text-[10px] font-bold text-gray-400 uppercase mb-1.5 flex justify-between items-center tracking-wider">
            {label}
            {onAI && (
                <button onClick={onAI} disabled={loading} className="text-brand-accent hover:text-brand-dark transition-colors text-[10px] flex items-center gap-1 bg-brand-accent/10 px-2 py-0.5 rounded-full">
                    {loading ? <RefreshCw size={10} className="animate-spin"/> : <Sparkles size={10}/>} REGENERATE
                </button>
            )}
        </label>
        {textarea ? (
            <textarea 
                className="w-full p-3 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:bg-white focus:border-brand-accent transition-colors h-24 focus:ring-1 focus:ring-brand-accent focus:outline-none resize-none"
                value={value || ''}
                onChange={(e) => onChange(e.target.value)}
            />
        ) : (
            <input 
                className="w-full p-3 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:bg-white focus:border-brand-accent transition-colors focus:ring-1 focus:ring-brand-accent focus:outline-none"
                value={value || ''}
                onChange={(e) => onChange(e.target.value)}
            />
        )}
    </div>
);

export default SocialMediaGenerator;