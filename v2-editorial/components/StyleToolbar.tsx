
import React from 'react';
import { StylePreferences } from '../types';
import { Type, AlignLeft, AlignJustify, Minus, Plus, X } from 'lucide-react';

interface Props {
  preferences: StylePreferences;
  onUpdate: (prefs: StylePreferences) => void;
  isOpen: boolean;
  onClose: () => void;
}

const StyleToolbar: React.FC<Props> = ({ preferences, onUpdate, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 bg-brand-900 border border-brand-700 shadow-2xl rounded-xl p-4 w-72 animate-fade-in">
      <div className="flex justify-between items-center mb-4 border-b border-brand-800 pb-2">
        <h3 className="text-sm font-bold text-brand-200 uppercase tracking-wider flex items-center gap-2">
          <Type size={14} className="text-accent" /> Typesetting
        </h3>
        <button onClick={onClose} className="text-brand-500 hover:text-white"><X size={14} /></button>
      </div>

      <div className="space-y-4">
        {/* Font Family */}
        <div>
          <label className="text-xs text-brand-500 mb-2 block">Typeface</label>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onUpdate({ ...preferences, fontFamily: 'serif' })}
              className={`p-2 text-xs rounded border ${preferences.fontFamily === 'serif' ? 'bg-accent text-white border-accent' : 'bg-brand-800 text-brand-300 border-brand-700'}`}
              style={{ fontFamily: 'Merriweather, serif' }}
            >
              Serif
            </button>
            <button
              onClick={() => onUpdate({ ...preferences, fontFamily: 'sans' })}
              className={`p-2 text-xs rounded border ${preferences.fontFamily === 'sans' ? 'bg-accent text-white border-accent' : 'bg-brand-800 text-brand-300 border-brand-700'}`}
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              Sans
            </button>
            <button
              onClick={() => onUpdate({ ...preferences, fontFamily: 'mono' })}
              className={`p-2 text-xs rounded border ${preferences.fontFamily === 'mono' ? 'bg-accent text-white border-accent' : 'bg-brand-800 text-brand-300 border-brand-700'}`}
              style={{ fontFamily: 'monospace' }}
            >
              Mono
            </button>
          </div>
        </div>

        {/* Font Size */}
        <div>
          <label className="text-xs text-brand-500 mb-2 block">Font Size ({preferences.fontSize}px)</label>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => onUpdate({ ...preferences, fontSize: Math.max(12, preferences.fontSize - 1) })}
              className="p-1 bg-brand-800 rounded hover:bg-brand-700 text-brand-300"
            >
              <Minus size={14} />
            </button>
            <input 
              type="range" 
              min="12" 
              max="24" 
              value={preferences.fontSize} 
              onChange={(e) => onUpdate({ ...preferences, fontSize: Number(e.target.value) })}
              className="flex-1 accent-accent h-1 bg-brand-800 rounded-lg appearance-none cursor-pointer"
            />
            <button 
              onClick={() => onUpdate({ ...preferences, fontSize: Math.min(24, preferences.fontSize + 1) })}
              className="p-1 bg-brand-800 rounded hover:bg-brand-700 text-brand-300"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>

        {/* Alignment */}
        <div>
          <label className="text-xs text-brand-500 mb-2 block">Alignment</label>
          <div className="flex gap-2">
            <button
              onClick={() => onUpdate({ ...preferences, alignment: 'left' })}
              className={`flex-1 p-2 rounded border flex justify-center ${preferences.alignment === 'left' ? 'bg-accent text-white border-accent' : 'bg-brand-800 text-brand-300 border-brand-700'}`}
            >
              <AlignLeft size={16} />
            </button>
            <button
              onClick={() => onUpdate({ ...preferences, alignment: 'justify' })}
              className={`flex-1 p-2 rounded border flex justify-center ${preferences.alignment === 'justify' ? 'bg-accent text-white border-accent' : 'bg-brand-800 text-brand-300 border-brand-700'}`}
            >
              <AlignJustify size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StyleToolbar;
