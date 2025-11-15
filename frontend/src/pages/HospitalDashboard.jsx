import React, { useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Button,
  Modal,
  TextField,
} from '@mui/material';
import { 
  LocalHospital, 
  People, 
  Assignment, 
  TrendingUp,
  PersonAdd,
  ViewList,
  Assessment
} from '@mui/icons-material';
import axios from 'axios';
import { toast } from 'react-toastify';

// Components
import StatCard from '../components/StatCard';
import NotificationPanel from '../components/NotificationPanel';
import DataTable from '../components/DataTable';
import LoadingSpinner from '../components/LoadingSpinner';

const HospitalDashboard = () => {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: '',
    phone: '',
    password: '',
    specialization: '',
    license_number: '',
    years_experience: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Sample patient data
  const patientData = [
    {
      id: 1,
      name: 'John Smith',
      type: 'Donor',
      status: 'Active',
      bloodType: 'A+',
      dateAdmitted: '2024-01-10'
    },
    {
      id: 2,
      name: 'Sarah Johnson',
      type: 'Recipient',
      status: 'Waiting',
      bloodType: 'O-',
      dateAdmitted: '2024-01-08'
    },
    {
      id: 3,
      name: 'Michael Brown',
      type: 'Donor',
      status: 'Processing',
      bloodType: 'B+',
      dateAdmitted: '2024-01-12'
    }
  ];

  const patientColumns = [
    { id: 'name', label: 'Patient Name', sortable: true },
    { id: 'type', label: 'Type', sortable: true },
    { id: 'bloodType', label: 'Blood Type', sortable: true },
    { id: 'status', label: 'Status', sortable: false },
    { id: 'dateAdmitted', label: 'Date Admitted', sortable: true }
  ];

  const hospitalNotifications = [
    {
      id: 1,
      type: 'urgent',
      title: 'New Emergency Case',
      message: 'Critical patient requiring immediate organ match.',
      time: '15 minutes ago',
      read: false
    },
    {
      id: 2,
      type: 'info',
      title: 'Staff Schedule Update',
      message: 'Tomorrow\'s surgery schedule has been updated.',
      time: '2 hours ago',
      read: false
    },
    {
      id: 3,
      type: 'success',
      title: 'Successful Transplant',
      message: 'Kidney transplant completed successfully.',
      time: '1 day ago',
      read: true
    }
  ];

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name) errors.name = "Name is required";
    if (!formData.email) errors.email = "Email is required";
    if (!formData.password || formData.password.length < 6) errors.password = "Password must be at least 6 characters long";
    if (!formData.specialization || formData.specialization.length < 2 || formData.specialization.length > 100) errors.specialization = "Specialization must be between 2 and 100 characters";
    if (!formData.license_number || formData.license_number.length < 5 || formData.license_number.length > 50) errors.license_number = "License number must be between 5 and 50 characters";
    if (!formData.role || !["surgeon", "coordinator", "nurse"].includes(formData.role.toLowerCase())) errors.role = "Role must be surgeon, coordinator, or nurse";
    if (!formData.years_experience || isNaN(formData.years_experience) || Number(formData.years_experience) < 0) errors.years_experience = "Years of experience must be a non-negative number";
    if (!formData.phone) errors.phone = "Phone is required";
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validateForm();
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setSubmitting(true);
    try {
      const response = await axios.post('/hospitals/staff', formData);
      toast.success('Staff member added successfully!');
      handleClose();
    } catch (error) {
      toast.error('Failed to add staff member.');
    }
    setSubmitting(false);
  };

  // Update the dropdown options to match backend requirements
  const roleOptions = [
    { value: "surgeon", label: "Surgeon" },
    { value: "coordinator", label: "Coordinator" },
    { value: "nurse", label: "Nurse" },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 4, color: 'primary.main' }}>
        Hospital Management Dashboard
      </Typography>
      
      <Grid container spacing={3}>
        {/* Stats Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Patients"
            value="150"
            icon={People}
            color="primary"
            subtitle="Donors & Recipients"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Cases"
            value="25"
            icon={LocalHospital}
            color="success"
            subtitle="In progress"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Medical Staff"
            value="12"
            icon={Assignment}
            color="warning"
            subtitle="On duty today"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Success Rate"
            value="95%"
            icon={TrendingUp}
            color="secondary"
            subtitle="This month"
          />
        </Grid>
        
        {/* Quick Actions & Patient Management */}
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Hospital Operations
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button 
                  variant="contained" 
                  startIcon={<PersonAdd />}
                  sx={{ 
                    background: 'linear-gradient(45deg, #4caf50 30%, #81c784 90%)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #388e3c 30%, #4caf50 90%)',
                    }
                  }}
                  onClick={handleOpen}
                >
                  Add Staff Member
                </Button>
                <Button 
                  variant="outlined" 
                  startIcon={<ViewList />}
                  sx={{ borderWidth: 2 }}
                >
                  View All Patients
                </Button>
                <Button 
                  variant="outlined" 
                  startIcon={<Assessment />}
                  sx={{ borderWidth: 2 }}
                >
                  Generate Reports
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* Patient Management Table */}
          <DataTable
            title="Current Patients"
            columns={patientColumns}
            data={patientData}
          />
        </Grid>
        
        {/* Notifications Panel */}
        <Grid item xs={12} md={4}>
          <NotificationPanel notifications={hospitalNotifications} />
        </Grid>
      </Grid>

      {/* Add Staff Member Modal */}
      <Modal open={open} onClose={handleClose}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
          <Card sx={{ width: 420, maxHeight: '90vh', overflowY: 'auto', padding: 4, borderRadius: 3, boxShadow: 6 }}>
            <Typography variant="h5" gutterBottom align="center" sx={{ fontWeight: 700, color: 'primary.main', mb: 2 }}>
              Add Medical Staff
            </Typography>
            <Box sx={{ mb: 2, textAlign: 'center', color: 'text.secondary' }}>
              Please fill in all required details to onboard a new staff member.
            </Box>
            <Grid container spacing={2}>
              {/* Name */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Full Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  error={!!formErrors.name}
                  helperText={formErrors.name || "Enter full name"}
                  InputProps={{ style: { borderRadius: 8 } }}
                />
              </Grid>
              {/* Email */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Email Address"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  error={!!formErrors.email}
                  helperText={formErrors.email || "Enter email address"}
                  InputProps={{ style: { borderRadius: 8 } }}
                />
              </Grid>
              {/* Role */}
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  SelectProps={{ native: true }}
                  error={!!formErrors.role}
                  helperText={formErrors.role || "Select role"}
                  InputProps={{ style: { borderRadius: 8 } }}
                >
                  <option value="">Select Role</option>
                  {roleOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </TextField>
              </Grid>
              {/* Phone */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  error={!!formErrors.phone}
                  helperText={formErrors.phone || "Enter phone number"}
                  InputProps={{ style: { borderRadius: 8 } }}
                />
              </Grid>
              {/* Password */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  error={!!formErrors.password}
                  helperText={formErrors.password || "At least 6 characters"}
                  InputProps={{ style: { borderRadius: 8 } }}
                />
              </Grid>
              {/* Specialization */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Specialization"
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  error={!!formErrors.specialization}
                  helperText={formErrors.specialization || "E.g. Cardiology"}
                  InputProps={{ style: { borderRadius: 8 } }}
                />
              </Grid>
              {/* License Number */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="License Number"
                  name="license_number"
                  value={formData.license_number}
                  onChange={handleChange}
                  error={!!formErrors.license_number}
                  helperText={formErrors.license_number || "Enter license number"}
                  InputProps={{ style: { borderRadius: 8 } }}
                />
              </Grid>
              {/* Years of Experience */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Years of Experience"
                  name="years_experience"
                  type="number"
                  value={formData.years_experience}
                  onChange={handleChange}
                  error={!!formErrors.years_experience}
                  helperText={formErrors.years_experience || "Enter years of experience"}
                  InputProps={{ style: { borderRadius: 8 } }}
                />
              </Grid>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
              <Button onClick={handleClose} sx={{ mr: 2 }} disabled={submitting}>
                Cancel
              </Button>
              <Button variant="contained" onClick={handleSubmit} disabled={submitting} sx={{ borderRadius: 2, minWidth: 100 }}>
                {submitting ? <LoadingSpinner size={24} /> : "Submit"}
              </Button>
            </Box>
          </Card>
        </Box>
      </Modal>
    </Container>
  );
};

export default HospitalDashboard;