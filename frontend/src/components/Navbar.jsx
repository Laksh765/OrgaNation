import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Menu as MenuIcon,
  AccountCircle,
  Dashboard,
  ExitToApp,
  Settings,
  LocalHospital,
  Favorite,
  People,
  AdminPanelSettings,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
  };

  const handleProfile = () => {
    handleMenuClose();
    // Navigate to profile page (to be implemented)
    navigate(`/${user.userType}/profile`);
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    return `/${user.userType}/dashboard`;
  };

  const getUserTypeDisplay = (userType) => {
    const types = {
      donor: 'Donor',
      recipient: 'Recipient',
      hospital: 'Hospital',
      staff: 'Medical Staff',
      admin: 'Administrator'
    };
    return types[userType] || userType;
  };

  const getUserIcon = (userType) => {
    const icons = {
      donor: <Favorite color="primary" />,
      recipient: <People color="primary" />,
      hospital: <LocalHospital color="primary" />,
      staff: <LocalHospital color="primary" />,
      admin: <AdminPanelSettings color="primary" />
    };
    return icons[userType] || <AccountCircle color="primary" />;
  };

  const mobileMenuItems = [
    { text: 'Home', path: '/', icon: <Dashboard /> },
  ];

  if (isAuthenticated()) {
    mobileMenuItems.push(
      { text: 'Dashboard', path: getDashboardPath(), icon: <Dashboard /> }
    );
  }

  const MobileDrawer = () => (
    <Drawer
      anchor="left"
      open={mobileDrawerOpen}
      onClose={() => setMobileDrawerOpen(false)}
      sx={{
        '& .MuiDrawer-paper': {
          width: 250,
          backgroundColor: theme.palette.background.paper,
        }
      }}
    >
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" color="primary" fontWeight="bold">
          orgaNation
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Connecting Hope Through Technology
        </Typography>
      </Box>
      <Divider />
      <List>
        {mobileMenuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              onClick={() => {
                navigate(item.path);
                setMobileDrawerOpen(false);
              }}
              selected={location.pathname === item.path}
            >
              <ListItemIcon>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
        {isAuthenticated() && (
          <>
            <Divider sx={{ my: 1 }} />
            <ListItem disablePadding>
              <ListItemButton onClick={handleProfile}>
                <ListItemIcon>
                  <Settings />
                </ListItemIcon>
                <ListItemText primary="Profile" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton onClick={handleLogout}>
                <ListItemIcon>
                  <ExitToApp />
                </ListItemIcon>
                <ListItemText primary="Logout" />
              </ListItemButton>
            </ListItem>
          </>
        )}
      </List>
    </Drawer>
  );

  return (
    <>
      <AppBar 
        position="fixed" 
        elevation={2}
        sx={{ 
          background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <Toolbar>
          {isMobile && (
            <IconButton
              edge="start"
              color="inherit"
              onClick={() => setMobileDrawerOpen(true)}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}

          {/* Logo */}
          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
            <LocalHospital sx={{ mr: 1, fontSize: '2rem' }} />
            <Box>
              <Typography
                variant="h6"
                component={Link}
                to="/"
                sx={{
                  fontWeight: 700,
                  textDecoration: 'none',
                  color: 'inherit',
                  fontSize: { xs: '1.1rem', md: '1.25rem' }
                }}
              >
                orgaNation
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  display: { xs: 'none', sm: 'block' },
                  fontSize: '0.7rem',
                  opacity: 0.9,
                  lineHeight: 1,
                }}
              >
                Connecting Hope Through Technology
              </Typography>
            </Box>
          </Box>

          {/* Desktop Navigation */}
          {!isMobile && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Button
                color="inherit"
                component={Link}
                to="/"
                sx={{ fontWeight: 500 }}
              >
                Home
              </Button>

              {isAuthenticated() ? (
                <>
                  <Button
                    color="inherit"
                    component={Link}
                    to={getDashboardPath()}
                    sx={{ fontWeight: 500 }}
                  >
                    Dashboard
                  </Button>

                  {/* User Menu */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="body2" fontWeight="600">
                        {user?.name}
                      </Typography>
                      <Typography variant="caption" sx={{ opacity: 0.8 }}>
                        {getUserTypeDisplay(user?.userType)}
                      </Typography>
                    </Box>
                    <IconButton
                      onClick={handleMenuClick}
                      sx={{ 
                        color: 'inherit',
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        '&:hover': {
                          backgroundColor: 'rgba(255, 255, 255, 0.2)',
                        }
                      }}
                    >
                      <Avatar sx={{ width: 32, height: 32 }}>
                        {getUserIcon(user?.userType)}
                      </Avatar>
                    </IconButton>
                  </Box>

                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleMenuClose}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  >
                    <MenuItem onClick={handleProfile}>
                      <Settings sx={{ mr: 1 }} fontSize="small" />
                      Profile Settings
                    </MenuItem>
                    <Divider />
                    <MenuItem onClick={handleLogout}>
                      <ExitToApp sx={{ mr: 1 }} fontSize="small" />
                      Logout
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <>
                  <Button
                    color="inherit"
                    component={Link}
                    to="/login"
                    sx={{ fontWeight: 500 }}
                  >
                    Login
                  </Button>
                  <Button
                    variant="outlined"
                    component={Link}
                    to="/register"
                    sx={{
                      color: 'white',
                      borderColor: 'white',
                      fontWeight: 500,
                      '&:hover': {
                        borderColor: 'white',
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      }
                    }}
                  >
                    Register
                  </Button>
                </>
              )}
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      {isMobile && <MobileDrawer />}
    </>
  );
};

export default Navbar;