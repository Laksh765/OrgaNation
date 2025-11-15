import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Button,
  LinearProgress,
  Chip,
  Modal,
  TextField
} from '@mui/material';
import { 
  Healing, 
  LocalHospital, 
  Schedule, 
  CheckCircle,
  Add,
  ViewList,
  Timeline
} from '@mui/icons-material';

// Components
import StatCard from '../components/StatCard';
import NotificationPanel from '../components/NotificationPanel';
import DataTable from '../components/DataTable';
import axios from 'axios';

// Axios configuration
axios.defaults.baseURL = 'http://localhost:5001/api';

const RecipientDashboard = () => {
  // Sample request data
  const requestData = [
    {
      id: 1,
      organType: 'Kidney',
      bloodType: 'A+',
      priority: 'High',
      status: 'Waiting',
      requestDate: '2024-01-10',
      waitTime: '45 days'
    },
    {
      id: 2,
      organType: 'Liver',
      bloodType: 'O-',
      priority: 'Critical',
      status: 'Matched',
      requestDate: '2024-01-05',
      waitTime: '50 days'
    }
  ];

  const requestColumns = [
    { id: 'organType', label: 'Organ Type', sortable: true },
    { id: 'bloodType', label: 'Blood Type', sortable: true },
    { id: 'priority', label: 'Priority', sortable: true },
    { id: 'status', label: 'Status', sortable: false },
    { id: 'requestDate', label: 'Request Date', sortable: true },
    { id: 'waitTime', label: 'Wait Time', sortable: false }
  ];

  const recipientNotifications = [
    {
      id: 1,
      type: 'urgent',
      title: 'Organ Match Found!',
      message: 'A compatible kidney has been found. Please contact your hospital immediately.',
      time: '30 minutes ago',
      read: false
    },
    {
      id: 2,
      type: 'warning',
      title: 'Medical Tests Due',
      message: 'Your quarterly medical evaluation is scheduled for next week.',
      time: '2 days ago',
      read: false
    },
    {
      id: 3,
      type: 'info',
      title: 'Wait List Update',
      message: 'You have moved up 2 positions on the kidney wait list.',
      time: '1 week ago',
      read: true
    }
  ];

  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [requestForm, setRequestForm] = useState({
    organ_type: '',
    medical_reason: '',
    urgency_level: 'Medium',
    doctor_recommendation: ''
  });
  const [requestErrors, setRequestErrors] = useState({});
  const [requestSubmitting, setRequestSubmitting] = useState(false);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const response = await axios.get('recipients/requests/me');
        // Map backend fields to DataTable columns
        const rawRequests = response.data.data.requests || [];
        const mappedRequests = rawRequests.map((req) => ({
          id: req.request_id,
          organType: req.organ_type,
          bloodType: req.blood_type || '-', // If not available, show '-'
          priority: req.urgency_level,
          status: req.request_status,
          requestDate: req.requested_at ? new Date(req.requested_at).toLocaleDateString() : '-',
          waitTime: req.waitTime || '-', // If not available, show '-'
        }));
        setRequests(mappedRequests);
      } catch (error) {
        console.error('Failed to fetch requests:', error);
      }
    };
    fetchRequests();
  }, []);

  const handleRequestChange = (e) => {
    const { name, value } = e.target;
    setRequestForm({ ...requestForm, [name]: value });
  };

  const validateRequestForm = () => {
    const errors = {};
    if (!requestForm.organ_type) errors.organ_type = 'Organ type is required';
    if (!requestForm.medical_reason) {
      errors.medical_reason = 'Medical reason is required';
    } else if (requestForm.medical_reason.length < 10) {
      errors.medical_reason = 'Medical reason must be at least 10 characters';
    }
    return errors;
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    const errors = validateRequestForm();
    setRequestErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setRequestSubmitting(true);
    console.log('Submitting payload:', requestForm); // Debugging log
    try {
      await axios.post('recipients/requests', requestForm); // Remove leading /api
      setRequestModalOpen(false);
      setRequestForm({ organ_type: '', medical_reason: '', urgency_level: 'Medium', doctor_recommendation: '' });
      // Optionally show a success toast
    } catch (error) {
      // Optionally show an error toast
      console.error('API error:', error.response?.data || error.message);
    }
    setRequestSubmitting(false);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 4, color: 'primary.main' }}>
        Welcome to Your Recipient Dashboard
      </Typography>
      
      <Grid container spacing={3}>
        {/* Stats Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Requests"
            value="2"
            icon={Healing}
            color="primary"
            subtitle="Organ requests pending"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Matches Found"
            value="1"
            icon={LocalHospital}
            color="success"
            subtitle="Compatible organs available"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pending Tests"
            value="3"
            icon={Schedule}
            color="warning"
            subtitle="Medical evaluations due"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Completed"
            value="0"
            icon={CheckCircle}
            color="secondary"
            subtitle="Successful transplants"
          />
        </Grid>
        
        {/* Priority Status Card */}
        <Grid item xs={12}>
          <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #ff6b6b 0%, #ffa500 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                High Priority Status - Kidney Request
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                You are currently position #3 on the kidney wait list for blood type A+
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={75} 
                sx={{ 
                  height: 8, 
                  borderRadius: 4,
                  backgroundColor: 'rgba(255,255,255,0.3)',
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: 'white'
                  }
                }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="body2">Wait Time Progress</Typography>
                <Typography variant="body2">75% Priority Score</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Quick Actions & Request Management */}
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
                    background: 'linear-gradient(45deg, #4caf50 30%, #81c784 90%)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #388e3c 30%, #4caf50 90%)',
                    }
                  }}
                  onClick={() => setRequestModalOpen(true)}
                >
                  New Request
                </Button>
                <Button 
                  variant="outlined" 
                  startIcon={<ViewList />}
                  sx={{ borderWidth: 2 }}
                >
                  View Requests
                </Button>
                <Button 
                  variant="outlined" 
                  startIcon={<Timeline />}
                  sx={{ borderWidth: 2 }}
                >
                  Check Status
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* Request Management Table */}
          <DataTable
            title="My Organ Requests"
            columns={requestColumns}
            data={requests}
          />
        </Grid>
        
        {/* Notifications Panel */}
        <Grid item xs={12} md={4}>
          <NotificationPanel notifications={recipientNotifications} />
        </Grid>

        {/* Submit a New Transplant Request Modal */}
        <Modal open={requestModalOpen} onClose={() => setRequestModalOpen(false)}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
            <Card sx={{ width: 400, maxHeight: '90vh', overflowY: 'auto', padding: 4, borderRadius: 3, boxShadow: 6 }}>
              <Typography variant="h6" gutterBottom align="center" sx={{ fontWeight: 700, color: 'primary.main', mb: 2 }}>
                Submit Transplant Request
              </Typography>
              <form onSubmit={handleRequestSubmit}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Organ Type"
                      name="organ_type"
                      value={requestForm.organ_type}
                      onChange={handleRequestChange}
                      error={!!requestErrors.organ_type}
                      helperText={requestErrors.organ_type || 'E.g. Kidney, Liver, Heart'}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Medical Reason"
                      name="medical_reason"
                      value={requestForm.medical_reason}
                      onChange={handleRequestChange}
                      error={!!requestErrors.medical_reason}
                      helperText={requestErrors.medical_reason || 'Describe your medical condition'}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      select
                      fullWidth
                      label="Urgency Level"
                      name="urgency_level"
                      value={requestForm.urgency_level}
                      onChange={handleRequestChange}
                      SelectProps={{ native: true }}
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Doctor Recommendation (optional)"
                      name="doctor_recommendation"
                      value={requestForm.doctor_recommendation}
                      onChange={handleRequestChange}
                      helperText="If you have a recommendation from your doctor, add it here."
                    />
                  </Grid>
                </Grid>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                  <Button onClick={() => setRequestModalOpen(false)} sx={{ mr: 2 }} disabled={requestSubmitting}>
                    Cancel
                  </Button>
                  <Button variant="contained" type="submit" disabled={requestSubmitting} sx={{ borderRadius: 2, minWidth: 100 }}>
                    Submit
                  </Button>
                </Box>
              </form>
            </Card>
          </Box>
        </Modal>

        {/* Submit a New Transplant Request */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Submit a New Transplant Request
              </Typography>
              <Button
                variant="contained"
                color="primary"
                startIcon={<Add />}
                onClick={() => setRequestModalOpen(true)}
              >
                New Request
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default RecipientDashboard;