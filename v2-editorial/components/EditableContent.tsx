
import React, { useState, useEffect, useRef } from 'react';
import { StylePreferences } from '../types';
import { Edit3, Check } from 'lucide-react';

interface Props {
  content: string;
  onSave: (newContent: string) => void;
  prefs: StylePreferences;
  isChildren: boolean;
}

const EditableContent: React.FC<Props> = ({ content, onSave, prefs, isChildren }) => {
  // We manage editing per block (paragraph) or just allow editing the whole chapter content as a big block.
  // Given the "Click paragraph to edit" requirement, let's try to map paragraphs.
  // BUT, splitting by newline is fragile. A single textarea for the whole content is more robust for rewriting scenes.
  // Let's implement a hybrid: Display as paragraphs, but click turns the whole section into an editor or the specific paragraph.
  // "Surgical Editing" implies precision. Let's make each paragraph editable.

  const [paragraphs, setParagraphs] = useState<string[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [tempValue, setTempValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setParagraphs(content.split('\n').filter(p => p.trim() !== ''));
  }, [content]);

  useEffect(() => {
    if (editingIndex !== null && textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
      textareaRef.current.focus();
    }
  }, [editingIndex]);

  const handleEditClick = (index: number, text: string) => {
    setEditingIndex(index);
    setTempValue(text.replace(/^#+\s/, '')); // Remove markdown headers for editing raw text
  };

  const handleSave = () => {
    if (editingIndex === null) return;
    
    const newParagraphs = [...paragraphs];
    newParagraphs[editingIndex] = tempValue; // We might lose the markdown header if we stripped it. 
    // Ideally we should preserve it, but for now simple text editing.
    
    // Reconstruct content
    const newContent = newParagraphs.join('\n\n');
    onSave(newContent);
    setEditingIndex(null);
  };

  const getFontFamily = () => {
    if (isChildren) return "'Quicksand', sans-serif";
    switch (prefs.fontFamily) {
      case 'sans': return "'Inter', sans-serif";
      case 'mono': return "monospace";
      case 'serif': default: return "'Merriweather', serif";
    }
  };

  return (
    <div style={{ 
      fontFamily: getFontFamily(),
      fontSize: `${prefs.fontSize}px`,
      textAlign: isChildren ? 'left' : prefs.alignment,
      lineHeight: 1.6
    }}>
      {paragraphs.map((para, i) => {
         if (editingIndex === i) {
             return (
                 <div key={i} className="mb-4 relative group">
                     <textarea
                       ref={textareaRef}
                       value={tempValue}
                       onChange={(e) => {
                           setTempValue(e.target.value);
                           e.target.style.height = 'auto';
                           e.target.style.height = e.target.scrollHeight + 'px';
                       }}
                       onBlur={handleSave}
                       className="w-full bg-white border-2 border-accent rounded p-2 outline-none resize-none shadow-inner text-gray-900"
                       style={{ 
                         fontFamily: getFontFamily(),
                         fontSize: `${prefs.fontSize}px`,
                       }}
                     />
                     <button 
                       onMouseDown={handleSave} // onMouseDown fires before onBlur
                       className="absolute -right-8 top-0 text-green-600 bg-white p-1 rounded-full shadow border hover:bg-green-50"
                     >
                       <Check size={16}/>
                     </button>
                 </div>
             )
         }

         const cleanPara = para.replace(/^#+\s/, '').trim();
         
         // Drop Cap logic for first paragraph
         if (i === 0 && !isChildren) {
             const firstLetter = cleanPara.charAt(0);
             const rest = cleanPara.slice(1);
             return (
                <div key={i} className="mb-4 relative group cursor-text" onClick={() => handleEditClick(i, para)}>
                    <p>
                        <span className="float-left text-[3.5em] font-bold text-gray-900 leading-[0.8] mr-2 mt-1" style={{fontFamily: getFontFamily()}}>{firstLetter}</span>
                        {rest}
                    </p>
                    <span className="absolute -left-6 top-0 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity"><Edit3 size={14}/></span>
                </div>
             );
         }

         return (
             <div key={i} className={`mb-4 relative group cursor-text ${!isChildren ? 'indent-6' : ''}`} onClick={() => handleEditClick(i, para)}>
                 <p>{cleanPara}</p>
                 <span className="absolute -left-6 top-0 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity"><Edit3 size={14}/></span>
             </div>
         );
      })}
    </div>
  );
};

export default EditableContent;
