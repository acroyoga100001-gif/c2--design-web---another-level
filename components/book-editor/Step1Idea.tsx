'use client';

import React, { useState, useRef } from 'react';
import { Genre, TitleOption } from '@/types';
import { analyzeMarketAndGenerateTitles } from '@/utils/bookEditorService';
import { Loader2, Search, BookOpen, Globe, FileText, ChevronDown, ChevronUp, User, Heart, FileUp, Sparkles, Edit } from 'lucide-react';

declare const window: any; // for pdfjsLib

interface Props {
  initialValues?: {
    originalTitle: string;
    authorName: string;
    authorBio: string;
    dedication?: string;
    genre: Genre;
    pageCount: number;
    language: string;
    sourceMaterial?: string;
  };
  onComplete: (originalTitle: string, authorName: string, authorBio: string, dedication: string, genre: Genre, pageCount: number, language: string, selectedTitle: TitleOption, sourceMaterial?: string) => void;
  translations: any;
}

const LANGUAGES = [
  "English", "Spanish", "French", "German", "Italian", "Portuguese", "Russian", "Japanese", "Chinese"
];

const Step1Idea: React.FC<Props> = ({ onComplete, initialValues, translations }) => {
  const [mode, setMode] = useState<'new' | 'advanced'>('new');
  
  const [title, setTitle] = useState(initialValues?.originalTitle || '');
  const [authorName, setAuthorName] = useState(initialValues?.authorName || '');
  const [authorBio, setAuthorBio] = useState(initialValues?.authorBio || '');
  const [dedication, setDedication] = useState(initialValues?.dedication || '');
  const [genre, setGenre] = useState<Genre>(initialValues?.genre || Genre.FANTASY);
  const [pages, setPages] = useState<number>(initialValues?.pageCount || 300);
  const [language, setLanguage] = useState<string>(initialValues?.language || "English");
  const [sourceMaterial, setSourceMaterial] = useState<string>(initialValues?.sourceMaterial || '');
  const [showSourceInput, setShowSourceInput] = useState(!!initialValues?.sourceMaterial);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [options, setOptions] = useState<TitleOption[]>([]);
  
  // PDF Upload States
  const [isProcessingPdf, setIsProcessingPdf] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.type !== 'application/pdf') {
          alert("Please upload a PDF file.");
          return;
      }

      setIsProcessingPdf(true);
      setUploadSuccess(false);

      try {
          const pdfjsLib = window.pdfjsLib;
          if (!pdfjsLib) throw new Error("PDF Library not loaded");

          const arrayBuffer = await file.arrayBuffer();
          const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
          let fullText = "";

          for (let i = 1; i <= pdf.numPages; i++) {
              const page = await pdf.getPage(i);
              const textContent = await page.getTextContent();
              const pageText = textContent.items.map((item: any) => item.str).join(" ");
              fullText += pageText + "\n\n";
          }

          setSourceMaterial(fullText);
          setUploadSuccess(true);
          setShowSourceInput(true);
          if (file.name) setTitle(file.name.replace('.pdf', ''));
          setPages(Math.ceil(fullText.length / 2000));
      } catch (err) {
          console.error(err);
          alert("Failed to read PDF. Please copy/paste text manually.");
      } finally {
          setIsProcessingPdf(false);
      }
  };

  const handleAnalyze = async () => {
    if (!title) return;
    setIsAnalyzing(true);
    try {
      const results = await analyzeMarketAndGenerateTitles(title, genre, pages, language);
      setOptions(results);
    } catch (e) {
      console.error(e);
      alert("Error analyzing market. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelect = (option: TitleOption) => {
    onComplete(title, authorName, authorBio, dedication, genre, pages, language, option, sourceMaterial);
  };

  const handleAdvancedAction = (type: 'edit' | 'sequel') => {
      if (type === 'sequel') {
          setTitle(`${title} II`);
      }
      handleAnalyze();
  };

  if (options.length > 0) {
    return (
      <div className="max-w-4xl mx-auto p-6 animate-fade-in">
        <h2 className="text-3xl font-heading font-bold text-brand-dark mb-2">Market Analysis Results</h2>
        <p className="text-brand-gray mb-8">
          Analysis complete for {genre}. Choose a title to proceed.
        </p>

        <div className="space-y-4">
          {options.map((opt) => (
            <button
              key={opt.rank}
              onClick={() => handleSelect(opt)}
              className={`w-full text-left p-5 rounded-lg border transition-all duration-200 group relative overflow-hidden glass-card
                ${opt.isOriginal 
                  ? 'border-blue-400/50 bg-blue-50/60 hover:bg-blue-100/60' 
                  : 'border-brand-accent/30 bg-white/60 hover:border-brand-accent hover:shadow-md'
                }
              `}
            >
              <div className="flex items-start gap-4 z-10 relative">
                <div className={`flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full font-heading font-bold
                  ${opt.rank <= 3 ? 'bg-brand-accent text-white' : 'bg-brand-accent/30 text-brand-dark'}
                `}>
                  {opt.rank}
                </div>
                <div>
                  <h3 className="text-xl font-heading font-bold text-brand-dark mb-1 group-hover:text-brand-accent transition-colors">
                    {opt.title} {opt.isOriginal && <span className="text-xs ml-2 bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-sans uppercase tracking-wider">Original</span>}
                  </h3>
                  <p className="text-sm text-brand-gray">{opt.justification}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto p-6 glass-panel rounded-xl shadow-xl mt-10">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-heading font-bold text-brand-dark mb-2 tracking-tight">{translations.title}</h1>
        <p className="text-brand-gray">{translations.subtitle}</p>
      </div>

      {/* Tabs */}
      <div className="flex mb-6 border-b border-brand-accent/30">
          <button 
            onClick={() => setMode('new')} 
            className={`flex-1 pb-3 text-sm font-heading font-bold uppercase tracking-wide border-b-2 transition-colors ${mode === 'new' ? 'border-brand-accent text-brand-accent' : 'border-transparent text-brand-gray hover:text-brand-dark'}`}
          >
              {translations.tabConcept}
          </button>
          <button 
            onClick={() => setMode('advanced')} 
            className={`flex-1 pb-3 text-sm font-heading font-bold uppercase tracking-wide border-b-2 transition-colors ${mode === 'advanced' ? 'border-brand-accent text-brand-accent' : 'border-transparent text-brand-gray hover:text-brand-dark'}`}
          >
              {translations.tabAdvanced}
          </button>
      </div>

      {mode === 'advanced' && !uploadSuccess && (
          <div 
             className="border-2 border-dashed border-brand-accent/30 rounded-lg p-10 text-center hover:border-brand-accent transition-colors cursor-pointer mb-6 glass-card"
             onClick={() => fileInputRef.current?.click()}
          >
              <input type="file" accept=".pdf" ref={fileInputRef} onChange={handlePdfUpload} className="hidden" />
              {isProcessingPdf ? (
                  <div className="flex flex-col items-center">
                      <Loader2 className="w-10 h-10 text-brand-accent animate-spin mb-3" />
                      <p className="text-brand-dark font-heading font-bold">{translations.processingPdf}</p>
                  </div>
              ) : (
                  <div className="flex flex-col items-center">
                      <FileUp className="w-10 h-10 text-brand-gray mb-3" />
                      <p className="text-brand-dark font-heading font-bold">{translations.dropPdf}</p>
                  </div>
              )}
          </div>
      )}

      {mode === 'advanced' && uploadSuccess && (
          <div className="bg-green-50/60 border border-green-400/30 p-4 rounded-lg mb-6 text-center animate-fade-in">
              <p className="text-green-600 font-heading font-bold flex items-center justify-center gap-2">
                  <FileText size={18} /> {translations.uploadSuccess}
              </p>
              <p className="text-xs text-brand-gray mt-1">{(sourceMaterial.length / 1000).toFixed(1)}k chars extracted</p>
          </div>
      )}

      <div className="space-y-6">
        
        {/* Title Input */}
        <div>
          <label className="block text-sm font-heading font-medium text-brand-dark mb-2">{translations.lblTitle}</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-white/60 border border-brand-accent/30 text-brand-dark p-3 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none transition-all placeholder-brand-gray font-sans"
            placeholder="e.g. The Last Starship"
          />
        </div>

        {/* Genre & Language */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-heading font-medium text-brand-dark mb-2">{translations.lblGenre}</label>
            <div className="relative">
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value as Genre)}
                className="w-full bg-white/60 border border-brand-accent/30 text-brand-dark p-3 rounded-lg appearance-none focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none font-sans"
              >
                {Object.values(Genre).map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <BookOpen className="w-4 h-4 text-brand-gray" />
              </div>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-heading font-medium text-brand-dark mb-2">{translations.lblLang}</label>
            <div className="relative">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-white/60 border border-brand-accent/30 text-brand-dark p-3 rounded-lg appearance-none focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none font-sans"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <Globe className="w-4 h-4 text-brand-gray" />
              </div>
            </div>
          </div>
        </div>

        {/* Page Count */}
        <div>
          <label className="block text-sm font-heading font-medium text-brand-dark mb-2">{translations.lblPages}</label>
          <input
            type="number"
            value={pages}
            onChange={(e) => setPages(Number(e.target.value))}
            className="w-full bg-white/60 border border-brand-accent/30 text-brand-dark p-3 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none font-sans"
            min={10}
            max={1000}
            step={10}
          />
        </div>

        {/* Author Info */}
        <div className="grid grid-cols-1 gap-4 pt-4 border-t border-brand-accent/30">
           <div>
            <label className="block text-sm font-heading font-medium text-brand-dark mb-2">{translations.lblAuthor} <span className="text-xs text-brand-gray">(Optional)</span></label>
            <div className="relative">
                <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="w-full bg-white/60 border border-brand-accent/30 text-brand-dark p-3 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none pl-10 placeholder-brand-gray font-sans"
                    placeholder="e.g. J.K. Rowling"
                />
                <User className="absolute left-3 top-3.5 w-4 h-4 text-brand-gray" />
            </div>
           </div>
           
           <div>
            <label className="block text-sm font-heading font-medium text-brand-dark mb-2">{translations.lblBio} <span className="text-xs text-brand-gray">(Optional)</span></label>
            <textarea
                value={authorBio}
                onChange={(e) => setAuthorBio(e.target.value)}
                className="w-full bg-white/60 border border-brand-accent/30 text-brand-dark p-3 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none h-20 text-sm placeholder-brand-gray resize-none font-sans"
            />
           </div>

           <div>
            <label className="block text-sm font-heading font-medium text-brand-dark mb-2">{translations.lblDedication} <span className="text-xs text-brand-gray">(Optional)</span></label>
            <div className="relative">
                <input
                    type="text"
                    value={dedication}
                    onChange={(e) => setDedication(e.target.value)}
                    className="w-full bg-white/60 border border-brand-accent/30 text-brand-dark p-3 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none pl-10 placeholder-brand-gray font-sans"
                    placeholder="e.g. To my family..."
                />
                <Heart className="absolute left-3 top-3.5 w-4 h-4 text-brand-gray" />
            </div>
           </div>
        </div>

        {/* Source Material */}
        {(mode === 'new' || (mode === 'advanced' && uploadSuccess)) && (
            <div className="border-t border-brand-accent/30 pt-4">
            <button 
                onClick={() => setShowSourceInput(!showSourceInput)}
                className="flex items-center gap-2 text-sm font-heading font-bold text-brand-accent hover:text-brand-accent/80 transition-colors w-full"
            >
                <FileText size={16} />
                {mode === 'advanced' ? "Review Extracted Text" : "I have Source Material / Notes (Optional)"}
                {showSourceInput ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
            </button>
            
            {showSourceInput && (
                <div className="mt-3 animate-fade-in">
                <p className="text-xs text-brand-gray mb-2">
                    <strong>{translations.hybridMode}:</strong> {translations.hybridDesc}
                </p>
                <textarea
                    value={sourceMaterial}
                    onChange={(e) => setSourceMaterial(e.target.value)}
                    className="w-full h-40 bg-white/60 border border-brand-accent/30 text-brand-dark p-3 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none text-sm font-mono placeholder-brand-gray"
                    placeholder="Paste your source text here..."
                />
                </div>
            )}
            </div>
        )}

        {/* Action Buttons */}
        {mode === 'new' ? (
            <button
                onClick={handleAnalyze}
                disabled={!title || isAnalyzing}
                className="w-full bg-brand-accent hover:bg-brand-accent/90 text-white font-heading font-bold py-4 rounded-lg shadow-lg transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
                {isAnalyzing ? <Loader2 className="animate-spin" /> : <Search className="w-5 h-5" />}
                {isAnalyzing ? "Analyzing..." : translations.btnAnalyze}
            </button>
        ) : (
            <div className="grid grid-cols-2 gap-4">
                 <button
                    onClick={() => handleAdvancedAction('edit')}
                    disabled={!uploadSuccess || isAnalyzing}
                    className="bg-brand-accent/60 hover:bg-brand-accent/80 text-white font-heading font-bold py-3 rounded-lg shadow transform hover:scale-[1.02] transition-all disabled:opacity-50 flex flex-col items-center justify-center gap-1"
                >
                    <Edit size={20} />
                    <span className="text-sm">{translations.actionEdit}</span>
                </button>
                <button
                    onClick={() => handleAdvancedAction('sequel')}
                    disabled={!uploadSuccess || isAnalyzing}
                    className="bg-brand-accent hover:bg-brand-accent/90 text-white font-heading font-bold py-3 rounded-lg shadow transform hover:scale-[1.02] transition-all disabled:opacity-50 flex flex-col items-center justify-center gap-1"
                >
                    <Sparkles size={20} />
                    <span className="text-sm">{translations.actionSequel}</span>
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default Step1Idea;





