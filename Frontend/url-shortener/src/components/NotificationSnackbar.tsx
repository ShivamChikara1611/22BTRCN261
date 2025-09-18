import React from 'react';
import { Snackbar, Alert } from '@mui/material';

interface NotificationState {
  open: boolean;
  message: string;
  severity: 'success' | 'error' | 'warning' | 'info';
}

interface NotificationSnackbarProps {
  notification: NotificationState;
  onClose: () => void;
}

/**
 * Notification snackbar component
 */
const NotificationSnackbar: React.FC<NotificationSnackbarProps> = ({ 
  notification, 
  onClose 
}) => {
  return (
    <Snackbar
      open={notification.open}
      autoHideDuration={4000}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      sx={{ zIndex: 9999 }}
    >
      <Alert 
        severity={notification.severity} 
        onClose={onClose}
        variant="filled"
        sx={{ 
          minWidth: 300,
          '& .MuiAlert-message': {
            fontSize: '0.875rem'
          }
        }}
      >
        {notification.message}
      </Alert>
    </Snackbar>
  );
};

export default NotificationSnackbar;