'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { BookProject, Genre, TitleOption, BuyerPersona, WorldBible, ChapterOutline, ThinkingLevel } from '@/types';
import Step1Idea from './Step1Idea';
import Step2Persona from './Step2Persona';
import Step3Structure from './Step3Structure';
import Step4Generation from './Step4Generation';
import { useSetBookEditor } from '@/context/BookEditorContext';
import { useAppContext } from '@/context/AppContext';

// --- TRANSLATION DICTIONARY ---
const TRANSLATIONS = {
  en: {
    steps: ["Start", "Title", "Persona", "Structure", "Generation", "Export"],
    nav: { restart: "Restart", next: "Next Step", back: "Go Back" },
    step1: {
      title: "ANOTHER LEVEL TECHNOLOGIES",
      subtitle: "Transform your idea into a market-ready IP.",
      tabConcept: "New Concept",
      tabAdvanced: "Advanced / Upload",
      dropPdf: "Drop PDF here or click to upload",
      processingPdf: "Reading Manuscript...",
      uploadSuccess: "Manuscript Loaded Successfully",
      actionEdit: "Edit / Refine Book",
      actionSequel: "Expand Universe (Sequel)",
      lblTitle: "Book Working Title",
      lblGenre: "Genre",
      lblLang: "Language",
      lblPages: "Approximate Pages",
      lblAuthor: "Author Name / Pen Name",
      lblBio: "Author Bio",
      lblDedication: "Dedication",
      btnAnalyze: "Analyze & Generate Titles",
      hybridMode: "Hybrid Mode Active",
      hybridDesc: "Using source material for adaptation.",
    },
    step2: {
        title: "Target Audience Archetypes",
        subtitle: "Who is this book for? Identify Enthusiasts or Crisis Personas.",
        loading: "Decoding Reader Psychology...",
    },
    step3: {
        title: "The World Bible & Structure",
        subtitle: "Review the semantic core before the Writing Engine begins.",
        loading: "Building the Universe...",
    }
  },
  es: {
    steps: ["Inicio", "Título", "Persona", "Estructura", "Generación", "Exportar"],
    nav: { restart: "Reiniciar", next: "Siguiente", back: "Volver" },
    step1: {
      title: "ANOTHER LEVEL TECHNOLOGIES",
      subtitle: "Transforma tu idea en una IP lista para el mercado.",
      tabConcept: "Nuevo Concepto",
      tabAdvanced: "Avanzado / Subir",
      dropPdf: "Arrastra PDF aquí o clic para subir",
      processingPdf: "Leyendo Manuscrito...",
      uploadSuccess: "Manuscrito Cargado con Éxito",
      actionEdit: "Editar / Refinar Libro",
      actionSequel: "Expandir Universo (Saga)",
      lblTitle: "Título de Trabajo",
      lblGenre: "Género",
      lblLang: "Idioma",
      lblPages: "Páginas Aproximadas",
      lblAuthor: "Nombre de Autor / Seudónimo",
      lblBio: "Biografía del Autor",
      lblDedication: "Dedicatoria",
      btnAnalyze: "Analizar y Generar Títulos",
      hybridMode: "Modo Híbrido Activo",
      hybridDesc: "Usando material fuente para adaptación.",
    },
    step2: {
        title: "Arquetipos de Audiencia",
        subtitle: "¿Para quién es este libro? Identifica Entusiastas o Personas en Crisis.",
        loading: "Decodificando Psicología del Lector...",
    },
    step3: {
        title: "Biblia del Mundo y Estructura",
        subtitle: "Revisa el núcleo semántico antes de iniciar el Motor de Escritura.",
        loading: "Construyendo el Universo...",
    }
  }
};

const MakeBookEditor: React.FC = () => {
  const { language } = useAppContext();
  const setBookEditorState = useSetBookEditor();
  // Map global language to editor language (en/es only for now, but can extend)
  const uiLanguage = language === 'no' ? 'en' : (language === 'es' ? 'es' : 'en');
  const t = TRANSLATIONS[uiLanguage];

  const [project, setProject] = useState<BookProject>({
    id: crypto.randomUUID(),
    currentStep: 1,
    originalTitle: '',
    authorName: '', 
    authorBio: '',
    dedication: '', 
    selectedTitle: null,
    genre: Genre.FANTASY,
    language: "English",
    pageCount: 300,
    persona: null,
    bible: null,
    outline: [],
    thinkingLevel: 'DEEP',
    sourceMaterial: '',
    stylePreferences: {
        fontFamily: 'serif',
        fontSize: 18,
        alignment: 'justify'
    }
  });

  const [generationComplete, setGenerationComplete] = useState(false);
  const [maxStepReached, setMaxStepReached] = useState(1);

  // Language is now managed globally, no need for local toggle

  const restart = useCallback(() => {
    if (confirm("Are you sure you want to restart? All progress will be lost.")) {
      setProject({
        id: crypto.randomUUID(),
        currentStep: 1,
        originalTitle: '',
        authorName: '',
        authorBio: '',
        dedication: '',
        selectedTitle: null,
        genre: Genre.FANTASY,
        language: "English",
        pageCount: 300,
        persona: null,
        bible: null,
        outline: [],
        thinkingLevel: 'DEEP',
        sourceMaterial: '',
        stylePreferences: {
            fontFamily: 'serif',
            fontSize: 18,
            alignment: 'justify'
        }
      });
      setGenerationComplete(false);
      setMaxStepReached(1);
    }
  }, []);

  const handleStepNavigation = useCallback((direction: 'BACK' | 'FORWARD' | number) => {
      if (typeof direction === 'number') {
          let targetAppStep = 1;
          if (direction === 0) targetAppStep = 1; 
          else if (direction === 1) targetAppStep = 1;
          else if (direction === 2) targetAppStep = 2; 
          else if (direction === 3) targetAppStep = 3; 
          else if (direction >= 4) targetAppStep = 4; 

          setMaxStepReached(prevMax => {
            if (targetAppStep <= prevMax) {
              setProject(prev => ({ ...prev, currentStep: targetAppStep }));
            }
            return prevMax;
          });
          return;
      }

      setProject(prev => {
        const current = prev.currentStep;
        if (direction === 'BACK' && current > 1) {
          return { ...prev, currentStep: current - 1 };
        } else if (direction === 'FORWARD') {
          setMaxStepReached(prevMax => {
            if (current < prevMax) {
              setProject(p => ({ ...p, currentStep: current + 1 }));
            }
            return prevMax;
          });
        }
        return prev;
      });
  }, []);

  const handleStep1Complete = (
    originalTitle: string,
    authorName: string,
    authorBio: string,
    dedication: string,
    genre: Genre, 
    pageCount: number, 
    language: string,
    selectedTitle: TitleOption,
    sourceMaterial?: string
  ) => {
    setProject(prev => ({
      ...prev,
      originalTitle,
      authorName,
      authorBio,
      dedication,
      genre,
      pageCount,
      language,
      selectedTitle,
      sourceMaterial,
      currentStep: 2
    }));
    if (maxStepReached < 2) setMaxStepReached(2);
  };

  const handleStep2Complete = (persona: BuyerPersona) => {
    setProject(prev => ({
      ...prev,
      persona,
      currentStep: 3
    }));
    if (maxStepReached < 3) setMaxStepReached(3);
  };

  const handleStep3Complete = (bible: WorldBible, outline: ChapterOutline[], thinkingLevel: ThinkingLevel) => {
    setProject(prev => ({
      ...prev,
      bible,
      outline,
      thinkingLevel,
      currentStep: 4
    }));
    if (maxStepReached < 4) setMaxStepReached(4);
  };

  const updateProjectOutline = (newOutline: ChapterOutline[]) => {
    setProject(prev => ({
      ...prev,
      outline: newOutline
    }));
  };

  const updateCoverImage = (coverImage: string) => {
    setProject(prev => ({
      ...prev,
      coverImage
    }));
  };
  
  const handleStyleUpdate = (prefs: any) => {
      setProject(prev => ({ ...prev, stylePreferences: prefs }));
  };

  // Logic to map App steps to Visual Steps (0-5)
  let visualStepIndex = 0;
  if (project.currentStep === 1) {
      visualStepIndex = project.selectedTitle ? 1 : 0; 
  }
  else if (project.currentStep === 2) visualStepIndex = 2;
  else if (project.currentStep === 3) visualStepIndex = 3;
  else if (project.currentStep === 4) visualStepIndex = generationComplete ? 5 : 4;

  const canGoBack = project.currentStep > 1;
  const canGoForward = project.currentStep < maxStepReached;

  // Update the context whenever the editor state changes
  useEffect(() => {
    if (typeof setBookEditorState !== 'function') return;
    
    const editorState = {
      currentStep: project.currentStep,
      maxStepReached,
      visualStepIndex,
      canGoBack,
      canGoForward,
      onStepNavigation: handleStepNavigation,
      onRestart: restart,
      uiLanguage,
      onToggleLanguage: () => {}, // Language is now managed globally
      translations: t
    };
    setBookEditorState(editorState);
  }, [project.currentStep, maxStepReached, visualStepIndex, canGoBack, canGoForward, uiLanguage, handleStepNavigation, restart, t, setBookEditorState]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-tone-purple to-tone-teal text-brand-dark font-sans flex flex-col pt-24">
      {/* Main Viewport - Controls are in Navbar */}
      <main className="flex-1 flex flex-col pb-20 pt-8">
        {project.currentStep === 1 && (
          <Step1Idea 
            onComplete={handleStep1Complete} 
            initialValues={{
                originalTitle: project.originalTitle,
                authorName: project.authorName,
                authorBio: project.authorBio,
                dedication: project.dedication,
                genre: project.genre,
                pageCount: project.pageCount,
                language: project.language,
                sourceMaterial: project.sourceMaterial
            }}
            translations={t.step1}
          />
        )}
        
        {project.currentStep === 2 && project.selectedTitle && (
          <Step2Persona 
            selectedTitle={project.selectedTitle} 
            genre={project.genre} 
            language={project.language}
            onComplete={handleStep2Complete} 
            translations={t.step2}
          />
        )}

        {project.currentStep === 3 && project.selectedTitle && project.persona && (
          <Step3Structure 
            selectedTitle={project.selectedTitle}
            genre={project.genre}
            persona={project.persona}
            pageCount={project.pageCount}
            language={project.language}
            sourceMaterial={project.sourceMaterial}
            initialBible={project.bible}
            initialOutline={project.outline}
            onComplete={handleStep3Complete}
            translations={t.step3}
          />
        )}

        {project.currentStep === 4 && (
          <Step4Generation 
            project={project}
            updateProject={updateProjectOutline}
            onUpdateCover={updateCoverImage}
            onUpdateStyle={handleStyleUpdate}
            onGenerationComplete={() => setGenerationComplete(true)}
            uiLanguage={uiLanguage}
          />
        )}
      </main>
    </div>
  );
};

export default MakeBookEditor;





