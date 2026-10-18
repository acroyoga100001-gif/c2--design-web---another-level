'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface BookEditorState {
  currentStep: number;
  maxStepReached: number;
  visualStepIndex: number;
  canGoBack: boolean;
  canGoForward: boolean;
  onStepNavigation: (direction: 'BACK' | 'FORWARD' | number) => void;
  onRestart: () => void;
  uiLanguage: 'en' | 'es';
  onToggleLanguage: () => void;
  translations: any;
}

interface BookEditorContextType {
  state: BookEditorState | null;
  setState: (state: BookEditorState) => void;
}

const BookEditorContext = createContext<BookEditorContextType | null>(null);

export const useBookEditor = () => {
  const context = useContext(BookEditorContext);
  return context?.state || null;
};

export const useSetBookEditor = () => {
  const context = useContext(BookEditorContext);
  return context?.setState || (() => {});
};

interface BookEditorProviderProps {
  children: ReactNode;
}

export const BookEditorProvider: React.FC<BookEditorProviderProps> = ({ children }) => {
  const [state, setState] = useState<BookEditorState | null>(null);

  return (
    <BookEditorContext.Provider value={{ state, setState }}>
      {children}
    </BookEditorContext.Provider>
  );
};





