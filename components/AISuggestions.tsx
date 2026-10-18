'use client';

import React, { useState } from 'react';
import { Sparkles, Loader2, Check } from 'lucide-react';
import toast from 'react-hot-toast';

interface AISuggestionsProps {
  currentText: string;
  onSelect: (suggestion: string) => void;
  context?: string;
  className?: string;
}

export default function AISuggestions({ 
  currentText, 
  onSelect, 
  context,
  className = '' 
}: AISuggestionsProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const generateSuggestions = async () => {
    if (!currentText.trim()) {
      toast.error('Please enter some text first');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/text/suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentText,
          context,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to generate suggestions');
      }

      const data = await response.json();
      setSuggestions(data.suggestions || []);
    } catch (error: any) {
      console.error('Error generating suggestions:', error);
      toast.error(error.message || 'Failed to generate suggestions');
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (suggestion: string, index: number) => {
    setSelectedIndex(index);
    onSelect(suggestion);
    toast.success('Suggestion applied');
  };

  if (suggestions.length === 0 && !loading) {
    return (
      <button
        onClick={generateSuggestions}
        className={`flex items-center gap-2 px-4 py-2 bg-brand-accent/10 hover:bg-brand-accent/20 text-brand-accent rounded-lg transition-colors font-medium ${className}`}
      >
        <Sparkles size={16} />
        <span>Get AI Suggestions</span>
      </button>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {loading ? (
        <div className="flex items-center gap-2 text-brand-gray">
          <Loader2 size={16} className="animate-spin" />
          <span>Generating suggestions...</span>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2 text-sm text-brand-gray mb-2">
            <Sparkles size={14} />
            <span>AI Suggestions:</span>
          </div>
          <div className="space-y-2">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSelect(suggestion, index)}
                className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                  selectedIndex === index
                    ? 'border-brand-accent bg-brand-accent/5'
                    : 'border-brand-teal/20 hover:border-brand-accent/50 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm text-brand-dark flex-1">{suggestion}</p>
                  {selectedIndex === index && (
                    <Check size={16} className="text-brand-accent flex-shrink-0" />
                  )}
                </div>
              </button>
            ))}
          </div>
          <button
            onClick={generateSuggestions}
            className="text-xs text-brand-gray hover:text-brand-accent transition-colors"
          >
            Generate new suggestions
          </button>
        </>
      )}
    </div>
  );
}







