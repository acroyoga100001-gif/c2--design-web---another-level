'use client';

import React, { useEffect, useState, useImperativeHandle, forwardRef, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { generateWebImage, getCachedWebImage, GenImageResult } from '../utils/imageGenerator';
import { Sparkles, Image as ImageIcon, RefreshCw, X, Check, Wand2, Edit3, Lock, Unlock, Download, Upload } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { makeImageSlotKey } from '../utils/imageSlotKey';
import { registerImageSlot } from '../utils/imageSlotRegistry';
import { getLockedImage, persistLockedImage } from '../utils/lockedImages';
import AdminImageToolbar, { AdminImageState } from './AdminImageToolbar';

export interface AIWebImageHandle {
  openEditor: () => void;
  openUpload: () => void;
  downloadImage: () => void;
  generateWithAI: () => void;
  persistAndLock: () => Promise<void>;
  toggleLock: () => void;
}

interface AIWebImageProps {
  type: string;
  description: string;
  className?: string;
  alt?: string;
  style?: React.CSSProperties;
  onImageLoad?: (base64: string) => void;
  hideDefaultButton?: boolean;
  onAdminStateChange?: (state: AdminImageState) => void;
}

const AIWebImage = forwardRef<AIWebImageHandle, AIWebImageProps>(({ type, description: initialDescription, className, alt, style, onImageLoad, hideDefaultButton, onAdminStateChange }, ref) => {
  const { isAdmin } = useAppContext();
  const slotKey = makeImageSlotKey(type, initialDescription);

  const [imageResult, setImageResult] = useState<GenImageResult | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState(initialDescription);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedPrompt, setEditedPrompt] = useState(initialDescription);
  const [isLocked, setIsLocked] = useState(true);
  const [isDirty, setIsDirty] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showUploadDecision, setShowUploadDecision] = useState(false);
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [referenceImage, setReferenceImage] = useState<string | undefined>(undefined);
  const manualOverrideRef = useRef(false);
  const shouldGenerateRef = useRef(false);
  const imageResultRef = useRef<GenImageResult | null>(null);
  const isDirtyRef = useRef(false);
  const currentPromptRef = useRef(initialDescription);

  useEffect(() => { imageResultRef.current = imageResult; }, [imageResult]);
  useEffect(() => { isDirtyRef.current = isDirty; }, [isDirty]);
  useEffect(() => { currentPromptRef.current = currentPrompt; }, [currentPrompt]);

  const persistAndLock = useCallback(async () => {
    const current = imageResultRef.current;
    if (!current?.url) {
      setIsLocked(true);
      setIsDirty(false);
      return;
    }
    setSaving(true);
    try {
      const saved = await persistLockedImage(slotKey, current, type);
      setImageResult({ ...current, url: saved.url, prompt: saved.prompt, timestamp: saved.timestamp });
      setIsLocked(true);
      setIsDirty(false);
    } finally {
      setSaving(false);
    }
  }, [slotKey, type]);

  useEffect(() => {
    return registerImageSlot({
      key: slotKey,
      isDirty: () => isDirtyRef.current,
      persistAndLock,
    });
  }, [slotKey, persistAndLock]);

  const handleDownload = async () => {
    const url = imageResultRef.current?.url;
    if (!url) return;
    const filename = `another-level-${type.toLowerCase()}-${Date.now()}.png`;
    try {
      if (url.startsWith('data:')) {
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return;
      }
      const response = await fetch(url);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      console.error('Download failed, opening image in a new tab', err);
      window.open(url, '_blank');
    }
  };

  const generateWithAI = () => {
    if (isLocked) return;
    manualOverrideRef.current = false;
    shouldGenerateRef.current = true;
    setError(false);
    setVersion((v) => v + 1);
  };

  useImperativeHandle(ref, () => ({
    openEditor: () => {
      if (isLocked) return;
      setEditedPrompt(currentPrompt);
      setIsEditing(true);
    },
    openUpload: () => {
      if (isLocked) return;
      fileInputRef.current?.click();
    },
    downloadImage: () => { void handleDownload(); },
    generateWithAI,
    persistAndLock,
  }));

  const handleCloseModal = () => setIsEditing(false);

  const handleConfirmRegenerate = () => {
    if (isLocked) return;
    manualOverrideRef.current = false;
    shouldGenerateRef.current = true;
    setCurrentPrompt(editedPrompt);
    setReferenceImage(undefined);
    setVersion((v) => v + 1);
    setIsEditing(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isLocked) return;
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
    e.target.value = '';
  };

  const handleUseOriginal = () => {
    if (uploadedBase64) {
      manualOverrideRef.current = true;
      const manualResult: GenImageResult = {
        url: uploadedBase64,
        prompt: 'User Uploaded Image',
        timestamp: Date.now(),
      };
      setImageResult(manualResult);
      setIsDirty(true);
      if (onImageLoad) onImageLoad(uploadedBase64);
      setLoading(false);
      setShowUploadDecision(false);
      setUploadedBase64(null);
    }
  };

  const handleAiRestyle = () => {
    if (uploadedBase64) {
      manualOverrideRef.current = false;
      shouldGenerateRef.current = true;
      setReferenceImage(uploadedBase64);
      setVersion((v) => v + 1);
      setShowUploadDecision(false);
      setUploadedBase64(null);
    }
  };

  const handleToggleLock = async () => {
    if (isLocked) {
      setIsLocked(false);
      return;
    }
    try {
      await persistAndLock();
    } catch (err) {
      console.error(err);
      alert('No se pudo guardar la imagen en el servidor. Inténtalo de nuevo.');
    }
  };

  useEffect(() => {
    let isMounted = true;

    const loadOrGenerate = async () => {
      try {
        if (!shouldGenerateRef.current) {
          setLoading(true);
          const locked = await getLockedImage(slotKey);
          if (!isMounted) return;
          if (locked?.url) {
            const result: GenImageResult = {
              url: locked.url,
              prompt: locked.prompt || initialDescription,
              timestamp: locked.timestamp,
            };
            setImageResult(result);
            setCurrentPrompt(result.prompt);
            setIsLocked(true);
            setIsDirty(false);
            setLoading(false);
            if (onImageLoad) onImageLoad(result.url);
            return;
          }

          const cached = await getCachedWebImage(type, currentPromptRef.current);
          if (!isMounted) return;
          if (cached?.url) {
            setImageResult(cached);
            setIsLocked(true);
            setIsDirty(true);
            setLoading(false);
            if (onImageLoad) onImageLoad(cached.url);
            return;
          }

          setLoading(false);
          return;
        }

        setLoading(true);
        const forceRegenerate = version > 0;
        const result = await generateWebImage(type, currentPromptRef.current, forceRegenerate, referenceImage);

        if (isMounted) {
          if (!manualOverrideRef.current) {
            setImageResult(result);
            setIsDirty(true);
            setLoading(false);
            if (onImageLoad) onImageLoad(result.url);
          } else {
            setLoading(false);
          }
        }
      } catch (err) {
        console.error(err);
        if (isMounted && !manualOverrideRef.current) {
          setError(true);
          setLoading(false);
        }
      } finally {
        shouldGenerateRef.current = false;
      }
    };

    loadOrGenerate();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, version, referenceImage, slotKey]);

  const wrapperClass = className?.replace('object-cover', '') || '';
  const toolbarOffset = type === 'HERO' ? 'top-28' : 'top-4';
  const actionsDisabled = isLocked || loading || saving;
  const controlBtn = 'p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed';

  const toolbar = isAdmin ? (
    <div className={`absolute ${toolbarOffset} right-4 z-50 flex flex-col gap-2 animate-[fadeIn_0.5s_ease-out]`}>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); void handleToggleLock(); }}
        className={controlBtn}
        title={isLocked ? 'Abrir candado para editar' : 'Cerrar candado y guardar en el servidor'}
      >
        {isLocked ? <Lock size={16} /> : <Unlock size={16} />}
      </button>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); generateWithAI(); }}
        className={controlBtn}
        disabled={actionsDisabled}
        title={isLocked ? 'Abre el candado para generar con AI' : 'Generar imagen con AI'}
      >
        <Sparkles size={16} />
      </button>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); if (!actionsDisabled) { setEditedPrompt(currentPrompt); setIsEditing(true); } }}
        className={controlBtn}
        disabled={actionsDisabled}
        title={isLocked ? 'Abre el candado para editar' : 'Editar descripción'}
      >
        <Edit3 size={16} />
      </button>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); if (!actionsDisabled) fileInputRef.current?.click(); }}
        className={controlBtn}
        disabled={actionsDisabled}
        title={isLocked ? 'Abre el candado para subir imagen' : 'Subir imagen'}
      >
        <Upload size={16} />
      </button>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); void handleDownload(); }}
        className={controlBtn}
        disabled={!imageResult?.url || saving}
        title="Guardar imagen en el ordenador"
      >
        <Download size={16} />
      </button>
    </div>
  ) : null;

  if (loading && !imageResult) {
    return (
      <div className={`relative flex items-center justify-center bg-white/5 animate-pulse border border-white/10 ${className}`} style={style}>
        {toolbar}
        <div className="text-center">
          <Sparkles className="w-8 h-8 text-brand-accent/50 animate-spin mb-2 mx-auto" />
          <span className="text-xs text-white/30 font-heading tracking-widest uppercase">
            Loading image...
          </span>
        </div>
      </div>
    );
  }

  if ((error || !imageResult) && !loading) {
    return (
      <div className={`relative flex items-center justify-center bg-black/10 border border-white/10 ${className}`} style={style}>
        {toolbar}
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
        <div className="flex flex-col items-center px-4 text-center">
          <ImageIcon className="w-8 h-8 text-white/30 mb-2" />
          <span className="text-xs text-white/50 font-heading tracking-widest uppercase">
            {isAdmin ? (isLocked ? 'Unlock to generate or upload' : 'Generate with AI or upload') : 'Image not available'}
          </span>
          {error && isAdmin && !isLocked && (
            <button
              onClick={() => generateWithAI()}
              className="mt-2 text-xs text-brand-accent hover:underline flex items-center gap-1"
            >
              <RefreshCw size={12} /> Retry
            </button>
          )}
        </div>
        {isEditing && createPortal(
          <EditorModal
            editedPrompt={editedPrompt}
            setEditedPrompt={setEditedPrompt}
            loading={loading}
            onClose={handleCloseModal}
            onConfirm={handleConfirmRegenerate}
          />,
          document.body
        )}
      </div>
    );
  }

  return (
    <div className={`relative group/ai-image ${wrapperClass}`} style={style}>
      {toolbar}
      {saving && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <span className="text-white text-xs font-heading uppercase tracking-widest">Saving...</span>
        </div>
      )}
      <img
        src={imageResult!.url}
        alt={alt || currentPrompt}
        className={`w-full h-full object-cover animate-[fadeIn_0.5s_ease-out] ${loading ? 'blur-sm grayscale opacity-50' : ''}`}
      />

      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/40 backdrop-blur-sm pointer-events-none">
          <Sparkles className="w-8 h-8 text-brand-accent animate-spin" />
        </div>
      )}

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={handleFileChange}
      />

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
            </div>
          </div>
        </div>,
        document.body
      )}

      {isEditing && createPortal(
        <EditorModal
          editedPrompt={editedPrompt}
          setEditedPrompt={setEditedPrompt}
          loading={loading}
          onClose={handleCloseModal}
          onConfirm={handleConfirmRegenerate}
        />,
        document.body
      )}
    </div>
  );
});

function EditorModal({
  editedPrompt,
  setEditedPrompt,
  loading,
  onClose,
  onConfirm,
}: {
  editedPrompt: string;
  setEditedPrompt: (value: string) => void;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-[fadeIn_0.2s_ease-out] pointer-events-auto">
      <div
        className="bg-[#1a1a2e] border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-white/5 p-4 border-b border-white/10 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="text-brand-accent w-5 h-5" />
            <h3 className="text-white font-heading font-bold text-sm tracking-wide">AI ART DIRECTOR</h3>
          </div>
          <button onClick={onClose} className="text-white/50 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>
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
          </div>
        </div>
        <div className="bg-white/5 p-4 border-t border-white/10 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-white/60 hover:bg-white/5 transition-colors">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2 rounded-lg text-sm bg-brand-accent hover:bg-brand-accent/90 text-white font-bold shadow-lg flex items-center gap-2 transition-transform active:scale-95"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Generate New Version
          </button>
        </div>
      </div>
    </div>
  );
}

AIWebImage.displayName = 'AIWebImage';

export default AIWebImage;
