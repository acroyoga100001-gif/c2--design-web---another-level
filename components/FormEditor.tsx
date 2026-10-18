'use client';

import React, { useState } from 'react';
import { 
    Plus, Trash2, GripVertical, Eye, Save, Download, Upload, 
    Type, Mail, Hash, Calendar, FileText, CheckSquare, 
    Radio, List, Image as ImageIcon, Link as LinkIcon, 
    Copy, Settings, Lock, 
    ChevronDown, ChevronUp, Layers, Palette
} from 'lucide-react';

export type FieldType = 
    | 'text' 
    | 'email' 
    | 'number' 
    | 'tel' 
    | 'url' 
    | 'date' 
    | 'time' 
    | 'datetime-local'
    | 'textarea' 
    | 'select' 
    | 'checkbox' 
    | 'radio' 
    | 'file' 
    | 'range'
    | 'color'
    | 'password';

export interface FormField {
    id: string;
    type: FieldType;
    label: string;
    name: string;
    placeholder?: string;
    helpText?: string;
    required: boolean;
    defaultValue?: string;
    validation?: {
        min?: number;
        max?: number;
        minLength?: number;
        maxLength?: number;
        pattern?: string;
        customMessage?: string;
    };
    options?: string[]; // For select, radio
    rows?: number; // For textarea
    accept?: string; // For file input
    style?: {
        width?: 'full' | 'half' | 'third' | 'quarter';
        className?: string;
    };
    conditional?: {
        dependsOn: string; // Field ID
        condition: 'equals' | 'notEquals' | 'contains' | 'greaterThan' | 'lessThan';
        value: string;
    };
}

export interface FormConfig {
    id: string;
    title: string;
    description?: string;
    fields: FormField[];
    submitButtonText?: string;
    successMessage?: string;
    styling?: {
        primaryColor?: string;
        borderRadius?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
        spacing?: 'compact' | 'normal' | 'relaxed';
    };
}

interface FormEditorProps {
    initialConfig?: FormConfig;
    onSave?: (config: FormConfig) => void;
}

const FormEditor: React.FC<FormEditorProps> = ({ 
    initialConfig, 
    onSave 
}) => {
    const [config, setConfig] = useState<FormConfig>(initialConfig || {
        id: Date.now().toString(),
        title: 'New Form',
        description: '',
        fields: [],
        submitButtonText: 'Submit',
        successMessage: 'Thank you! Your form has been submitted successfully.',
        styling: {
            primaryColor: '#2A9D8F',
            borderRadius: '2xl',
            spacing: 'normal'
        }
    });

    const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
    const [previewMode, setPreviewMode] = useState(false);
    const [draggedFieldId, setDraggedFieldId] = useState<string | null>(null);
    const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
        fields: true,
        styling: false,
        settings: false
    });

    const fieldTypeIcons: Record<FieldType, React.ReactNode> = {
        text: <Type size={16} />,
        email: <Mail size={16} />,
        number: <Hash size={16} />,
        tel: <Hash size={16} />,
        url: <LinkIcon size={16} />,
        date: <Calendar size={16} />,
        time: <Calendar size={16} />,
        'datetime-local': <Calendar size={16} />,
        textarea: <FileText size={16} />,
        select: <List size={16} />,
        checkbox: <CheckSquare size={16} />,
        radio: <Radio size={16} />,
        file: <ImageIcon size={16} />,
        range: <Hash size={16} />,
        color: <Palette size={16} />,
        password: <Lock size={16} />
    };

    const addField = (type: FieldType) => {
        const newField: FormField = {
            id: `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type,
            label: `${type.charAt(0).toUpperCase() + type.slice(1)} Field`,
            name: `field_${config.fields.length + 1}`,
            required: false,
            style: { width: 'full' }
        };

        if (type === 'select' || type === 'radio') {
            newField.options = ['Option 1', 'Option 2', 'Option 3'];
        }

        if (type === 'textarea') {
            newField.rows = 4;
        }

        setConfig({
            ...config,
            fields: [...config.fields, newField]
        });
        setSelectedFieldId(newField.id);
    };

    const removeField = (id: string) => {
        setConfig({
            ...config,
            fields: config.fields.filter(f => f.id !== id)
        });
        if (selectedFieldId === id) {
            setSelectedFieldId(null);
        }
    };

    const duplicateField = (id: string) => {
        const field = config.fields.find(f => f.id === id);
        if (!field) return;

        const newField: FormField = {
            ...JSON.parse(JSON.stringify(field)),
            id: `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: `${field.name}_copy`
        };

        const index = config.fields.findIndex(f => f.id === id);
        const newFields = [...config.fields];
        newFields.splice(index + 1, 0, newField);

        setConfig({ ...config, fields: newFields });
        setSelectedFieldId(newField.id);
    };

    const updateField = (id: string, updates: Partial<FormField>) => {
        setConfig({
            ...config,
            fields: config.fields.map(f => 
                f.id === id ? { ...f, ...updates } : f
            )
        });
    };

    const moveField = (id: string, direction: 'up' | 'down') => {
        const index = config.fields.findIndex(f => f.id === id);
        if (index === -1) return;

        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= config.fields.length) return;

        const newFields = [...config.fields];
        [newFields[index], newFields[newIndex]] = [newFields[newIndex], newFields[index]];

        setConfig({ ...config, fields: newFields });
    };

    const handleDragStart = (id: string) => {
        setDraggedFieldId(id);
    };

    const handleDragOver = (e: React.DragEvent, targetId: string) => {
        e.preventDefault();
        if (!draggedFieldId || draggedFieldId === targetId) return;

        const draggedIndex = config.fields.findIndex(f => f.id === draggedFieldId);
        const targetIndex = config.fields.findIndex(f => f.id === targetId);

        if (draggedIndex === -1 || targetIndex === -1) return;

        const newFields = [...config.fields];
        const [removed] = newFields.splice(draggedIndex, 1);
        newFields.splice(targetIndex, 0, removed);

        setConfig({ ...config, fields: newFields });
    };

    const handleDragEnd = () => {
        setDraggedFieldId(null);
    };

    const exportConfig = () => {
        const dataStr = JSON.stringify(config, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `form-${config.title.toLowerCase().replace(/\s+/g, '-')}.json`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const importConfig = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const imported = JSON.parse(event.target?.result as string);
                setConfig(imported);
            } catch (error) {
                alert('Error importing form configuration');
            }
        };
        reader.readAsText(file);
    };

    const renderFieldEditor = (field: FormField) => {
        if (selectedFieldId !== field.id) return null;

        return (
            <div className="mt-4 p-6 bg-gray-50 rounded-xl border-2 border-brand-accent/20 space-y-4">
                <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-brand-dark flex items-center gap-2">
                        <Settings size={18} />
                        Edit Field: {field.label}
                    </h4>
                    <button
                        onClick={() => setSelectedFieldId(null)}
                        className="text-gray-400 hover:text-brand-dark"
                    >
                        ×
                    </button>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-brand-gray uppercase">Label</label>
                        <input
                            type="text"
                            value={field.label}
                            onChange={(e) => updateField(field.id, { label: e.target.value })}
                            className="w-full p-2 border rounded-lg"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-brand-gray uppercase">Name (ID)</label>
                        <input
                            type="text"
                            value={field.name}
                            onChange={(e) => updateField(field.id, { name: e.target.value })}
                            className="w-full p-2 border rounded-lg"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-brand-gray uppercase">Placeholder</label>
                        <input
                            type="text"
                            value={field.placeholder || ''}
                            onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                            className="w-full p-2 border rounded-lg"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-brand-gray uppercase">Help Text</label>
                        <input
                            type="text"
                            value={field.helpText || ''}
                            onChange={(e) => updateField(field.id, { helpText: e.target.value })}
                            className="w-full p-2 border rounded-lg"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-brand-gray uppercase">Default Value</label>
                        <input
                            type="text"
                            value={field.defaultValue || ''}
                            onChange={(e) => updateField(field.id, { defaultValue: e.target.value })}
                            className="w-full p-2 border rounded-lg"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-brand-gray uppercase">Width</label>
                        <select
                            value={field.style?.width || 'full'}
                            onChange={(e) => updateField(field.id, { 
                                style: { ...field.style, width: e.target.value as any }
                            })}
                            className="w-full p-2 border rounded-lg"
                        >
                            <option value="full">Full Width</option>
                            <option value="half">Half Width</option>
                            <option value="third">Third Width</option>
                            <option value="quarter">Quarter Width</option>
                        </select>
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={field.required}
                            onChange={(e) => updateField(field.id, { required: e.target.checked })}
                            className="w-4 h-4"
                        />
                        <label className="text-sm font-medium text-brand-dark">Required Field</label>
                    </div>

                    {(field.type === 'select' || field.type === 'radio') && (
                        <div className="md:col-span-2 space-y-2">
                            <label className="text-xs font-bold text-brand-gray uppercase">Options (one per line)</label>
                            <textarea
                                value={field.options?.join('\n') || ''}
                                onChange={(e) => updateField(field.id, { 
                                    options: e.target.value.split('\n').filter(o => o.trim())
                                })}
                                rows={4}
                                className="w-full p-2 border rounded-lg"
                            />
                        </div>
                    )}

                    {field.type === 'textarea' && (
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-brand-gray uppercase">Rows</label>
                            <input
                                type="number"
                                value={field.rows || 4}
                                onChange={(e) => updateField(field.id, { rows: parseInt(e.target.value) || 4 })}
                                className="w-full p-2 border rounded-lg"
                                min="1"
                                max="20"
                            />
                        </div>
                    )}

                    {field.type === 'file' && (
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-brand-gray uppercase">Accept (e.g., image/*, .pdf)</label>
                            <input
                                type="text"
                                value={field.accept || ''}
                                onChange={(e) => updateField(field.id, { accept: e.target.value })}
                                className="w-full p-2 border rounded-lg"
                            />
                        </div>
                    )}

                    {(field.type === 'number' || field.type === 'range') && (
                        <>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-brand-gray uppercase">Min Value</label>
                                <input
                                    type="number"
                                    value={field.validation?.min || ''}
                                    onChange={(e) => updateField(field.id, { 
                                        validation: { ...field.validation, min: e.target.value ? parseFloat(e.target.value) : undefined }
                                    })}
                                    className="w-full p-2 border rounded-lg"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-brand-gray uppercase">Max Value</label>
                                <input
                                    type="number"
                                    value={field.validation?.max || ''}
                                    onChange={(e) => updateField(field.id, { 
                                        validation: { ...field.validation, max: e.target.value ? parseFloat(e.target.value) : undefined }
                                    })}
                                    className="w-full p-2 border rounded-lg"
                                />
                            </div>
                        </>
                    )}

                    {(field.type === 'text' || field.type === 'email' || field.type === 'textarea') && (
                        <>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-brand-gray uppercase">Min Length</label>
                                <input
                                    type="number"
                                    value={field.validation?.minLength || ''}
                                    onChange={(e) => updateField(field.id, { 
                                        validation: { ...field.validation, minLength: e.target.value ? parseInt(e.target.value) : undefined }
                                    })}
                                    className="w-full p-2 border rounded-lg"
                                    min="0"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-brand-gray uppercase">Max Length</label>
                                <input
                                    type="number"
                                    value={field.validation?.maxLength || ''}
                                    onChange={(e) => updateField(field.id, { 
                                        validation: { ...field.validation, maxLength: e.target.value ? parseInt(e.target.value) : undefined }
                                    })}
                                    className="w-full p-2 border rounded-lg"
                                    min="0"
                                />
                            </div>
                        </>
                    )}
                </div>
            </div>
        );
    };

    const renderPreview = () => {
        return (
            <div className="bg-white rounded-2xl md:rounded-3xl shadow-2xl p-5 md:p-12 border border-gray-100 max-w-4xl mx-auto">
                <div className="text-center mb-8">
                    <h3 className="text-2xl md:text-4xl font-heading font-bold text-brand-dark mb-2">
                        {config.title}
                    </h3>
                    {config.description && (
                        <p className="text-brand-gray text-sm md:text-lg">{config.description}</p>
                    )}
                </div>

                <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); alert(config.successMessage); }}>
                    {config.fields.map((field) => {
                        const widthClass = {
                            full: 'w-full',
                            half: 'w-full md:w-1/2',
                            third: 'w-full md:w-1/3',
                            quarter: 'w-full md:w-1/4'
                        }[field.style?.width || 'full'];

                        return (
                            <div key={field.id} className={widthClass}>
                                <label className="text-xs font-bold text-brand-gray uppercase tracking-wider block mb-2">
                                    {field.label}
                                    {field.required && <span className="text-red-500 font-bold text-sm ml-1">*</span>}
                                </label>
                                
                                {field.type === 'textarea' ? (
                                    <textarea
                                        name={field.name}
                                        placeholder={field.placeholder}
                                        rows={field.rows || 4}
                                        required={field.required}
                                        defaultValue={field.defaultValue}
                                        className="w-full p-3 md:p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-brand-accent transition-all text-sm md:text-base"
                                    />
                                ) : field.type === 'select' ? (
                                    <select
                                        name={field.name}
                                        required={field.required}
                                        defaultValue={field.defaultValue}
                                        className="w-full p-3 md:p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-brand-accent transition-all text-sm md:text-base"
                                    >
                                        <option value="">Select an option</option>
                                        {field.options?.map((opt, idx) => (
                                            <option key={idx} value={opt}>{opt}</option>
                                        ))}
                                    </select>
                                ) : field.type === 'radio' ? (
                                    <div className="space-y-2">
                                        {field.options?.map((opt, idx) => (
                                            <label key={idx} className="flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    name={field.name}
                                                    value={opt}
                                                    required={field.required}
                                                    className="w-4 h-4 text-brand-accent"
                                                />
                                                <span className="text-sm">{opt}</span>
                                            </label>
                                        ))}
                                    </div>
                                ) : field.type === 'checkbox' ? (
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            name={field.name}
                                            required={field.required}
                                            className="w-4 h-4 text-brand-accent"
                                        />
                                        <span className="text-sm">{field.placeholder || 'Check this box'}</span>
                                    </label>
                                ) : (
                                    <input
                                        type={field.type}
                                        name={field.name}
                                        placeholder={field.placeholder}
                                        required={field.required}
                                        defaultValue={field.defaultValue}
                                        min={field.validation?.min}
                                        max={field.validation?.max}
                                        minLength={field.validation?.minLength}
                                        maxLength={field.validation?.maxLength}
                                        accept={field.accept}
                                        className="w-full p-3 md:p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-brand-accent transition-all text-sm md:text-base"
                                    />
                                )}

                                {field.helpText && (
                                    <p className="text-xs text-gray-500 mt-1">{field.helpText}</p>
                                )}
                            </div>
                        );
                    })}

                    <button
                        type="submit"
                        className="w-full md:w-auto px-8 md:px-12 py-4 md:py-5 bg-brand-accent text-white font-bold uppercase tracking-widest rounded-full hover:bg-brand-accent/90 shadow-xl transition-all"
                    >
                        {config.submitButtonText || 'Submit'}
                    </button>
                </form>
            </div>
        );
    };

    const toggleSection = (section: string) => {
        setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    if (previewMode) {
        return (
            <div className="min-h-screen bg-gray-50 py-12">
                <div className="container mx-auto px-4">
                    <div className="mb-6 flex items-center justify-between">
                        <button
                            onClick={() => setPreviewMode(false)}
                            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 flex items-center gap-2"
                        >
                            ← Back to Editor
                        </button>
                        <h2 className="text-xl font-bold text-brand-dark">Form Preview</h2>
                    </div>
                    {renderPreview()}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="container mx-auto px-4 max-w-7xl">
                {/* Header */}
                <div className="bg-white rounded-2xl md:rounded-3xl shadow-2xl p-5 md:p-12 border border-gray-100 mb-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
                        <div className="flex-1">
                            <input
                                type="text"
                                value={config.title}
                                onChange={(e) => setConfig({ ...config, title: e.target.value })}
                                className="text-3xl font-heading font-bold text-brand-dark bg-transparent border-none outline-none w-full"
                                placeholder="Form Title"
                            />
                            <textarea
                                value={config.description || ''}
                                onChange={(e) => setConfig({ ...config, description: e.target.value })}
                                className="text-brand-gray bg-transparent border-none outline-none w-full mt-2 resize-none"
                                placeholder="Form description (optional)"
                                rows={2}
                            />
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setPreviewMode(true)}
                                className="px-4 py-2 bg-brand-teal text-white rounded-lg hover:bg-brand-teal/90 flex items-center gap-2"
                            >
                                <Eye size={18} />
                                Preview
                            </button>
                            <button
                                onClick={exportConfig}
                                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 flex items-center gap-2"
                            >
                                <Download size={18} />
                                Export
                            </button>
                            <label className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 flex items-center gap-2 cursor-pointer">
                                <Upload size={18} />
                                Import
                                <input
                                    type="file"
                                    accept=".json"
                                    onChange={importConfig}
                                    className="hidden"
                                />
                            </label>
                            {onSave && (
                                <button
                                    onClick={() => onSave(config)}
                                    className="px-4 py-2 bg-brand-accent text-white rounded-lg hover:bg-brand-accent/90 flex items-center gap-2"
                                >
                                    <Save size={18} />
                                    Save
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Left Sidebar - Field Types */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 sticky top-6">
                            <h3 className="font-bold text-brand-dark mb-4 flex items-center gap-2">
                                <Layers size={20} />
                                Add Field
                            </h3>
                            <div className="grid grid-cols-2 gap-2">
                                {(['text', 'email', 'number', 'tel', 'url', 'date', 'time', 'textarea', 'select', 'checkbox', 'radio', 'file', 'range', 'color', 'password'] as FieldType[]).map((type) => (
                                    <button
                                        key={type}
                                        onClick={() => addField(type)}
                                        className="p-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-brand-accent hover:bg-brand-accent/5 transition-all flex flex-col items-center gap-2"
                                    >
                                        {fieldTypeIcons[type]}
                                        <span className="text-xs font-medium text-brand-dark capitalize">{type}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Main Editor Area */}
                    <div className="lg:col-span-2 space-y-4">
                        {config.fields.length === 0 ? (
                            <div className="bg-white rounded-2xl shadow-xl p-12 border border-gray-100 text-center">
                                <Layers size={48} className="mx-auto text-gray-300 mb-4" />
                                <p className="text-gray-500 mb-4">No fields yet. Add a field from the sidebar to get started.</p>
                            </div>
                        ) : (
                            config.fields.map((field, index) => (
                                <div
                                    key={field.id}
                                    draggable
                                    onDragStart={() => handleDragStart(field.id)}
                                    onDragOver={(e) => handleDragOver(e, field.id)}
                                    onDragEnd={handleDragEnd}
                                    className={`bg-white rounded-2xl shadow-xl p-6 border-2 transition-all ${
                                        selectedFieldId === field.id 
                                            ? 'border-brand-accent' 
                                            : 'border-gray-100 hover:border-gray-200'
                                    }`}
                                >
                                    <div className="flex items-center gap-3 mb-4">
                                        <GripVertical className="text-gray-400 cursor-move" size={20} />
                                        <div className="flex-1 flex items-center gap-2">
                                            {fieldTypeIcons[field.type]}
                                            <span className="font-bold text-brand-dark">{field.label}</span>
                                            {field.required && (
                                                <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded">Required</span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => moveField(field.id, 'up')}
                                                disabled={index === 0}
                                                className="p-1 text-gray-400 hover:text-brand-accent disabled:opacity-30"
                                                title="Move Up"
                                            >
                                                <ChevronUp size={18} />
                                            </button>
                                            <button
                                                onClick={() => moveField(field.id, 'down')}
                                                disabled={index === config.fields.length - 1}
                                                className="p-1 text-gray-400 hover:text-brand-accent disabled:opacity-30"
                                                title="Move Down"
                                            >
                                                <ChevronDown size={18} />
                                            </button>
                                            <button
                                                onClick={() => duplicateField(field.id)}
                                                className="p-1 text-gray-400 hover:text-brand-accent"
                                                title="Duplicate"
                                            >
                                                <Copy size={18} />
                                            </button>
                                            <button
                                                onClick={() => setSelectedFieldId(selectedFieldId === field.id ? null : field.id)}
                                                className="p-1 text-gray-400 hover:text-brand-accent"
                                                title="Edit"
                                            >
                                                <Settings size={18} />
                                            </button>
                                            <button
                                                onClick={() => removeField(field.id)}
                                                className="p-1 text-red-400 hover:text-red-600"
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>

                                    {renderFieldEditor(field)}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Form Settings */}
                <div className="mt-6 bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                    <button
                        onClick={() => toggleSection('settings')}
                        className="w-full flex items-center justify-between text-left"
                    >
                        <h3 className="font-bold text-brand-dark flex items-center gap-2">
                            <Settings size={20} />
                            Form Settings
                        </h3>
                        {expandedSections.settings ? <ChevronUp /> : <ChevronDown />}
                    </button>

                    {expandedSections.settings && (
                        <div className="mt-4 space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-brand-gray uppercase">Submit Button Text</label>
                                    <input
                                        type="text"
                                        value={config.submitButtonText || ''}
                                        onChange={(e) => setConfig({ ...config, submitButtonText: e.target.value })}
                                        className="w-full p-2 border rounded-lg"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-brand-gray uppercase">Success Message</label>
                                    <input
                                        type="text"
                                        value={config.successMessage || ''}
                                        onChange={(e) => setConfig({ ...config, successMessage: e.target.value })}
                                        className="w-full p-2 border rounded-lg"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FormEditor;





