'use client';

import React, { useEffect, useState, useImperativeHandle, forwardRef, useRef } from 'react';
import { createPortal } from 'react-dom';
import { generateWebImage, GenImageResult } from '../utils/imageGenerator';
import { Sparkles, Image as ImageIcon, RefreshCw, X, Check, Wand2 } from 'lucide-react';

export interface AIWebImageHandle {
  openEditor: () => void;
  openUpload: () => void;
  downloadImage: () => void;
}

interface AIWebImageProps {
  type: string;
  description: string;
  className?: string;
  alt?: string;
  style?: React.CSSProperties;
  onImageLoad?: (base64: string) => void;
  hideDefaultButton?: boolean;
}

const AIWebImage = forwardRef<AIWebImageHandle, AIWebImageProps>(({ type, description: initialDescription, className, alt, style, onImageLoad, hideDefaultButton }, ref) => {
  // Data State
  const [imageResult, setImageResult] = useState<GenImageResult | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState(initialDescription);
  
  // UI State
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedPrompt, setEditedPrompt] = useState(initialDescription);
  
  // Upload State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showUploadDecision, setShowUploadDecision] = useState(false);
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  
  // Version state to trigger re-generation
  const [version, setVersion] = useState(0);
  const [referenceImage, setReferenceImage] = useState<string | undefined>(undefined);

  // Refs for race condition handling
  const manualOverrideRef = useRef(false);

  // --- ACTIONS ---
  const handleDownload = () => {
      if (!imageResult?.url) return;
      const link = document.createElement('a');
      link.href = imageResult.url;
      link.download = `another-level-${type.toLowerCase()}-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  // Expose methods to parent
  useImperativeHandle(ref, () => ({
    openEditor: () => {
        setEditedPrompt(currentPrompt);
        setIsEditing(true);
    },
    openUpload: () => {
        fileInputRef.current?.click();
    },
    downloadImage: handleDownload
  }));

  const handleCloseModal = () => {
      setIsEditing(false);
  };

  const handleConfirmRegenerate = () => {
      manualOverrideRef.current = false;
      setCurrentPrompt(editedPrompt);
      setReferenceImage(undefined); // Clear ref image if typing text
      setVersion(v => v + 1); 
      setIsEditing(false);
  };

  // --- UPLOAD HANDLERS ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              const base64 = reader.result as string;
              setUploadedBase64(base64);
              setShowUploadDecision(true);
          };
          reader.readAsDataURL(file);
      }
      // Reset input value to allow selecting same file again
      e.target.value = '';
  };

  const handleUseOriginal = () => {
      if (uploadedBase64) {
          manualOverrideRef.current = true; // Flag to ignore pending async results
          const manualResult: GenImageResult = {
              url: uploadedBase64,
              prompt: "User Uploaded Image",
              timestamp: Date.now()
          };
          setImageResult(manualResult);
          if (onImageLoad) onImageLoad(uploadedBase64);
          setLoading(false);
          setShowUploadDecision(false);
          setUploadedBase64(null);
      }
  };

  const handleAiRestyle = () => {
      if (uploadedBase64) {
          manualOverrideRef.current = false;
          setReferenceImage(uploadedBase64);
          setVersion(v => v + 1); // Trigger generation with ref image
          setShowUploadDecision(false);
          setUploadedBase64(null);
      }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchImage = async () => {
      try {
        setLoading(true);
        // If version > 0, we force regeneration (bypass cache)
        const forceRegenerate = version > 0;
        
        // Pass referenceImage if it exists (for AI Restyle flow)
        const result = await generateWebImage(type, currentPrompt, forceRegenerate, referenceImage);
        
        if (isMounted) {
            // Check if user has manually overridden while we were fetching
            if (!manualOverrideRef.current) {
                setImageResult(result);
                setLoading(false);
                if (onImageLoad) {
                    onImageLoad(result.url);
                }
            } else {
                 // Even if manually overridden, we might want to stop loading if it was somehow true
                 setLoading(false);
            }
        }
      } catch (err) {
        console.error(err);
        if (isMounted && !manualOverrideRef.current) {
            setError(true);
            setLoading(false);
        }
      }
    };

    fetchImage();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, currentPrompt, version, referenceImage]); // Removed onImageLoad to prevent infinite loops

  const wrapperClass = className?.replace('object-cover', '') || '';

  // --- Render: Loading State ---
  if (loading && !imageResult) {
    return (
      <div className={`flex items-center justify-center bg-white/5 animate-pulse border border-white/10 ${className}`} style={style}>
        <div className="text-center">
            <Sparkles className="w-8 h-8 text-brand-accent/50 animate-spin mb-2 mx-auto" />
            <span className="text-xs text-white/30 font-heading tracking-widest uppercase">
                Creating Art...
            </span>
        </div>
      </div>
    );
  }

  // --- Render: Error State ---
  if (error || !imageResult) {
    return (
        <div className={`flex items-center justify-center bg-red-500/10 border border-red-500/20 ${className}`} style={style}>
            <div className="flex flex-col items-center">
                <ImageIcon className="w-8 h-8 text-white/20 mb-2" />
                <button 
                    onClick={() => setVersion(v => v + 1)}
                    className="text-xs text-brand-accent hover:underline flex items-center gap-1"
                >
                    <RefreshCw size={12} /> Retry
                </button>
            </div>
        </div>
    );
  }

  // --- Render: Success State ---
  return (
    <div className={`relative group/ai-image ${wrapperClass}`} style={style}>
        {/* The Image */}
        {/* Usamos img normal para data URLs ya que next/image tiene limitaciones con base64 */}
        <img 
            src={imageResult.url} 
            alt={alt || currentPrompt} 
            className={`w-full h-full object-cover animate-[fadeIn_0.5s_ease-out] ${loading ? 'blur-sm grayscale opacity-50' : ''}`}
        />
        
        {/* Loading Overlay (When regenerating) */}
        {loading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/40 backdrop-blur-sm pointer-events-none">
                 <Sparkles className="w-8 h-8 text-brand-accent animate-spin" />
            </div>
        )}

        {/* Hidden File Input */}
        <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleFileChange}
        />

        {/* --- UPLOAD DECISION MODAL --- */}
        {showUploadDecision && createPortal(
            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-[fadeIn_0.2s_ease-out] pointer-events-auto">
                 <div className="bg-[#1a1a2e] border border-white/10 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative" onClick={(e) => e.stopPropagation()}>
                    <div className="bg-white/5 p-4 border-b border-white/10 flex justify-between items-center">
                        <h3 className="text-white font-heading font-bold text-sm tracking-wide">IMAGE UPLOADED</h3>
                        <button onClick={() => setShowUploadDecision(false)} className="text-white/50 hover:text-white transition-colors"><X size={20}/></button>
                    </div>
                    <div className="p-6">
                        <div className="w-full h-40 bg-black/40 rounded-lg mb-6 overflow-hidden border border-white/10">
                            {uploadedBase64 && <img src={uploadedBase64} alt="Preview" className="w-full h-full object-contain" />}
                        </div>
                        <p className="text-white/80 text-sm mb-6 text-center">
                            How would you like to use this image?
                        </p>
                        <div className="grid grid-cols-1 gap-3">
                            <button 
                                onClick={handleUseOriginal}
                                className="w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg flex items-center justify-center gap-2 text-white/90 font-bold transition-all"
                            >
                                <Check size={18} className="text-green-400" />
                                1. Implement Original
                            </button>
                            <button 
                                onClick={handleAiRestyle}
                                className="w-full py-3 px-4 bg-brand-accent hover:bg-brand-accent/90 border border-brand-accent rounded-lg flex items-center justify-center gap-2 text-white font-bold shadow-lg transition-all"
                            >
                                <Wand2 size={18} />
                                2. Restyle with AI
                            </button>
                        </div>
                        <p className="text-[10px] text-white/40 mt-4 text-center leading-relaxed">
                            Option 2 will use your image as a reference and automatically apply the site's signature style: <br/> Silhouette style, Atmospheric mood, Teal and purple color palette, Ethereal lighting, Soft focus, Editorial composition.
                        </p>
                    </div>
                 </div>
            </div>,
            document.body
        )}

        {/* --- ART DIRECTOR MODAL --- */}
        {isEditing && createPortal(
            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-[fadeIn_0.2s_ease-out] pointer-events-auto">
                <div 
                    className="bg-[#1a1a2e] border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col relative"
                    onClick={(e) => e.stopPropagation()} 
                >
                    {/* Header */}
                    <div className="bg-white/5 p-4 border-b border-white/10 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                             <Sparkles className="text-brand-accent w-5 h-5" />
                             <h3 className="text-white font-heading font-bold text-sm tracking-wide">AI ART DIRECTOR</h3>
                        </div>
                        <button onClick={handleCloseModal} className="text-white/50 hover:text-white transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="p-6">
                         <div className="mb-4">
                             <label className="text-xs text-brand-accent uppercase font-bold tracking-wider mb-2 block">
                                 Modify Scene Description
                             </label>
                             <textarea 
                                className="w-full h-32 bg-black/40 border border-white/10 rounded-lg p-3 text-white/90 text-sm focus:outline-none focus:border-brand-accent/50 transition-colors resize-none"
                                value={editedPrompt}
                                onChange={(e) => setEditedPrompt(e.target.value)}
                                placeholder="Describe exactly what you want to see..."
                             />
                             <p className="text-xs text-white/30 mt-2">
                                 The AI will automatically apply the site's signature style characteristics: Silhouette style, Atmospheric mood, Teal and purple color palette, Ethereal lighting, Soft focus, Editorial composition.
                             </p>
                         </div>
                    </div>

                    {/* Footer */}
                    <div className="bg-white/5 p-4 border-t border-white/10 flex justify-end gap-3">
                         <button 
                            onClick={handleCloseModal}
                            className="px-4 py-2 rounded-lg text-sm text-white/60 hover:bg-white/5 transition-colors"
                         >
                            Cancel
                         </button>
                         <button 
                            onClick={handleConfirmRegenerate}
                            className="px-5 py-2 rounded-lg text-sm bg-brand-accent hover:bg-brand-accent/90 text-white font-bold shadow-lg flex items-center gap-2 transition-transform active:scale-95"
                         >
                            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                            Generate New Version
                         </button>
                    </div>
                </div>
            </div>,
            document.body
        )}
    </div>
  );
});

AIWebImage.displayName = "AIWebImage";

export default AIWebImage;