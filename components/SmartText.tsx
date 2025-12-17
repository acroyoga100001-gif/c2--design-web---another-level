'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { rewriteTextWithAI } from '../utils/textGenerator';
import { Save, Trash2, Sparkles, X, Check, Loader2, RotateCcw, Wand2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface SmartTextProps {
  id: string;
  defaultText: string;
  // Fix: Use React.JSX namespace to avoid global JSX error
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  multiline?: boolean;
}

const SmartText: React.FC<SmartTextProps> = ({ id, defaultText, as: Tag = 'span', className = '', multiline = false }) => {
  const { isAdmin, textContent, updateText, resetText } = useAppContext();
  
  // The actual text to display: Saved text from context OR default text
  const currentText = textContent[id] !== undefined ? textContent[id] : defaultText;
  
  // Local state for editing session
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(currentText);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [isAutoCompleting, setIsAutoCompleting] = useState(false);
  const [showToolbar, setShowToolbar] = useState(false);

  const elementRef = useRef<HTMLElement>(null);

  // Sync draft when external context changes (only if not currently editing)
  useEffect(() => {
    if (!isEditing) {
        setDraftText(currentText);
        if (elementRef.current && elementRef.current.innerText !== currentText) {
            elementRef.current.innerText = currentText;
        }
    }
  }, [currentText, isEditing]);

  const handleExecuteSave = async () => {
    // Clean the text from the ref just in case
    const finalVal = elementRef.current?.innerText || draftText;
    await updateText(id, finalVal);
    setIsEditing(false);
    setShowToolbar(false);
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset this text to its original default?')) {
        resetText(id);
        setDraftText(defaultText);
        if (elementRef.current) elementRef.current.innerText = defaultText;
        setIsEditing(false);
    }
  };

  const handleAIReplace = async () => {
    const textToImprove = elementRef.current?.innerText || draftText;
    setIsLoadingAI(true);
    try {
        const newText = await rewriteTextWithAI(textToImprove);
        setDraftText(newText);
        if (elementRef.current) elementRef.current.innerText = newText;
        // Auto-save AI suggestion? Or let user confirm? Let's let user confirm via Execute
        setIsEditing(true); 
    } catch (e) {
        alert("AI could not generate text at this moment.");
    } finally {
        setIsLoadingAI(false);
    }
  };

  const handleAutoComplete = async () => {
    const textToComplete = elementRef.current?.innerText || draftText;
    setIsAutoCompleting(true);
    try {
        const newText = await rewriteTextWithAI(textToComplete, "Complete this text naturally and meaningfully");
        setDraftText(newText);
        if (elementRef.current) elementRef.current.innerText = newText;
        setIsEditing(true);
    } catch (e) {
        alert("AI could not auto-complete text at this moment.");
    } finally {
        setIsAutoCompleting(false);
    }
  };

  // Only show tools if Admin
  if (!isAdmin) {
      // Cast Tag to any to avoid complex union type resolution issues in polymorphic components
      const Component = Tag as any;
      return <Component className={className}>{currentText}</Component>;
  }

  // Cast Tag to any to avoid complex union type resolution issues and stricter event handler types
  const Component = Tag as any;

  return (
    <div 
        className={`relative inline-block group/smart-text min-w-[20px] min-h-[20px] z-[100] overflow-visible ${multiline ? 'w-full' : ''}`}
        onMouseEnter={() => setShowToolbar(true)}
        onMouseLeave={() => !isEditing && setShowToolbar(false)}
    >
      {/* The Editable Element */}
      <Component
        ref={elementRef}
        contentEditable
        suppressContentEditableWarning
        className={`outline-none transition-all duration-200 ${className} ${isEditing ? 'bg-brand-accent/5 ring-2 ring-brand-accent/50 rounded px-1' : ''}`}
        onFocus={() => {
            setIsEditing(true);
            setShowToolbar(true);
        }}
        onBlur={(e: React.FocusEvent<HTMLElement>) => {
            setDraftText(e.currentTarget.innerText);
            // Don't auto-close editing on blur immediately to allow clicking toolbar buttons
            setTimeout(() => {
               // We handle close via the buttons mostly
            }, 200);
        }}
        onInput={(e: React.FormEvent<HTMLElement>) => {
            // Update draft text on input to keep it in sync
            const newText = e.currentTarget.innerText;
            setDraftText(newText);
        }}
        onPaste={(e: React.ClipboardEvent<HTMLElement>) => {
            // Allow default paste behavior
            e.stopPropagation();
            // Update after paste completes
            setTimeout(() => {
                const newText = elementRef.current?.innerText || '';
                setDraftText(newText);
            }, 0);
        }}
        onCopy={(e: React.ClipboardEvent<HTMLElement>) => {
            // Allow default copy behavior
            e.stopPropagation();
        }}
        onCut={(e: React.ClipboardEvent<HTMLElement>) => {
            // Allow default cut behavior
            e.stopPropagation();
            // Update after cut completes
            setTimeout(() => {
                const newText = elementRef.current?.innerText || '';
                setDraftText(newText);
            }, 0);
        }}
        dangerouslySetInnerHTML={{ __html: draftText }}
      />

      {/* Admin Toolbar */}
      {showToolbar && (
        <div className="absolute top-full left-0 mt-2 z-[9999] flex items-center gap-1 bg-brand-dark text-white p-1.5 rounded-lg shadow-xl animate-[fadeIn_0.2s_ease-out]">
            <button 
                onClick={handleExecuteSave}
                className="p-1.5 hover:bg-green-500 rounded text-green-400 hover:text-white transition-colors"
                title="Execute (Save)"
            >
                <Save size={14} />
            </button>
            <button 
                onClick={handleAIReplace}
                className="p-1.5 hover:bg-brand-accent rounded text-brand-accent hover:text-white transition-colors"
                title="Replace with AI"
                disabled={isLoadingAI}
            >
                {isLoadingAI ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            </button>
            <button 
                onClick={handleAutoComplete}
                className="p-1.5 hover:bg-purple-500 rounded text-purple-400 hover:text-white transition-colors"
                title="Auto-complete with AI"
                disabled={isAutoCompleting}
            >
                {isAutoCompleting ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
            </button>
             <button 
                onClick={handleReset}
                className="p-1.5 hover:bg-red-500 rounded text-red-400 hover:text-white transition-colors"
                title="Reset / Delete Changes"
            >
                <RotateCcw size={14} />
            </button>
        </div>
      )}
    </div>
  );
};

export default SmartText;