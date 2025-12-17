'use client';

import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Facilitator } from '../types';
import PageHeader from '../components/PageHeader';
import EventPageWrapper from '../components/EventPageWrapper';
import { User, Globe, Instagram, Facebook, Save, Check } from 'lucide-react';

const FacilitatorRegisterPage: React.FC = () => {
    const { addFacilitator } = useAppContext();
    const [submitted, setSubmitted] = useState(false);
    
    const [formData, setFormData] = useState<Facilitator>({
        id: Date.now().toString(),
        name: '',
        role: '',
        bio: '',
        fullDescription: '',
        imageUrl: '[WEB_IMG: Portrait | Professional Headshot]',
        socials: { website: '', instagram: '', facebook: '' }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addFacilitator(formData);
        setSubmitted(true);
    };

    if (submitted) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center p-10 bg-white rounded-2xl shadow-xl border border-gray-100">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
                        <Check size={40} />
                    </div>
                    <h2 className="text-3xl font-heading font-bold text-brand-dark mb-4">Registration Complete!</h2>
                    <p className="text-brand-gray mb-8">Thank you, {formData.name}. Your profile has been sent to the Admin Dashboard.</p>
                    <button onClick={() => window.location.reload()} className="px-6 py-2 bg-brand-dark text-white rounded-lg">Register Another</button>
                </div>
            </div>
        );
    }

    return (
        <EventPageWrapper>
            <PageHeader 
                title="FACILITATOR INTAKE" 
                subtitle="Join Our Network"
                imagePrompt="[WEB_IMG: HERO | Warm, inviting collaborative workspace or retreat center]"
                buttonText="Submit Profile"
                onBuyClick={() => {}}
            />
            
            <div className="container mx-auto px-4 mt-16 mb-24 max-w-3xl">
                <form onSubmit={handleSubmit} className="bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-gray-100">
                    <div className="flex items-center gap-4 mb-10 border-b pb-6">
                        <div className="p-4 bg-brand-accent/10 rounded-xl text-brand-accent">
                            <User size={32} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-brand-dark">Create Your Profile</h2>
                            <p className="text-gray-500">This information will be displayed on event pages.</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Full Name</label>
                                <input required type="text" className="w-full p-4 bg-gray-50 border rounded-xl" placeholder="e.g. Jane Doe" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Role / Title</label>
                                <input required type="text" className="w-full p-4 bg-gray-50 border rounded-xl" placeholder="e.g. Breathwork Facilitator" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Short Bio (Card View)</label>
                            <input required type="text" className="w-full p-4 bg-gray-50 border rounded-xl" placeholder="A short sentence about you..." value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Full Biography</label>
                            <textarea required className="w-full p-4 bg-gray-50 border rounded-xl h-40" placeholder="Tell us your story..." value={formData.fullDescription} onChange={e => setFormData({...formData, fullDescription: e.target.value})} />
                        </div>

                        <div className="p-6 bg-gray-50 rounded-xl border border-gray-200">
                            <h3 className="font-bold text-sm text-brand-dark mb-4 uppercase">Social Links</h3>
                            <div className="grid gap-4">
                                <div className="flex items-center gap-3">
                                    <Globe size={18} className="text-gray-400"/>
                                    <input type="url" className="w-full p-2 bg-white border rounded-lg" placeholder="Website URL" value={formData.socials.website} onChange={e => setFormData({...formData, socials: {...formData.socials, website: e.target.value}})} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <Instagram size={18} className="text-gray-400"/>
                                    <input type="url" className="w-full p-2 bg-white border rounded-lg" placeholder="Instagram URL" value={formData.socials.instagram} onChange={e => setFormData({...formData, socials: {...formData.socials, instagram: e.target.value}})} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <Facebook size={18} className="text-gray-400"/>
                                    <input type="url" className="w-full p-2 bg-white border rounded-lg" placeholder="Facebook URL" value={formData.socials.facebook} onChange={e => setFormData({...formData, socials: {...formData.socials, facebook: e.target.value}})} />
                                </div>
                            </div>
                        </div>

                        <button type="submit" className="w-full py-4 bg-brand-accent text-white font-bold rounded-xl shadow-lg hover:bg-brand-accent/90 flex items-center justify-center gap-2">
                            <Save size={20} /> SAVE PROFILE
                        </button>
                    </div>
                </form>
            </div>
        </EventPageWrapper>
    );
};

export default FacilitatorRegisterPage;
