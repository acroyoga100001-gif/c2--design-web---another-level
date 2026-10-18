'use client';

import React from 'react';
import { AlertTriangle, X, Edit2, CheckCircle } from 'lucide-react';

interface FieldWarningModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  uneditedFields: string[];
  eventTitle: string;
}

const FieldWarningModal: React.FC<FieldWarningModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  uneditedFields,
  eventTitle
}) => {
  if (!isOpen) return null;

  const fieldLabels: Record<string, string> = {
    'description': 'Description',
    'program': 'Program',
    'guidelines': 'Guidelines',
    'foodInfo': 'Food Information',
    'individuallyOrWithSomeone': 'Individually or with Someone',
    'aboutTeacher': 'About Teacher/Training',
    'targetAudience': 'Target Audience',
    'priceInfo': 'Price Information'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-yellow-50 to-orange-50 border-b border-yellow-200 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="text-yellow-600" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Review Before Publishing</h3>
              <p className="text-sm text-gray-600 mt-1">Some fields haven't been edited yet</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/50 rounded-full transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-6">
            <p className="text-gray-700 mb-4">
              The following fields for <strong className="text-brand-dark">"{eventTitle}"</strong> were pre-filled from the template and haven't been customized yet:
            </p>
            
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-4">
              <ul className="space-y-2">
                {uneditedFields.map(field => (
                  <li key={field} className="flex items-center gap-2 text-sm">
                    <Edit2 size={16} className="text-yellow-600 flex-shrink-0" />
                    <span className="text-gray-700">
                      <strong>{fieldLabels[field] || field}</strong>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> You can publish the event as-is, but we recommend reviewing and customizing these fields to ensure the information is accurate and relevant to your specific event.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
            >
              Go Back and Edit
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 px-6 py-3 bg-brand-accent text-white font-bold rounded-xl hover:bg-brand-accent/90 transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle size={18} />
              Publish Anyway
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FieldWarningModal;








