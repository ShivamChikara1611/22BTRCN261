/**
 * Frontend Usage Examples for Logging Middleware
 */

import loggingService from '../LoggingMiddleware';

// Example 1: React Component Logging
class UrlShortenerComponent {
  async componentDidMount() {
    // Log component lifecycle
    await loggingService.logComponent('info', 'UrlShortener component mounted');
    
    // Log initial state
    await loggingService.logState('debug', 'Initial state loaded from localStorage');
  }

  async handleUrlSubmit(url: string) {
    try {
      // Log API request start
      await loggingService.logApi('info', `Attempting to shorten URL: ${url}`);
      
      // Simulate API call
      const response = await fetch('/api/shorten', {
        method: 'POST',
        body: JSON.stringify({ url })
      });

      if (response.ok) {
        await loggingService.logApi('info', 'URL shortened successfully');
        await loggingService.logState('debug', 'URL added to state');
      } else {
        await loggingService.logApi('error', `API request failed: ${response.status}`);
      }
    } catch (error) {
      await loggingService.logApi('fatal', `Network error: ${error.message}`);
    }
  }

  async handlePageNavigation(page: string) {
    await loggingService.logPage('info', `Navigating to ${page} page`);
  }
}

// Example 2: Custom Hook Logging
function useUrlShortener() {
  const [urls, setUrls] = useState([]);

  useEffect(() => {
    loggingService.logHook('debug', 'useUrlShortener hook initialized');
    
    // Load data
    const savedUrls = localStorage.getItem('urls');
    if (savedUrls) {
      setUrls(JSON.parse(savedUrls));
      loggingService.logHook('info', `Loaded ${JSON.parse(savedUrls).length} URLs from storage`);
    }
  }, []);

  const addUrl = async (url: any) => {
    try {
      setUrls(prev => [...prev, url]);
      await loggingService.logHook('info', 'URL added to hook state');
    } catch (error) {
      await loggingService.logHook('error', `Failed to add URL: ${error.message}`);
    }
  };

  return { urls, addUrl };
}

// Example 3: Style/Theme Logging
class ThemeManager {
  async applyTheme(themeName: string) {
    try {
      await loggingService.logStyle('info', `Applying theme: ${themeName}`);
      
      // Apply theme logic here
      document.body.className = `theme-${themeName}`;
      
      await loggingService.logStyle('debug', 'Theme applied successfully');
    } catch (error) {
      await loggingService.logStyle('error', `Theme application failed: ${error.message}`);
    }
  }

  async loadCustomCSS(cssUrl: string) {
    try {
      await loggingService.logStyle('debug', `Loading custom CSS: ${cssUrl}`);
      
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = cssUrl;
      document.head.appendChild(link);
      
      await loggingService.logStyle('info', 'Custom CSS loaded successfully');
    } catch (error) {
      await loggingService.logStyle('error', `CSS loading failed: ${error.message}`);
    }
  }
}

// Example 4: Error Boundary Integration
class ErrorBoundary extends React.Component {
  componentDidCatch(error: Error, errorInfo: any) {
    // Log the error with full context
    loggingService.logComponent('fatal', 
      `Error boundary caught: ${error.message} | Stack: ${error.stack}`
    );
    
    // Log component stack trace
    loggingService.logComponent('debug', 
      `Component stack: ${errorInfo.componentStack}`
    );
  }
}

// Example 5: Page-level Analytics
class PageAnalytics {
  async trackPageView(pageName: string) {
    await loggingService.logPage('info', `Page view: ${pageName}`);
    
    // Track additional metrics
    const loadTime = performance.now();
    await loggingService.logPage('debug', `Page load time: ${loadTime}ms`);
  }

  async trackUserAction(action: string, details: any) {
    await loggingService.logPage('info', 
      `User action: ${action} | Details: ${JSON.stringify(details)}`
    );
  }

  async trackError(error: Error, context: string) {
    await loggingService.logPage('error', 
      `Page error in ${context}: ${error.message}`
    );
  }
}

export {
  UrlShortenerComponent,
  useUrlShortener,
  ThemeManager,
  ErrorBoundary,
  PageAnalytics
};