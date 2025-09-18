import loggingService from '../services/LoggingMiddleware';

/**
 * Generate a random short code for URLs
 */
export const generateShortCode = (length: number = 6): string => {
  const characters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  
  loggingService.debug('utils', `Generated short code: ${result}`);
  return result;
};

/**
 * Validate URL format
 */
export const validateUrl = (url: string): boolean => {
  try {
    const urlObject = new URL(url);
    const isValid = urlObject.protocol === 'http:' || urlObject.protocol === 'https:';
    
    loggingService.debug('utils', `URL validation for ${url}: ${isValid}`);
    return isValid;
  } catch (error) {
    loggingService.warn('utils', `Invalid URL format: ${url}`);
    return false;
  }
};

/**
 * Format date and time for display
 */
export const formatDateTime = (date: string | Date): string => {
  try {
    const dateObj = new Date(date);
    const formatted = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(dateObj);
    
    return formatted;
  } catch (error) {
    loggingService.error('utils', `Date formatting error: ${(error as Error).message}`);
    return 'Invalid Date';
  }
};

/**
 * Generate full short URL
 */
export const getShortUrl = (shortCode: string): string => {
  return `http://localhost:3000/${shortCode}`;
};

/**
 * Copy text to clipboard
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    loggingService.info('utils', `Text copied to clipboard: ${text}`);
    return true;
  } catch (error) {
    loggingService.error('utils', `Failed to copy to clipboard: ${(error as Error).message}`);
    return false;
  }
};

interface ValidationResult {
  isValid: boolean;
  error: string | null;
  value?: number;
}

/**
 * Validate short code format
 */
export const validateShortCode = (code: string): ValidationResult => {
  if (!code) {
    return { isValid: true, error: null }; // Optional field
  }
  
  if (!/^[a-zA-Z0-9]+$/.test(code)) {
    return { isValid: false, error: 'Code must contain only letters and numbers' };
  }
  
  if (code.length < 3 || code.length > 10) {
    return { isValid: false, error: 'Code must be between 3 and 10 characters' };
  }
  
  loggingService.debug('utils', `Short code validation passed: ${code}`);
  return { isValid: true, error: null };
};

/**
 * Validate validity period
 */
export const validateValidity = (validity: string | number): ValidationResult => {
  if (!validity) {
    return { isValid: true, error: null, value: 30 }; // Default to 30 minutes
  }
  
  const numValue = parseInt(validity.toString());
  
  if (isNaN(numValue) || numValue <= 0) {
    return { isValid: false, error: 'Validity must be a positive number' };
  }
  
  if (numValue > 525600) { // 1 year in minutes
    return { isValid: false, error: 'Validity cannot exceed 1 year' };
  }
  
  return { isValid: true, error: null, value: numValue };
};