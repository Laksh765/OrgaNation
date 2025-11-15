import React, { useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions,
  MenuItem,
  Select,
  InputLabel,
  FormControl
} from '@mui/material';
import { 
  Favorite, 
  LocalHospital, 
  People, 
  Visibility,
  Add,
  ViewList,
  Notifications
} from '@mui/icons-material';

// Components
import StatCard from '../components/StatCard';
import NotificationPanel from '../components/NotificationPanel';
import DataTable from '../components/DataTable';

const DonorDashboard = () => {
  const [open, setOpen] = useState(false);
  const [newOrgan, setNewOrgan] = useState({
    organType: '',
    organCondition: '',
    viabilityHours: '',
    storageLocation: '',
    preservationMethod: '',
    medicalNotes: ''
  });

  // Sample organ data
  const organData = [
    {
      id: 1,
      organType: 'Kidney',
      bloodType: 'A+',
      status: 'Available',
      dateRegistered: '2024-01-15',
      compatibility: 'High'
    },
    {
      id: 2,
      organType: 'Liver',
      bloodType: 'O-',
      status: 'Processing',
      dateRegistered: '2024-01-10',
      compatibility: 'Medium'
    },
    {
      id: 3,
      organType: 'Heart',
      bloodType: 'B+',
      status: 'Matched',
      dateRegistered: '2024-01-05',
      compatibility: 'High'
    }
  ];

  const organColumns = [
    { id: 'organType', label: 'Organ Type', sortable: true },
    { id: 'bloodType', label: 'Blood Type', sortable: true },
    { id: 'status', label: 'Status', sortable: false },
    { id: 'dateRegistered', label: 'Date Registered', sortable: true },
    { id: 'compatibility', label: 'Compatibility', sortable: true }
  ];

  const donorNotifications = [
    {
      id: 1,
      type: 'success',
      title: 'Match Found',
      message: 'Your kidney donation has been matched with a recipient.',
      time: '2 hours ago',
      read: false
    },
    {
      id: 2,
      type: 'info',
      title: 'Medical Clearance Required',
      message: 'Please schedule your pre-donation medical examination.',
      time: '1 day ago',
      read: false
    },
    {
      id: 3,
      type: 'success',
      title: 'Registration Approved',
      message: 'Your organ donation registration has been approved.',
      time: '3 days ago',
      read: true
    }
  ];

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewOrgan((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    // Validate required fields
    const requiredFields = ['organType', 'organCondition', 'viabilityHours', 'storageLocation', 'preservationMethod'];
    for (const field of requiredFields) {
      if (!newOrgan[field]) {
        alert(`Please fill in the ${field} field.`);
        return;
      }
    }

    // Provide default values for optional fields
    const organData = {
      organ_type: newOrgan.organType || null,
      organ_condition: newOrgan.organCondition || null,
      viability_hours: newOrgan.viabilityHours ? parseInt(newOrgan.viabilityHours, 10) : null,
      storage_location: newOrgan.storageLocation || null,
      preservation_method: newOrgan.preservationMethod || null,
    };

    console.log('Organ data being sent:', organData); // Log the organData payload

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/donors/organs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(organData),
      });

      if (response.ok) {
        alert('Organ added successfully!');
        handleClose();
      } else {
        const errorData = await response.json();
        alert(`Failed to add organ: ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error adding organ:', error);
      alert('An unexpected error occurred. Please try again later.');
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 4, color: 'primary.main' }}>
        Welcome to Your Donor Dashboard
      </Typography>
      
      <Grid container spacing={3}>
        {/* Stats Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Organs"
            value="5"
            icon={Favorite}
            color="primary"
            subtitle="Registered for donation"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Available"
            value="3"
            icon={LocalHospital}
            color="success"
            subtitle="Ready for matching"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Matches Found"
            value="2"
            icon={People}
            color="warning"
            subtitle="Potential recipients"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Successful"
            value="1"
            icon={Visibility}
            color="secondary"
            subtitle="Completed donations"
          />
        </Grid>
        
        {/* Quick Actions */}
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button 
                  variant="contained" 
                  startIcon={<Add />}
                  sx={{ 
                    background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #1565c0 30%, #1976d2 90%)',
                    }
                  }}
                  onClick={handleOpen}
                >
                  Add New Organ
                </Button>
                <Button 
                  variant="outlined" 
                  startIcon={<ViewList />}
                  sx={{ borderWidth: 2 }}
                >
                  View My Organs
                </Button>
                <Button 
                  variant="outlined" 
                  startIcon={<Notifications />}
                  sx={{ borderWidth: 2 }}
                >
                  Check Notifications
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* Organ Management Table */}
          <DataTable
            title="My Registered Organs"
            columns={organColumns}
            data={organData}
          />
        </Grid>
        
        {/* Notifications Panel */}
        <Grid item xs={12} md={4}>
          <NotificationPanel notifications={donorNotifications} />
        </Grid>
      </Grid>

      {/* Add Organ Dialog */}
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Add New Organ</DialogTitle>
        <DialogContent>
          <FormControl fullWidth margin="dense">
            <InputLabel>Organ Type</InputLabel>
            <Select
              name="organType"
              value={newOrgan.organType}
              onChange={handleChange}
            >
              <MenuItem value="Heart">Heart</MenuItem>
              <MenuItem value="Liver">Liver</MenuItem>
              <MenuItem value="Kidney">Kidney</MenuItem>
              <MenuItem value="Lung">Lung</MenuItem>
              <MenuItem value="Pancreas">Pancreas</MenuItem>
              <MenuItem value="Cornea">Cornea</MenuItem>
              <MenuItem value="Bone Marrow">Bone Marrow</MenuItem>
              <MenuItem value="Small Intestine">Small Intestine</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth margin="dense">
            <InputLabel>Organ Condition</InputLabel>
            <Select
              name="organCondition"
              value={newOrgan.organCondition}
              onChange={handleChange}
            >
              <MenuItem value="Excellent">Excellent</MenuItem>
              <MenuItem value="Good">Good</MenuItem>
              <MenuItem value="Fair">Fair</MenuItem>
              <MenuItem value="Poor">Poor</MenuItem>
            </Select>
          </FormControl>

          <TextField
            fullWidth
            margin="dense"
            label="Viability Hours"
            name="viabilityHours"
            value={newOrgan.viabilityHours}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Storage Location"
            name="storageLocation"
            value={newOrgan.storageLocation}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Preservation Method"
            name="preservationMethod"
            value={newOrgan.preservationMethod}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Medical Notes"
            name="medicalNotes"
            value={newOrgan.medicalNotes}
            onChange={handleChange}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            Submit
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default DonorDashboard;