import React from 'react';
import { Paper, Typography } from '@mui/material';
import { Link as LinkIcon } from '@mui/icons-material';

/**
 * Header component for the URL Shortener application
 */
const Header: React.FC = () => {
  return (
    <Paper 
      elevation={3} 
      sx={{ 
        p: 3, 
        mb: 3, 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
      }}
    >
      <Typography 
        variant="h3" 
        align="center" 
        sx={{ 
          color: 'white', 
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2
        }}
      >
        <LinkIcon sx={{ fontSize: 40 }} />
        URL Shortener
      </Typography>
      <Typography 
        variant="subtitle1" 
        align="center" 
        sx={{ 
          color: 'rgba(255,255,255,0.9)', 
          mt: 1 
        }}
      >
        Shorten, Share, and Track Your Links
      </Typography>
    </Paper>
  );
};

export default Header;