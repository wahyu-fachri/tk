'use client';
import { createContext, useContext, useReducer, useMemo, useCallback } from 'react';

// Notification types
export const NotificationTypes = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
};

// Initial state
const initialState = {
  notifications: [],
  maxNotifications: 5
};

// Action types
const ActionTypes = {
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  CLEAR_ALL_NOTIFICATIONS: 'CLEAR_ALL_NOTIFICATIONS',
  UPDATE_NOTIFICATION: 'UPDATE_NOTIFICATION'
};

// Reducer
function notificationReducer(state, action) {
  switch (action.type) {
    case ActionTypes.ADD_NOTIFICATION: {
      const newNotification = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        ...action.payload
      };

      // Keep only the latest notifications (FIFO)
      const updatedNotifications = [
        newNotification,
        ...state.notifications.slice(0, state.maxNotifications - 1)
      ];

      return {
        ...state,
        notifications: updatedNotifications
      };
    }

    case ActionTypes.REMOVE_NOTIFICATION:
      return {
        ...state,
        notifications: state.notifications.filter(
          notification => notification.id !== action.payload
        )
      };

    case ActionTypes.CLEAR_ALL_NOTIFICATIONS:
      return {
        ...state,
        notifications: []
      };

    case ActionTypes.UPDATE_NOTIFICATION:
      return {
        ...state,
        notifications: state.notifications.map(notification =>
          notification.id === action.payload.id
            ? { ...notification, ...action.payload.updates }
            : notification
        )
      };

    default:
      return state;
  }
}

// Context
const NotificationContext = createContext();

// Provider component
export function NotificationProvider({ children, maxNotifications = 5 }) {
  const [state, dispatch] = useReducer(notificationReducer, {
    ...initialState,
    maxNotifications
  });

  // Actions
  const addNotification = useCallback((notification) => {
    const { type = NotificationTypes.INFO, autoRemove = true, duration = 5000 } = notification;
    
    dispatch({
      type: ActionTypes.ADD_NOTIFICATION,
      payload: {
        ...notification,
        type,
        autoRemove,
        duration
      }
    });

    // Auto remove notification if enabled
    if (autoRemove && duration > 0) {
      setTimeout(() => {
        dispatch({
          type: ActionTypes.REMOVE_NOTIFICATION,
          payload: notification.id || Date.now().toString()
        });
      }, duration);
    }
  }, []);

  const removeNotification = useCallback((id) => {
    dispatch({
      type: ActionTypes.REMOVE_NOTIFICATION,
      payload: id
    });
  }, []);

  const clearAllNotifications = useCallback(() => {
    dispatch({ type: ActionTypes.CLEAR_ALL_NOTIFICATIONS });
  }, []);

  const updateNotification = useCallback((id, updates) => {
    dispatch({
      type: ActionTypes.UPDATE_NOTIFICATION,
      payload: { id, updates }
    });
  }, []);

  // Convenience methods for different notification types
  const showSuccess = useCallback((message, options = {}) => {
    addNotification({
      type: NotificationTypes.SUCCESS,
      message,
      ...options
    });
  }, [addNotification]);

  const showError = useCallback((message, options = {}) => {
    addNotification({
      type: NotificationTypes.ERROR,
      message,
      duration: 8000, // Errors stay longer by default
      ...options
    });
  }, [addNotification]);

  const showWarning = useCallback((message, options = {}) => {
    addNotification({
      type: NotificationTypes.WARNING,
      message,
      duration: 6000,
      ...options
    });
  }, [addNotification]);

  const showInfo = useCallback((message, options = {}) => {
    addNotification({
      type: NotificationTypes.INFO,
      message,
      ...options
    });
  }, [addNotification]);

  // Loading notification helper
  const showLoading = useCallback((message, options = {}) => {
    return addNotification({
      type: NotificationTypes.INFO,
      message,
      autoRemove: false,
      loading: true,
      ...options
    });
  }, [addNotification]);

  // Context value
  const contextValue = useMemo(() => ({
    notifications: state.notifications,
    addNotification,
    removeNotification,
    clearAllNotifications,
    updateNotification,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showLoading,
    count: state.notifications.length,
    hasNotifications: state.notifications.length > 0
  }), [
    state.notifications,
    addNotification,
    removeNotification,
    clearAllNotifications,
    updateNotification,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showLoading
  ]);

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
}

// Hook to use notifications
export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

// Hook for specific notification types
export function useNotificationActions() {
  const { showSuccess, showError, showWarning, showInfo, showLoading } = useNotifications();
  
  return useMemo(() => ({
    success: showSuccess,
    error: showError,
    warning: showWarning,
    info: showInfo,
    loading: showLoading
  }), [showSuccess, showError, showWarning, showInfo, showLoading]);
}

// Selector hooks
export function useNotificationCount() {
  const { count } = useNotifications();
  return count;
}

export function useHasNotifications() {
  const { hasNotifications } = useNotifications();
  return hasNotifications;
}

export function useNotificationsByType(type) {
  const { notifications } = useNotifications();
  return useMemo(() => 
    notifications.filter(notification => notification.type === type),
    [notifications, type]
  );
}