import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';

const StatCard = ({ 
  title, 
  value, 
  icon: Icon, 
  color = 'primary', 
  subtitle,
  trend 
}) => {
  const getColorValue = (color) => {
    const colors = {
      primary: '#1976d2',
      secondary: '#f44336',
      success: '#4caf50',
      warning: '#ff9800',
      info: '#2196f3',
      error: '#f44336'
    };
    return colors[color] || colors.primary;
  };

  return (
    <Card sx={{ 
      height: '100%', 
      textAlign: 'center',
      transition: 'all 0.3s ease',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
      }
    }}>
      <CardContent sx={{ p: 3 }}>
        {Icon && (
          <Box sx={{ mb: 2 }}>
            <Icon 
              sx={{ 
                fontSize: 48, 
                color: getColorValue(color),
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))'
              }} 
            />
          </Box>
        )}
        
        <Typography 
          variant="h3" 
          component="div" 
          sx={{ 
            fontWeight: 700,
            color: getColorValue(color),
            mb: 1,
            textShadow: '0 1px 2px rgba(0,0,0,0.1)'
          }}
        >
          {value}
        </Typography>
        
        <Typography 
          variant="h6" 
          color="text.secondary" 
          sx={{ 
            fontWeight: 500,
            mb: subtitle || trend ? 1 : 0
          }}
        >
          {title}
        </Typography>
        
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
        
        {trend && (
          <Typography 
            variant="body2" 
            sx={{ 
              color: trend.type === 'up' ? 'success.main' : 'error.main',
              fontWeight: 500
            }}
          >
            {trend.type === 'up' ? '↗' : '↘'} {trend.value}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default StatCard;