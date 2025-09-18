import React from 'react';
import { Box, Tabs, Tab } from '@mui/material';
import { Link as LinkIcon, Analytics } from '@mui/icons-material';

interface TabNavigationProps {
  currentTab: number;
  onTabChange: (event: React.SyntheticEvent, newValue: number) => void;
}

/**
 * Tab navigation component
 */
const TabNavigation: React.FC<TabNavigationProps> = ({ currentTab, onTabChange }) => {
  return (
    <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
      <Tabs 
        value={currentTab} 
        onChange={onTabChange} 
        centered
        sx={{
          '& .MuiTab-root': {
            minHeight: 64,
            fontSize: '1rem',
            fontWeight: 500
          }
        }}
      >
        <Tab 
          label="Shorten URLs" 
          icon={<LinkIcon />} 
          iconPosition="start"
          sx={{ textTransform: 'none' }}
        />
        <Tab 
          label="Statistics" 
          icon={<Analytics />} 
          iconPosition="start"
          sx={{ textTransform: 'none' }}
        />
      </Tabs>
    </Box>
  );
};

export default TabNavigation;