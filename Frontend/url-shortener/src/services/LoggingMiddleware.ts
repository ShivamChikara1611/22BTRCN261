/**
 * Frontend-Optimized Smart Logger
 * This version is specifically configured for browser environments with proxy support
 * The complete logging system is available in the "Logging Middleware" directory
 */

interface LogEntry {
  stack: string;
  level: string;
  package: string;
  message: string;
  timestamp: string;
  sessionId: string;
}

interface ApiLogRequest {
  stack: string;
  level: string;
  package: string;
  message: string;
}

class LoggingService {
  private apiEndpoint: string;
  private localStorageKey: string;
  private maxLocalLogs: number;
  private validFrontendPackages: string[];
  private validBackendPackages: string[];
  private validLevels: string[];

  constructor() {
    // Use proxy endpoint for frontend to avoid CORS issues
    this.apiEndpoint = '/api/logs';
    this.localStorageKey = 'urlShortenerLogs';
    this.maxLocalLogs = 100;
    
    // Valid package names based on API documentation
    this.validFrontendPackages = ['api', 'component', 'hook', 'page', 'state', 'style'];
    this.validBackendPackages = ['handler', 'middleware', 'database', 'service'];
    this.validLevels = ['debug', 'info', 'warn', 'error', 'fatal'];
  }

  /**
   * Validate log parameters
   */
  private validateLogParams(stack: string, level: string, packageName: string): boolean {
    const normalizedStack = stack.toLowerCase();
    const normalizedLevel = level.toLowerCase();
    const normalizedPackage = packageName.toLowerCase();

    // Validate level
    if (!this.validLevels.includes(normalizedLevel)) {
      console.warn(`Invalid log level: ${level}. Valid levels: ${this.validLevels.join(', ')}`);
      return false;
    }

    // Validate package based on stack
    if (normalizedStack === 'frontend' && !this.validFrontendPackages.includes(normalizedPackage)) {
      console.warn(`Invalid frontend package: ${packageName}. Valid packages: ${this.validFrontendPackages.join(', ')}`);
      return false;
    }

    if (normalizedStack === 'backend' && !this.validBackendPackages.includes(normalizedPackage)) {
      console.warn(`Invalid backend package: ${packageName}. Valid packages: ${this.validBackendPackages.join(', ')}`);
      return false;
    }

    return true;
  }

  /**
   * Main logging function that sends logs to API and stores locally
   */
  async log(stack: string, level: string, packageName: string, message: string): Promise<void> {
    // Validate parameters
    if (!this.validateLogParams(stack, level, packageName)) {
      return;
    }

    const logEntry: LogEntry = {
      stack: stack.toLowerCase(),
      level: level.toLowerCase(),
      package: packageName.toLowerCase(),
      message,
      timestamp: new Date().toISOString(),
      sessionId: this.getSessionId()
    };

    // Store locally first
    this.storeLogLocally(logEntry);

    // Send to API
    try {
      const apiRequest: ApiLogRequest = {
        stack: logEntry.stack,
        level: logEntry.level,
        package: logEntry.package,
        message: logEntry.message
      };

      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiRequest)
      });

      if (!response.ok) {
        console.warn('Failed to send log to API:', response.status);
      }
    } catch (error) {
      console.warn('Error sending log to API:', (error as Error).message);
    }

    // Also log to console for development
    this.logToConsole(logEntry);
  }

  /**
   * Store log entry in localStorage
   */
  private storeLogLocally(logEntry: LogEntry): void {
    try {
      const existingLogs = JSON.parse(localStorage.getItem(this.localStorageKey) || '[]');
      existingLogs.push(logEntry);
      
      // Keep only the last maxLocalLogs entries
      if (existingLogs.length > this.maxLocalLogs) {
        existingLogs.splice(0, existingLogs.length - this.maxLocalLogs);
      }
      
      localStorage.setItem(this.localStorageKey, JSON.stringify(existingLogs));
    } catch (error) {
      console.warn('Failed to store log locally:', (error as Error).message);
    }
  }

  /**
   * Log to console with appropriate styling
   */
  private logToConsole(logEntry: LogEntry): void {
    const { level, message, timestamp, package: pkg } = logEntry;
    const formattedMessage = `[${timestamp}] [${level.toUpperCase()}] [${pkg}] ${message}`;
    
    switch (level) {
      case 'debug':
        console.debug(formattedMessage);
        break;
      case 'info':
        console.info(formattedMessage);
        break;
      case 'warn':
        console.warn(formattedMessage);
        break;
      case 'error':
      case 'fatal':
        console.error(formattedMessage);
        break;
      default:
        console.log(formattedMessage);
    }
  }

  /**
   * Get or create session ID
   */
  private getSessionId(): string {
    let sessionId = sessionStorage.getItem('urlShortenerSessionId');
    if (!sessionId) {
      sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem('urlShortenerSessionId', sessionId);
    }
    return sessionId;
  }

  /**
   * Convenience methods for different log levels with valid package names
   */
  debug(packageName: string, message: string): Promise<void> {
    return this.log('frontend', 'debug', packageName, message);
  }

  info(packageName: string, message: string): Promise<void> {
    return this.log('frontend', 'info', packageName, message);
  }

  warn(packageName: string, message: string): Promise<void> {
    return this.log('frontend', 'warn', packageName, message);
  }

  error(packageName: string, message: string): Promise<void> {
    return this.log('frontend', 'error', packageName, message);
  }

  fatal(packageName: string, message: string): Promise<void> {
    return this.log('frontend', 'fatal', packageName, message);
  }

  /**
   * Specialized methods for tracking frontend application activities
   */
  trackComponentActivity(level: string, message: string): Promise<void> {
    return this.log('frontend', level, 'component', message);
  }

  trackApiInteraction(level: string, message: string): Promise<void> {
    return this.log('frontend', level, 'api', message);
  }

  trackHookBehavior(level: string, message: string): Promise<void> {
    return this.log('frontend', level, 'hook', message);
  }

  trackPageActivity(level: string, message: string): Promise<void> {
    return this.log('frontend', level, 'page', message);
  }

  trackStateChanges(level: string, message: string): Promise<void> {
    return this.log('frontend', level, 'state', message);
  }

  /**
   * Get stored logs from localStorage
   */
  getStoredLogs(): LogEntry[] {
    try {
      return JSON.parse(localStorage.getItem(this.localStorageKey) || '[]');
    } catch (error) {
      console.warn('Failed to retrieve stored logs:', (error as Error).message);
      return [];
    }
  }

  /**
   * Clear stored logs
   */
  clearStoredLogs(): void {
    try {
      localStorage.removeItem(this.localStorageKey);
      this.info('state', 'Stored logs cleared');
    } catch (error) {
      console.warn('Failed to clear stored logs:', (error as Error).message);
    }
  }
}

// Initialize application-wide logger instance
const applicationLogger = new LoggingService();

export default applicationLogger;