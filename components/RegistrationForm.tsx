
import React, { useState, useEffect } from 'react';
import { Ticket, CreditCard, Lock, User, Plus, Link as LinkIcon, Trash2, ChevronDown } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { TicketOption } from '../types';

interface RegistrationFormProps {
    eventName: string;
    ticketCategory?: string; // e.g., 'default', 'massage', 'holistic'
    customTickets?: TicketOption[]; // Fallback if not using category system
}

const RegistrationForm: React.FC<RegistrationFormProps> = ({ eventName, ticketCategory = 'default', customTickets }) => {
    const { 
        isAdmin, 
        allPrices, 
        updateTicketPrice, 
        updateTicketLabel, 
        addTicket, 
        removeTicket,
        getEvent 
    } = useAppContext();

    // Get event for Stripe integration check
    const linkedEvent = getEvent(ticketCategory || '');

    // --- DETERMINE SOURCE OF TICKETS ---
    const availableTickets = (ticketCategory && allPrices[ticketCategory]) 
        ? allPrices[ticketCategory] 
        : (customTickets || []);

    // New Ticket State (for Admin Add)
    const [newTicketName, setNewTicketName] = useState('');
    const [newTicketPrice, setNewTicketPrice] = useState('');

    // --- FORM STATE ---
    const [peopleCount, setPeopleCount] = useState<1 | 2>(1);
    const [selectedTicketId, setSelectedTicketId] = useState<string>('');
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', repeatEmail: '', phone: '', phonePrefix: '+47', gender: '',
        friendFirst: '', friendLast: '', friendEmail: '', friendPhone: '', friendPhonePrefix: '+47', friendGender: '',
        comments: ''
    });

    // Initialize selected ticket
    useEffect(() => {
        if (availableTickets.length > 0) {
            if (!availableTickets.find(t => t.id === selectedTicketId)) {
                setSelectedTicketId(availableTickets[0].id);
            }
        }
    }, [availableTickets, selectedTicketId]);
    
    // Derived Values
    const currentTicket = availableTickets.find(t => t.id === selectedTicketId);
    const currentSinglePrice = currentTicket ? currentTicket.price : 0;
    const currentTotalPrice = currentSinglePrice * peopleCount;

    // Handle Input Changes
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // --- ADMIN ACTIONS (CMS) ---
    const handlePriceChange = (id: string, newPrice: string) => {
        const price = parseFloat(newPrice);
        if (isNaN(price)) return;
        updateTicketPrice(ticketCategory, id, price);
    };

    const handleLabelChange = (id: string, newLabel: string) => {
        updateTicketLabel(ticketCategory, id, newLabel);
    };

    const handleAddTicket = () => {
        if (!newTicketName || !newTicketPrice) return;
        const newId = newTicketName.toLowerCase().replace(/\s+/g, '-');
        const newTicket: TicketOption = {
            id: newId,
            label: newTicketName,
            price: Number(newTicketPrice)
        };
        addTicket(ticketCategory, newTicket);
        setNewTicketName('');
        setNewTicketPrice('');
    };

    const handleRemoveTicket = (id: string) => {
        if (availableTickets.length <= 1) {
            alert("You must have at least one ticket option.");
            return;
        }
        removeTicket(ticketCategory, id);
    };

    // Handle Submit
    const handleSubmit = async () => {
        if (formData.email !== formData.repeatEmail) {
            alert("Emails do not match.");
            return;
        }
        if (!formData.gender) {
             alert("Please select a gender.");
             return;
        }

        // Get event to check for Stripe integration
        const event = linkedEvent;
        const priceId = event?.stripePriceIds?.[selectedTicketId];

        // If Stripe is configured, use checkout API
        if (priceId && event?.stripeProductId) {
            try {
                const response = await fetch('/api/stripe/create-checkout', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        eventId: ticketCategory || event?.id,
                        ticketType: selectedTicketId,
                        quantity: peopleCount,
                        amount: currentTotalPrice,
                        priceId: priceId, // Pass priceId for fallback
                        customerData: {
                            firstName: formData.firstName,
                            lastName: formData.lastName,
                            email: formData.email,
                            phone: formData.phone,
                            gender: formData.gender,
                            eventName: eventName
                        }
                    })
                });

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    throw new Error(errorData.error || 'Failed to create checkout session');
                }

                const { url } = await response.json();
                if (url) {
                    window.location.href = url;
                    return;
                }
            } catch (error: any) {
                console.error('Stripe checkout error:', error);
                alert(`Payment error: ${error.message || 'Please try again or contact support.'}`);
                // Fall through to mailto fallback
            }
        }

        // Fallback to Mailto if Stripe not configured or error
        const subject = `Registration for ${eventName}`;
        let body = `Hello Another Level,\n\nI would like to register for ${eventName}.\n\n`;
        body += `--- PRIMARY REGISTRANT ---\nName: ${formData.firstName} ${formData.lastName}\nEmail: ${formData.email}\nPhone: ${formData.phonePrefix} ${formData.phone}\nGender: ${formData.gender}\n\n`;

        if (peopleCount === 2) {
             body += `--- COMPANION ---\nName: ${formData.friendFirst} ${formData.friendLast}\nEmail: ${formData.friendEmail}\nPhone: ${formData.friendPhonePrefix} ${formData.friendPhone}\nGender: ${formData.friendGender}\n\n`;
        }

        body += `--- TICKET DETAILS ---\nType: ${currentTicket?.label}\nQuantity: ${peopleCount}\nTotal Price: ${currentTotalPrice} NOK\nComments: ${formData.comments}\n`;

        window.location.href = `mailto:connection@anotherlevel.no?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    const RequiredLabel = ({ text }: { text: string }) => (
        <label className="text-xs font-bold text-brand-gray uppercase tracking-wider">
            {text} <span className="text-red-500 font-bold text-sm">*</span>
        </label>
    );

    return (
        <div id="registration" className="bg-white rounded-2xl md:rounded-3xl shadow-2xl p-5 md:p-12 border border-gray-100 max-w-4xl mx-auto mt-16 md:mt-24 mb-24 scroll-mt-32 relative overflow-hidden">
            
            {/* Admin Pricing Tools */}
            {isAdmin && (
                <div className="mb-8 p-6 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                    <h5 className="font-bold text-xs uppercase tracking-widest text-brand-dark mb-4 flex items-center gap-2">
                        <Lock size={12} /> Admin Control Panel (Live Edit)
                    </h5>
                    <div className="grid md:grid-cols-2 gap-8">
                        <div>
                            <span className="block text-xs font-bold mb-2 text-gray-500 uppercase">Manage Tickets for: {ticketCategory}</span>
                            <div className="space-y-3 mb-4">
                                {availableTickets.map((ticket) => (
                                    <div key={ticket.id} className="space-y-2 p-3 border rounded-lg bg-gray-50">
                                        <div className="flex items-center gap-2">
                                            <button 
                                                type="button" 
                                                onClick={() => handleRemoveTicket(ticket.id)}
                                                className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                                                title="Remove Ticket"
                                            >
                                                <Trash2 size={14}/>
                                            </button>
                                            <input 
                                                type="text"
                                                value={ticket.label}
                                                onChange={(e) => handleLabelChange(ticket.id, e.target.value)}
                                                className="flex-1 text-xs font-bold border rounded p-1 bg-white"
                                                title="Edit Ticket Name"
                                            />
                                        </div>
                                        
                                        <div className="grid grid-cols-3 gap-2">
                                            <div>
                                                <label className="text-[10px] text-gray-500 block mb-1">Base Price</label>
                                                <input 
                                                    type="number" 
                                                    value={ticket.price}
                                                    onChange={(e) => handlePriceChange(ticket.id, e.target.value)}
                                                    className="w-full p-1 text-xs border rounded bg-white"
                                                    title="Edit Base Price"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] text-gray-500 block mb-1">1 Person</label>
                                                <input 
                                                    type="number" 
                                                    value={ticket.priceSingle ?? ticket.price}
                                                    onChange={(e) => {
                                                        const price = Number(e.target.value);
                                                        updateTicketPrice(ticketCategory, ticket.id, ticket.price, { 
                                                            priceSingle: price,
                                                            couplePriceEdited: ticket.couplePriceEdited // Preserve couple price edit status
                                                        });
                                                    }}
                                                    className="w-full p-1 text-xs border rounded bg-white"
                                                    title="Edit Price for 1 Person"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] text-gray-500 block mb-1">2 People</label>
                                                <input 
                                                    type="number" 
                                                    value={ticket.priceCouple ?? (ticket.price * 2)}
                                                    onChange={(e) => {
                                                        const price = Number(e.target.value);
                                                        updateTicketPrice(ticketCategory, ticket.id, ticket.price, { 
                                                            priceCouple: price,
                                                            couplePriceEdited: true
                                                        });
                                                    }}
                                                    className="w-full p-1 text-xs border rounded bg-white"
                                                    title="Edit Price for 2 People"
                                                />
                                            </div>
                                        </div>
                                        <span className="text-xs text-gray-400">NOK</span>
                                    </div>
                                ))}
                            </div>
                            
                            {/* Add New Ticket */}
                            <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                                <input 
                                    type="text" 
                                    placeholder="New Ticket Name" 
                                    className="flex-1 p-1.5 text-xs border rounded"
                                    value={newTicketName}
                                    onChange={(e) => setNewTicketName(e.target.value)}
                                />
                                <input 
                                    type="number" 
                                    placeholder="Price" 
                                    className="w-16 p-1.5 text-xs border rounded"
                                    value={newTicketPrice}
                                    onChange={(e) => setNewTicketPrice(e.target.value)}
                                />
                                <button 
                                    type="button"
                                    onClick={handleAddTicket}
                                    className="p-1.5 bg-brand-accent text-white rounded hover:bg-brand-accent/90"
                                    title="Add Ticket"
                                >
                                    <Plus size={14} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="text-center mb-8 md:mb-10 relative z-10">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-brand-accent/10 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6 text-brand-accent">
                    <Ticket className="w-8 h-8 md:w-10 md:h-10" />
                </div>
                <h3 className="text-2xl md:text-4xl font-heading font-bold text-brand-dark mb-2">Secure Your Spot</h3>
                <p className="text-brand-gray text-sm md:text-lg">Registration for {eventName}</p>
                {linkedEvent?.stripeProductId && linkedEvent?.stripePriceIds && Object.keys(linkedEvent.stripePriceIds).length > 0 && (
                     <div className="mt-2 text-xs font-bold text-green-600 bg-green-50 inline-block px-3 py-1 rounded-full border border-green-200">
                         Secure Payment via Stripe Enabled
                     </div>
                )}
            </div>

            <form className="space-y-6 md:space-y-8 relative z-10" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} noValidate>
                
                {/* --- PRIMARY REGISTRANT --- */}
                <div className="space-y-4 md:space-y-6">
                    <div className="grid md:grid-cols-2 gap-4 md:gap-6">
                        <div className="space-y-2">
                            <RequiredLabel text="First Name" />
                            <input name="firstName" onChange={handleChange} type="text" className="w-full p-3 md:p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-brand-accent transition-all text-sm md:text-base" required />
                        </div>
                        <div className="space-y-2">
                            <RequiredLabel text="Last Name" />
                            <input name="lastName" onChange={handleChange} type="text" className="w-full p-3 md:p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-brand-accent transition-all text-sm md:text-base" required />
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 md:gap-6">
                        <div className="space-y-2">
                            <RequiredLabel text="Email" />
                            <input name="email" onChange={handleChange} type="email" className="w-full p-3 md:p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-brand-accent transition-all text-sm md:text-base" required />
                        </div>
                        <div className="space-y-2">
                            <RequiredLabel text="Phone" />
                            <div className="flex gap-2">
                                <input name="phone" onChange={handleChange} type="tel" className="w-full p-3 md:p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-brand-accent transition-all text-sm md:text-base" required />
                            </div>
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <RequiredLabel text="Gender" />
                        <select name="gender" onChange={handleChange} className="w-full p-3 md:p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-brand-accent text-sm md:text-base" required>
                            <option value="" disabled selected>Select</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Non-binary">Non-binary</option>
                        </select>
                    </div>
                </div>

                {/* --- TICKET SELECTION --- */}
                <div className="p-6 md:p-8 bg-brand-teal/5 rounded-2xl border border-brand-teal/10">
                    <h4 className="font-bold text-brand-dark text-sm uppercase tracking-wide border-b border-brand-teal/10 pb-4 mb-6">Ticket Configuration</h4>
                    
                    <div className="space-y-6">
                        <div className="space-y-3">
                            <RequiredLabel text="For how many people?" />
                            <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                                <button type="button" className={`flex-1 py-3 md:py-4 rounded-xl border-2 font-bold ${peopleCount===1?'bg-brand-accent text-white border-brand-accent':'bg-white text-gray-500'}`} onClick={() => setPeopleCount(1)}>1 Person</button>
                                <button type="button" className={`flex-1 py-3 md:py-4 rounded-xl border-2 font-bold ${peopleCount===2?'bg-brand-accent text-white border-brand-accent':'bg-white text-gray-500'}`} onClick={() => setPeopleCount(2)}>2 People</button>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <RequiredLabel text="Select Experience" />
                            <div className="relative">
                                <select 
                                    className="w-full p-3 md:p-4 bg-white border-2 border-brand-accent/20 rounded-xl focus:outline-none focus:border-brand-accent text-sm md:text-lg font-medium shadow-sm appearance-none truncate pr-10"
                                    value={selectedTicketId}
                                    onChange={(e) => setSelectedTicketId(e.target.value)}
                                >
                                    {availableTickets.map(ticket => (
                                        <option key={ticket.id} value={ticket.id}>
                                            {ticket.label} - {peopleCount * ticket.price} NOK
                                        </option>
                                    ))}
                                </select>
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-brand-accent font-bold">▼</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Action */}
                <div className="pt-6 md:pt-8 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="text-center md:text-left">
                        <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Amount</span>
                        <div className="text-3xl md:text-4xl font-heading font-bold text-brand-dark">
                            {currentTotalPrice} <span className="text-xl md:text-2xl text-brand-accent">NOK</span>
                        </div>
                    </div>
                    <button type="submit" className="w-full md:w-auto px-8 md:px-12 py-4 md:py-5 bg-brand-accent text-white font-bold uppercase tracking-widest rounded-full hover:bg-brand-accent/90 shadow-xl transition-all">
                        <CreditCard size={20} className="inline mr-2" /> 
                        {linkedEvent?.stripeProductId ? 'Proceed to Payment' : 'Send Registration'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default RegistrationForm;
