import React, { useState } from 'react';
import { validateApiKey } from '../services/geminiService';
import { Key, Lock, CheckCircle2, AlertCircle, Loader2, ExternalLink } from 'lucide-react';

interface Props {
  onSave: () => void;
  onClose?: () => void; // Optional if used as a settings modal
  forced?: boolean; // If true, cannot be closed without saving
}

const ApiKeyModal: React.FC<Props> = ({ onSave, onClose, forced = false }) => {
  const [key, setKey] = useState(localStorage.getItem("gemini_api_key") || "");
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!key.trim()) {
      setError("Please enter an API Key.");
      return;
    }
    
    setIsValidating(true);
    setError(null);

    // Auto-clean: remove accidentally pasted quotes or extra spaces
    const cleanKey = key.trim().replace(/^["']|["']$/g, '');
    
    const result = await validateApiKey(cleanKey);
    
    if (result.isValid) {
      localStorage.setItem("gemini_api_key", cleanKey);
      setIsValidating(false);
      onSave();
    } else {
      // Show the specific error from the service (e.g. Quota Exceeded)
      setError(result.error || "Invalid API Key. Please check and try again.");
      setIsValidating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-brand-50/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-brand-900 border border-brand-500 rounded-xl shadow-2xl max-w-md w-full p-8 animate-fade-in relative">
        
        {!forced && onClose && (
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-brand-400 hover:text-brand-100"
          >
            ✕
          </button>
        )}

        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 bg-accent/10 rounded-full flex items-center justify-center mb-4">
            <Key className="w-8 h-8 text-accent" />
          </div>
          <h2 className="text-2xl font-bold text-brand-50">Enter Your API Key</h2>
          <p className="text-brand-300 text-sm mt-2">
            To generate unlimited best-sellers, you need your own Google Gemini API Key. It's free for personal use.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-brand-400 uppercase tracking-wider mb-2">
              Gemini API Key
            </label>
            <div className="relative">
              <input
                type="password"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full bg-brand-800 border border-brand-500 text-brand-50 p-3 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none pr-10 font-mono text-sm"
              />
              <Lock className="absolute right-3 top-3.5 w-4 h-4 text-brand-400" />
            </div>
            {error && (
              <div className="flex items-start gap-2 text-red-600 text-xs mt-3 bg-red-50 p-2 rounded border border-red-200 animate-pulse">
                <AlertCircle size={14} className="flex-shrink-0 mt-0.5" /> 
                <span>{error}</span>
              </div>
            )}
          </div>

          <a 
            href="https://aistudio.google.com/app/apikey" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 text-accent text-xs hover:underline"
          >
            Get a free API Key here <ExternalLink size={10} />
          </a>

          <button
            onClick={handleSave}
            disabled={isValidating || !key}
            className="w-full bg-accent hover:bg-accent-hover text-white font-bold py-3 rounded-lg shadow-lg transform active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isValidating ? (
              <>
                <Loader2 className="animate-spin" size={18} /> Validating...
              </>
            ) : (
              <>
                <CheckCircle2 size={18} /> Save & Continue
              </>
            )}
          </button>
          
          <p className="text-[10px] text-brand-400 text-center leading-tight">
            Your key is stored locally in your browser (localStorage). <br/>
            We do not send it to any server other than Google's API.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;