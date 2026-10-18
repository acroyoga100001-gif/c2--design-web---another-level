import React, { useState, useEffect } from 'react';
import { BookProject, Genre, TitleOption, BuyerPersona, WorldBible, ChapterOutline, ThinkingLevel } from './types';
import Step1Idea from './components/Step1Idea';
import Step2Persona from './components/Step2Persona';
import Step3Structure from './components/Step3Structure';
import Step4Generation from './components/Step4Generation';
import StepIndicator from './components/StepIndicator';
import { LogOut, ChevronLeft, ChevronRight, Moon, Sun, Languages } from 'lucide-react';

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

const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [uiLanguage, setUiLanguage] = useState<'en' | 'es'>('en'); 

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

  // Theme Toggle Logic
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const toggleLanguage = () => {
    setUiLanguage(prev => prev === 'en' ? 'es' : 'en');
  };

  const updateStep = (step: number) => {
      setProject(prev => ({ ...prev, currentStep: step }));
      if (step > maxStepReached) {
          setMaxStepReached(step);
      }
  };

  const handleStepNavigation = (direction: 'BACK' | 'FORWARD' | number) => {
      if (typeof direction === 'number') {
          let targetAppStep = 1;
          if (direction === 0) targetAppStep = 1; 
          else if (direction === 1) targetAppStep = 1; // Title analysis is technically part of step 1 flow in UI mapping
          else if (direction === 2) targetAppStep = 2; 
          else if (direction === 3) targetAppStep = 3; 
          else if (direction >= 4) targetAppStep = 4; 

          if (targetAppStep <= maxStepReached) {
             updateStep(targetAppStep);
          }
          return;
      }

      const current = project.currentStep;
      if (direction === 'BACK' && current > 1) {
          updateStep(current - 1);
      } else if (direction === 'FORWARD' && current < maxStepReached) {
          updateStep(current + 1);
      }
  };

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

  const restart = () => {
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

  return (
    <div className="min-h-screen bg-brand-900 text-brand-50 font-sans selection:bg-accent selection:text-white flex flex-col transition-colors duration-300">
      {/* Header */}
      <header className="h-16 border-b border-brand-800 flex items-center justify-between px-6 bg-brand-900/90 backdrop-blur sticky top-0 z-50 transition-colors duration-300">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center text-brand-900 font-bold font-serif">
            A
          </div>
          <div className="hidden sm:block">
             <span className="font-bold text-sm tracking-[0.2em] text-brand-50">ANOTHER LEVEL TECHNOLOGIES</span>
          </div>
        </div>
        
        {/* Stepper with Navigation Buttons */}
        <div className="flex flex-1 max-w-4xl mx-auto items-center gap-2 sm:gap-4 px-2">
             <button 
                onClick={() => handleStepNavigation('BACK')} 
                disabled={!canGoBack}
                className={`
                    p-2 sm:p-3 rounded-full border transition-all duration-200 flex-shrink-0 shadow-sm
                    ${canGoBack 
                        ? 'bg-brand-800 border-brand-500 text-brand-100 hover:bg-brand-700 hover:text-accent hover:border-accent cursor-pointer active:scale-95' 
                        : 'bg-brand-800/50 border-transparent text-brand-400 cursor-not-allowed opacity-50'
                    }
                `}
                title={t.nav.back}
             >
                <ChevronLeft size={20} strokeWidth={2.5} />
             </button>
             
             <div className="flex-1 overflow-hidden">
                <StepIndicator 
                    currentStepIndex={visualStepIndex} 
                    onStepClick={(idx) => handleStepNavigation(idx)}
                    labels={t.steps}
                />
             </div>

             <button 
                onClick={() => handleStepNavigation('FORWARD')} 
                disabled={!canGoForward}
                className={`
                    p-2 sm:p-3 rounded-full border transition-all duration-200 flex-shrink-0 shadow-sm
                    ${canGoForward 
                        ? 'bg-brand-800 border-brand-500 text-brand-100 hover:bg-brand-700 hover:text-accent hover:border-accent cursor-pointer active:scale-95' 
                        : 'bg-brand-800/50 border-transparent text-brand-400 cursor-not-allowed opacity-50'
                    }
                `}
                title={t.nav.next}
             >
                <ChevronRight size={20} strokeWidth={2.5} />
             </button>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-brand-800 text-brand-400 hover:text-accent transition-colors"
          >
             {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          <button 
            onClick={toggleLanguage}
            className="p-2 rounded-full hover:bg-brand-800 text-brand-400 hover:text-accent transition-colors flex items-center gap-1 font-bold text-xs"
          >
             <Languages size={18} />
             {uiLanguage.toUpperCase()}
          </button>

          {project.currentStep > 1 && (
             <button onClick={restart} className="text-xs text-brand-400 hover:text-white transition-colors bg-brand-800 px-3 py-1 rounded-full ml-2">
               {t.nav.restart}
             </button>
          )}
        </div>
      </header>

      {/* Main Viewport */}
      <main className="flex-1 flex flex-col">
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

export default App;