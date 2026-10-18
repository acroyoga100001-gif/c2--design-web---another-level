'use client';

import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Event, Facilitator, EventStatus, EventMarketing } from '../types';
import { rewriteTextWithAI } from '../utils/textGenerator';
import { generateFacebookEventText } from '../utils/facebookGenerator';
import { getCategories, saveCategories, addCategory, updateCategory, deleteCategory, CategoryInfo } from '../utils/eventCategories';
import { calculateTimeStatus, calculateMarketingStatus } from '../utils/eventStatusCalculator';
import { Plus, Copy, Save, Trash2, Calendar, Users, BarChart3, Globe, Edit, Download, FileText, Sparkles, Share2, Link as LinkIcon, ExternalLink, RefreshCw, CheckCircle, ArrowRight, Tag, GitBranch } from 'lucide-react';
import SmartImage from '../components/SmartImage';
import SocialMediaGenerator from '../components/SocialMediaGenerator';
import SmartText from '../components/SmartText';
import { DataInheritanceFlowchart } from '../components/DataInheritanceFlowchart';
import { DataInheritanceEditor } from '../components/DataInheritanceEditor';

// InputGroup moved outside component to prevent re-creation on every render (fixes focus loss)
const InputGroup = React.memo(({ label, value, onChange, textarea = false, onAI }: any) => (
    <div className="mb-4">
        <label className="block text-xs font-bold text-gray-500 uppercase mb-1 flex justify-between items-center">
            {label}
            {onAI && (
                <button 
                    onClick={onAI} 
                    className="text-brand-accent hover:text-brand-dark hover:underline flex items-center gap-1 text-[10px] bg-brand-accent/10 px-2 py-0.5 rounded-full transition-colors"
                    title="Auto-generate content based on Event Title & Info"
                >
                    <Sparkles size={10}/> AI Auto-Fill
                </button>
            )}
        </label>
        {textarea ? (
            <textarea 
                className="w-full p-3 border border-gray-200 rounded-lg bg-gray-50 text-sm h-32 focus:bg-white focus:border-brand-accent transition-all outline-none resize-none" 
                value={value || ''} 
                onChange={e => onChange(e.target.value)} 
                placeholder="Type or generate..."
            />
        ) : (
            <input 
                className="w-full p-3 border border-gray-200 rounded-lg bg-gray-50 text-sm focus:bg-white focus:border-brand-accent transition-all outline-none" 
                value={value || ''} 
                onChange={e => onChange(e.target.value)} 
                placeholder="..."
            />
        )}
    </div>
));
InputGroup.displayName = 'InputGroup';

const AdminDashboard: React.FC = () => {
    const { 
        events, addEvent, updateEvent, deleteEvent, 
        facilitators, deleteFacilitator,
        registrations, updateRegistrationStatus,
        allPrices, addTicket,
        textContent, updateText
    } = useAppContext();

    const [activeTab, setActiveTab] = useState<'events' | 'facilitators' | 'registrations' | 'stats' | 'socials' | 'categories' | 'inheritance'>('events');
    const [editingInheritanceRule, setEditingInheritanceRule] = useState<any>(null);
    const [inheritanceRefreshTrigger, setInheritanceRefreshTrigger] = useState(0);
    const [editingEvent, setEditingEvent] = useState<Event | null>(null);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
    
    // Sort State for Registrations
    const [regSort, setRegSort] = useState<'date' | 'name' | 'gender'>('date');
    
    // Categories State
    const [categories, setCategories] = useState<CategoryInfo[]>(getCategories());
    const [editingCategory, setEditingCategory] = useState<CategoryInfo | null>(null);
    const [isCreatingCategory, setIsCreatingCategory] = useState(false);
    const [categorySaveStatus, setCategorySaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
    
    // Refresh categories when tab changes to categories
    React.useEffect(() => {
        if (activeTab === 'categories') {
            setCategories(getCategories());
        }
    }, [activeTab]);
    
    // Ensure category is preserved and normalized when editing event
    React.useEffect(() => {
        if (editingEvent) {
            const availableCategories = getCategories();
            
            // Normalize the category value
            const currentCategory = editingEvent.category ? String(editingEvent.category).trim() : undefined;
            
            // Check if category exists and matches exactly
            if (currentCategory) {
                const categoryExists = availableCategories.some(cat => {
                    const catName = String(cat.name).trim();
                    return catName === currentCategory;
                });
                
                if (!categoryExists) {
                    console.warn('Event category not found in available categories:', currentCategory);
                    console.log('Available categories:', availableCategories.map(c => c.name));
                } else {
                    // Ensure the category value is exactly as stored in categories
                    const matchingCategory = availableCategories.find(cat => {
                        const catName = String(cat.name).trim();
                        return catName === currentCategory;
                    });
                    
                    if (matchingCategory && matchingCategory.name !== currentCategory) {
                        // Update to match exactly
                        setEditingEvent({
                            ...editingEvent,
                            category: matchingCategory.name
                        });
                    }
                }
            }
            
            // Debug log
            console.log('Editing event category check:', {
                eventTitle: editingEvent.title,
                originalCategory: editingEvent.category,
                normalizedCategory: currentCategory,
                categoryExists: currentCategory ? availableCategories.some(cat => String(cat.name).trim() === currentCategory) : false,
                availableCategories: availableCategories.map(c => ({ name: c.name, displayName: c.displayName }))
            });
        }
    }, [editingEvent?.id]);

    // --- 1. EVENT LOGIC ---
    
    /**
     * Helper function to ensure category is always preserved when updating events
     * This prevents category loss during any update operation
     */
    const preserveCategory = (event: Event, updates: Partial<Event>): Event => {
        return {
            ...event,
            ...updates,
            category: updates.category !== undefined ? updates.category : event.category, // Preserve existing category if not explicitly changed
        };
    };

    const handleCreateEvent = () => {
        // Calculate initial statuses
        const initialTimeStatus = calculateTimeStatus({ date: 'TBD' } as Event);
        const initialMarketingStatus = undefined; // Will be calculated when maxCapacity is set
        
        const newEvent: Event = {
            id: Date.now().toString(),
            title: '', // Empty initially to encourage AI usage after typing title
            subtitle: '',
            date: 'TBD',
            location: 'Oslo, Norway',
            imageUrl: '[WEB_IMG: HERO | Event Atmosphere]',
            status: EventStatus.UPCOMING, // Manual status (admin editable)
            link: '#',
            type: 'party',
            category: undefined, // Category will be selected by user
            description: '',
            program: '',
            isPublished: false,
            addToMenu: false,
            facilitatorIds: [],
            timeStatus: initialTimeStatus, // Auto-calculated status
            marketingStatus: initialMarketingStatus, // Auto-calculated status
            marketing: {
                classification: 'activity',
                eventName: '',
                eventType: ''
            }
        };
        addEvent(newEvent);
        setEditingEvent(newEvent);
        // Init price structure
        if (!allPrices[newEvent.id]) {
            addTicket(newEvent.id, { id: 'std', label: 'General Admission', price: 299 });
        }
    };

    const handleDuplicateEvent = (e: Event) => {
        const newId = Date.now().toString();
        // Recalculate statuses for the new event
        const newTimeStatus = calculateTimeStatus({ ...e, date: 'TBD' } as Event);
        const newMarketingStatus = undefined; // Will be recalculated when registrations are added
        
        // Deep copy needed for nested marketing object to avoid reference issues
        // IMPORTANT: Explicitly preserve category to ensure it's not lost during duplication
        const newEvent: Event = { 
            ...e, 
            id: newId, 
            title: `${e.title} (Copy)`, 
            isPublished: false,
            date: 'TBD',
            category: e.category || undefined, // Explicitly preserve category (handle null/undefined)
            status: EventStatus.UPCOMING, // Keep for backward compatibility
            timeStatus: newTimeStatus, // Recalculate time status
            marketingStatus: newMarketingStatus, // Reset marketing status (will be recalculated)
            facilitatorIds: e.facilitatorIds ? [...e.facilitatorIds] : [], // Deep copy array
            marketing: { 
                ...(e.marketing || {}), 
                eventName: `${e.title} (Copy)`,
                dateFull: 'TBD', 
                dateFormatted: 'TBD' 
            }
        };
        addEvent(newEvent);
        // Duplicate tickets too
        if (allPrices[e.id]) {
            allPrices[e.id].forEach(t => addTicket(newId, t));
        }
        
        // AUTO-OPEN EDIT MODE with preserved category
        setEditingEvent(newEvent);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleAIImprove = async (field: keyof Event | string, instruction: string, isMarketing = false) => {
        if (!editingEvent) return;
        
        // 1. CONSTRUCT CONTEXT
        // The AI needs to know the Event Title, Subtitle, and Type to generate good descriptions
        const contextData = `
            Event Title: ${editingEvent.title}
            Subtitle: ${editingEvent.subtitle}
            Event Type: ${editingEvent.type}
            Date: ${editingEvent.date}
            Location: ${editingEvent.location}
            
            Current Field Content: ${isMarketing ? (editingEvent.marketing as any)?.[field] : (editingEvent as any)[field] || ''}
        `;

        // 2. Call AI with Context Mode = true
        // This tells the utility to use 'contextData' as the background info and 'instruction' as the command
        const improved = await rewriteTextWithAI(contextData, instruction, true);
        
        // 3. Update State safely - preserve category during AI updates
        if (isMarketing) {
            setEditingEvent(preserveCategory(editingEvent, {
                marketing: { ...(editingEvent.marketing || {}), [field]: improved }
            }));
        } else {
            setEditingEvent(preserveCategory(editingEvent, {
                [field]: improved
            }));
        }
    };

    const saveEvent = async () => {
        if (editingEvent) {
            setSaveStatus('saving');
            try {
                // Calculate timeStatus and marketingStatus before saving
                const timeStatus = calculateTimeStatus(editingEvent);
                const paidCount = registrations.filter(reg => reg.eventId === editingEvent.id && reg.hasPaid === true).length;
                const marketingStatus = editingEvent.maxCapacity 
                    ? calculateMarketingStatus(editingEvent, paidCount)
                    : editingEvent.marketingStatus;
                
                // SINCRONIZAR CON STRIPE - Obtener tickets del evento
                let stripeData = { productId: editingEvent.stripeProductId, priceIds: editingEvent.stripePriceIds || {} };
                try {
                    const { syncEventStripeProduct } = await import('../lib/stripe');
                    const eventTickets = allPrices[editingEvent.id] || [];
                    
                    if (eventTickets.length > 0) {
                        stripeData = await syncEventStripeProduct(editingEvent, eventTickets);
                        console.log('✅ Stripe sync successful:', stripeData);
                    } else {
                        console.warn('⚠️ No tickets found for event, skipping Stripe sync');
                    }
                } catch (stripeError: any) {
                    console.warn('⚠️ Stripe sync failed (continuing anyway):', stripeError.message);
                    // Continuar sin Stripe si no está configurado o hay error
                    // Mantener los datos existentes si los hay
                }
                
                // FORCE PUBLISH ON SAVE
                // IMPORTANT: Explicitly preserve category to prevent loss during save operations
                const finalEvent = { 
                    ...editingEvent, 
                    isPublished: true,
                    category: editingEvent.category || undefined, // Explicitly preserve category
                    timeStatus, // Preserve calculated timeStatus
                    marketingStatus, // Preserve calculated or existing marketingStatus
                    // Ensure marketing object exists
                    marketing: editingEvent.marketing || {},
                    // Stripe Integration
                    stripeProductId: stripeData.productId,
                    stripePriceIds: stripeData.priceIds
                };
                
                // Update local state immediately (this saves to localStorage via useEffect)
                // Use a function to ensure we're updating with the latest state
                updateEvent(finalEvent);
                
                // Verify the update was applied
                console.log('Event updated locally:', finalEvent.id, finalEvent.title);
                
                // Try to save to Supabase if available
                try {
                    const eventsUtils = await import('../utils/events');
                    // Check if event has a UUID format (Supabase ID) or is a timestamp (local ID)
                    const isSupabaseId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(finalEvent.id);
                    
                    if (isSupabaseId) {
                        // Update existing event in Supabase
                        const updated = await eventsUtils.updateEvent(finalEvent.id, finalEvent);
                        if (updated) {
                            console.log('Event saved to Supabase:', finalEvent.id);
                            // Update local state with the response from Supabase to ensure sync
                            updateEvent(updated);
                        }
                    } else {
                        // Create new event in Supabase (convert local ID to new Supabase event)
                        const { id, link, ...eventData } = finalEvent;
                        const created = await eventsUtils.createEvent(eventData);
                        if (created) {
                            // Update local state with Supabase ID
                            updateEvent({ ...finalEvent, id: created.id, link: created.link });
                            console.log('Event created in Supabase:', created.id);
                        }
                    }
                } catch (dbError) {
                    // Supabase not configured or error - continue with localStorage only
                    console.warn('Could not save to database, using localStorage only:', dbError);
                }
                
                // Force a small delay to ensure state updates are processed and localStorage is saved
                await new Promise(resolve => setTimeout(resolve, 200));
                
                setSaveStatus('saved');
                
                // Reset after 1.5 seconds
                setTimeout(() => {
                    setSaveStatus('idle');
                    setEditingEvent(null);
                }, 1500);
            } catch (error) {
                console.error('Error saving event:', error);
                setSaveStatus('idle');
                alert('Error saving event. Please try again.');
            }
        }
    };

    // --- REGISTRATIONS SORTING ---
    const sortedRegistrations = [...registrations].sort((a, b) => {
        if (regSort === 'date') return new Date(b.registrationDate).getTime() - new Date(a.registrationDate).getTime();
        if (regSort === 'name') return a.name.localeCompare(b.name);
        if (regSort === 'gender') return a.gender.localeCompare(b.gender);
        return 0;
    });

    // --- RENDER HELPERS ---
    // InputGroup moved outside component to prevent focus loss

    return (
        <div className="pt-32 pb-20 container mx-auto px-4 min-h-screen bg-gray-50 relative overflow-visible">
            <div className="flex justify-between items-end mb-8 relative z-0 overflow-visible pb-20">
                <div className="min-h-[160px] py-8">
                    <h1 className="text-4xl font-heading font-bold text-brand-dark">Admin Dashboard</h1>
                    <p className="text-gray-500 mt-2">System Status: <span className="text-green-500 font-bold">Online & Writable</span></p>
                </div>
            </div>

            {/* TABS */}
            <div className="flex gap-2 mb-8 border-b border-gray-200 pb-1 overflow-x-auto overflow-y-visible relative z-50">
                {[
                    { id: 'categories', labelId: 'tab_categories', defaultLabel: '1. CATEGORIES', icon: <Tag size={18} /> },
                    { id: 'events', labelId: 'tab_events', defaultLabel: '2. EVENTS', icon: <Calendar size={18} /> },
                    { id: 'socials', labelId: 'tab_socials', defaultLabel: '3. MARKETING', icon: <Share2 size={18} /> },
                    { id: 'facilitators', labelId: 'tab_facilitators', defaultLabel: '4. FACILITATORS', icon: <Users size={18} /> },
                    { id: 'registrations', labelId: 'tab_registrations', defaultLabel: '5. REGISTRATIONS', icon: <FileText size={18} /> },
                    { id: 'stats', labelId: 'tab_stats', defaultLabel: '6. STATISTICS', icon: <BarChart3 size={18} /> },
                    { id: 'inheritance', labelId: 'tab_inheritance', defaultLabel: '7. HERENCIAS', icon: <GitBranch size={18} /> },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => { setActiveTab(tab.id as any); setEditingEvent(null); setEditingCategory(null); setIsCreatingCategory(false); setShowInheritanceEditor(false); }}
                        className={`flex items-center gap-2 px-5 py-3 rounded-t-lg font-bold transition-all whitespace-nowrap relative z-50 ${activeTab === tab.id ? 'bg-white border-x border-t border-gray-200 text-brand-accent shadow-sm translate-y-[1px]' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        {tab.icon} <SmartText id={tab.labelId} defaultText={tab.defaultLabel} />
                    </button>
                ))}
            </div>

            {/* CONTENT AREA */}
            <div className="bg-white rounded-b-xl rounded-tr-xl shadow-lg border border-gray-100 p-6 min-h-[600px] relative z-10">
                
                {/* --- 1. CATEGORIES --- */}
                {activeTab === 'categories' && (
                    <div className="animate-fade-in">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-gray-700">Category Management</h2>
                                <p className="text-sm text-gray-500 mt-1">Edit, add and delete event categories. You can edit titles and descriptions.</p>
                            </div>
                            <button 
                                onClick={() => {
                                    setIsCreatingCategory(true);
                                    setEditingCategory({
                                        id: `cat-${Date.now()}`,
                                        name: '',
                                        displayName: '',
                                        description: ''
                                    });
                                }}
                                className="px-6 py-3 bg-brand-accent text-white rounded-full font-bold flex items-center gap-2 hover:shadow-lg hover:scale-105 transition-all"
                            >
                                <Plus size={18}/> ADD CATEGORY
                            </button>
                        </div>

                        {/* CREATE/EDIT FORM */}
                        {(isCreatingCategory || editingCategory) && (
                            <div className="mb-8 p-6 bg-gray-50 rounded-xl border border-gray-200">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-bold text-brand-dark">
                                        {isCreatingCategory ? 'Nueva Categoría' : 'Editar Categoría'}
                                    </h3>
                                    <button 
                                        onClick={() => {
                                            setEditingCategory(null);
                                            setIsCreatingCategory(false);
                                        }}
                                        className="text-gray-500 hover:text-gray-700"
                                    >
                                        ✕
                                    </button>
                                </div>
                                
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">ID (Unique Identifier)</label>
                                        <input 
                                            className="w-full p-3 border border-gray-200 rounded-lg bg-white text-sm focus:border-brand-accent transition-all outline-none" 
                                            value={editingCategory?.id || ''} 
                                            onChange={e => setEditingCategory({...editingCategory!, id: e.target.value})}
                                            placeholder="festivals, workshops, etc."
                                            disabled={!isCreatingCategory}
                                        />
                                        <p className="text-[10px] text-gray-400 mt-1">Only editable when creating. Use lowercase and hyphens.</p>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Name (Internal Code)</label>
                                        <input 
                                            className="w-full p-3 border border-gray-200 rounded-lg bg-white text-sm focus:border-brand-accent transition-all outline-none" 
                                            value={editingCategory?.name || ''} 
                                            onChange={e => setEditingCategory({...editingCategory!, name: e.target.value.toUpperCase()})}
                                            placeholder="FESTIVALS, WORKSHOPS, etc."
                                        />
                                        <p className="text-[10px] text-gray-400 mt-1">Internal code in uppercase.</p>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Título (Display Name)</label>
                                        <input 
                                            className="w-full p-3 border border-gray-200 rounded-lg bg-white text-sm focus:border-brand-accent transition-all outline-none" 
                                            value={editingCategory?.displayName || ''} 
                                            onChange={e => setEditingCategory({...editingCategory!, displayName: e.target.value})}
                                            placeholder="Festivals, Workshops, etc."
                                        />
                                        <p className="text-[10px] text-gray-400 mt-1">Título que se muestra en el sitio.</p>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Descripción</label>
                                        <textarea 
                                            className="w-full p-3 border border-gray-200 rounded-lg bg-white text-sm h-24 focus:border-brand-accent transition-all outline-none resize-none" 
                                            value={editingCategory?.description || ''} 
                                            onChange={e => setEditingCategory({...editingCategory!, description: e.target.value})}
                                            placeholder="Category description..."
                                        />
                                    </div>
                                </div>
                                
                                <div className="flex gap-3 mt-4">
                                    <button 
                                        onClick={() => {
                                            setEditingCategory(null);
                                            setIsCreatingCategory(false);
                                        }}
                                        className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-lg font-bold"
                                    >
                                        Cancelar
                                    </button>
                                    <button 
                                        onClick={async () => {
                                            if (!editingCategory) return;
                                            
                                            setCategorySaveStatus('saving');
                                            try {
                                                if (isCreatingCategory) {
                                                    await addCategory(editingCategory);
                                                } else {
                                                    await updateCategory(editingCategory.id, editingCategory);
                                                }
                                                setCategories(getCategories());
                                                setCategorySaveStatus('saved');
                                                
                                                // Reset after 1.5 seconds
                                                setTimeout(() => {
                                                    setCategorySaveStatus('idle');
                                                    setEditingCategory(null);
                                                    setIsCreatingCategory(false);
                                                }, 1500);
                                            } catch (error: any) {
                                                setCategorySaveStatus('idle');
                                                alert(error.message || 'Error al guardar la categoría');
                                            }
                                        }}
                                        className={`px-8 py-2 text-white rounded-lg font-bold shadow-lg hover:scale-105 transition-all flex items-center gap-2 ${
                                            categorySaveStatus === 'saved' ? 'bg-green-500' : 'bg-brand-accent'
                                        }`}
                                    >
                                        {categorySaveStatus === 'saving' && <RefreshCw size={18} className="animate-spin"/>}
                                        {categorySaveStatus === 'saved' && <CheckCircle size={18}/>}
                                        {categorySaveStatus === 'idle' && <Save size={18}/>}
                                        {categorySaveStatus === 'saving' && 'SAVING...'}
                                        {categorySaveStatus === 'saved' && 'SAVED!'}
                                        {categorySaveStatus === 'idle' && (isCreatingCategory ? 'CREATE' : 'SAVE CHANGES')}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* CATEGORIES LIST */}
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {categories.map(cat => {
                                const isDefault = ['festival', 'party', 'workshop', 'actividad', 'training', 'class', 'private-session'].includes(cat.id);
                                
                                return (
                                    <div 
                                        key={cat.id} 
                                        className="p-5 border border-gray-200 rounded-xl hover:shadow-md transition-all bg-white group relative"
                                    >
                                        <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {!isDefault && (
                                                <button 
                                                    onClick={async () => {
                                                        if (confirm(`Delete category "${cat.displayName}"?`)) {
                                                            try {
                                                                await deleteCategory(cat.id);
                                                                setCategories(getCategories());
                                                            } catch (error: any) {
                                                                alert(error.message || 'Error deleting category');
                                                            }
                                                        }
                                                    }}
                                                    className="p-2 bg-white text-red-500 shadow-md rounded-full hover:bg-red-50"
                                                    title="Delete category"
                                                >
                                                    <Trash2 size={14}/>
                                                </button>
                                            )}
                                            <button 
                                                onClick={() => {
                                                    setEditingCategory(cat);
                                                    setIsCreatingCategory(false);
                                                }}
                                                className="p-2 bg-white text-brand-accent shadow-md rounded-full hover:bg-brand-accent/10"
                                                title="Edit category"
                                            >
                                                <Edit size={14}/>
                                            </button>
                                        </div>
                                        
                                        <div className="mb-3">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Tag size={16} className="text-brand-accent"/>
                                                <h3 className="font-bold text-lg text-brand-dark">{cat.displayName}</h3>
                                                {isDefault && (
                                                    <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">DEFAULT</span>
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-500 font-mono">{cat.name}</p>
                                            <p className="text-xs text-gray-400 mt-1">ID: {cat.id}</p>
                                        </div>
                                        
                                        {cat.description && (
                                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{cat.description}</p>
                                        )}
                                        
                                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                                            <span className="text-xs text-gray-400">
                                                {events.filter(e => e.category === cat.name).length} events
                                            </span>
                                            <button 
                                                onClick={() => {
                                                    setEditingCategory(cat);
                                                    setIsCreatingCategory(false);
                                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                                }}
                                                className="text-xs text-brand-accent hover:text-brand-dark font-bold flex items-center gap-1"
                                            >
                                                <Edit size={12}/> Editar
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
                
                {/* --- 2. EVENTS --- */}
                {activeTab === 'events' && !editingEvent && (
                    <div>
                        <div className="flex justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-700">Event Library</h2>
                            <button onClick={handleCreateEvent} className="px-6 py-3 bg-brand-accent text-white rounded-full font-bold flex items-center gap-2 hover:shadow-lg hover:scale-105 transition-all"><Plus size={18}/> CREATE NEW</button>
                        </div>
                        <div className="grid gap-4">
                            {events.map(e => (
                                <div key={e.id} className="flex items-center justify-between p-5 border border-gray-100 rounded-xl hover:shadow-md transition-all bg-gray-50/50">
                                    <div className="flex items-center gap-5">
                                        <div className="w-20 h-20 rounded-lg overflow-hidden shadow-sm"><SmartImage src={e.imageUrl} className="w-full h-full object-cover"/></div>
                                        <div>
                                            <h3 className="font-bold text-lg text-brand-dark">{e.title}</h3>
                                            <div className="flex gap-4 text-xs text-gray-500 mt-1 flex-wrap">
                                                <span className="flex items-center gap-1"><Calendar size={12}/> {e.date}</span>
                                                {e.category && (
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-purple-100 text-purple-700">
                                                        {getCategories().find(c => c.name === e.category)?.displayName || e.category}
                                                    </span>
                                                )}
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${e.status === 'UPCOMING' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>{e.status}</span>
                                                {e.isPublished && <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-[10px] font-bold">PUBLISHED</span>}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={async () => {
                                            // Delete Stripe product if exists
                                            if (e.stripeProductId) {
                                                try {
                                                    const { deleteEventStripeProduct } = await import('../lib/stripe');
                                                    await deleteEventStripeProduct(e.stripeProductId);
                                                    console.log('✅ Stripe product deactivated for event:', e.id);
                                                } catch (error: any) {
                                                    console.warn('⚠️ Could not deactivate Stripe product:', error.message);
                                                }
                                            }
                                            deleteEvent(e.id);
                                        }} className="px-3 py-2 text-red-400 hover:bg-red-50 rounded-lg"><Trash2 size={16}/></button>
                                        <button onClick={() => handleDuplicateEvent(e)} className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 font-bold text-xs hover:bg-gray-50 flex items-center gap-2">
                                            <Copy size={14}/> DUPLICAR
                                        </button>
                                        <button onClick={() => {
                                            // Create a deep copy to ensure all properties including category are preserved
                                            // IMPORTANT: Explicitly preserve category to ensure it appears in the select
                                            const eventToEdit: Event = {
                                                ...e,
                                                category: e.category || undefined, // Preserve category exactly as stored
                                                facilitatorIds: e.facilitatorIds ? [...e.facilitatorIds] : [],
                                                marketing: e.marketing ? { ...e.marketing } : undefined
                                            };
                                            
                                            // Debug: Log everything to see what's happening
                                            const availableCategories = getCategories();
                                            console.log('=== EDITING EVENT ===');
                                            console.log('Event title:', e.title);
                                            console.log('Event category (original):', e.category, 'Type:', typeof e.category);
                                            console.log('Event category (in copy):', eventToEdit.category);
                                            console.log('Available categories:', availableCategories.map(c => ({ name: c.name, displayName: c.displayName })));
                                            console.log('Category match:', availableCategories.find(c => c.name === e.category));
                                            console.log('===================');
                                            
                                            setEditingEvent(eventToEdit);
                                        }} className="px-4 py-2 bg-brand-dark text-white rounded-lg font-bold text-xs hover:bg-gray-800 flex items-center gap-2">
                                            <Edit size={14}/> EDITAR
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* --- EDIT EVENT FORM --- */}
                {activeTab === 'events' && editingEvent && (
                    <div className="animate-fade-in">
                        <div className="flex justify-between items-center mb-6 sticky top-0 bg-white z-10 py-4 border-b shadow-sm px-4 -mx-4">
                            <div>
                                <h2 className="text-2xl font-bold text-brand-dark">{editingEvent.title || 'Untitled Event'}</h2>
                                <p className="text-xs text-gray-400">ID: {editingEvent.id} • {editingEvent.isPublished ? 'Live on Site' : 'Draft Mode'}</p>
                            </div>
                            <div className="flex gap-3">
                                <button onClick={() => setEditingEvent(null)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-lg font-bold">Cancel</button>
                                <button 
                                    onClick={saveEvent} 
                                    className={`px-8 py-2 text-white rounded-lg font-bold shadow-lg flex items-center gap-2 transition-all transform ${saveStatus === 'saved' ? 'bg-green-500 scale-105' : 'bg-brand-accent hover:scale-105'}`}
                                >
                                    {saveStatus === 'idle' && <><Save size={18}/> {editingEvent.isPublished ? 'SAVE CHANGES' : 'PUBLISH & GO LIVE'}</>}
                                    {saveStatus === 'saving' && <><RefreshCw size={18} className="animate-spin"/> SAVING...</>}
                                    {saveStatus === 'saved' && <><CheckCircle size={18}/> PUBLISHED!</>}
                                </button>
                            </div>
                        </div>

                        <div className="grid lg:grid-cols-3 gap-8">
                            {/* LEFT COL: Core Info */}
                            <div className="lg:col-span-1 space-y-6">
                                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                                    <h3 className="font-bold text-sm text-brand-dark uppercase mb-4 border-b pb-2">Basic Details</h3>
                                    
                                    <InputGroup label="EVENT TITLE" value={editingEvent.title} onChange={(v: string) => setEditingEvent({...editingEvent, title: v})} />
                                    <InputGroup label="SUBTITLE" value={editingEvent.subtitle} onChange={(v: string) => setEditingEvent({...editingEvent, subtitle: v})} 
                                        onAI={() => handleAIImprove('subtitle', 'Generate a short, elegant subtitle based on the Title.')} />
                                    
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">CATEGORY</label>
                                    {(() => {
                                        const categories = getCategories();
                                        const currentCategoryValue = editingEvent.category || '';
                                        
                                        // Debug logs
                                        console.log('🔍 Select Category Debug:', {
                                            eventId: editingEvent.id,
                                            eventTitle: editingEvent.title,
                                            currentCategoryValue: currentCategoryValue,
                                            categoryType: typeof currentCategoryValue,
                                            availableCategories: categories.map(c => c.name),
                                            matchFound: categories.find(c => c.name === currentCategoryValue)
                                        });
                                        
                                        return (
                                            <select 
                                                key={`category-select-${editingEvent.id}`}
                                                className="w-full p-3 border border-gray-200 rounded-lg bg-gray-50 text-sm focus:bg-white focus:border-brand-accent transition-all outline-none mb-4" 
                                                value={currentCategoryValue} 
                                                onChange={e => {
                                                    const newCategory = e.target.value || undefined;
                                                    console.log('Category changed to:', newCategory);
                                                    setEditingEvent({
                                                        ...editingEvent, 
                                                        category: newCategory
                                                    });
                                                }}
                                            >
                                                <option value="">Seleccionar categoría...</option>
                                                {categories.map(cat => (
                                                    <option key={cat.id} value={cat.name}>
                                                        {cat.displayName}
                                                    </option>
                                                ))}
                                            </select>
                                        );
                                    })()}
                                    {editingEvent.category && (
                                        <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs">
                                            <p className="text-gray-600">
                                                <span className="font-bold">Categoría seleccionada:</span>{' '}
                                                <span className="text-brand-accent font-bold">
                                                    {getCategories().find(c => c.name === editingEvent.category)?.displayName || editingEvent.category}
                                                </span>
                                            </p>
                                        </div>
                                    )}
                                    {!editingEvent.category && (
                                        <p className="text-[10px] text-gray-400 mt-1">No hay categoría seleccionada</p>
                                    )}
                                    
                                    <InputGroup label="DATE (Display)" value={editingEvent.date} onChange={(v: string) => setEditingEvent({...editingEvent, date: v})} />
                                    
                                    <div className="grid grid-cols-2 gap-2">
                                        <InputGroup label="START TIME" value={editingEvent.startTime} onChange={(v: string) => setEditingEvent({...editingEvent, startTime: v})} />
                                        <InputGroup label="END TIME" value={editingEvent.endTime} onChange={(v: string) => setEditingEvent({...editingEvent, endTime: v})} />
                                    </div>
                                    
                                    <InputGroup label="LOCATION" value={editingEvent.location} onChange={(v: string) => setEditingEvent({...editingEvent, location: v})} />
                                    <InputGroup label="ADDRESS" value={editingEvent.address} onChange={(v: string) => setEditingEvent({...editingEvent, address: v})} />
                                    
                                    <div className="space-y-3 mb-4">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Time Status</label>
                                            <select 
                                                className="w-full p-2 border rounded text-sm" 
                                                value={editingEvent.timeStatus || 'UPCOMING EXPERIENCES'} 
                                                onChange={e => setEditingEvent({...editingEvent, timeStatus: e.target.value as any})}
                                            >
                                                <option value="UPCOMING EXPERIENCES">Upcoming Experiences</option>
                                                <option value="ONGOING">Ongoing</option>
                                                <option value="PAST EXPERIENCES">Past Experiences</option>
                                            </select>
                                            <p className="text-[10px] text-gray-400 mt-1">Editable. You will receive a notification when the date passes. Ongoing stays in Upcoming Experiences until the date has ended.</p>
                                        </div>
                                        
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Marketing Status</label>
                                            <select 
                                                className="w-full p-2 border rounded text-sm" 
                                                value={editingEvent.marketingStatus || 'AVAILABLE'} 
                                                onChange={e => setEditingEvent({...editingEvent, marketingStatus: e.target.value as any})}
                                            >
                                                <option value="AVAILABLE">AVAILABLE</option>
                                                <option value="FEW SPOTS LEFT">FEW SPOTS LEFT</option>
                                                <option value="10 SPOTS LEFT">10 SPOTS LEFT</option>
                                                <option value="6 SPOTS LEFT">6 SPOTS LEFT</option>
                                                <option value="4 SPOTS LEFT">4 SPOTS LEFT</option>
                                                <option value="2 SPOTS LEFT">2 SPOTS LEFT</option>
                                                <option value="FULLY BOOKED">FULLY BOOKED</option>
                                            </select>
                                            <p className="text-[10px] text-gray-400 mt-1">Editable. You will receive a notification based on tickets sold.</p>
                                        </div>
                                    </div>
                                    
                                    <div className="mt-4 pt-4 border-t">
                                         <label className="flex items-center gap-2 cursor-pointer p-2 border rounded hover:bg-white transition-colors bg-white">
                                             <input type="checkbox" checked={editingEvent.addToMenu} onChange={e => setEditingEvent({...editingEvent, addToMenu: e.target.checked})} />
                                             <span className="text-sm font-bold text-brand-dark">Show in Main Navigation?</span>
                                         </label>
                                    </div>
                                    {(editingEvent.stripeProductId || (editingEvent.stripePriceIds && Object.keys(editingEvent.stripePriceIds).length > 0)) && (
                                        <div className="mt-4 pt-4 border-t">
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Stripe Integration Status</label>
                                            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                                                <div className="text-xs text-green-700">
                                                    <div className="font-bold mb-1">✅ Automatically synced with Stripe</div>
                                                    {editingEvent.stripeProductId && (
                                                        <div className="mt-1">Product ID: <code className="text-[10px] bg-white px-1 py-0.5 rounded">{editingEvent.stripeProductId}</code></div>
                                                    )}
                                                    {editingEvent.stripePriceIds && Object.keys(editingEvent.stripePriceIds).length > 0 && (
                                                        <div className="mt-2">
                                                            <div className="font-bold mb-1">Price IDs:</div>
                                                            {Object.entries(editingEvent.stripePriceIds).map(([ticketId, priceId]) => (
                                                                <div key={ticketId} className="text-[10px] mb-1">
                                                                    {ticketId}: <code className="bg-white px-1 py-0.5 rounded">{priceId}</code>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* MIDDLE COL: Content & AI */}
                            <div className="lg:col-span-1 space-y-6">
                                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                                    <h3 className="font-bold text-sm text-brand-dark uppercase mb-4 border-b pb-2">Content & Experience</h3>
                                    
                                    <InputGroup textarea label="DESCRIPTION (Intro)" value={editingEvent.description} onChange={(v: string) => setEditingEvent({...editingEvent, description: v})} 
                                        onAI={() => handleAIImprove('description', 'Generate a 2-paragraph engaging description for this event. Use the Title and Subtitle as context. Tone: Welcoming, spiritual, high-end.')} />
                                    
                                    <InputGroup textarea label="PROGRAM (Schedule)" value={editingEvent.program} onChange={(v: string) => setEditingEvent({...editingEvent, program: v})} 
                                        onAI={() => handleAIImprove('program', 'Generate a sample evening schedule (e.g., 18:00 Arrival, 18:30 Workshop, 20:00 Dance) based on the event type.')} />
                                    
                                    <InputGroup textarea label="ABOUT THE FACILITATOR / TRAINING" value={editingEvent.aboutTeacher} onChange={(v: string) => setEditingEvent({...editingEvent, aboutTeacher: v})} 
                                        onAI={() => handleAIImprove('aboutTeacher', 'Generate a short placeholder bio for a facilitator in this field.')} />
                                    
                                    <InputGroup label="INDIVIDUAL OR PAIR?" value={editingEvent.individuallyOrWithSomeone} onChange={(v: string) => setEditingEvent({...editingEvent, individuallyOrWithSomeone: v})} />
                                </div>
                            </div>

                            {/* RIGHT COL: Logistics & Facilitators */}
                            <div className="lg:col-span-1 space-y-6">
                                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                                    <h3 className="font-bold text-sm text-brand-dark uppercase mb-4 border-b pb-2">Logistics & Extras</h3>
                                    
                                    <InputGroup textarea label="GUIDELINES & ESSENTIAL INFO" value={editingEvent.guidelines} onChange={(v: string) => setEditingEvent({...editingEvent, guidelines: v})} 
                                        onAI={() => handleAIImprove('guidelines', 'Generate standard event guidelines (comfortable clothes, no alcohol, respect boundaries).')} />
                                    
                                    <InputGroup textarea label="ABOUT FOOD" value={editingEvent.foodInfo} onChange={(v: string) => setEditingEvent({...editingEvent, foodInfo: v})} 
                                        onAI={() => handleAIImprove('foodInfo', 'Generate a short text about healthy snacks/cacao being provided.')} />
                                    
                                    <InputGroup textarea label="PRICING INFORMATION" value={editingEvent.priceInfo} onChange={(v: string) => setEditingEvent({...editingEvent, priceInfo: v})} />

                                    <div className="border p-4 rounded bg-white mt-4">
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">ABOUT FACILITATORS (Assign)</label>
                                        <div className="max-h-40 overflow-y-auto grid grid-cols-1 gap-2">
                                            {facilitators.map(f => (
                                                <label key={f.id} className="flex items-center gap-3 text-sm p-2 hover:bg-gray-50 rounded cursor-pointer border border-transparent hover:border-gray-200 transition-all">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={editingEvent.facilitatorIds?.includes(f.id) || false}
                                                        onChange={e => {
                                                            const current = editingEvent.facilitatorIds || [];
                                                            if (e.target.checked) setEditingEvent({...editingEvent, facilitatorIds: [...current, f.id]});
                                                            else setEditingEvent({...editingEvent, facilitatorIds: current.filter(id => id !== f.id)});
                                                        }}
                                                        className="accent-brand-accent"
                                                    />
                                                    <img src={f.imageUrl} className="w-6 h-6 rounded-full object-cover" />
                                                    {f.name}
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* --- 3. MARKETING --- */}
                {activeTab === 'socials' && (
                    <SocialMediaGenerator />
                )}

                {/* --- 7. HERENCIAS (DATA INHERITANCE) --- */}
                {activeTab === 'inheritance' && (
                    <div className="animate-fade-in">
                        <DataInheritanceFlowchart 
                            onEdit={(rule) => setEditingInheritanceRule(rule)}
                            onCreate={() => setEditingInheritanceRule('new')}
                            refreshTrigger={inheritanceRefreshTrigger}
                        />
                        {editingInheritanceRule !== null && (
                            <DataInheritanceEditor 
                                rule={editingInheritanceRule === 'new' ? null : editingInheritanceRule}
                                onClose={() => {
                                    setEditingInheritanceRule(null);
                                    setInheritanceRefreshTrigger(prev => prev + 1);
                                }}
                                onSave={() => {
                                    setEditingInheritanceRule(null);
                                    setInheritanceRefreshTrigger(prev => prev + 1);
                                }}
                            />
                        )}
                    </div>
                )}

                {/* --- 4. FACILITATORS --- */}
                {activeTab === 'facilitators' && (
                    <div className="animate-fade-in">
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h2 className="text-xl font-bold">Facilitators Edition</h2>
                                <p className="text-gray-500 text-sm">Manage profiles and intake links.</p>
                            </div>
                            <div className="flex gap-2">
                                <a 
                                    href="/admin/facilitator-register"
                                    target="_blank"
                                    onClick={(e) => { e.preventDefault(); window.open(window.location.origin + '?page=facilitator-register', '_blank'); }}
                                    className="px-4 py-2 border border-brand-accent text-brand-accent rounded-lg font-bold flex items-center gap-2 hover:bg-brand-accent hover:text-white transition-colors"
                                >
                                    <ExternalLink size={16}/> Open Registration Form
                                </a>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {facilitators.map(f => (
                                <div key={f.id} className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all group relative">
                                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => deleteFacilitator(f.id)} className="p-2 bg-white text-red-500 shadow-md rounded-full hover:bg-red-50"><Trash2 size={14}/></button>
                                    </div>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-md">
                                            <SmartImage src={f.imageUrl} className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-brand-dark">{f.name}</h3>
                                            <p className="text-xs text-brand-accent uppercase tracking-wide">{f.role}</p>
                                        </div>
                                    </div>
                                    <p className="text-sm text-gray-500 line-clamp-3 mb-4">{f.bio}</p>
                                    <div className="flex gap-2 mt-auto">
                                        <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-500">{Object.keys(f.socials).length} Social Links</span>
                                    </div>
                                </div>
                            ))}
                             
                             {/* Add New Card Stub */}
                             <div className="border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-8 text-gray-400 hover:border-brand-accent hover:text-brand-accent cursor-pointer transition-colors" onClick={() => alert("Please use the Registration Form link above to add new facilitators.")}>
                                 <Plus size={32} className="mb-2"/>
                                 <span className="font-bold text-sm">Add Manually</span>
                             </div>
                        </div>
                    </div>
                )}

                {/* --- 5. REGISTRATIONS --- */}
                {activeTab === 'registrations' && (
                    <div className="animate-fade-in">
                         <div className="flex justify-between mb-6 items-end">
                            <div>
                                <h2 className="text-xl font-bold">Registrations</h2>
                                <p className="text-sm text-gray-500">Track payments and attendees.</p>
                            </div>
                            <div className="flex gap-2">
                                <select 
                                    className="px-3 py-2 border rounded-lg text-sm bg-white"
                                    value={regSort}
                                    onChange={(e) => setRegSort(e.target.value as any)}
                                >
                                    <option value="date">Sort by Date</option>
                                    <option value="name">Sort by Name</option>
                                    <option value="gender">Sort by Gender</option>
                                </select>
                                <button className="px-3 py-2 border rounded-lg flex items-center gap-2 hover:bg-gray-50 font-bold text-sm"><Download size={16}/> Word</button>
                                <button className="px-3 py-2 border rounded-lg flex items-center gap-2 hover:bg-gray-50 font-bold text-sm"><Download size={16}/> PDF</button>
                            </div>
                        </div>
                        <div className="overflow-hidden rounded-xl border border-gray-200">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-100 text-gray-600 uppercase font-bold text-xs">
                                    <tr>
                                        <th className="p-4">Event</th>
                                        <th className="p-4">Attendee</th>
                                        <th className="p-4">Contact</th>
                                        <th className="p-4">Gender</th>
                                        <th className="p-4">Ticket Info</th>
                                        <th className="p-4">Payment</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white">
                                    {sortedRegistrations.length === 0 ? <tr><td colSpan={6} className="p-8 text-center text-gray-400">No registrations found.</td></tr> :
                                    sortedRegistrations.map(reg => (
                                        <tr key={reg.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="p-4 font-bold text-brand-dark">{reg.eventName}<br/><span className="text-[10px] text-gray-400 font-normal">{new Date(reg.registrationDate).toLocaleDateString()}</span></td>
                                            <td className="p-4">
                                                <div className="font-bold">{reg.name}</div>
                                            </td>
                                            <td className="p-4 text-xs text-gray-500">
                                                <div>{reg.email}</div>
                                                <div>{reg.phone}</div>
                                            </td>
                                            <td className="p-4">{reg.gender}</td>
                                            <td className="p-4">
                                                <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-bold border border-blue-100">{reg.ticketType}</span>
                                                <div className="text-xs text-gray-400 mt-1">{reg.amountPaid} NOK</div>
                                            </td>
                                            <td className="p-4">
                                                <button 
                                                    onClick={() => updateRegistrationStatus(reg.id, !reg.hasPaid)}
                                                    className={`px-3 py-1 rounded-full text-xs font-bold border ${reg.hasPaid ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200 animate-pulse'}`}
                                                >
                                                    {reg.hasPaid ? 'PAID (Stripe)' : 'PENDING'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                 {/* --- 6. STATISTICS --- */}
                 {activeTab === 'stats' && (
                    <div className="animate-fade-in">
                        <h2 className="text-xl font-bold mb-8">Marketing Statistics</h2>
                        <div className="grid md:grid-cols-4 gap-6 mb-8">
                            <div className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                                <h3 className="text-xs uppercase text-gray-400 font-bold mb-2">Total Income</h3>
                                <p className="text-4xl font-heading font-bold text-brand-dark">{registrations.filter(r=>r.hasPaid).reduce((acc, curr) => acc + curr.amountPaid, 0)} <span className="text-lg text-brand-accent">NOK</span></p>
                            </div>
                             <div className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                                <h3 className="text-xs uppercase text-gray-400 font-bold mb-2">Total Attendees</h3>
                                <p className="text-4xl font-heading font-bold text-brand-dark">{registrations.length}</p>
                            </div>
                            <div className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                                <h3 className="text-xs uppercase text-gray-400 font-bold mb-2">Active Events</h3>
                                <p className="text-4xl font-heading font-bold text-brand-dark">{events.filter(e => e.status === 'UPCOMING').length}</p>
                            </div>
                            <div className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                                <h3 className="text-xs uppercase text-gray-400 font-bold mb-2">Facilitators</h3>
                                <p className="text-4xl font-heading font-bold text-brand-dark">{facilitators.length}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
