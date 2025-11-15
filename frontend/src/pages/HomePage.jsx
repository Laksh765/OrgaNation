import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Paper,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  LocalHospital,
  Favorite,
  People,
  AdminPanelSettings,
  Security,
  Speed,
  Visibility,
} from '@mui/icons-material';
// import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const userTypes = [
    {
      title: 'Organ Donors',
      description: 'Register as a donor and help save lives by donating organs.',
      icon: <Favorite sx={{ fontSize: 40, color: '#4caf50' }} />,
      path: '/register?type=donor',
      color: '#e8f5e8',
    },
    {
      title: 'Recipients',
      description: 'Submit transplant requests and track your medical journey.',
      icon: <People sx={{ fontSize: 40, color: '#2196f3' }} />,
      path: '/register?type=recipient',
      color: '#e3f2fd',
    },
    {
      title: 'Hospitals',
      description: 'Manage patients, staff, and coordinate transplant procedures.',
      icon: <LocalHospital sx={{ fontSize: 40, color: '#ff9800' }} />,
      path: '/register?type=hospital',
      color: '#fff3e0',
    },
    {
      title: 'Medical Staff',
      description: 'Access organ information and manage surgical procedures.',
      icon: <AdminPanelSettings sx={{ fontSize: 40, color: '#9c27b0' }} />,
      path: '/register?type=staff',
      color: '#f3e5f5',
    },
  ];

  const features = [
    {
      title: 'Privacy & Security',
      description: 'All data is processed locally on your machine with no external access.',
      icon: <Security sx={{ fontSize: 40, color: '#f44336' }} />,
    },
    {
      title: 'Fast & Reliable',
      description: 'Optimized local database queries for instant results and reliability.',
      icon: <Speed sx={{ fontSize: 40, color: '#4caf50' }} />,
    },
    {
      title: 'Comprehensive Views',
      description: 'Advanced MySQL views provide detailed insights and analytics.',
      icon: <Visibility sx={{ fontSize: 40, color: '#2196f3' }} />,
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Hero Section */}
      <div>
        <Box textAlign="center" mb={8}>
          <div>
            <Typography
              variant={isMobile ? 'h3' : 'h2'}
              component="h1"
              gutterBottom
              sx={{
                fontWeight: 700,
                background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 2,
              }}
            >
              orgaNation
            </Typography>
          </div>
          
          <div>
            <Typography
              variant={isMobile ? 'h5' : 'h4'}
              color="text.secondary"
              gutterBottom
              sx={{ fontWeight: 500, mb: 3 }}
            >
              Connecting Hope Through Technology
            </Typography>
          </div>

          <div>
            <Typography
              variant="h6"
              color="text.primary"
              sx={{ mb: 4, maxWidth: '800px', mx: 'auto', lineHeight: 1.6 }}
            >
              A comprehensive local organ transplant management system designed for healthcare providers. 
              Manage donors, recipients, hospitals, and medical staff with complete privacy and security.
            </Typography>
          </div>

          {isAuthenticated() ? (
            <div>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate(`/${user.userType}/dashboard`)}
                sx={{
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
                }}
              >
                Go to Dashboard
              </Button>
            </div>
          ) : (
            <div>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  component={Link}
                  to="/login"
                  size="large"
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontSize: '1.1rem',
                    background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
                  }}
                >
                  Login
                </Button>
                <Button
                  variant="outlined"
                  component={Link}
                  to="/register"
                  size="large"
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontSize: '1.1rem',
                    borderWidth: 2,
                    '&:hover': {
                      borderWidth: 2,
                    }
                  }}
                >
                  Get Started
                </Button>
              </Box>
            </div>
          )}
        </Box>
      </div>

      {/* User Types Section */}
      {!isAuthenticated() && (
        <div>
          <Box mb={8}>
            <Typography
              variant="h4"
              textAlign="center"
              gutterBottom
              sx={{ fontWeight: 600, mb: 4 }}
            >
              Who Are You?
            </Typography>
            
            <Grid container spacing={3}>
              {userTypes.map((type, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <div>
                    <Card
                      sx={{
                        height: '100%',
                        transition: 'all 0.3s ease',
                        cursor: 'pointer',
                        '&:hover': {
                          transform: 'translateY(-8px)',
                          boxShadow: theme.shadows[8],
                        },
                      }}
                      onClick={() => navigate(type.path)}
                    >
                      <CardContent sx={{ textAlign: 'center', py: 3 }}>
                        <Box
                          sx={{
                            backgroundColor: type.color,
                            borderRadius: '50%',
                            width: 80,
                            height: 80,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            mx: 'auto',
                            mb: 2,
                          }}
                        >
                          {type.icon}
                        </Box>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                          {type.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {type.description}
                        </Typography>
                      </CardContent>
                      <CardActions sx={{ justifyContent: 'center', pb: 2 }}>
                        <Button size="small" variant="outlined">
                          Register Now
                        </Button>
                      </CardActions>
                    </Card>
                  </div>
                </Grid>
              ))}
            </Grid>
          </Box>
        </div>
      )}

      {/* Features Section */}
      <div>
        <Box mb={8}>
          <Typography
            variant="h4"
            textAlign="center"
            gutterBottom
            sx={{ fontWeight: 600, mb: 4 }}
          >
            Why orgaNation?
          </Typography>
          
          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid item xs={12} md={4} key={index}>
                <div>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      textAlign: 'center',
                      height: '100%',
                      backgroundColor: 'transparent',
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 2,
                    }}
                  >
                    <Box mb={2}>
                      {feature.icon}
                    </Box>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      {feature.title}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      {feature.description}
                    </Typography>
                  </Paper>
                </div>
              </Grid>
            ))}
          </Grid>
        </Box>
      </div>

    </Container>
  );
};

export default HomePage;