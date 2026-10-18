
import React, { useState } from 'react';
import { RefreshCw, Edit2, X, Check, Image as ImageIcon, Copy } from 'lucide-react';

interface Props {
  imageData: string;
  prompt: string;
  onRegenerate: (newPrompt: string) => Promise<void>;
}

const ImageRegenerator: React.FC<Props> = ({ imageData, prompt, onRegenerate }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState(prompt || "No prompt metadata available.");
  const [showCopied, setShowCopied] = useState(false);

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    await onRegenerate(currentPrompt);
    setIsRegenerating(false);
    setIsEditing(false);
  };

  const copyToClipboard = () => {
      navigator.clipboard.writeText(currentPrompt).then(() => {
          setShowCopied(true);
          setTimeout(() => setShowCopied(false), 2000);
      });
  };

  return (
    <div 
      className="relative mb-8 group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* The Image */}
      <div className={`p-1 bg-white shadow-sm border border-gray-100 transition-opacity ${isRegenerating ? 'opacity-50' : 'opacity-100'}`}>
         <img 
           src={`data:image/png;base64,${imageData}`} 
           alt="Chapter Illustration" 
           className="w-full h-auto"
         />
      </div>

      {/* Loading Overlay */}
      {isRegenerating && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm z-10">
           <RefreshCw className="w-10 h-10 text-accent animate-spin mb-2"/>
           <p className="text-brand-800 font-bold text-sm">Painting new art...</p>
        </div>
      )}

      {/* Action Buttons (Hover) */}
      {!isEditing && !isRegenerating && isHovered && (
        <div className="absolute top-4 right-4 flex gap-2">
            <button
            onClick={copyToClipboard}
            className="bg-black/70 hover:bg-brand-600 text-white px-3 py-2 rounded-lg backdrop-blur-md shadow-xl flex items-center gap-2 text-xs font-bold transition-all transform hover:scale-105"
            title="Copy prompt"
            >
            {showCopied ? <Check size={14} className="text-green-400"/> : <Copy size={14}/>}
            {showCopied ? 'Copied' : 'Copy Prompt'}
            </button>
            <button
            onClick={() => setIsEditing(true)}
            className="bg-black/70 hover:bg-accent text-white px-3 py-2 rounded-lg backdrop-blur-md shadow-xl flex items-center gap-2 text-xs font-bold transition-all transform hover:scale-105"
            >
            <Edit2 size={14} /> Regenerate Art
            </button>
        </div>
      )}

      {/* Editor Modal (Inline) */}
      {isEditing && (
        <div className="absolute inset-0 bg-brand-900/95 backdrop-blur-md z-20 flex flex-col items-center justify-center p-8 text-center rounded-sm">
           <h4 className="text-white font-bold text-lg mb-2 flex items-center gap-2">
             <ImageIcon size={20} className="text-accent"/> Art Director
           </h4>
           <p className="text-gray-400 text-xs mb-4">Edit the prompt below to guide the AI artist.</p>
           
           <textarea 
             value={currentPrompt}
             onChange={(e) => setCurrentPrompt(e.target.value)}
             className="w-full h-32 bg-black/50 border border-gray-700 rounded p-4 text-sm text-gray-200 focus:border-accent outline-none mb-4 resize-none"
           />
           
           <div className="flex gap-3">
             <button 
               onClick={() => setIsEditing(false)}
               className="px-4 py-2 rounded border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-colors text-xs font-bold flex items-center gap-1"
             >
               <X size={14}/> Cancel
             </button>
             <button 
               onClick={handleRegenerate}
               disabled={isRegenerating}
               className="px-4 py-2 rounded bg-accent hover:bg-accent-hover text-white transition-colors text-xs font-bold flex items-center gap-1 shadow-lg"
             >
               <RefreshCw size={14} className={isRegenerating ? 'animate-spin' : ''}/> 
               {isRegenerating ? 'Generating...' : 'Generate New Version'}
             </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default ImageRegenerator;
