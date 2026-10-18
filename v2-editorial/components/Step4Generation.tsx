import React, { useEffect, useState, useRef } from 'react';
import { BookProject, ChapterOutline, ThinkingLevel, Genre, StylePreferences } from '../types';
import { generateChapterContentStream, generateChapterIllustration, generateBookCover, regenerateIllustration } from '../services/geminiService';
import { generateEpub, generateDocx, generatePdf, generateHtml, downloadBackup } from '../services/exportService';
import { Loader2, CheckCircle2, RefreshCw, FileText, Clock, Image as ImageIcon, Download, ThermometerSun, Brain, Save, Book, ChevronRight, ChevronLeft, Star, FileCode, Settings2, Eye } from 'lucide-react';
import StyleToolbar from './StyleToolbar';
import EditableContent from './EditableContent';
import ImageRegenerator from './ImageRegenerator';

interface Props {
  project: BookProject;
  updateProject: (outline: ChapterOutline[]) => void;
  onUpdateCover: (coverImage: string) => void;
  onUpdateStyle: (prefs: StylePreferences) => void;
  onGenerationComplete: () => void; 
  uiLanguage: string;
}

const Step4Generation: React.FC<Props> = ({ project, updateProject, onUpdateCover, onUpdateStyle, onGenerationComplete, uiLanguage }) => {
  // `currentChapIndex` tracks the AI Writing process.
  const [currentChapIndex, setCurrentChapIndex] = useState(0);
  
  // `viewingIndex` tracks what the user is looking at in the right pane.
  // -1 means "Follow the AI" (view current generating chapter).
  const [viewingIndex, setViewingIndex] = useState(-1);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isCoolingDown, setIsCoolingDown] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [currentIllustration, setCurrentIllustration] = useState<string | undefined>(undefined);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [chapterDurations, setChapterDurations] = useState<number[]>([]);
  const [showStyleToolbar, setShowStyleToolbar] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<string | null>(null);
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const isChildrenBook = project.genre === Genre.CHILDREN;

  // Cover generation
  useEffect(() => {
    if (!project.coverImage && project.selectedTitle && !isGenerating && !completed) {
      generateBookCover(project.selectedTitle.title, project.genre, project.thinkingLevel)
        .then(cover => {
           if (cover) onUpdateCover(cover);
        })
        .catch(err => console.error("Cover gen error", err));
    }
  }, []);

  // Auto-scroll only if we are viewing the currently generating chapter
  useEffect(() => {
    if (!isChildrenBook && bottomRef.current && isGenerating && viewingIndex === -1) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [streamingContent, isGenerating, isChildrenBook, viewingIndex]);

  // Main Generation Loop
  useEffect(() => {
    if (completed) return;
    if (currentChapIndex >= project.outline.length) {
      setCompleted(true);
      onGenerationComplete(); 
      return;
    }
    const currentChap = project.outline[currentChapIndex];
    if (currentChap.isGenerated) {
      setCurrentChapIndex(prev => prev + 1);
      return;
    }
    if (!isGenerating && !isCoolingDown) {
      generateCurrentChapter();
    }
  }, [currentChapIndex, project.outline, isCoolingDown, completed, isGenerating]);

  const getThinkingBudget = (level: ThinkingLevel): number => {
      switch(level) {
          case 'MASTERPIECE': return 8192;
          case 'DEEP': return 4096;
          case 'FAST': default: return 1024;
      }
  };

  const generateCurrentChapter = async () => {
    setIsGenerating(true);
    setStreamingContent('');
    setCurrentIllustration(undefined);
    setIsGeneratingImage(true);
    
    // If user hasn't explicitly clicked a chapter, follow the AI
    if (viewingIndex !== -1 && viewingIndex !== currentChapIndex) {
        // User is reading something else, don't force view switch unless needed
    }

    const chapter = project.outline[currentChapIndex];
    const startTime = Date.now();
    const prevChap = currentChapIndex > 0 ? project.outline[currentChapIndex - 1] : null;
    const prevSummary = prevChap ? `Chapter ${prevChap.chapterNumber} ended with: ${prevChap.keyMoment}` : undefined;

    try {
      if (!project.bible || !project.selectedTitle) throw new Error("Missing project data");

      const imagePromise = generateChapterIllustration(
        chapter.title,
        chapter.description,
        project.genre,
        project.thinkingLevel 
      );

      imagePromise.then(result => {
        if (result) {
            // Only update local display if we are viewing this chapter
            if (viewingIndex === -1 || viewingIndex === currentChapIndex) {
                setCurrentIllustration(result.data);
            }
            chapter.imagePrompt = result.prompt;
        }
        setIsGeneratingImage(false);
      }).catch(err => {
        console.error("Image gen failed", err);
        setIsGeneratingImage(false);
      });

      const thinkingBudget = getThinkingBudget(project.thinkingLevel);
      
      const stream = await generateChapterContentStream(
        chapter, 
        project.bible, 
        project.genre, 
        project.selectedTitle.title, 
        project.language,
        thinkingBudget,
        prevSummary,
        project.sourceMaterial
      );

      let fullText = '';
      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          fullText += text;
          setStreamingContent(prev => prev + text); // This triggers re-render
        }
      }

      const finalImageResult = await imagePromise;
      const duration = Date.now() - startTime;
      setChapterDurations(prev => [...prev, duration]);

      const newOutline = [...project.outline];
      newOutline[currentChapIndex] = {
        ...chapter,
        content: fullText,
        illustration: finalImageResult?.data,
        imagePrompt: finalImageResult?.prompt, 
        isGenerated: true
      };
      
      if (currentChapIndex < project.outline.length - 1) {
          setIsCoolingDown(true);
          setTimeout(() => {
              setIsCoolingDown(false);
          }, 5000); 
      }

      updateProject(newOutline);
      setIsGenerating(false);

    } catch (e) {
      console.error("Error generating chapter", e);
      setIsGenerating(false);
      setIsCoolingDown(false);
    }
  };

  const handleContentUpdate = (index: number, newText: string) => {
      const newOutline = [...project.outline];
      newOutline[index] = { ...newOutline[index], content: newText };
      updateProject(newOutline);
  };

  const handleImageRegenerate = async (index: number, newPrompt: string) => {
      const newData = await regenerateIllustration(newPrompt);
      if (newData) {
          const newOutline = [...project.outline];
          newOutline[index] = { 
              ...newOutline[index], 
              illustration: newData,
              imagePrompt: newPrompt 
          };
          updateProject(newOutline);
      }
  };

  const handleDownload = async (format: 'txt' | 'epub' | 'pdf' | 'doc' | 'bsa' | 'html') => {
      setExportingFormat(format);
      await new Promise(r => setTimeout(r, 100));

      try {
          switch(format) {
              case 'pdf': await generatePdf(project); break;
              case 'epub': await generateEpub(project); break;
              case 'doc': await generateDocx(project); break;
              case 'html': await generateHtml(project); break;
              case 'bsa': await downloadBackup(project); break;
          }
      } catch (e) {
          console.error(`Export failed for ${format}`, e);
          alert(`Failed to export ${format.toUpperCase()}. Please check console.`);
      } finally {
          setExportingFormat(null);
      }
  };

  const progressPercentage = Math.round(((currentChapIndex) / project.outline.length) * 100);
  const avgDuration = chapterDurations.length > 0 ? chapterDurations.reduce((a, b) => a + b, 0) / chapterDurations.length : 45000; 
  const remainingChapters = Math.max(0, project.outline.length - currentChapIndex);
  const estimatedRemainingMs = (remainingChapters * avgDuration) + (remainingChapters * 5000);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}m ${s}s`;
  };

  // Determine which chapter to render in the main view
  const activeChapterIndex = viewingIndex === -1 ? currentChapIndex : viewingIndex;
  // Are we currently viewing the active generation stream?
  const isViewingStream = viewingIndex === -1 || viewingIndex === currentChapIndex;

  const renderNavbar = () => (
    <div className="h-16 border-b border-brand-500 flex items-center justify-between px-4 sm:px-8 bg-brand-900/50 backdrop-blur z-20">
      <div className="flex items-center gap-3">
         <RefreshCw className={`w-5 h-5 text-brand-300 ${isGenerating ? 'animate-spin' : ''}`}/>
         <span className="text-brand-300 font-mono text-sm hidden sm:inline-block">
           {completed ? 'Generation Complete' : isCoolingDown ? 'Cooling down API...' : isGenerating ? `AI Writing (${project.thinkingLevel})...` : 'Waiting...'}
         </span>
      </div>
      
      <div className="flex items-center gap-2 animate-fade-in">
           {completed && (
             <>
               <button onClick={() => setShowStyleToolbar(!showStyleToolbar)} className="p-2 text-brand-400 hover:text-accent hover:bg-brand-800 rounded transition-colors mr-2" title="Style Settings">
                 <Settings2 size={20} />
               </button>
               
               <button onClick={() => handleDownload('epub')} disabled={!!exportingFormat} className="bg-accent hover:bg-accent-hover text-white px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1 transition-all shadow-lg transform hover:scale-105 disabled:opacity-70 disabled:cursor-wait">
                 {exportingFormat === 'epub' ? <Loader2 size={14} className="animate-spin"/> : <Book size={14}/>} EPUB
               </button>
               
               <button onClick={() => handleDownload('pdf')} disabled={!!exportingFormat} className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1 transition-all shadow-lg disabled:opacity-70 disabled:cursor-wait">
                 {exportingFormat === 'pdf' ? <Loader2 size={14} className="animate-spin"/> : <Download size={14}/>} PDF
               </button>
               
               <button onClick={() => handleDownload('doc')} disabled={!!exportingFormat} className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1 transition-all shadow-lg disabled:opacity-70 disabled:cursor-wait">
                 {exportingFormat === 'doc' ? <Loader2 size={14} className="animate-spin"/> : <FileText size={14}/>} Word
               </button>
               
               <button onClick={() => handleDownload('html')} disabled={!!exportingFormat} className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1 transition-all shadow-lg disabled:opacity-70 disabled:cursor-wait">
                 {exportingFormat === 'html' ? <Loader2 size={14} className="animate-spin"/> : <FileCode size={14}/>} HTML
               </button>
             </>
           )}
      </div>
    </div>
  );

  return (
    <div className="flex h-[calc(100vh-80px)] overflow-hidden">
      <StyleToolbar isOpen={showStyleToolbar} onClose={() => setShowStyleToolbar(false)} preferences={project.stylePreferences} onUpdate={onUpdateStyle} />
      
      <div className="w-80 bg-brand-900 border-r border-brand-500 flex flex-col flex-shrink-0">
        <div className="p-6 border-b border-brand-500">
          <h2 className="text-xl font-bold text-brand-50 mb-1">{project.selectedTitle?.title}</h2>
          <p className="text-sm text-brand-300 uppercase tracking-widest">{project.genre} • {project.language}</p>
        </div>
        <div className="p-4 bg-brand-800">
          <div className="flex justify-between text-xs text-brand-300 mb-2">
            <span>Overall Progress</span>
            <div className="flex items-center gap-1">
               {!completed && <Clock size={12} className="text-accent" />}
               <span>{completed ? 'Complete' : `${progressPercentage}% • ~${formatTime(estimatedRemainingMs)}`}</span>
            </div>
          </div>
          <div className="w-full bg-brand-600 rounded-full h-2 overflow-hidden">
            <div className={`h-full transition-all duration-500 ease-out ${isCoolingDown ? 'bg-blue-500' : 'bg-accent'}`} style={{ width: `${progressPercentage}%` }} />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
           <button 
             onClick={() => setViewingIndex(-1)}
             className={`w-full text-left p-2 rounded mb-2 text-xs font-bold flex items-center gap-2 ${viewingIndex === -1 ? 'text-accent' : 'text-brand-400 hover:text-brand-200'}`}
           >
             <Eye size={12}/> Follow Writer (Auto)
           </button>

          {project.outline.map((chap, idx) => {
            const isBeingWritten = idx === currentChapIndex && !completed;
            const isDone = chap.isGenerated;
            const isViewing = idx === viewingIndex || (viewingIndex === -1 && idx === currentChapIndex);

            return (
              <button 
                key={chap.chapterNumber} 
                onClick={() => setViewingIndex(idx)}
                className={`w-full text-left p-3 rounded-lg text-sm transition-colors border relative overflow-hidden
                  ${isViewing ? 'bg-accent/10 border-accent text-brand-50' : isDone ? 'bg-brand-800 border-transparent text-brand-300 hover:bg-brand-700' : 'opacity-50 border-transparent text-brand-400'}
                `}
              >
                <div className="flex items-center gap-2 mb-1 relative z-10">
                  {isDone ? <CheckCircle2 size={14} className="text-green-500"/> : isBeingWritten ? <Loader2 size={14} className={`text-accent ${isCoolingDown ? 'animate-pulse' : 'animate-spin'}`}/> : <div className="w-3.5 h-3.5 rounded-full border border-brand-400"/>}
                  <span className="font-mono text-xs">Chapter {chap.chapterNumber}</span>
                </div>
                <div className="font-semibold truncate relative z-10">{chap.title}</div>
                {isBeingWritten && <div className="absolute bottom-0 left-0 h-0.5 bg-accent/50 animate-pulse w-full"/>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 bg-gray-100 relative flex flex-col">
        {renderNavbar()}

        <div className="flex-1 overflow-y-auto p-8 lg:p-12 relative bg-gray-100 flex justify-center">
          <div className="w-full max-w-2xl bg-white text-gray-900 min-h-full shadow-xl p-12 sm:p-16 rounded-sm border border-gray-200">
             
             {/* Show Cover only if viewing first chapter or cover explicitly? 
                 Let's show cover always at top of scroll if viewing chapter 1 or -1 (start) 
             */}
             {(activeChapterIndex === 0) && (
                 <div className="text-center mb-24 pb-12">
                   {project.coverImage && (
                     <div className="mb-12 shadow-2xl inline-block w-full max-w-[500px] mx-auto relative group overflow-hidden rounded-r-lg border-l-4 border-gray-900">
                        <div className="relative aspect-[2/3] w-full bg-gray-200">
                             <img src={`data:image/png;base64,${project.coverImage}`} className="absolute inset-0 w-full h-full object-cover" alt="Cover" />
                             <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-8 text-white text-center">
                                 <h1 className="text-4xl font-serif font-bold mb-2 drop-shadow-lg tracking-tight leading-tight">{project.selectedTitle?.title.toUpperCase()}</h1>
                                 <p className="text-lg font-sans tracking-[0.2em] opacity-90 drop-shadow-md">A {project.genre.toUpperCase()} BOOK</p>
                                 {project.authorName && <p className="text-md font-serif italic mt-2 opacity-80">By {project.authorName}</p>}
                             </div>
                        </div>
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                             <ImageRegenerator imageData={project.coverImage.replace('data:image/png;base64,', '')} prompt={project.coverPrompt || ""} onRegenerate={async (p) => { const newData = await regenerateIllustration(p); if(newData) onUpdateCover(newData); }} />
                        </div>
                     </div>
                   )}
                   {!project.coverImage && (
                       <h1 className="text-5xl font-serif font-bold text-gray-900 mb-4">{project.selectedTitle?.title}</h1>
                   )}
                 </div>
             )}

             {/* RENDER ACTIVE CHAPTER CONTENT */}
             {project.outline[activeChapterIndex] && (
                 <div className="mb-24 break-inside-avoid animate-fade-in">
                     <div className="text-center mb-8">
                        <p className="text-xs font-sans font-bold uppercase tracking-[0.2em] text-gray-400 mb-2">Chapter {project.outline[activeChapterIndex].chapterNumber}</p>
                        
                        {project.outline[activeChapterIndex].isGenerated ? (
                             <EditableContent 
                                content={project.outline[activeChapterIndex].title} 
                                onSave={(newTitle) => { const newOutline = [...project.outline]; newOutline[activeChapterIndex] = { ...newOutline[activeChapterIndex], title: newTitle }; updateProject(newOutline); }} 
                                prefs={project.stylePreferences} 
                                isChildren={false} 
                                customClass="text-3xl font-serif font-bold text-gray-900 text-center" 
                             />
                        ) : (
                            <h2 className="text-3xl font-serif font-bold text-gray-900">{project.outline[activeChapterIndex].title}</h2>
                        )}
                     </div>

                     {/* Image */}
                     {project.outline[activeChapterIndex].illustration && ( 
                         <ImageRegenerator 
                             imageData={project.outline[activeChapterIndex].illustration!} 
                             prompt={project.outline[activeChapterIndex].imagePrompt || ""} 
                             onRegenerate={async (p) => handleImageRegenerate(activeChapterIndex, p)} 
                         /> 
                     )}
                     
                     {/* Stream/Content */}
                     {isViewingStream && (isGenerating || isCoolingDown) ? (
                         <>
                            {currentIllustration && !project.outline[activeChapterIndex].illustration && ( 
                                <div className="mb-8 p-1 bg-white shadow-sm border border-gray-100 animate-fade-in">
                                    <img src={`data:image/png;base64,${currentIllustration}`} alt="Chapter Illustration" className="w-full h-auto"/>
                                </div> 
                            )}
                            {isGeneratingImage && !currentIllustration && ( 
                                <div className="w-full h-64 bg-gray-50 mb-8 flex flex-col items-center justify-center text-gray-400 border border-dashed border-gray-200 rounded">
                                    <ImageIcon className="w-8 h-8 mb-2 animate-bounce"/>
                                    <span className="text-sm font-sans tracking-wide">Illustrating Scene...</span>
                                </div> 
                            )}
                            
                            <div className="prose prose-lg font-serif text-gray-800 leading-relaxed text-justify">
                                <p>{streamingContent}<span className="inline-block w-2 h-5 bg-accent ml-1 animate-blink"></span></p>
                            </div>
                            
                            {isCoolingDown && ( 
                                <div className="flex flex-col items-center justify-center my-12 text-blue-500 gap-2">
                                    <ThermometerSun size={32} className="animate-bounce"/>
                                    <p className="font-sans text-sm tracking-wide">AI Cooldown Protocol (5s)</p>
                                </div> 
                            )}
                            <div ref={bottomRef}></div>
                         </>
                     ) : (
                         <EditableContent 
                            content={project.outline[activeChapterIndex].content || ""} 
                            onSave={(t) => handleContentUpdate(activeChapterIndex, t)} 
                            prefs={project.stylePreferences} 
                            isChildren={false} 
                         />
                     )}
                     
                     <div className="flex justify-center mt-12 text-gray-300 text-xl">❧</div>
                 </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Step4Generation;