import React from 'react';
import {
  Paper,
  ListItem,
  ListItemText,
  Box,
  Typography,
  Chip,
  IconButton,
  Divider,
  Collapse,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert
} from '@mui/material';
import {
  ContentCopy,
  Delete,
  ExpandMore,
  ExpandLess,
  Mouse,
  LocationOn,
  Schedule
} from '@mui/icons-material';
import { getShortUrl, formatDateTime, copyToClipboard } from '../utils/urlUtils';
import { useNotification } from '../hooks/useNotification';
import { StatisticsData } from '../types';
import loggingService from '../services/LoggingMiddleware';

interface StatisticsItemProps {
  stat: StatisticsData;
  expanded: boolean;
  onToggleExpansion: () => void;
  onDelete: () => void;
}

/**
 * Individual statistics item component
 */
const StatisticsItem: React.FC<StatisticsItemProps> = ({ 
  stat, 
  expanded, 
  onToggleExpansion, 
  onDelete 
}) => {
  const { showSuccess, showError } = useNotification();

  /**
   * Handle copying URL to clipboard
   */
  const handleCopyUrl = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = getShortUrl(stat.shortCode);
    const success = await copyToClipboard(url);
    
    if (success) {
      showSuccess('URL copied to clipboard');
    } else {
      showError('Failed to copy URL');
    }
    
    loggingService.info('component', `Copy URL from stats: ${stat.shortCode}`);
  };

  /**
   * Handle delete button click
   */
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  };

  /**
   * Check if URL is expired
   */
  const isExpired = new Date(stat.expiryDate) <= new Date();

  /**
   * Get click rate information
   */
  const getClickRate = (): string => {
    const createdDate = new Date(stat.createdAt);
    const now = new Date();
    const hoursElapsed = Math.max(1, (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60));
    const clicksPerHour = (stat.clicks / hoursElapsed).toFixed(2);
    
    return clicksPerHour;
  };

  /**
   * Truncate URL for display
   */
  const truncateUrl = (url: string, maxLength: number = 60): string => {
    return url.length > maxLength ? `${url.substring(0, maxLength)}...` : url;
  };

  return (
    <Paper sx={{ mb: 2 }} elevation={1}>
      <ListItem
        component="div"
        onClick={onToggleExpansion}
        sx={{ 
          py: 2,
          cursor: 'pointer',
          '&:hover': { backgroundColor: 'grey.50' }
        }}
      >
        <ListItemText
          primary={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Typography 
                variant="h6" 
                sx={{ 
                  fontFamily: 'monospace',
                  backgroundColor: 'grey.100',
                  px: 1.5,
                  py: 0.5,
                  borderRadius: 1,
                  fontSize: '1rem'
                }}
              >
                {getShortUrl(stat.shortCode)}
              </Typography>
              
              <Chip 
                label={`${stat.clicks} clicks`} 
                color="primary" 
                size="small"
                icon={<Mouse />}
              />
              
              <Chip
                label={isExpired ? 'Expired' : 'Active'}
                color={isExpired ? 'error' : 'success'}
                size="small"
                variant="outlined"
              />
              
              {stat.clicks > 0 && (
                <Chip
                  label={`${getClickRate()} clicks/hr`}
                  size="small"
                  variant="outlined"
                  icon={<Schedule />}
                />
              )}
            </Box>
          }
          secondary={
            <Box sx={{ mt: 1 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                <strong>Original:</strong> {truncateUrl(stat.originalUrl)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Created:</strong> {formatDateTime(stat.createdAt)} | 
                <strong> Expires:</strong> {formatDateTime(stat.expiryDate)}
              </Typography>
            </Box>
          }
        />
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton 
            onClick={handleCopyUrl}
            size="small"
            sx={{ 
              '&:hover': { backgroundColor: 'primary.light', color: 'white' }
            }}
          >
            <ContentCopy />
          </IconButton>
          
          <IconButton 
            color="error"
            onClick={handleDelete}
            size="small"
            sx={{ 
              '&:hover': { backgroundColor: 'error.light', color: 'white' }
            }}
          >
            <Delete />
          </IconButton>
          
          {expanded ? <ExpandLess /> : <ExpandMore />}
        </Box>
      </ListItem>

      <Collapse in={expanded}>
        <Divider />
        <Box sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Mouse />
            Click Analytics
          </Typography>
          
          {stat.clickDetails.length === 0 ? (
            <Alert severity="info">
              No clicks recorded yet. Share your shortened URL to start tracking!
            </Alert>
          ) : (
            <>
              {/* Click Summary */}
              <Box sx={{ mb: 3, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Click Summary
                </Typography>
                <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                  <Box>
                    <Typography variant="h5" color="primary">
                      {stat.clicks}
                    </Typography>
                    <Typography variant="caption">Total Clicks</Typography>
                  </Box>
                  <Box>
                    <Typography variant="h5" color="secondary">
                      {getClickRate()}
                    </Typography>
                    <Typography variant="caption">Clicks/Hour</Typography>
                  </Box>
                  <Box>
                    <Typography variant="h5" color="success.main">
                      {new Set(stat.clickDetails.map(click => click.source)).size}
                    </Typography>
                    <Typography variant="caption">Unique Sources</Typography>
                  </Box>
                </Box>
              </Box>

              {/* Click Details Table */}
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: 'grey.100' }}>
                      <TableCell sx={{ fontWeight: 600 }}>Timestamp</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Source</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Location</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {stat.clickDetails
                      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                      .map((click, idx) => (
                        <TableRow 
                          key={idx}
                          sx={{ '&:hover': { backgroundColor: 'grey.50' } }}
                        >
                          <TableCell>
                            <Typography variant="body2">
                              {formatDateTime(click.timestamp)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={click.source || 'Direct'}
                              size="small"
                              icon={<Mouse />}
                              variant="outlined"
                              color={click.source === 'Direct' ? 'default' : 'primary'}
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={click.location || 'Unknown'}
                              size="small"
                              icon={<LocationOn />}
                              variant="outlined"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}
        </Box>
      </Collapse>
    </Paper>
  );
};

export default StatisticsItem;