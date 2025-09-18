import React, { useState } from 'react';
import {
  Box,
  Alert,
  List,
  Paper,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { Delete } from '@mui/icons-material';
import StatisticsItem from './StatisticsItem';
import { StatisticsData, NotificationSeverity } from '../types';
import loggingService from '../services/LoggingMiddleware';

interface StatisticsTabProps {
  statistics: StatisticsData[];
  onDeleteUrl: (shortCode: string) => void;
  showNotification: (message: string, severity: NotificationSeverity) => void;
}

/**
 * Statistics tab component
 */
const StatisticsTab: React.FC<StatisticsTabProps> = ({ 
  statistics, 
  onDeleteUrl, 
  showNotification 
}) => {
  const [expandedStats, setExpandedStats] = useState<{ [key: string]: boolean }>({});
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; shortCode: string | null }>({ 
    open: false, 
    shortCode: null 
  });

  /**
   * Toggle expansion of statistics details
   */
  const toggleStatsExpansion = (shortCode: string) => {
    setExpandedStats(prev => ({
      ...prev,
      [shortCode]: !prev[shortCode]
    }));
    
    loggingService.debug('component', `Toggled stats expansion for ${shortCode}`);
  };

  /**
   * Handle delete confirmation dialog
   */
  const handleDeleteClick = (shortCode: string) => {
    setDeleteDialog({ open: true, shortCode });
    loggingService.info('component', `Delete dialog opened for ${shortCode}`);
  };

  /**
   * Confirm deletion
   */
  const handleDeleteConfirm = () => {
    const { shortCode } = deleteDialog;
    if (shortCode) {
      onDeleteUrl(shortCode);
      showNotification('URL deleted successfully', 'success');
      loggingService.info('component', `URL deleted: ${shortCode}`);
    }
    setDeleteDialog({ open: false, shortCode: null });
  };

  /**
   * Cancel deletion
   */
  const handleDeleteCancel = () => {
    setDeleteDialog({ open: false, shortCode: null });
    loggingService.debug('component', 'Delete dialog cancelled');
  };

  /**
   * Get statistics summary
   */
  const getStatsSummary = () => {
    const totalUrls = statistics.length;
    const totalClicks = statistics.reduce((sum, stat) => sum + stat.clicks, 0);
    const activeUrls = statistics.filter(stat => new Date(stat.expiryDate) > new Date()).length;
    const expiredUrls = totalUrls - activeUrls;

    return { totalUrls, totalClicks, activeUrls, expiredUrls };
  };

  const summary = getStatsSummary();

  if (statistics.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Alert severity="info" sx={{ maxWidth: 400, mx: 'auto' }}>
          No shortened URLs created yet. Create your first URL in the "Shorten URLs" tab!
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Statistics Summary */}
      <Paper sx={{ p: 3, mb: 3, backgroundColor: 'primary.light', color: 'primary.contrastText' }}>
        <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
          Statistics Overview
        </Typography>
        <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              {summary.totalUrls}
            </Typography>
            <Typography variant="body2">Total URLs</Typography>
          </Box>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              {summary.totalClicks}
            </Typography>
            <Typography variant="body2">Total Clicks</Typography>
          </Box>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              {summary.activeUrls}
            </Typography>
            <Typography variant="body2">Active URLs</Typography>
          </Box>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              {summary.expiredUrls}
            </Typography>
            <Typography variant="body2">Expired URLs</Typography>
          </Box>
        </Box>
      </Paper>

      {/* Statistics List */}
      <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
        URL Details
      </Typography>
      
      <List sx={{ p: 0 }}>
        {statistics
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .map((stat) => (
            <StatisticsItem
              key={stat.shortCode}
              stat={stat}
              expanded={expandedStats[stat.shortCode] || false}
              onToggleExpansion={() => toggleStatsExpansion(stat.shortCode)}
              onDelete={() => handleDeleteClick(stat.shortCode)}
            />
          ))}
      </List>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={handleDeleteCancel}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Confirm Deletion
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this shortened URL? This action cannot be undone.
          </Typography>
          {deleteDialog.shortCode && (
            <Typography 
              variant="body2" 
              sx={{ 
                mt: 2, 
                p: 1, 
                backgroundColor: 'grey.100', 
                borderRadius: 1,
                fontFamily: 'monospace'
              }}
            >
              {`http://localhost:3000/${deleteDialog.shortCode}`}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel} color="primary">
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error" 
            variant="contained"
            startIcon={<Delete />}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default StatisticsTab;