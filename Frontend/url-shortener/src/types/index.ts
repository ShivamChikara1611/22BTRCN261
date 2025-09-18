export interface UrlData {
  id: number;
  shortCode: string;
  originalUrl: string;
  createdAt: string;
  expiryDate: string;
  validity: number;
}

export interface ClickData {
  timestamp: string;
  source: string;
  location: string;
}

export interface StatisticsData {
  shortCode: string;
  originalUrl: string;
  createdAt: string;
  expiryDate: string;
  clicks: number;
  clickDetails: ClickData[];
}

export interface UrlForm {
  id: number;
  originalUrl: string;
  validity: string;
  customCode: string;
}

export interface FormErrors {
  [key: number]: {
    [field: string]: string;
  };
}

export type NotificationSeverity = 'success' | 'error' | 'warning' | 'info';