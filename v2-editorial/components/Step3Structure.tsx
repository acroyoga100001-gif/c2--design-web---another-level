import React, { useEffect, useState } from 'react';
import { BuyerPersona, TitleOption, Genre, WorldBible, ChapterOutline, ThinkingLevel } from '../types';
import { generateStructure } from '../services/geminiService';
import { Loader2, Scroll, PenTool, LayoutList, Brain, Zap, Sparkles, FileText } from 'lucide-react';

interface Props {
  selectedTitle: TitleOption;
  genre: Genre;
  persona: BuyerPersona;
  pageCount: number;
  language: string;
  sourceMaterial?: string;
  initialBible?: WorldBible | null;
  initialOutline?: ChapterOutline[];
  onComplete: (bible: WorldBible, outline: ChapterOutline[], thinkingLevel: ThinkingLevel) => void;
  translations?: any;
}

const Step3Structure: React.FC<Props> = ({ selectedTitle, genre, persona, pageCount, language, sourceMaterial, initialBible, initialOutline, onComplete, translations }) => {
  const [bible, setBible] = useState<WorldBible | null>(initialBible || null);
  const [outline, setOutline] = useState<ChapterOutline[]>(initialOutline || []);
  const [loading, setLoading] = useState(!initialBible);
  const [selectedThinkingLevel, setSelectedThinkingLevel] = useState<ThinkingLevel>('DEEP');

  useEffect(() => {
    // If we already have data (from going back), don't regenerate.
    if (initialBible && initialOutline && initialOutline.length > 0) {
        setLoading(false);
        return;
    }

    let mounted = true;
    const createStructure = async () => {
      try {
        const result = await generateStructure(selectedTitle.title, genre, persona, pageCount, language, sourceMaterial);
        if (mounted) {
          setBible(result.bible);
          setOutline(result.outline);
          setLoading(false);
        }
      } catch (e) {
        console.error(e);
        if (mounted) setLoading(false);
      }
    };
    createStructure();
    return () => { mounted = false; };
  }, [selectedTitle, genre, persona, pageCount, language, sourceMaterial, initialBible, initialOutline]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-12 h-12 text-accent animate-spin mb-4" />
        <h2 className="text-xl font-semibold text-brand-200">
           {translations?.loading || (sourceMaterial ? "Analyzing Source Material..." : "Building the Universe...")}
        </h2>
        <p className="text-brand-500 mt-2">
           {sourceMaterial 
             ? `Adapting your text into a book structure in ${language}.` 
             : `Drafting laws of physics, character destinies, and chapter beats in ${language}.`
           }
        </p>
      </div>
    );
  }

  if (!bible) return <div className="text-center text-red-400">Error generating structure. Please restart.</div>;

  return (
    <div className="max-w-7xl mx-auto p-6 animate-fade-in h-[calc(100vh-80px)] overflow-hidden flex flex-col">
      <div className="flex justify-between items-end mb-6 flex-shrink-0">
        <div>
          <h2 className="text-3xl font-bold text-brand-100 flex items-center gap-2">
            {sourceMaterial ? <FileText className="text-accent"/> : <Scroll className="text-accent"/>}
            {translations?.title || (sourceMaterial ? "Adapted Structure (Hybrid Mode)" : "The World Bible & Structure")}
          </h2>
          <p className="text-brand-400 mt-1">
            {translations?.subtitle || (sourceMaterial 
             ? "We mapped your source material to a best-seller outline. Review the adaptation."
             : "Review the semantic core before the Writing Engine begins.")}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-grow overflow-hidden mb-6">
        {/* Left Col: Bible */}
        <div className="lg:col-span-1 bg-brand-800/20 border border-brand-700 rounded-xl p-6 overflow-y-auto">
          <h3 className="text-xl font-serif font-bold text-accent mb-4 border-b border-brand-700 pb-2">Core Semantics</h3>
          
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-bold text-brand-300 uppercase tracking-wider mb-2">The Conflict</h4>
              <p className="text-brand-100 text-sm italic">"{bible.conflict}"</p>
            </div>
            
            <div>
              <h4 className="text-sm font-bold text-brand-300 uppercase tracking-wider mb-2">Key Players</h4>
              <div className="space-y-2">
                <div className="bg-brand-900/50 p-3 rounded">
                  <span className="text-accent font-bold text-xs block">PROTAGONIST</span>
                  <p className="text-brand-200 text-sm">{bible.protagonist}</p>
                </div>
                <div className="bg-brand-900/50 p-3 rounded">
                  <span className="text-red-400 font-bold text-xs block">ANTAGONIST</span>
                  <p className="text-brand-200 text-sm">{bible.antagonist}</p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-brand-300 uppercase tracking-wider mb-2">World Rules</h4>
              <ul className="list-disc list-outside ml-4 space-y-2 text-brand-200 text-sm">
                {bible.rules.map((rule, i) => (
                  <li key={i}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Col: Outline */}
        <div className="lg:col-span-2 bg-brand-800/20 border border-brand-700 rounded-xl p-0 flex flex-col overflow-hidden">
           <div className="p-4 bg-brand-900/40 border-b border-brand-700 flex items-center gap-2">
             <LayoutList className="text-brand-400 w-5 h-5"/>
             <h3 className="font-bold text-brand-200">Chapter Outline ({outline.length} Chapters)</h3>
           </div>
           <div className="overflow-y-auto p-6 space-y-4">
             {outline.map((chap) => (
               <div key={chap.chapterNumber} className="border border-brand-700/50 bg-brand-900/20 rounded-lg p-4 hover:border-brand-600 transition-colors">
                 <div className="flex justify-between items-start mb-2">
                   <span className="text-accent font-mono font-bold text-sm">CH {chap.chapterNumber}</span>
                   <span className="text-xs text-brand-500 bg-brand-900 px-2 py-1 rounded">Approx. 10 pages</span>
                 </div>
                 <h4 className="text-lg font-serif font-bold text-brand-100 mb-2">{chap.title}</h4>
                 <p className="text-brand-300 text-sm mb-3">{chap.description}</p>
                 <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="bg-brand-950/50 p-2 rounded border border-brand-800">
                      <strong className="text-brand-400 block mb-1">Hook:</strong>
                      <span className="text-brand-500">{chap.hook}</span>
                    </div>
                    <div className="bg-brand-950/50 p-2 rounded border border-brand-800">
                      <strong className="text-brand-400 block mb-1">Key Moment:</strong>
                      <span className="text-brand-500">{chap.keyMoment}</span>
                    </div>
                 </div>
               </div>
             ))}
           </div>
        </div>
      </div>

      {/* Thinking Level Selector & Action */}
      <div className="flex-shrink-0 bg-brand-900 border-t border-brand-700 pt-6">
         <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            
            <div className="flex-1 w-full">
              <label className="text-xs font-bold text-brand-400 uppercase tracking-widest mb-3 block flex items-center gap-2">
                 <Brain size={14}/> Cognitive Depth (Thinking Budget)
              </label>
              <div className="grid grid-cols-3 gap-3">
                 
                 {/* Option 1: Fast */}
                 <button 
                   onClick={() => setSelectedThinkingLevel('FAST')}
                   className={`p-3 rounded-lg border transition-all flex flex-col gap-1 items-center text-center
                     ${selectedThinkingLevel === 'FAST' ? 'bg-blue-900/30 border-blue-500' : 'bg-brand-800/30 border-brand-700 hover:bg-brand-800'}
                   `}
                 >
                    <Zap size={20} className={selectedThinkingLevel === 'FAST' ? 'text-blue-400' : 'text-brand-600'}/>
                    <span className="text-sm font-bold text-brand-200">Flash Flow</span>
                    <span className="text-[10px] text-brand-500">Fast & Fluid (~1k Tokens)</span>
                 </button>

                 {/* Option 2: Deep */}
                 <button 
                   onClick={() => setSelectedThinkingLevel('DEEP')}
                   className={`p-3 rounded-lg border transition-all flex flex-col gap-1 items-center text-center relative overflow-hidden
                     ${selectedThinkingLevel === 'DEEP' ? 'bg-accent/20 border-accent' : 'bg-brand-800/30 border-brand-700 hover:bg-brand-800'}
                   `}
                 >
                    {selectedThinkingLevel === 'DEEP' && <div className="absolute inset-0 bg-accent/5 pointer-events-none"/>}
                    <Brain size={20} className={selectedThinkingLevel === 'DEEP' ? 'text-accent' : 'text-brand-600'}/>
                    <span className="text-sm font-bold text-brand-200">Deep Storyteller</span>
                    <span className="text-[10px] text-brand-500">Recommended (~4k Tokens)</span>
                 </button>

                 {/* Option 3: Masterpiece */}
                 <button 
                   onClick={() => setSelectedThinkingLevel('MASTERPIECE')}
                   className={`p-3 rounded-lg border transition-all flex flex-col gap-1 items-center text-center
                     ${selectedThinkingLevel === 'MASTERPIECE' ? 'bg-purple-900/30 border-purple-500' : 'bg-brand-800/30 border-brand-700 hover:bg-brand-800'}
                   `}
                 >
                    <Sparkles size={20} className={selectedThinkingLevel === 'MASTERPIECE' ? 'text-purple-400' : 'text-brand-600'}/>
                    <span className="text-sm font-bold text-brand-200">Magnum Opus</span>
                    <span className="text-[10px] text-brand-500">Max Quality (~8k Tokens)</span>
                 </button>
              </div>
            </div>

            <button
              onClick={() => onComplete(bible, outline, selectedThinkingLevel)}
              className="w-full md:w-auto bg-accent hover:bg-accent-hover text-white px-8 py-4 rounded-lg font-bold shadow-lg transform hover:scale-105 transition-all flex items-center justify-center gap-2 min-w-[200px]"
            >
              <PenTool className="w-5 h-5" />
              Initialize {sourceMaterial ? "Ghostwriter" : "Writer"}
            </button>
         </div>
      </div>
    </div>
  );
};

export default Step3Structure;