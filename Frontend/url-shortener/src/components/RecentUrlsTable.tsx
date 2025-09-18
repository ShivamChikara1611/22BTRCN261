import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  Typography,
  IconButton,
  Tooltip,
  Chip
} from '@mui/material';
import {
  ContentCopy,
  OpenInNew
} from '@mui/icons-material';
import { getShortUrl, formatDateTime, copyToClipboard } from '../utils/urlUtils';
import { useNotification } from '../hooks/useNotification';
import { UrlData } from '../types';
import loggingService from '../services/LoggingMiddleware';

interface RecentUrlsTableProps {
  urls: UrlData[];
}

/**
 * Table component for displaying recent shortened URLs
 */
const RecentUrlsTable: React.FC<RecentUrlsTableProps> = ({ urls }) => {
  const { showSuccess, showError } = useNotification();

  /**
   * Handle copying URL to clipboard
   */
  const handleCopyUrl = async (shortCode: string) => {
    const url = getShortUrl(shortCode);
    const success = await copyToClipboard(url);
    
    if (success) {
      showSuccess('URL copied to clipboard');
    } else {
      showError('Failed to copy URL');
    }
    
    loggingService.info('component', `Copy URL attempted for ${shortCode}: ${success ? 'success' : 'failed'}`);
  };

  /**
   * Handle opening URL in new tab
   */
  const handleOpenUrl = (shortCode: string) => {
    const url = getShortUrl(shortCode);
    window.open(url, '_blank', 'noopener,noreferrer');
    loggingService.info('component', `Opened URL in new tab: ${shortCode}`);
  };

  /**
   * Check if URL is expired
   */
  const isExpired = (expiryDate: string): boolean => {
    return new Date(expiryDate) <= new Date();
  };

  /**
   * Truncate long URLs for display
   */
  const truncateUrl = (url: string, maxLength: number = 50): string => {
    return url.length > maxLength ? `${url.substring(0, maxLength)}...` : url;
  };

  if (!urls || urls.length === 0) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="text.secondary">
          No URLs have been shortened yet
        </Typography>
      </Paper>
    );
  }

  return (
    <TableContainer component={Paper} elevation={2}>
      <Table sx={{ minWidth: 650 }}>
        <TableHead>
          <TableRow sx={{ backgroundColor: 'grey.50' }}>
            <TableCell sx={{ fontWeight: 600 }}>Short URL</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Original URL</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Created</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {urls.map((url) => (
            <TableRow 
              key={url.id}
              sx={{ 
                '&:hover': { backgroundColor: 'grey.50' },
                opacity: isExpired(url.expiryDate) ? 0.7 : 1
              }}
            >
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontFamily: 'monospace',
                      backgroundColor: 'grey.100',
                      px: 1,
                      py: 0.5,
                      borderRadius: 1,
                      fontSize: '0.875rem'
                    }}
                  >
                    {getShortUrl(url.shortCode)}
                  </Typography>
                  <IconButton 
                    size="small" 
                    onClick={() => handleCopyUrl(url.shortCode)}
                    sx={{ ml: 1 }}
                  >
                    <ContentCopy fontSize="small" />
                  </IconButton>
                </Box>
              </TableCell>
              
              <TableCell>
                <Tooltip title={url.originalUrl} arrow>
                  <Typography 
                    noWrap 
                    sx={{ 
                      maxWidth: 250,
                      cursor: 'help'
                    }}
                  >
                    {truncateUrl(url.originalUrl)}
                  </Typography>
                </Tooltip>
              </TableCell>
              
              <TableCell>
                <Typography variant="body2">
                  {formatDateTime(url.createdAt)}
                </Typography>
              </TableCell>
              
              <TableCell>
                <Chip
                  label={isExpired(url.expiryDate) ? 'Expired' : 'Active'}
                  color={isExpired(url.expiryDate) ? 'error' : 'success'}
                  size="small"
                  variant="outlined"
                />
                <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                  Expires: {formatDateTime(url.expiryDate)}
                </Typography>
              </TableCell>
              
              <TableCell>
                <Tooltip title="Open in new tab">
                  <IconButton
                    size="small"
                    onClick={() => handleOpenUrl(url.shortCode)}
                    disabled={isExpired(url.expiryDate)}
                  >
                    <OpenInNew fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default RecentUrlsTable;