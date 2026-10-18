'use client';

import React from 'react';
import { Users, TrendingUp } from 'lucide-react';
import { calculateCapacityPercentage } from '../utils/eventStatusCalculator';

interface EventProgressBarProps {
  eventId: string;
  maxCapacity: number;
  paidRegistrations: number;
  isAdmin: boolean;
}

const EventProgressBar: React.FC<EventProgressBarProps> = ({
  eventId,
  maxCapacity,
  paidRegistrations,
  isAdmin
}) => {
  if (!isAdmin || !maxCapacity || maxCapacity === 0) return null;

  const percentage = calculateCapacityPercentage(paidRegistrations, maxCapacity);
  const spotsLeft = maxCapacity - paidRegistrations;

  // Determine color based on percentage
  const getColorClass = () => {
    if (percentage < 25) return 'bg-green-500';
    if (percentage < 75) return 'bg-yellow-500';
    if (percentage < 90) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getBgColorClass = () => {
    if (percentage < 25) return 'bg-green-50 border-green-200';
    if (percentage < 75) return 'bg-yellow-50 border-yellow-200';
    if (percentage < 90) return 'bg-orange-50 border-orange-200';
    return 'bg-red-50 border-red-200';
  };

  return (
    <div className={`${getBgColorClass()} border rounded-2xl p-6 mb-8 shadow-lg`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
            <Users className="text-brand-accent" size={20} />
          </div>
          <div>
            <h4 className="font-bold text-gray-900 text-sm uppercase tracking-wide">
              Registration Progress
            </h4>
            <p className="text-xs text-gray-600 mt-1">
              Admin View Only
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">
            {percentage}%
          </div>
          <div className="text-xs text-gray-600">
            Capacity Filled
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner">
          <div
            className={`${getColorClass()} h-full rounded-full transition-all duration-500 ease-out flex items-center justify-end pr-2`}
            style={{ width: `${Math.min(100, percentage)}%` }}
          >
            {percentage > 15 && (
              <span className="text-white text-[10px] font-bold">
                {paidRegistrations}/{maxCapacity}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={14} className="text-green-600" />
            <span className="text-xs font-bold text-gray-600 uppercase">Paid</span>
          </div>
          <div className="text-xl font-bold text-gray-900">
            {paidRegistrations}
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Users size={14} className="text-brand-accent" />
            <span className="text-xs font-bold text-gray-600 uppercase">Spots Left</span>
          </div>
          <div className="text-xl font-bold text-gray-900">
            {spotsLeft > 0 ? spotsLeft : 0}
          </div>
        </div>
      </div>

      {/* Warning if almost full */}
      {percentage >= 90 && spotsLeft > 0 && (
        <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded-lg">
          <p className="text-xs font-bold text-red-800">
            ⚠️ Only {spotsLeft} spot{spotsLeft !== 1 ? 's' : ''} remaining!
          </p>
        </div>
      )}

      {spotsLeft === 0 && (
        <div className="mt-4 p-3 bg-red-200 border border-red-400 rounded-lg">
          <p className="text-xs font-bold text-red-900">
            🎯 FULLY BOOKED - Event is at maximum capacity
          </p>
        </div>
      )}
    </div>
  );
};

export default EventProgressBar;








