'use client';

import React, { RefObject } from 'react';
import { Lock, Unlock, Sparkles, Edit3, Upload, Download } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export type AdminImageHandle = {
  openEditor: () => void;
  openUpload: () => void;
  downloadImage: () => void;
  generateWithAI: () => void;
  toggleLock: () => void;
};

export type AdminImageState = {
  locked: boolean;
  hasImage: boolean;
  loading: boolean;
};

interface AdminImageToolbarProps {
  imageRef?: RefObject<AdminImageHandle | null>;
  locked: boolean;
  hasImage: boolean;
  loading?: boolean;
  direction?: 'row' | 'col';
  iconSize?: number;
  className?: string;
  onToggleLock?: () => void;
  onGenerate?: () => void;
  onEdit?: () => void;
  onUpload?: () => void;
  onDownload?: () => void;
}

const AdminImageToolbar: React.FC<AdminImageToolbarProps> = ({
  imageRef,
  locked,
  hasImage,
  loading = false,
  direction = 'row',
  iconSize = 16,
  className = '',
  onToggleLock,
  onGenerate,
  onEdit,
  onUpload,
  onDownload,
}) => {
  const { isAdmin } = useAppContext();
  if (!isAdmin) return null;

  const actionsDisabled = locked || loading;
  const btn =
    'p-2.5 bg-white hover:bg-gray-100 text-brand-dark rounded-full shadow-lg border border-gray-200 transition-all hover:scale-105 disabled:opacity-40 disabled:hover:scale-100 disabled:cursor-not-allowed';

  const run = (fn?: () => void, fallback?: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation();
    if (fn) fn();
    else fallback?.();
  };

  return (
    <div className={`z-50 flex ${direction === 'col' ? 'flex-col' : 'flex-row'} gap-2 animate-[fadeIn_0.5s_ease-out] ${className}`}>
      <button
        type="button"
        onClick={run(onToggleLock, () => { void imageRef?.current?.toggleLock(); })}
        className={btn}
        title={locked ? 'Abrir candado para editar' : 'Cerrar candado y guardar en el servidor'}
      >
        {locked ? <Lock size={iconSize} /> : <Unlock size={iconSize} />}
      </button>
      <button
        type="button"
        onClick={run(onGenerate, () => imageRef?.current?.generateWithAI())}
        className={btn}
        disabled={actionsDisabled}
        title={locked ? 'Abre el candado para generar con AI' : 'Generar imagen con AI'}
      >
        <Sparkles size={iconSize} />
      </button>
      <button
        type="button"
        onClick={run(onEdit, () => imageRef?.current?.openEditor())}
        className={btn}
        disabled={actionsDisabled}
        title={locked ? 'Abre el candado para editar' : 'Edit Image'}
      >
        <Edit3 size={iconSize} />
      </button>
      <button
        type="button"
        onClick={run(onUpload, () => imageRef?.current?.openUpload())}
        className={btn}
        disabled={actionsDisabled}
        title={locked ? 'Abre el candado para subir imagen' : 'Upload Image'}
      >
        <Upload size={iconSize} />
      </button>
      <button
        type="button"
        onClick={run(onDownload, () => imageRef?.current?.downloadImage())}
        className={btn}
        disabled={!hasImage || loading}
        title="Download Image"
      >
        <Download size={iconSize} />
      </button>
    </div>
  );
};

export default AdminImageToolbar;
