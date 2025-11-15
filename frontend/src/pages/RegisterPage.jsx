import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Alert,
  Divider,
  Stepper,
  Step,
  StepLabel,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { LocalHospital, PersonAdd } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { register, loading } = useAuth();
  const [searchParams] = useSearchParams();
  
  const [activeStep, setActiveStep] = useState(0);
  const [userType, setUserType] = useState(searchParams.get('type') || 'donor');
  const [formData, setFormData] = useState({
    // Common fields
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    
    // Personal fields
    age: '',
    gender: '',
    blood_type: '',
    address: '',
    city: '',
    state: '',
    
    // Specific fields
    medical_condition: '', // recipient
    urgency_level: 'Medium', // recipient
    doctor_name: '', // recipient
    insurance_info: '', // recipient
    
    hospital_id: '', // recipient, staff
    specialization: '', // staff
    license_number: '', // staff, hospital
    years_experience: '', // staff
    role: 'coordinator', // staff
    
    postal_code: '', // hospital
    accreditation_level: 'C', // hospital
    
    medical_history: '', // donor
    emergency_contact_name: '', // donor
    emergency_contact_phone: '', // donor
    consent_given: true, // donor
  });
  
  const [error, setError] = useState('');

  const userTypes = [
    { value: 'donor', label: 'Organ Donor' },
    { value: 'recipient', label: 'Organ Recipient' },
    { value: 'hospital', label: 'Hospital' },
    { value: 'staff', label: 'Medical Staff' },
    { value: 'admin', label: 'Administrator' },
  ];

  const steps = ['User Type', 'Personal Info', 'Credentials', 'Complete'];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (error) setError('');
  };

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!formData.name || !formData.email || !formData.password) {
      setError('Please fill in all required fields');
      return;
    }

    // Additional validation for recipient
    if (userType === 'recipient') {
      if (!formData.hospital_id) {
        setError('Please select a hospital');
        return;
      }
      if (!formData.age || isNaN(Number(formData.age))) {
        setError('Please enter a valid age');
        return;
      }
      if (!formData.gender) {
        setError('Please select a gender');
        return;
      }
      if (!formData.blood_type) {
        setError('Please select a blood type');
        return;
      }
      if (!formData.medical_condition) {
        setError('Please enter a medical condition');
        return;
      }
      // Email format validation
      const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
      if (!emailRegex.test(formData.email)) {
        setError('Please enter a valid email address');
        return;
      }
    }

    // Remove confirmPassword from data sent to server
    const { confirmPassword, ...submitData } = formData;
    submitData.age = userType === 'recipient' ? Number(formData.age) : formData.age;

    console.log('Recipient registration payload:', submitData); // Debugging log

    const result = await register(submitData, userType);

    if (!result.success) {
      setError(result.error);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <FormControl fullWidth>
            <InputLabel>Select User Type</InputLabel>
            <Select
              value={userType}
              onChange={(e) => setUserType(e.target.value)}
              label="Select User Type"
            >
              {userTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );

      case 1:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />
            </Grid>
            
            {(userType === 'donor' || userType === 'recipient' || userType === 'staff') && (
              <>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Age"
                    name="age"
                    type="number"
                    value={formData.age}
                    onChange={handleChange}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth required>
                    <InputLabel>Gender</InputLabel>
                    <Select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      label="Gender"
                    >
                      <MenuItem value="Male">Male</MenuItem>
                      <MenuItem value="Female">Female</MenuItem>
                      <MenuItem value="Other">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth required>
                    <InputLabel>Blood Type</InputLabel>
                    <Select
                      name="blood_type"
                      value={formData.blood_type}
                      onChange={handleChange}
                      label="Blood Type"
                    >
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => (
                        <MenuItem key={type} value={type}>{type}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </>
            )}
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </Grid>
            
            {/* User-specific fields */}
            {userType === 'recipient' && (
              <>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Medical Condition"
                    name="medical_condition"
                    multiline
                    rows={3}
                    value={formData.medical_condition}
                    onChange={handleChange}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Doctor Name"
                    name="doctor_name"
                    value={formData.doctor_name}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Urgency Level</InputLabel>
                    <Select
                      name="urgency_level"
                      value={formData.urgency_level}
                      onChange={handleChange}
                      label="Urgency Level"
                    >
                      <MenuItem value="Critical">Critical</MenuItem>
                      <MenuItem value="High">High</MenuItem>
                      <MenuItem value="Medium">Medium</MenuItem>
                      <MenuItem value="Low">Low</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* Add hospital selector for recipient registration */}
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth required>
                    <InputLabel>Hospital</InputLabel>
                    <Select
                      name="hospital_id"
                      value={formData.hospital_id}
                      onChange={handleChange}
                      label="Hospital"
                    >
                      <MenuItem value="">Select Hospital</MenuItem>
                      {/* TODO: Replace with dynamic hospital list from backend */}
                      <MenuItem value={1}>City Hospital</MenuItem>
                      <MenuItem value={2}>General Hospital</MenuItem>
                      <MenuItem value={3}>Apollo Hospital</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </>
            )}

            {userType === 'staff' && (
              <>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Specialization"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="License Number"
                    name="license_number"
                    value={formData.license_number}
                    onChange={handleChange}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Years of Experience"
                    name="years_experience"
                    type="number"
                    value={formData.years_experience}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Role</InputLabel>
                    <Select
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      label="Role"
                    >
                      <MenuItem value="surgeon">Surgeon</MenuItem>
                      <MenuItem value="coordinator">Coordinator</MenuItem>
                      <MenuItem value="nurse">Nurse</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </>
            )}

            {userType === 'hospital' && (
              <>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="License Number"
                    name="license_number"
                    value={formData.license_number}
                    onChange={handleChange}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Accreditation Level</InputLabel>
                    <Select
                      name="accreditation_level"
                      value={formData.accreditation_level}
                      onChange={handleChange}
                      label="Accreditation Level"
                    >
                      <MenuItem value="A">Level A</MenuItem>
                      <MenuItem value="B">Level B</MenuItem>
                      <MenuItem value="C">Level C</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </>
            )}

            {userType === 'donor' && (
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Role</InputLabel>
                  <Select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    label="Role"
                  >
                    <MenuItem value="donor">Donor</MenuItem>
                    <MenuItem value="volunteer">Volunteer</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            )}
          </Grid>
        );

      case 3:
        return (
          <Box textAlign="center">
            <Typography variant="h6" gutterBottom>
              Review Your Information
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Please review your details before creating your account.
            </Typography>
            <Box sx={{ mt: 3, p: 2, backgroundColor: '#f5f5f5', borderRadius: 2 }}>
              <Typography variant="body2">
                <strong>User Type:</strong> {userTypes.find(t => t.value === userType)?.label}
              </Typography>
              <Typography variant="body2">
                <strong>Name:</strong> {formData.name}
              </Typography>
              <Typography variant="body2">
                <strong>Email:</strong> {formData.email}
              </Typography>
            </Box>
          </Box>
        );

      default:
        return 'Unknown step';
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Paper
          elevation={8}
          sx={{
            p: isMobile ? 3 : 4,
            borderRadius: 3,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
          }}
        >
          {/* Header */}
          <Box textAlign="center" mb={4}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
                mb: 2,
              }}
            >
              <LocalHospital sx={{ fontSize: 40, color: 'primary.main' }} />
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                orgaNation
              </Typography>
            </Box>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
              Create Your Account
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Join the orgaNation community and help save lives
            </Typography>
          </Box>

          {/* Stepper */}
          <Box sx={{ mb: 4 }}>
            <Stepper activeStep={activeStep} alternativeLabel={!isMobile}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>

          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Form Content */}
          <form onSubmit={handleSubmit}>
            <Box sx={{ mb: 4 }}>
              {renderStepContent(activeStep)}
            </Box>

            {/* Navigation Buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button
                disabled={activeStep === 0}
                onClick={handleBack}
                variant="outlined"
              >
                Back
              </Button>
              
              <Box sx={{ flex: '1 1 auto' }} />
              
              {activeStep === steps.length - 1 ? (
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  startIcon={<PersonAdd />}
                  sx={{
                    background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
                  }}
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  variant="contained"
                >
                  Next
                </Button>
              )}
            </Box>
          </form>

          <Divider sx={{ my: 3 }}>
            <Typography variant="body2" color="text.secondary">
              OR
            </Typography>
          </Divider>

          {/* Login Link */}
          <Box textAlign="center">
            <Typography variant="body2" color="text.secondary">
              Already have an account?{' '}
              <Link
                to={`/login?type=${userType}`}
                style={{
                  color: theme.palette.primary.main,
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
              >
                Sign in here
              </Link>
            </Typography>
          </Box>

        </Paper>
      </motion.div>
    </Container>
  );
};

export default RegisterPage;