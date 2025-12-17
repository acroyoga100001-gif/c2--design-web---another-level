'use client';

import React from 'react';
import { useAppContext } from '../context/AppContext';
import { StatusChangeNotification } from '../types';
import { Check, X, Clock, Calendar, TrendingUp, XCircle } from 'lucide-react';

const NotificationsPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { 
    notifications, 
    approveStatusChange, 
    rejectStatusChange, 
    dismissNotification,
    unreadNotificationsCount 
  } = useAppContext();

  const pendingNotifications = notifications.filter(n => n.approved === null).reverse();
  const resolvedNotifications = notifications.filter(n => n.approved !== null).reverse().slice(0, 10);

  const getStatusLabel = (status: string, type: 'time' | 'marketing') => {
    if (type === 'time') {
      return status === 'UPCOMING EXPERIENCES' ? 'Upcoming Experiences' : 
             status === 'PAST EXPERIENCES' ? 'Past Experiences' : 
             status === 'ONGOING' ? 'Ongoing' : status;
    }
    return status;
  };

  const getStatusColor = (status: string, type: 'time' | 'marketing') => {
    if (type === 'time') {
      return status === 'UPCOMING EXPERIENCES' ? 'bg-blue-100 text-blue-700' : 
             status === 'ONGOING' ? 'bg-yellow-100 text-yellow-700' :
             status === 'PAST EXPERIENCES' ? 'bg-gray-100 text-gray-700' : 'bg-gray-100 text-gray-700';
    }
    // Marketing status colors
    if (status === 'AVAILABLE') return 'bg-green-100 text-green-700';
    if (status.includes('SPOTS LEFT')) return 'bg-yellow-100 text-yellow-700';
    if (status === 'FULLY BOOKED') return 'bg-red-100 text-red-700';
    return 'bg-gray-100 text-gray-700';
  };

  const NotificationItem: React.FC<{ notification: StatusChangeNotification }> = ({ notification }) => {
    const isTimeStatus = notification.statusField === 'timeStatus';
    
    return (
      <div className="p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {isTimeStatus ? (
                <Calendar size={16} className="text-blue-500" />
              ) : (
                <TrendingUp size={16} className="text-yellow-500" />
              )}
              <span className="text-sm font-bold text-gray-800">{notification.eventTitle}</span>
            </div>
            
            <div className="text-xs text-gray-600 mb-2">
              <span className="font-semibold">Status Change:</span>{' '}
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusColor(notification.oldStatus, isTimeStatus ? 'time' : 'marketing')}`}>
                {getStatusLabel(notification.oldStatus, isTimeStatus ? 'time' : 'marketing')}
              </span>
              {' → '}
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusColor(notification.newStatus, isTimeStatus ? 'time' : 'marketing')}`}>
                {getStatusLabel(notification.newStatus, isTimeStatus ? 'time' : 'marketing')}
              </span>
            </div>
            
            <div className="text-xs text-gray-400">
              {new Date(notification.createdAt).toLocaleString()}
            </div>
          </div>
          
          {notification.approved === null ? (
            <div className="flex gap-2">
              <button
                onClick={() => {
                  approveStatusChange(notification.id);
                  if (unreadNotificationsCount === 1) {
                    setTimeout(onClose, 300);
                  }
                }}
                className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                title="Approve"
              >
                <Check size={16} />
              </button>
              <button
                onClick={() => {
                  rejectStatusChange(notification.id);
                  if (unreadNotificationsCount === 1) {
                    setTimeout(onClose, 300);
                  }
                }}
                className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                title="Reject"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {notification.approved ? (
                <span className="text-xs text-green-600 font-bold flex items-center gap-1">
                  <Check size={14} /> Approved
                </span>
              ) : (
                <span className="text-xs text-red-600 font-bold flex items-center gap-1">
                  <XCircle size={14} /> Rejected
                </span>
              )}
              <button
                onClick={() => dismissNotification(notification.id)}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                title="Dismiss"
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-xl">
      <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <Clock size={18} className="text-gray-600" />
          <h3 className="font-bold text-gray-800">Status Notifications</h3>
          {unreadNotificationsCount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {unreadNotificationsCount}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={18} />
        </button>
      </div>
      
      <div className="max-h-96 overflow-y-auto">
        {pendingNotifications.length === 0 && resolvedNotifications.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <Clock size={32} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">No notifications</p>
          </div>
        ) : (
          <>
            {pendingNotifications.length > 0 && (
              <div>
                <div className="px-4 py-2 bg-yellow-50 border-b border-yellow-100">
                  <span className="text-xs font-bold text-yellow-700 uppercase">Pending Approval</span>
                </div>
                {pendingNotifications.map(notification => (
                  <NotificationItem key={notification.id} notification={notification} />
                ))}
              </div>
            )}
            
            {resolvedNotifications.length > 0 && (
              <div>
                <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                  <span className="text-xs font-bold text-gray-600 uppercase">Recent</span>
                </div>
                {resolvedNotifications.map(notification => (
                  <NotificationItem key={notification.id} notification={notification} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default NotificationsPanel;

