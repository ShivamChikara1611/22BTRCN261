import { useState } from 'react';
import loggingService from '../services/LoggingMiddleware';

type NotificationSeverity = 'success' | 'error' | 'warning' | 'info';

interface NotificationState {
  open: boolean;
  message: string;
  severity: NotificationSeverity;
}

/**
 * Custom hook for managing notifications/snackbars
 */
export const useNotification = () => {
  const [notification, setNotification] = useState<NotificationState>({
    open: false,
    message: '',
    severity: 'info'
  });

  /**
   * Show a notification
   */
  const showNotification = (message: string, severity: NotificationSeverity = 'info') => {
    setNotification({
      open: true,
      message,
      severity
    });
    
    loggingService.info('hook', `Notification shown: ${severity} - ${message}`);
  };

  /**
   * Hide the notification
   */
  const hideNotification = () => {
    setNotification(prev => ({
      ...prev,
      open: false
    }));
  };

  /**
   * Convenience methods for different notification types
   */
  const showSuccess = (message: string) => showNotification(message, 'success');
  const showError = (message: string) => showNotification(message, 'error');
  const showWarning = (message: string) => showNotification(message, 'warning');
  const showInfo = (message: string) => showNotification(message, 'info');

  return {
    notification,
    showNotification,
    hideNotification,
    showSuccess,
    showError,
    showWarning,
    showInfo
  };
};