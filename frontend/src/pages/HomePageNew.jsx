import React from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  Button, 
  Grid,
  Card,
  CardContent,
  useTheme,
  Chip,
  Avatar
} from '@mui/material';
import { motion } from 'framer-motion';
import { 
  Favorite, 
  Security, 
  Speed, 
  People,
  LocalHospital,
  Psychology,
  Timeline,
  HealthAndSafety,
  Verified,
  TrendingUp
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

const HomePage = () => {
  const theme = useTheme();

  const features = [
    {
      icon: <Favorite />,
      title: 'Save Lives',
      description: 'Connect organ donors with recipients to save precious lives through our secure platform.',
      color: theme.palette.error.main
    },
    {
      icon: <Security />,
      title: 'Secure & Private',
      description: 'Your medical data is protected with enterprise-grade security and privacy measures.',
      color: theme.palette.success.main
    },
    {
      icon: <Speed />,
      title: 'Fast Matching',
      description: 'Our advanced algorithm ensures quick and accurate organ-recipient matching.',
      color: theme.palette.warning.main
    },
    {
      icon: <People />,
      title: 'Expert Support',
      description: 'Access to medical professionals and coordinators throughout your journey.',
      color: theme.palette.info.main
    }
  ];

  const userTypes = [
    {
      type: 'donor',
      title: 'Organ Donors',
      description: 'Register your organs and save multiple lives',
      icon: <Favorite />,
      color: '#e91e63',
      benefits: ['Save up to 8 lives', 'Easy registration', 'Medical support']
    },
    {
      type: 'recipient',
      title: 'Recipients',
      description: 'Find compatible organs and get transplant support',
      icon: <HealthAndSafety />,
      color: '#2196f3',
      benefits: ['Priority matching', 'Medical tracking', '24/7 support']
    },
    {
      type: 'hospital',
      title: 'Hospitals',
      description: 'Manage patients and coordinate transplants',
      icon: <LocalHospital />,
      color: '#4caf50',
      benefits: ['Patient management', 'Staff coordination', 'Analytics dashboard']
    },
    {
      type: 'staff',
      title: 'Medical Staff',
      description: 'Coordinate care and manage medical cases',
      icon: <Psychology />,
      color: '#ff9800',
      benefits: ['Case management', 'Patient tracking', 'Medical records']
    },
    {
      type: 'admin',
      title: 'System Admin',
      description: 'Oversee system operations and user management',
      icon: <Verified />,
      color: '#9c27b0',
      benefits: ['System oversight', 'User management', 'Comprehensive reports']
    }
  ];

  const stats = [
    { value: '10,000+', label: 'Lives Saved', icon: <Favorite />, color: '#e91e63' },
    { value: '500+', label: 'Partner Hospitals', icon: <LocalHospital />, color: '#4caf50' },
    { value: '95%', label: 'Success Rate', icon: <TrendingUp />, color: '#2196f3' },
    { value: '24/7', label: 'Support Available', icon: <HealthAndSafety />, color: '#ff9800' }
  ];

  return (
    <Container maxWidth="lg">
      {/* Hero Section */}
      <Box
        sx={{
          minHeight: '85vh',
          display: 'flex',
          alignItems: 'center',
          textAlign: 'center',
          background: `linear-gradient(135deg, ${theme.palette.primary.main}08 0%, ${theme.palette.secondary.main}05 50%, ${theme.palette.success.main}08 100%)`,
          borderRadius: 4,
          p: { xs: 3, md: 6 },
          mb: 6,
          mt: 2,
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Background decoration */}
        <Box
          sx={{
            position: 'absolute',
            top: -50,
            right: -50,
            width: 200,
            height: 200,
            borderRadius: '50%',
            background: `linear-gradient(45deg, ${theme.palette.primary.main}20, ${theme.palette.secondary.main}15)`,
            zIndex: 0
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: -30,
            left: -30,
            width: 150,
            height: 150,
            borderRadius: '50%',
            background: `linear-gradient(45deg, ${theme.palette.success.main}20, ${theme.palette.warning.main}15)`,
            zIndex: 0
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          style={{ width: '100%', position: 'relative', zIndex: 1 }}
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Typography 
              variant="h1" 
              component="h1" 
              gutterBottom
              sx={{ 
                fontWeight: 900,
                fontSize: { xs: '2.5rem', md: '4rem', lg: '5rem' },
                background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 2,
                textShadow: '0 4px 8px rgba(0,0,0,0.1)'
              }}
            >
              orgaNation
            </Typography>
          </motion.div>
          
          <Chip 
            label="🏥 Comprehensive Organ Transplant Management" 
            color="primary" 
            sx={{ mb: 3, fontSize: '0.9rem', py: 2, px: 1 }}
          />
          
          <Typography 
            variant="h5" 
            color="text.secondary" 
            paragraph
            sx={{ 
              mb: 4, 
              maxWidth: '900px', 
              mx: 'auto', 
              lineHeight: 1.6,
              fontSize: { xs: '1.1rem', md: '1.3rem' }
            }}
          >
            Connecting Hope Through Technology - Bringing together donors, recipients, hospitals, 
            and medical staff on one secure, comprehensive platform to save lives every day.
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 3, justifyContent: 'center', flexWrap: 'wrap', mb: 4 }}>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                component={Link}
                to="/register"
                variant="contained"
                size="large"
                startIcon={<Favorite />}
                sx={{
                  px: 5,
                  py: 2,
                  fontSize: '1.1rem',
                  borderRadius: 4,
                  background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.primary.light} 90%)`,
                  boxShadow: '0 6px 20px rgba(25, 118, 210, 0.4)',
                  '&:hover': {
                    background: `linear-gradient(45deg, ${theme.palette.primary.dark} 30%, ${theme.palette.primary.main} 90%)`,
                    boxShadow: '0 8px 25px rgba(25, 118, 210, 0.5)',
                    transform: 'translateY(-2px)',
                  }
                }}
              >
                Start Saving Lives
              </Button>
            </motion.div>
            
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                component={Link}
                to="/login"
                variant="outlined"
                size="large"
                startIcon={<Security />}
                sx={{
                  px: 5,
                  py: 2,
                  fontSize: '1.1rem',
                  borderRadius: 4,
                  borderWidth: 2,
                  '&:hover': {
                    borderWidth: 2,
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 20px rgba(25, 118, 210, 0.3)',
                  }
                }}
              >
                Sign In
              </Button>
            </motion.div>
          </Box>

          {/* Live Stats Ticker */}
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 4, flexWrap: 'wrap' }}>
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.8 + index * 0.1 }}
              >
                <Box sx={{ textAlign: 'center' }}>
                  <Avatar 
                    sx={{ 
                      bgcolor: stat.color, 
                      mx: 'auto', 
                      mb: 1,
                      width: 48,
                      height: 48
                    }}
                  >
                    {stat.icon}
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: stat.color }}>
                    {stat.value}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stat.label}
                  </Typography>
                </Box>
              </motion.div>
            ))}
          </Box>
        </motion.div>
      </Box>

      {/* User Types Section */}
      <Box sx={{ mb: 8 }}>
        <Typography 
          variant="h3" 
          component="h2" 
          textAlign="center" 
          gutterBottom
          sx={{ mb: 2, fontWeight: 700 }}
        >
          Who Can Join orgaNation?
        </Typography>
        <Typography 
          variant="h6" 
          textAlign="center" 
          color="text.secondary" 
          sx={{ mb: 6 }}
        >
          Our platform serves everyone in the organ transplant ecosystem
        </Typography>
        
        <Grid container spacing={3}>
          {userTypes.map((userType, index) => (
            <Grid item xs={12} sm={6} lg={2.4} key={index}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -8 }}
              >
                <Card 
                  sx={{ 
                    height: '100%',
                    position: 'relative',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: `0 12px 30px ${userType.color}30`
                    }
                  }}
                >
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 4,
                      bgcolor: userType.color
                    }}
                  />
                  <CardContent sx={{ p: 3, textAlign: 'center' }}>
                    <Avatar
                      sx={{
                        bgcolor: userType.color,
                        mx: 'auto',
                        mb: 2,
                        width: 56,
                        height: 56
                      }}
                    >
                      {userType.icon}
                    </Avatar>
                    <Typography 
                      variant="h6" 
                      component="h3" 
                      gutterBottom 
                      sx={{ fontWeight: 600, color: userType.color }}
                    >
                      {userType.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {userType.description}
                    </Typography>
                    {userType.benefits.map((benefit, idx) => (
                      <Chip
                        key={idx}
                        label={benefit}
                        size="small"
                        sx={{ 
                          m: 0.5, 
                          bgcolor: `${userType.color}15`,
                          color: userType.color,
                          fontSize: '0.75rem'
                        }}
                      />
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Features Section */}
      <Box sx={{ mb: 8 }}>
        <Typography 
          variant="h3" 
          component="h2" 
          textAlign="center" 
          gutterBottom
          sx={{ mb: 6, fontWeight: 600 }}
        >
          Why Choose orgaNation?
        </Typography>
        
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <Card 
                  sx={{ 
                    height: '100%', 
                    textAlign: 'center',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: `0 8px 25px ${feature.color}30`
                    }
                  }}
                >
                  <CardContent sx={{ p: 4 }}>
                    <Avatar
                      sx={{
                        bgcolor: feature.color,
                        mx: 'auto',
                        mb: 2,
                        width: 64,
                        height: 64
                      }}
                    >
                      {feature.icon}
                    </Avatar>
                    <Typography variant="h6" component="h3" gutterBottom sx={{ fontWeight: 600 }}>
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Call to Action */}
      <Box 
        sx={{ 
          textAlign: 'center', 
          mb: 6,
          background: `linear-gradient(135deg, ${theme.palette.error.main}10 0%, ${theme.palette.primary.main}08 100%)`,
          borderRadius: 4,
          p: 6
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
        >
          <Typography variant="h3" component="h2" gutterBottom sx={{ fontWeight: 700 }}>
            Ready to Make a Difference?
          </Typography>
          <Typography variant="h6" color="text.secondary" paragraph sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
            Join thousands of heroes making organ transplants possible every day. 
            Whether you're a donor, recipient, medical professional, or hospital administrator.
          </Typography>
          
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              component={Link}
              to="/register"
              variant="contained"
              size="large"
              startIcon={<Timeline />}
              sx={{
                px: 8,
                py: 2.5,
                fontSize: '1.3rem',
                borderRadius: 4,
                background: `linear-gradient(45deg, ${theme.palette.error.main} 30%, ${theme.palette.secondary.light} 90%)`,
                boxShadow: '0 8px 25px rgba(244, 67, 54, 0.4)',
                '&:hover': {
                  background: `linear-gradient(45deg, ${theme.palette.error.dark} 30%, ${theme.palette.error.main} 90%)`,
                  transform: 'translateY(-3px)',
                  boxShadow: '0 12px 35px rgba(244, 67, 54, 0.5)'
                }
              }}
            >
              Join orgaNation Today
            </Button>
          </motion.div>
        </motion.div>
      </Box>
    </Container>
  );
};

export default HomePage;