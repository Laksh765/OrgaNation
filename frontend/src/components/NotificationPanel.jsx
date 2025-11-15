import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Badge,
  Chip,
  Box,
  Divider
} from '@mui/material';
import {
  Notifications,
  Error,
  Info,
  CheckCircle,
  Warning
} from '@mui/icons-material';

const NotificationPanel = ({ notifications = [] }) => {
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'urgent':
        return <Error color="error" />;
      case 'success':
        return <CheckCircle color="success" />;
      case 'warning':
        return <Warning color="warning" />;
      case 'info':
      default:
        return <Info color="primary" />;
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'urgent':
        return 'error';
      case 'success':
        return 'success';
      case 'warning':
        return 'warning';
      case 'info':
      default:
        return 'primary';
    }
  };

  // Sample notifications if none provided
  const sampleNotifications = [
    {
      id: 1,
      type: 'urgent',
      title: 'Match Found',
      message: 'A compatible organ match has been found for your request.',
      time: '5 minutes ago',
      read: false
    },
    {
      id: 2,
      type: 'info',
      title: 'Test Scheduled',
      message: 'Your compatibility test has been scheduled for tomorrow.',
      time: '2 hours ago',
      read: false
    },
    {
      id: 3,
      type: 'success',
      title: 'Registration Complete',
      message: 'Your hospital registration has been approved.',
      time: '1 day ago',
      read: true
    }
  ];

  const displayNotifications = notifications.length > 0 ? notifications : sampleNotifications;
  const unreadCount = displayNotifications.filter(n => !n.read).length;

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Badge badgeContent={unreadCount} color="error">
            <Notifications color="primary" />
          </Badge>
          <Typography variant="h6" sx={{ ml: 2, fontWeight: 600 }}>
            Notifications
          </Typography>
        </Box>
        
        <Divider sx={{ mb: 2 }} />
        
        {displayNotifications.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <Typography color="text.secondary">
              No notifications at this time
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {displayNotifications.slice(0, 5).map((notification, index) => (
              <ListItem
                key={notification.id}
                sx={{
                  p: 1,
                  borderRadius: 1,
                  mb: 1,
                  backgroundColor: notification.read ? 'transparent' : 'action.hover',
                  border: notification.read ? 'none' : '1px solid',
                  borderColor: 'primary.light',
                  opacity: notification.read ? 0.7 : 1
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  {getNotificationIcon(notification.type)}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {notification.title}
                      </Typography>
                      <Chip
                        label={notification.type}
                        size="small"
                        color={getNotificationColor(notification.type)}
                        variant="outlined"
                      />
                    </Box>
                  }
                  secondary={
                    <Box>
                      <span style={{ display: 'block', marginBottom: '0.5rem', color: 'rgba(0, 0, 0, 0.6)' }}>
                        {notification.message}
                      </span>
                      <span style={{ color: 'rgba(0, 0, 0, 0.6)', fontSize: '0.75rem' }}>
                        {notification.time}
                      </span>
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
        
        {displayNotifications.length > 5 && (
          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Typography variant="body2" color="primary" sx={{ cursor: 'pointer' }}>
              View all notifications ({displayNotifications.length})
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default NotificationPanel;