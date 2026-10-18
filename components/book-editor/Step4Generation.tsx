'use client';

import React, { useEffect, useState } from 'react';
import { BookProject, ChapterOutline, Genre } from '@/types';
import { generateChapterContentStream, generateChapterIllustration, generateBookCover } from '@/utils/bookEditorService';
import { Loader2, CheckCircle2, FileText } from 'lucide-react';

interface Props {
  project: BookProject;
  updateProject: (outline: ChapterOutline[]) => void;
  onUpdateCover: (coverImage: string) => void;
  onUpdateStyle: (prefs: any) => void;
  onGenerationComplete: () => void; 
  uiLanguage: string;
}

const Step4Generation: React.FC<Props> = ({ project, updateProject, onUpdateCover, onUpdateStyle, onGenerationComplete, uiLanguage }) => {
  const [currentChapIndex, setCurrentChapIndex] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [completed, setCompleted] = useState(false);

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
    if (!isGenerating) {
      generateCurrentChapter();
    }
  }, [currentChapIndex, project.outline, completed, isGenerating]);

  useEffect(() => {
    if (!project.coverImage && project.selectedTitle && !isGenerating && !completed) {
      generateBookCover(project.selectedTitle.title, project.genre, project.thinkingLevel)
        .then(cover => {
           if (cover) onUpdateCover(cover);
        })
        .catch(err => console.error("Cover gen error", err));
    }
  }, []);

  const getThinkingBudget = (level: string): number => {
      switch(level) {
          case 'MASTERPIECE': return 8192;
          case 'DEEP': return 4096;
          case 'FAST': default: return 1024;
      }
  };

  const generateCurrentChapter = async () => {
    setIsGenerating(true);
    setStreamingContent('');
    
    const chapter = project.outline[currentChapIndex];
    const prevChap = currentChapIndex > 0 ? project.outline[currentChapIndex - 1] : null;
    const prevSummary = prevChap ? `Chapter ${prevChap.chapterNumber} ended with: ${prevChap.keyMoment}` : undefined;

    try {
      const stream = await generateChapterContentStream(
        chapter,
        project.bible!,
        project.genre,
        project.selectedTitle!.title,
        project.language,
        getThinkingBudget(project.thinkingLevel),
        prevSummary,
        project.sourceMaterial
      );

      const reader = stream.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.text) {
                fullContent += data.text;
                setStreamingContent(fullContent);
              }
            } catch (e) {
              // Ignore parse errors
            }
          }
        }
      }

      const updatedOutline = [...project.outline];
      updatedOutline[currentChapIndex] = {
        ...chapter,
        content: fullContent,
        isGenerated: true
      };
      updateProject(updatedOutline);
      
      // Generate illustration
      if (project.genre === Genre.CHILDREN || chapter.imagePrompt) {
        try {
          const illustration = await generateChapterIllustration(
            chapter.title,
            chapter.description,
            project.genre,
            project.thinkingLevel
          );
          if (illustration) {
            updatedOutline[currentChapIndex] = {
              ...updatedOutline[currentChapIndex],
              illustration: illustration.data,
              imagePrompt: illustration.prompt
            };
            updateProject(updatedOutline);
          }
        } catch (err) {
          console.error("Illustration error", err);
        }
      }

      setCurrentChapIndex(prev => prev + 1);
    } catch (error) {
      console.error("Generation error", error);
    } finally {
      setIsGenerating(false);
      setStreamingContent('');
    }
  };

  const currentChapter = project.outline[currentChapIndex];
  const generatedChapters = project.outline.filter(ch => ch.isGenerated).length;

  return (
    <div className="max-w-7xl mx-auto p-6 animate-fade-in">
      <div className="mb-8">
        <h2 className="text-3xl font-heading font-bold text-brand-dark mb-2">Generation Progress</h2>
        <p className="text-brand-gray">
          {completed 
            ? `All ${project.outline.length} chapters generated successfully!`
            : `Generating chapter ${currentChapIndex + 1} of ${project.outline.length}...`
          }
        </p>
        <div className="mt-4 w-full bg-white/60 rounded-full h-2">
          <div 
            className="bg-brand-accent h-2 rounded-full transition-all duration-300"
            style={{ width: `${(generatedChapters / project.outline.length) * 100}%` }}
          />
        </div>
      </div>

      {isGenerating && currentChapter && (
        <div className="glass-panel rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Loader2 className="w-6 h-6 text-brand-accent animate-spin" />
            <h3 className="text-xl font-heading font-bold text-brand-dark">
              Chapter {currentChapter.chapterNumber}: {currentChapter.title}
            </h3>
          </div>
          {streamingContent && (
            <div className="prose max-w-none text-brand-dark">
              <div dangerouslySetInnerHTML={{ __html: streamingContent.replace(/\n/g, '<br />') }} />
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {project.outline.map((chapter, idx) => (
          <div 
            key={chapter.chapterNumber}
            className={`glass-card rounded-xl p-4 ${idx === currentChapIndex && isGenerating ? 'ring-2 ring-brand-accent' : ''}`}
          >
            <div className="flex items-center gap-2 mb-2">
              {chapter.isGenerated ? (
                <CheckCircle2 className="w-5 h-5 text-green-500" />
              ) : idx === currentChapIndex && isGenerating ? (
                <Loader2 className="w-5 h-5 text-brand-accent animate-spin" />
              ) : (
                <FileText className="w-5 h-5 text-brand-gray" />
              )}
              <span className="font-heading font-bold text-brand-dark">
                Chapter {chapter.chapterNumber}
              </span>
            </div>
            <h4 className="font-heading font-semibold text-brand-dark mb-2">{chapter.title}</h4>
            {chapter.content && (
              <p className="text-sm text-brand-gray line-clamp-3">{chapter.content.substring(0, 150)}...</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Step4Generation;





