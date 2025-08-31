'use client';
import { memo, useCallback } from 'react';
import { useNotifications, NotificationTypes } from '@/contexts/NotificationContext';
import { XMarkIcon, CheckCircleIcon, ExclamationTriangleIcon, InformationCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

// Individual notification component
const NotificationItem = memo(({ notification, onRemove }) => {
  const { id, type, message, title, loading } = notification;

  const getIcon = useCallback(() => {
    switch (type) {
      case NotificationTypes.SUCCESS:
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case NotificationTypes.ERROR:
        return <XCircleIcon className="w-5 h-5 text-red-500" />;
      case NotificationTypes.WARNING:
        return <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500" />;
      case NotificationTypes.INFO:
      default:
        return <InformationCircleIcon className="w-5 h-5 text-blue-500" />;
    }
  }, [type]);

  const getBackgroundColor = useCallback(() => {
    switch (type) {
      case NotificationTypes.SUCCESS:
        return 'bg-green-50 border-green-200';
      case NotificationTypes.ERROR:
        return 'bg-red-50 border-red-200';
      case NotificationTypes.WARNING:
        return 'bg-yellow-50 border-yellow-200';
      case NotificationTypes.INFO:
      default:
        return 'bg-blue-50 border-blue-200';
    }
  }, [type]);

  const handleRemove = useCallback(() => {
    onRemove(id);
  }, [id, onRemove]);

  return (
    <div
      className={`
        relative p-4 rounded-lg border shadow-sm transition-all duration-300 ease-in-out
        transform hover:scale-105 hover:shadow-md
        ${getBackgroundColor()}
      `}
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          {loading ? (
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          ) : (
            getIcon()
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          {title && (
            <h4 className="text-sm font-medium text-gray-900 mb-1">
              {title}
            </h4>
          )}
          <p className="text-sm text-gray-700">
            {message}
          </p>
        </div>
        
        <button
          onClick={handleRemove}
          className="
            flex-shrink-0 p-1 rounded-full hover:bg-gray-200 
            transition-colors duration-200 focus:outline-none 
            focus:ring-2 focus:ring-gray-400
          "
          aria-label="Tutup notifikasi"
        >
          <XMarkIcon className="w-4 h-4 text-gray-500" />
        </button>
      </div>
    </div>
  );
});

NotificationItem.displayName = 'NotificationItem';

// Main notification container
const NotificationContainer = memo(() => {
  const { notifications, removeNotification } = useNotifications();

  if (!notifications.length) {
    return null;
  }

  return (
    <div 
      className="
        fixed top-4 right-4 z-50 space-y-2 max-w-sm w-full
        pointer-events-none
      "
      aria-label="Notifikasi"
    >
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className="
            pointer-events-auto animate-slide-in-right
            transform transition-all duration-300 ease-out
          "
        >
          <NotificationItem
            notification={notification}
            onRemove={removeNotification}
          />
        </div>
      ))}
    </div>
  );
});

NotificationContainer.displayName = 'NotificationContainer';

export default NotificationContainer;