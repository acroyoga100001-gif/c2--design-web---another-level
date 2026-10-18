'use client';

import React from 'react';
import { Lightbulb, TrendingUp, Users, Layout, PenTool, Download, Check } from 'lucide-react';

interface Props {
  currentStepIndex: number; // 0 to 5
  onStepClick?: (index: number) => void;
  labels: string[];
}

const StepIndicator: React.FC<Props> = ({ currentStepIndex, onStepClick, labels }) => {
  const icons = [Lightbulb, TrendingUp, Users, Layout, PenTool, Download];

  return (
    <div className="w-full px-4 py-2">
      <div className="relative flex items-center justify-between w-full">
        
        {/* Connection Line Background */}
        <div className="absolute top-[35%] left-0 w-full h-0.5 bg-brand-accent/30 -z-10 rounded" />
        
        {/* Connection Line Progress */}
        <div 
          className="absolute top-[35%] left-0 h-0.5 bg-brand-accent -z-10 rounded transition-all duration-500 ease-in-out"
          style={{ width: `${(currentStepIndex / (icons.length - 1)) * 100}%` }}
        />

        {icons.map((IconRef, index) => {
          const isActive = index === currentStepIndex;
          const isCompleted = index < currentStepIndex;
          const isUnlockable = index <= currentStepIndex; 
          const DisplayIcon = isCompleted ? Check : IconRef;

          return (
            <div key={index} className="flex flex-col items-center flex-1">
              <button 
                onClick={() => isUnlockable && onStepClick && onStepClick(index)}
                disabled={!isUnlockable}
                className={`flex flex-col items-center group relative focus:outline-none ${isUnlockable ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <div 
                  className={`
                    w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2 sm:border-4 transition-all duration-300 z-10 mb-1
                    ${isActive 
                      ? 'bg-brand-accent border-brand-accent text-white shadow-lg scale-110' 
                      : isCompleted 
                        ? 'bg-brand-accent border-brand-accent text-white hover:bg-brand-accent/90 scale-100' 
                        : 'bg-white/60 border-brand-accent/30 text-brand-gray' 
                    }
                  `}
                >
                  <DisplayIcon size={isActive || isCompleted ? 16 : 14} className="sm:w-5 sm:h-5" strokeWidth={2.5} />
                </div>
                
                {/* Label - Always visible below icon */}
                <span 
                  className={`
                    text-[9px] sm:text-[10px] uppercase tracking-wider font-heading font-bold transition-all duration-300 text-center whitespace-nowrap
                    ${isActive ? 'text-brand-accent opacity-100' : isCompleted ? 'text-brand-dark opacity-100' : 'text-brand-gray opacity-60'}
                  `}
                >
                  {labels[index]}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StepIndicator;





