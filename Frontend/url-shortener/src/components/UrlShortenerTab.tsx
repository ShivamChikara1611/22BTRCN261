import React, { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Typography,
  Alert
} from '@mui/material';
import { Add } from '@mui/icons-material';
import UrlForm from './UrlForm';
import RecentUrlsTable from './RecentUrlsTable';
import { validateUrl, validateShortCode, validateValidity, generateShortCode } from '../utils/urlUtils';
import { UrlData, StatisticsData, UrlForm as UrlFormType, FormErrors, NotificationSeverity } from '../types';
import loggingService from '../services/LoggingMiddleware';

interface UrlShortenerTabProps {
  shortenedUrls: UrlData[];
  onUrlsCreated: (newUrls: UrlData[], newStats: StatisticsData[]) => void;
  isShortCodeTaken: (shortCode: string) => boolean;
  showNotification: (message: string, severity: NotificationSeverity) => void;
}

/**
 * URL Shortener tab component
 */
const UrlShortenerTab: React.FC<UrlShortenerTabProps> = ({ 
  shortenedUrls, 
  onUrlsCreated, 
  isShortCodeTaken, 
  showNotification 
}) => {
  const [urlForms, setUrlForms] = useState<UrlFormType[]>([{
    id: Date.now(),
    originalUrl: '',
    validity: '30',
    customCode: ''
  }]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  /**
   * Add a new URL form
   */
  const handleAddUrlForm = () => {
    if (urlForms.length < 5) {
      const newForm: UrlFormType = {
        id: Date.now(),
        originalUrl: '',
        validity: '30',
        customCode: ''
      };
      setUrlForms([...urlForms, newForm]);
      loggingService.info('component', `Added new URL form, total forms: ${urlForms.length + 1}`);
    }
  };

  /**
   * Remove a URL form
   */
  const handleRemoveUrlForm = (id: number) => {
    setUrlForms(urlForms.filter(form => form.id !== id));
    const newErrors = { ...errors };
    delete newErrors[id];
    setErrors(newErrors);
    loggingService.info('component', `Removed URL form ${id}`);
  };

  /**
   * Handle form field changes
   */
  const handleFormChange = (id: number, field: string, value: string) => {
    setUrlForms(urlForms.map(form => 
      form.id === id ? { ...form, [field]: value } : form
    ));

    // Clear error for this field
    if (errors[id] && errors[id][field]) {
      const newErrors = { ...errors };
      delete newErrors[id][field];
      if (Object.keys(newErrors[id]).length === 0) {
        delete newErrors[id];
      }
      setErrors(newErrors);
    }
  };

  /**
   * Validate a single form
   */
  const validateForm = (form: UrlFormType): { [field: string]: string } => {
    const formErrors: { [field: string]: string } = {};

    // Validate URL
    if (!form.originalUrl.trim()) {
      formErrors.originalUrl = 'URL is required';
    } else if (!validateUrl(form.originalUrl)) {
      formErrors.originalUrl = 'Please enter a valid URL (http:// or https://)';
    }

    // Validate validity
    const validityResult = validateValidity(form.validity);
    if (!validityResult.isValid) {
      formErrors.validity = validityResult.error!;
    }

    // Validate custom code
    if (form.customCode.trim()) {
      const codeResult = validateShortCode(form.customCode);
      if (!codeResult.isValid) {
        formErrors.customCode = codeResult.error!;
      } else if (isShortCodeTaken(form.customCode)) {
        formErrors.customCode = 'This code is already taken';
      }
    }

    return formErrors;
  };

  /**
   * Handle URL shortening
   */
  const handleShortenUrls = async () => {
    loggingService.info('component', `Starting URL shortening process for ${urlForms.length} URLs`);
    setLoading(true);

    try {
      // Validate all forms
      const validationErrors: FormErrors = {};
      let hasErrors = false;

      urlForms.forEach(form => {
        const formErrors = validateForm(form);
        if (Object.keys(formErrors).length > 0) {
          validationErrors[form.id] = formErrors;
          hasErrors = true;
        }
      });

      if (hasErrors) {
        setErrors(validationErrors);
        showNotification('Please fix the validation errors', 'error');
        loggingService.warn('component', 'URL shortening failed due to validation errors');
        return;
      }

      // Create shortened URLs
      const newShortenedUrls: UrlData[] = [];
      const newStatistics: StatisticsData[] = [];

      urlForms.forEach(form => {
        const shortCode = form.customCode.trim() || generateShortCode();
        const createdAt = new Date();
        const validity = parseInt(form.validity) || 30;
        const expiryDate = new Date(createdAt.getTime() + validity * 60000);

        const urlData: UrlData = {
          id: Date.now() + Math.random(),
          shortCode,
          originalUrl: form.originalUrl.trim(),
          createdAt: createdAt.toISOString(),
          expiryDate: expiryDate.toISOString(),
          validity
        };

        const statData: StatisticsData = {
          shortCode,
          originalUrl: form.originalUrl.trim(),
          createdAt: createdAt.toISOString(),
          expiryDate: expiryDate.toISOString(),
          clicks: 0,
          clickDetails: []
        };

        newShortenedUrls.push(urlData);
        newStatistics.push(statData);

        loggingService.info('component', `Created shortened URL: ${shortCode} -> ${form.originalUrl}`);
      });

      // Pass data to parent component
      onUrlsCreated(newShortenedUrls, newStatistics);

      // Reset forms
      setUrlForms([{
        id: Date.now(),
        originalUrl: '',
        validity: '30',
        customCode: ''
      }]);
      setErrors({});

      showNotification(
        `Successfully created ${newShortenedUrls.length} shortened URL${newShortenedUrls.length > 1 ? 's' : ''}`,
        'success'
      );

      loggingService.info('component', `Successfully created ${newShortenedUrls.length} shortened URLs`);

    } catch (error) {
      loggingService.error('component', `Error during URL shortening: ${(error as Error).message}`);
      showNotification('An error occurred while shortening URLs', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      {/* URL Forms */}
      {urlForms.map((form) => (
        <UrlForm
          key={form.id}
          form={form}
          errors={errors}
          onFormChange={handleFormChange}
          onRemoveForm={handleRemoveUrlForm}
          canRemove={urlForms.length > 1}
          loading={loading}
        />
      ))}

      {/* Action Buttons */}
      <Box sx={{ display: 'flex', gap: 2, mt: 3, alignItems: 'center' }}>
        <Button
          variant="outlined"
          startIcon={<Add />}
          onClick={handleAddUrlForm}
          disabled={urlForms.length >= 5 || loading}
          sx={{ textTransform: 'none' }}
        >
          Add URL ({urlForms.length}/5)
        </Button>

        <Button
          variant="contained"
          color="primary"
          onClick={handleShortenUrls}
          disabled={loading}
          sx={{ 
            ml: 'auto',
            textTransform: 'none',
            minWidth: 140
          }}
        >
          {loading ? (
            <>
              <CircularProgress size={20} sx={{ mr: 1 }} />
              Processing...
            </>
          ) : (
            'Shorten URLs'
          )}
        </Button>
      </Box>

      {/* Information Alert */}
      {urlForms.length === 5 && (
        <Alert severity="info" sx={{ mt: 2 }}>
          Maximum of 5 URLs can be shortened at once
        </Alert>
      )}

      {/* Recent URLs Table */}
      {shortenedUrls.length > 0 && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
            Recent Shortened URLs
          </Typography>
          <RecentUrlsTable urls={shortenedUrls.slice(-5).reverse()} />
        </Box>
      )}
    </Box>
  );
};

export default UrlShortenerTab;