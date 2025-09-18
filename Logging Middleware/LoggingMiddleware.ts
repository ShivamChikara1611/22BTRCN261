/**
 * Smart Logging System for Modern Web Applications
 * A robust logging solution that seamlessly integrates with remote APIs
 * while maintaining local backup capabilities for reliability
 */

interface LogRecord {
  stack: string;
  level: string;
  package: string;
  message: string;
  timestamp: string;
  sessionId: string;
}

interface RemoteLogPayload {
  stack: string;
  level: string;
  package: string;
  message: string;
}

class SmartLogger {
  private remoteEndpoint: string;
  private storageIdentifier: string;
  private maxStoredEntries: number;
  private allowedClientPackages: string[];
  private allowedServerPackages: string[];
  private supportedSeverityLevels: string[];

  constructor() {
    this.remoteEndpoint = 'http://20.244.56.144/evaluation-service/logs';
    this.storageIdentifier = 'applicationLogHistory';
    this.maxStoredEntries = 100;
    
    // Approved package categories for different application layers
    this.allowedClientPackages = ['api', 'component', 'hook', 'page', 'state', 'style'];
    this.allowedServerPackages = ['handler', 'middleware', 'database', 'service'];
    this.supportedSeverityLevels = ['debug', 'info', 'warn', 'error', 'fatal'];
  }

  /**
   * Ensures log parameters meet API requirements before transmission
   */
  private isValidLogConfiguration(stack: string, severity: string, packageType: string): boolean {
    const cleanStack = stack.toLowerCase().trim();
    const cleanSeverity = severity.toLowerCase().trim();
    const cleanPackage = packageType.toLowerCase().trim();

    // Check if severity level is supported
    if (!this.supportedSeverityLevels.includes(cleanSeverity)) {
      console.warn(`Unsupported severity level: "${severity}". Available options: ${this.supportedSeverityLevels.join(', ')}`);
      return false;
    }

    // Verify package type matches the application stack
    if (cleanStack === 'frontend' && !this.allowedClientPackages.includes(cleanPackage)) {
      console.warn(`Package "${packageType}" not allowed for frontend. Valid options: ${this.allowedClientPackages.join(', ')}`);
      return false;
    }

    if (cleanStack === 'backend' && !this.allowedServerPackages.includes(cleanPackage)) {
      console.warn(`Package "${packageType}" not allowed for backend. Valid options: ${this.allowedServerPackages.join(', ')}`);
      return false;
    }

    return true;
  }

  /**
   * Primary logging method that handles both remote transmission and local persistence
   */
  async recordEvent(stack: string, severity: string, packageType: string, description: string): Promise<void> {
    // Ensure all parameters meet requirements
    if (!this.isValidLogConfiguration(stack, severity, packageType)) {
      return;
    }

    const logRecord: LogRecord = {
      stack: stack.toLowerCase().trim(),
      level: severity.toLowerCase().trim(),
      package: packageType.toLowerCase().trim(),
      message: description,
      timestamp: new Date().toISOString(),
      sessionId: this.getCurrentSessionIdentifier()
    };

    // Always save locally first for reliability
    this.persistLogLocally(logRecord);

    // Attempt remote transmission
    try {
      const remotePayload: RemoteLogPayload = {
        stack: logRecord.stack,
        level: logRecord.level,
        package: logRecord.package,
        message: logRecord.message
      };

      const transmissionResponse = await fetch(this.remoteEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(remotePayload)
      });

      if (!transmissionResponse.ok) {
        console.warn(`Remote logging failed with status: ${transmissionResponse.status}`);
      }
    } catch (transmissionError) {
      console.warn('Remote logging unavailable:', (transmissionError as Error).message);
    }

    // Display in development console
    this.displayInConsole(logRecord);
  }

  /**
   * Saves log entries to browser storage with automatic cleanup
   */
  private persistLogLocally(record: LogRecord): void {
    try {
      const storedHistory = JSON.parse(localStorage.getItem(this.storageIdentifier) || '[]');
      storedHistory.push(record);
      
      // Maintain storage limit by removing oldest entries
      if (storedHistory.length > this.maxStoredEntries) {
        const excessCount = storedHistory.length - this.maxStoredEntries;
        storedHistory.splice(0, excessCount);
      }
      
      localStorage.setItem(this.storageIdentifier, JSON.stringify(storedHistory));
    } catch (storageError) {
      console.warn('Local storage operation failed:', (storageError as Error).message);
    }
  }

  /**
   * Outputs formatted log entries to browser console with appropriate styling
   */
  private displayInConsole(record: LogRecord): void {
    const { level, message, timestamp, package: packageType } = record;
    const formattedOutput = `[${timestamp}] [${level.toUpperCase()}] [${packageType}] ${message}`;
    
    switch (level) {
      case 'debug':
        console.debug(formattedOutput);
        break;
      case 'info':
        console.info(formattedOutput);
        break;
      case 'warn':
        console.warn(formattedOutput);
        break;
      case 'error':
      case 'fatal':
        console.error(formattedOutput);
        break;
      default:
        console.log(formattedOutput);
    }
  }

  /**
   * Retrieves or generates a unique session identifier for tracking user activity
   */
  private getCurrentSessionIdentifier(): string {
    const sessionKey = 'applicationSessionTracker';
    let currentSession = sessionStorage.getItem(sessionKey);
    
    if (!currentSession) {
      const timestamp = Date.now();
      const randomSuffix = Math.random().toString(36).substring(2, 11);
      currentSession = `session_${timestamp}_${randomSuffix}`;
      sessionStorage.setItem(sessionKey, currentSession);
    }
    
    return currentSession;
  }

  /**
   * Quick access methods for different severity levels (defaults to frontend stack)
   */
  debugMessage(packageType: string, description: string): Promise<void> {
    return this.recordEvent('frontend', 'debug', packageType, description);
  }

  informationalMessage(packageType: string, description: string): Promise<void> {
    return this.recordEvent('frontend', 'info', packageType, description);
  }

  warningMessage(packageType: string, description: string): Promise<void> {
    return this.recordEvent('frontend', 'warn', packageType, description);
  }

  errorMessage(packageType: string, description: string): Promise<void> {
    return this.recordEvent('frontend', 'error', packageType, description);
  }

  criticalMessage(packageType: string, description: string): Promise<void> {
    return this.recordEvent('frontend', 'fatal', packageType, description);
  }

  /**
   * Specialized logging methods for frontend application components
   */
  trackComponentActivity(severity: string, description: string): Promise<void> {
    return this.recordEvent('frontend', severity, 'component', description);
  }

  trackApiInteraction(severity: string, description: string): Promise<void> {
    return this.recordEvent('frontend', severity, 'api', description);
  }

  trackHookBehavior(severity: string, description: string): Promise<void> {
    return this.recordEvent('frontend', severity, 'hook', description);
  }

  trackPageActivity(severity: string, description: string): Promise<void> {
    return this.recordEvent('frontend', severity, 'page', description);
  }

  trackStateChanges(severity: string, description: string): Promise<void> {
    return this.recordEvent('frontend', severity, 'state', description);
  }

  /**
   * Specialized logging methods for backend server operations
   */
  trackRequestHandling(severity: string, description: string): Promise<void> {
    return this.recordEvent('backend', severity, 'handler', description);
  }

  trackMiddlewareExecution(severity: string, description: string): Promise<void> {
    return this.recordEvent('backend', severity, 'middleware', description);
  }

  trackDatabaseOperations(severity: string, description: string): Promise<void> {
    return this.recordEvent('backend', severity, 'database', description);
  }

  trackServiceLogic(severity: string, description: string): Promise<void> {
    return this.recordEvent('backend', severity, 'service', description);
  }

  /**
   * Retrieves all locally stored log entries
   */
  getLocalLogHistory(): LogRecord[] {
    try {
      const storedData = localStorage.getItem(this.storageIdentifier) || '[]';
      return JSON.parse(storedData);
    } catch (retrievalError) {
      console.warn('Unable to retrieve log history:', (retrievalError as Error).message);
      return [];
    }
  }

  /**
   * Removes all locally stored log entries
   */
  purgeLocalLogHistory(): void {
    try {
      localStorage.removeItem(this.storageIdentifier);
      this.informationalMessage('state', 'Local log history has been cleared');
    } catch (clearError) {
      console.warn('Failed to clear log history:', (clearError as Error).message);
    }
  }
}

// Initialize singleton instance for application-wide use
const applicationLogger = new SmartLogger();

export default applicationLogger;