import React, { useState, useEffect } from 'react';
import { Container, CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import Header from './components/Header';
import TabNavigation from './components/TabNavigation';
import UrlShortenerTab from './components/UrlShortenerTab';
import StatisticsTab from './components/StatisticsTab';
import NotificationSnackbar from './components/NotificationSnackbar';
import { useUrlStorage } from './hooks/useUrlStorage';
import { useNotification } from './hooks/useNotification';
import applicationLogger from './services/LoggingMiddleware';

// Create Material-UI theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#667eea',
    },
    secondary: {
      main: '#764ba2',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
  },
});

/**
 * Main Application Component
 */
function App() {
  const [currentTab, setCurrentTab] = useState(0);
  
  // Custom hooks
  const {
    shortenedUrls,
    statistics,
    addShortenedUrls,
    addStatistics,
    updateClickStatistics,
    deleteUrl,
    isShortCodeTaken,
    findUrlByShortCode
  } = useUrlStorage();
  
  const { 
    notification, 
    hideNotification, 
    showNotification 
  } = useNotification();

  // Initialize application
  useEffect(() => {
    applicationLogger.trackPageActivity('info', 'URL Shortener application initialized successfully');
    applicationLogger.trackComponentActivity('debug', 'Main App component mounted and ready');
    
    // Handle routing for short URLs
    const handleRouting = () => {
      const path = window.location.pathname.substring(1);
      if (path && path !== '') {
        handleRedirection(path);
      }
    };

    handleRouting();

    // Listen for browser navigation
    window.addEventListener('popstate', handleRouting);
    
    return () => {
      window.removeEventListener('popstate', handleRouting);
    };
  }, [shortenedUrls]);

  /**
   * Handle URL redirection
   */
  const handleRedirection = (shortCode: string) => {
    applicationLogger.trackPageActivity('info', `Processing redirection request for code: ${shortCode}`);
    
    const urlData = findUrlByShortCode(shortCode);
    
    if (urlData) {
      const now = new Date();
      const expiryDate = new Date(urlData.expiryDate);
      
      if (now <= expiryDate) {
        // Track click
        const clickData = {
          timestamp: now.toISOString(),
          source: document.referrer || 'Direct',
          location: 'Unknown' // In production, you could use geolocation API
        };
        
        updateClickStatistics(shortCode, clickData);
        
        applicationLogger.trackPageActivity('info', `Successfully redirecting user to: ${urlData.originalUrl}`);
        
        // Redirect to original URL
        window.location.href = urlData.originalUrl;
      } else {
        showNotification('This shortened URL has expired', 'error');
        applicationLogger.trackPageActivity('warn', `User attempted to access expired short code: ${shortCode}`);
        
        // Clear the URL path
        window.history.replaceState({}, '', '/');
      }
    } else {
      showNotification('Invalid shortened URL', 'error');
      applicationLogger.trackPageActivity('error', `User accessed non-existent short code: ${shortCode}`);
      
      // Clear the URL path
      window.history.replaceState({}, '', '/');
    }
  };

  /**
   * Handle tab change
   */
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
    applicationLogger.trackPageActivity('debug', `User navigated to ${newValue === 0 ? 'URL Shortener' : 'Statistics Dashboard'} tab`);
  };

  /**
   * Handle URLs creation
   */
  const handleUrlsCreated = (newUrls: any[], newStats: any[]) => {
    addShortenedUrls(newUrls);
    addStatistics(newStats);
    applicationLogger.trackPageActivity('info', `Successfully generated ${newUrls.length} new shortened URLs`);
  };

  /**
   * Handle URL deletion
   */
  const handleDeleteUrl = (shortCode: string) => {
    deleteUrl(shortCode);
    applicationLogger.trackPageActivity('info', `User removed shortened URL with code: ${shortCode}`);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ py: 4, minHeight: '100vh' }}>
        {/* Header */}
        <Header />
        
        {/* Tab Navigation */}
        <TabNavigation 
          currentTab={currentTab} 
          onTabChange={handleTabChange} 
        />
        
        {/* Tab Content */}
        {currentTab === 0 && (
          <UrlShortenerTab
            shortenedUrls={shortenedUrls}
            onUrlsCreated={handleUrlsCreated}
            isShortCodeTaken={isShortCodeTaken}
            showNotification={showNotification}
          />
        )}
        
        {currentTab === 1 && (
          <StatisticsTab
            statistics={statistics}
            onDeleteUrl={handleDeleteUrl}
            showNotification={showNotification}
          />
        )}
        
        {/* Notification Snackbar */}
        <NotificationSnackbar
          notification={notification}
          onClose={hideNotification}
        />
      </Container>
    </ThemeProvider>
  );
}

export default App;
