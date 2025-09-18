import { useState, useEffect } from 'react';
import loggingService from '../services/LoggingMiddleware';

interface UrlData {
  id: number;
  shortCode: string;
  originalUrl: string;
  createdAt: string;
  expiryDate: string;
  validity: number;
}

interface ClickData {
  timestamp: string;
  source: string;
  location: string;
}

interface StatisticsData {
  shortCode: string;
  originalUrl: string;
  createdAt: string;
  expiryDate: string;
  clicks: number;
  clickDetails: ClickData[];
}

/**
 * Custom hook for managing URL data persistence
 */
export const useUrlStorage = () => {
  const [shortenedUrls, setShortenedUrls] = useState<UrlData[]>([]);
  const [statistics, setStatistics] = useState<StatisticsData[]>([]);

  const SHORTENED_URLS_KEY = 'urlShortener_shortenedUrls';
  const STATISTICS_KEY = 'urlShortener_statistics';

  // Load data from localStorage on mount
  useEffect(() => {
    try {
      const savedUrls = localStorage.getItem(SHORTENED_URLS_KEY);
      const savedStats = localStorage.getItem(STATISTICS_KEY);

      if (savedUrls) {
        const parsedUrls: UrlData[] = JSON.parse(savedUrls);
        setShortenedUrls(parsedUrls);
        loggingService.info('hook', `Loaded ${parsedUrls.length} shortened URLs from storage`);
      }

      if (savedStats) {
        const parsedStats: StatisticsData[] = JSON.parse(savedStats);
        setStatistics(parsedStats);
        loggingService.info('hook', `Loaded ${parsedStats.length} statistics from storage`);
      }
    } catch (error) {
      loggingService.error('hook', `Failed to load data from storage: ${(error as Error).message}`);
    }
  }, []);

  // Save shortened URLs to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SHORTENED_URLS_KEY, JSON.stringify(shortenedUrls));
      if (shortenedUrls.length > 0) {
        loggingService.debug('hook', `Saved ${shortenedUrls.length} shortened URLs to storage`);
      }
    } catch (error) {
      loggingService.error('hook', `Failed to save shortened URLs: ${(error as Error).message}`);
    }
  }, [shortenedUrls]);

  // Save statistics to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STATISTICS_KEY, JSON.stringify(statistics));
      if (statistics.length > 0) {
        loggingService.debug('hook', `Saved ${statistics.length} statistics to storage`);
      }
    } catch (error) {
      loggingService.error('hook', `Failed to save statistics: ${(error as Error).message}`);
    }
  }, [statistics]);

  /**
   * Add new shortened URLs
   */
  const addShortenedUrls = (newUrls: UrlData[]) => {
    setShortenedUrls(prev => {
      const updated = [...prev, ...newUrls];
      loggingService.info('hook', `Added ${newUrls.length} new shortened URLs`);
      return updated;
    });
  };

  /**
   * Add new statistics
   */
  const addStatistics = (newStats: StatisticsData[]) => {
    setStatistics(prev => {
      const updated = [...prev, ...newStats];
      loggingService.info('hook', `Added ${newStats.length} new statistics entries`);
      return updated;
    });
  };

  /**
   * Update click statistics for a URL
   */
  const updateClickStatistics = (shortCode: string, clickData: ClickData) => {
    setStatistics(prev => {
      const updated = prev.map(stat => {
        if (stat.shortCode === shortCode) {
          const updatedStat = {
            ...stat,
            clicks: stat.clicks + 1,
            clickDetails: [...stat.clickDetails, clickData]
          };
          loggingService.info('hook', `Updated click statistics for ${shortCode}, total clicks: ${updatedStat.clicks}`);
          return updatedStat;
        }
        return stat;
      });
      return updated;
    });
  };

  /**
   * Delete a shortened URL and its statistics
   */
  const deleteUrl = (shortCode: string) => {
    setShortenedUrls(prev => {
      const filtered = prev.filter(url => url.shortCode !== shortCode);
      loggingService.info('hook', `Deleted shortened URL: ${shortCode}`);
      return filtered;
    });

    setStatistics(prev => {
      const filtered = prev.filter(stat => stat.shortCode !== shortCode);
      return filtered;
    });
  };

  /**
   * Check if short code already exists
   */
  const isShortCodeTaken = (shortCode: string): boolean => {
    const exists = shortenedUrls.some(url => url.shortCode === shortCode);
    if (exists) {
      loggingService.warn('hook', `Short code already exists: ${shortCode}`);
    }
    return exists;
  };

  /**
   * Find URL data by short code
   */
  const findUrlByShortCode = (shortCode: string): UrlData | undefined => {
    const urlData = shortenedUrls.find(url => url.shortCode === shortCode);
    if (urlData) {
      loggingService.debug('hook', `Found URL data for short code: ${shortCode}`);
    } else {
      loggingService.warn('hook', `No URL data found for short code: ${shortCode}`);
    }
    return urlData;
  };

  /**
   * Clear all data
   */
  const clearAllData = () => {
    setShortenedUrls([]);
    setStatistics([]);
    localStorage.removeItem(SHORTENED_URLS_KEY);
    localStorage.removeItem(STATISTICS_KEY);
    loggingService.info('hook', 'Cleared all URL data');
  };

  return {
    shortenedUrls,
    statistics,
    addShortenedUrls,
    addStatistics,
    updateClickStatistics,
    deleteUrl,
    isShortCodeTaken,
    findUrlByShortCode,
    clearAllData
  };
};