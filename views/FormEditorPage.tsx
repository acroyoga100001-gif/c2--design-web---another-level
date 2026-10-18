'use client';

import React from 'react';
import FormEditor from '../components/FormEditor';
import PageHeader from '../components/PageHeader';
import EventPageWrapper from '../components/EventPageWrapper';
import { FileText } from 'lucide-react';

const FormEditorPage: React.FC = () => {
    const handleSave = (config: any) => {
        // Save to localStorage for now, can be extended to save to database
        localStorage.setItem('form-editor-config', JSON.stringify(config));
        alert('Form configuration saved!');
    };

    // Try to load saved config
    const savedConfig = typeof window !== 'undefined' 
        ? localStorage.getItem('form-editor-config')
        : null;

    const initialConfig = savedConfig ? JSON.parse(savedConfig) : undefined;

    return (
        <EventPageWrapper>
            <PageHeader 
                title="FORM EDITOR" 
                subtitle="Create and customize forms with ease"
                imagePrompt="[WEB_IMG: HERO | Modern form builder interface with drag and drop elements]"
                buttonText=""
                onBuyClick={() => {}}
            />
            <div className="container mx-auto px-4 mt-16 mb-24">
                <FormEditor 
                    initialConfig={initialConfig}
                    onSave={handleSave}
                />
            </div>
        </EventPageWrapper>
    );
};

export default FormEditorPage;





