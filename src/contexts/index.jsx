'use client';
import { AppProvider } from './AppContext';
import { ThemeProvider } from './ThemeContext';
import { NotificationProvider } from './NotificationContext';

// Combined providers component
export function Providers({ children }) {
  return (
    <ThemeProvider>
      <NotificationProvider maxNotifications={5}>
        <AppProvider>
          {children}
        </AppProvider>
      </NotificationProvider>
    </ThemeProvider>
  );
}

// Re-export all hooks and components for easy importing
export { AppProvider, useAppContext, useAppDispatch, useAuth, useGallery, useNews, useUI, useNotifications as useAppNotifications, ActionTypes } from './AppContext';
export { ThemeProvider, useTheme, useThemeStyles, themes } from './ThemeContext';
export { NotificationProvider, useNotifications, useNotificationActions, useNotificationCount, useHasNotifications, useNotificationsByType, NotificationTypes } from './NotificationContext';

// Default export
export default Providers;