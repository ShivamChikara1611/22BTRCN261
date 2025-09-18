/**
 * Backend Usage Examples for Logging Middleware
 */

import loggingService from '../LoggingMiddleware';

// Example 1: Express.js Handler Logging
class UrlShortenerHandler {
  async createShortUrl(req: any, res: any) {
    try {
      await loggingService.logHandler('info', `Creating short URL for: ${req.body.originalUrl}`);
      
      // Validate input
      if (!req.body.originalUrl) {
        await loggingService.logHandler('warn', 'Missing originalUrl in request');
        return res.status(400).json({ error: 'originalUrl is required' });
      }

      // Generate short code
      const shortCode = this.generateShortCode();
      await loggingService.logHandler('debug', `Generated short code: ${shortCode}`);

      // Save to database
      const urlData = {
        originalUrl: req.body.originalUrl,
        shortCode,
        createdAt: new Date(),
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      };

      await this.saveToDatabase(urlData);
      await loggingService.logHandler('info', `Short URL created successfully: ${shortCode}`);

      res.json({
        shortCode,
        shortUrl: `${req.protocol}://${req.get('host')}/${shortCode}`,
        originalUrl: req.body.originalUrl,
        expiryDate: urlData.expiryDate
      });

    } catch (error) {
      await loggingService.logHandler('error', `Failed to create short URL: ${error.message}`);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async redirectToOriginal(req: any, res: any) {
    try {
      const { shortCode } = req.params;
      await loggingService.logHandler('info', `Redirect request for: ${shortCode}`);

      const urlData = await this.findByShortCode(shortCode);
      
      if (!urlData) {
        await loggingService.logHandler('warn', `Short code not found: ${shortCode}`);
        return res.status(404).json({ error: 'Short URL not found' });
      }

      // Check expiry
      if (new Date() > new Date(urlData.expiryDate)) {
        await loggingService.logHandler('warn', `Expired short code accessed: ${shortCode}`);
        return res.status(410).json({ error: 'Short URL has expired' });
      }

      // Track click
      await this.trackClick(shortCode, req);
      await loggingService.logHandler('info', `Redirecting ${shortCode} to ${urlData.originalUrl}`);

      res.redirect(urlData.originalUrl);

    } catch (error) {
      await loggingService.logHandler('error', `Redirect failed: ${error.message}`);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  private generateShortCode(): string {
    return Math.random().toString(36).substring(2, 8);
  }

  private async saveToDatabase(urlData: any) {
    // Database save logic would go here
    await loggingService.logDatabase('debug', 'Saving URL data to database');
  }

  private async findByShortCode(shortCode: string) {
    await loggingService.logDatabase('debug', `Querying database for: ${shortCode}`);
    // Database query logic would go here
    return null;
  }

  private async trackClick(shortCode: string, req: any) {
    await loggingService.logService('info', `Click tracked for: ${shortCode}`);
    // Click tracking logic would go here
  }
}

// Example 2: Middleware Functions
class LoggingMiddlewareExamples {
  // Request logging middleware
  static requestLogger(req: any, res: any, next: any) {
    const startTime = Date.now();
    
    loggingService.logMiddleware('info', 
      `${req.method} ${req.path} - ${req.ip || 'unknown IP'}`
    );

    // Log request body for POST/PUT requests
    if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
      loggingService.logMiddleware('debug', 
        `Request body: ${JSON.stringify(req.body)}`
      );
    }

    // Override res.end to log response time
    const originalEnd = res.end;
    res.end = function(...args: any[]) {
      const duration = Date.now() - startTime;
      loggingService.logMiddleware('info', 
        `${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`
      );
      originalEnd.apply(this, args);
    };

    next();
  }

  // Error handling middleware
  static errorHandler(err: Error, req: any, res: any, next: any) {
    loggingService.logMiddleware('error', 
      `Unhandled error: ${err.message} | Path: ${req.path} | Method: ${req.method}`
    );

    loggingService.logMiddleware('debug', 
      `Error stack: ${err.stack}`
    );

    res.status(500).json({
      error: 'Internal server error',
      timestamp: new Date().toISOString()
    });
  }

  // Authentication middleware
  static authMiddleware(req: any, res: any, next: any) {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      
      if (!token) {
        loggingService.logMiddleware('warn', 
          `Missing auth token for ${req.path}`
        );
        return res.status(401).json({ error: 'Authentication required' });
      }

      // Validate token (simplified)
      if (token === 'valid-token') {
        loggingService.logMiddleware('debug', 
          `Authentication successful for ${req.path}`
        );
        next();
      } else {
        loggingService.logMiddleware('warn', 
          `Invalid auth token for ${req.path}`
        );
        res.status(401).json({ error: 'Invalid token' });
      }

    } catch (error) {
      loggingService.logMiddleware('error', 
        `Auth middleware error: ${error.message}`
      );
      res.status(500).json({ error: 'Authentication error' });
    }
  }
}

// Example 3: Database Operations
class DatabaseService {
  async connect() {
    try {
      await loggingService.logDatabase('info', 'Attempting database connection');
      
      // Database connection logic here
      // await database.connect();
      
      await loggingService.logDatabase('info', 'Database connected successfully');
    } catch (error) {
      await loggingService.logDatabase('fatal', `Database connection failed: ${error.message}`);
      throw error;
    }
  }

  async executeQuery(query: string, params: any[] = []) {
    try {
      await loggingService.logDatabase('debug', `Executing query: ${query}`);
      
      if (params.length > 0) {
        await loggingService.logDatabase('debug', `Query params: ${JSON.stringify(params)}`);
      }

      // Execute query logic here
      // const result = await database.query(query, params);
      
      await loggingService.logDatabase('debug', 'Query executed successfully');
      // return result;

    } catch (error) {
      await loggingService.logDatabase('error', 
        `Query execution failed: ${error.message} | Query: ${query}`
      );
      throw error;
    }
  }

  async createUrl(urlData: any) {
    try {
      await loggingService.logDatabase('info', 'Creating new URL record');
      
      const query = 'INSERT INTO urls (original_url, short_code, created_at, expires_at) VALUES (?, ?, ?, ?)';
      const params = [urlData.originalUrl, urlData.shortCode, urlData.createdAt, urlData.expiryDate];
      
      await this.executeQuery(query, params);
      await loggingService.logDatabase('info', `URL record created: ${urlData.shortCode}`);
      
    } catch (error) {
      await loggingService.logDatabase('error', `Failed to create URL record: ${error.message}`);
      throw error;
    }
  }

  async getUrlByShortCode(shortCode: string) {
    try {
      await loggingService.logDatabase('debug', `Fetching URL for short code: ${shortCode}`);
      
      const query = 'SELECT * FROM urls WHERE short_code = ? AND expires_at > NOW()';
      const result = await this.executeQuery(query, [shortCode]);
      
      if (result) {
        await loggingService.logDatabase('debug', `URL found for short code: ${shortCode}`);
      } else {
        await loggingService.logDatabase('warn', `No valid URL found for short code: ${shortCode}`);
      }
      
      return result;
      
    } catch (error) {
      await loggingService.logDatabase('error', 
        `Failed to fetch URL: ${error.message} | Short code: ${shortCode}`
      );
      throw error;
    }
  }
}

// Example 4: Business Logic Services
class UrlShortenerService {
  private dbService: DatabaseService;

  constructor() {
    this.dbService = new DatabaseService();
  }

  async shortenUrl(originalUrl: string, customCode?: string) {
    try {
      await loggingService.logService('info', `Shortening URL: ${originalUrl}`);
      
      // Validate URL
      if (!this.isValidUrl(originalUrl)) {
        await loggingService.logService('warn', `Invalid URL provided: ${originalUrl}`);
        throw new Error('Invalid URL format');
      }

      // Generate or validate custom code
      let shortCode = customCode;
      if (!shortCode) {
        shortCode = this.generateShortCode();
        await loggingService.logService('debug', `Generated short code: ${shortCode}`);
      } else {
        const exists = await this.dbService.getUrlByShortCode(shortCode);
        if (exists) {
          await loggingService.logService('warn', `Custom code already exists: ${shortCode}`);
          throw new Error('Custom code already in use');
        }
      }

      // Create URL record
      const urlData = {
        originalUrl,
        shortCode,
        createdAt: new Date(),
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      };

      await this.dbService.createUrl(urlData);
      await loggingService.logService('info', `URL shortened successfully: ${shortCode}`);

      return urlData;

    } catch (error) {
      await loggingService.logService('error', `URL shortening failed: ${error.message}`);
      throw error;
    }
  }

  async getOriginalUrl(shortCode: string) {
    try {
      await loggingService.logService('info', `Resolving short code: ${shortCode}`);
      
      const urlData = await this.dbService.getUrlByShortCode(shortCode);
      
      if (!urlData) {
        await loggingService.logService('warn', `Short code not found: ${shortCode}`);
        return null;
      }

      await loggingService.logService('info', `Short code resolved: ${shortCode} -> ${urlData.originalUrl}`);
      return urlData;

    } catch (error) {
      await loggingService.logService('error', `Failed to resolve short code: ${error.message}`);
      throw error;
    }
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  private generateShortCode(): string {
    return Math.random().toString(36).substring(2, 8);
  }
}

export {
  UrlShortenerHandler,
  LoggingMiddlewareExamples,
  DatabaseService,
  UrlShortenerService
};