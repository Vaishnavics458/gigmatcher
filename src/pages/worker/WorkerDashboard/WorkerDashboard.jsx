import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  Switch,
  FormControlLabel,
  Avatar,
  Divider,
  Alert,
  CircularProgress,
} from '@mui/material';
import WorkerLayout from '../../../components/layout/WorkerLayout/WorkerLayout';
import WorkIcon from '@mui/icons-material/Work';
import StarIcon from '@mui/icons-material/Star';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { useAuth } from '../../../hooks/useAuth';
import { supabase } from '../../../services/api/supabase';
//import Header from '../../../components/layout/Header/Header';
import { useNavigate } from 'react-router-dom';
//import WorkerLayout from '@components/layout/WorkerLayout/WorkerLayout';
function WorkerDashboard() {
  const navigate = useNavigate();
  const { user, userProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [workerProfile, setWorkerProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [availability, setAvailability] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    try {
      // Load worker profile
      const { data: worker, error: workerError } = await supabase
        .from('workers')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (workerError) throw workerError;

      setWorkerProfile(worker);
      setAvailability(worker.availability);

      // Load available jobs (matching worker's skills)
      const { data: jobsList, error: jobsError } = await supabase
        .from('jobs')
        .select('*')
        .eq('status', 'open')
        .order('created_at', { ascending: false })
        .limit(10);

      if (jobsError) throw jobsError;

      // Filter jobs by worker's skills (simple matching)
      const matchedJobs = jobsList.filter((job) =>
        worker.skills.some((skill) =>
          job.service_type.toLowerCase().includes(skill.toLowerCase())
        )
      );

      setJobs(matchedJobs);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAvailabilityToggle = async () => {
    const newAvailability = !availability;
    setAvailability(newAvailability);

    try {
      await supabase
        .from('workers')
        .update({ availability: newAvailability })
        .eq('user_id', user.id);
    } catch (error) {
      console.error('Error updating availability:', error);
      // Revert on error
      setAvailability(!newAvailability);
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'immediate':
        return 'error';
      case 'today':
        return 'warning';
      case 'this_week':
        return 'info';
      default:
        return 'default';
    }
  };

  const getUrgencyLabel = (urgency) => {
    switch (urgency) {
      case 'immediate':
        return 'URGENT';
      case 'today':
        return 'Today';
      case 'this_week':
        return 'This Week';
      default:
        return urgency;
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <WorkerLayout>
      <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 4 }}>
        <Container maxWidth="lg">
          {/* Profile Header */}
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Grid container spacing={3} alignItems="center">
              <Grid item>
                <Avatar
                  sx={{
                    width: 80,
                    height: 80,
                    bgcolor: 'primary.main',
                    fontSize: '2rem',
                  }}
                >
                  {userProfile?.name?.charAt(0) || 'W'}
                </Avatar>
              </Grid>
              <Grid item xs>
                <Typography variant="h5" fontWeight="bold">
                  {userProfile?.name || 'Worker'}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                  {workerProfile?.skills?.map((skill) => (
                    <Chip
                      key={skill}
                      label={skill}
                      size="small"
                      color="primary"
                    />
                  ))}
                </Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 1 }}
                >
                  📍 {workerProfile?.pincode || 'Location not set'}
                </Typography>
              </Grid>
              <Grid item>
                <FormControlLabel
                  control={
                    <Switch
                      checked={availability}
                      onChange={handleAvailabilityToggle}
                      color="success"
                    />
                  }
                  label={availability ? 'Available' : 'Unavailable'}
                />
              </Grid>
            </Grid>
          </Paper>

          {/* Stats Cards */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <WorkIcon
                    sx={{ fontSize: 40, color: 'primary.main', mb: 1 }}
                  />
                  <Typography variant="h4" fontWeight="bold">
                    {workerProfile?.completed_jobs || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Completed Jobs
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <StarIcon
                    sx={{ fontSize: 40, color: 'warning.main', mb: 1 }}
                  />
                  <Typography variant="h4" fontWeight="bold">
                    {workerProfile?.rating?.toFixed(1) || '0.0'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Rating
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <AttachMoneyIcon
                    sx={{ fontSize: 40, color: 'success.main', mb: 1 }}
                  />
                  <Typography variant="h4" fontWeight="bold">
                    ₹0
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    This Month
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Available Jobs */}
          <Paper elevation={2} sx={{ p: 3 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 3,
              }}
            >
              <Typography variant="h6" fontWeight="bold">
                Available Jobs Near You
              </Typography>
              <Chip label={`${jobs.length} jobs`} color="primary" />
            </Box>

            {!availability && (
              <Alert severity="info" sx={{ mb: 2 }}>
                You're currently unavailable. Turn on availability to receive
                job requests.
              </Alert>
            )}

            {jobs.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="text.secondary">
                  No matching jobs available right now.
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Check back later or update your skills in your profile.
                </Typography>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {jobs.map((job) => (
                  <Card
                    key={job.id}
                    variant="outlined"
                    sx={{ '&:hover': { boxShadow: 3 } }}
                  >
                    <CardContent>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'start',
                          mb: 2,
                        }}
                      >
                        <Box sx={{ flex: 1 }}>
                          <Box
                            sx={{
                              display: 'flex',
                              gap: 1,
                              mb: 1,
                              alignItems: 'center',
                            }}
                          >
                            <Typography variant="h6" fontWeight="bold">
                              {job.service_type}
                            </Typography>
                            <Chip
                              label={getUrgencyLabel(job.urgency)}
                              color={getUrgencyColor(job.urgency)}
                              size="small"
                            />
                          </Box>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 2 }}
                          >
                            {job.description}
                          </Typography>
                          <Box
                            sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5,
                              }}
                            >
                              <LocationOnIcon fontSize="small" color="action" />
                              <Typography variant="body2">
                                {job.address}
                              </Typography>
                            </Box>
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5,
                              }}
                            >
                              <AttachMoneyIcon
                                fontSize="small"
                                color="action"
                              />
                              <Typography variant="body2" fontWeight="600">
                                ₹{job.budget}
                              </Typography>
                            </Box>
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5,
                              }}
                            >
                              <AccessTimeIcon fontSize="small" color="action" />
                              <Typography variant="body2">
                                {new Date(job.created_at).toLocaleTimeString(
                                  'en-IN',
                                  {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  }
                                )}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                        <Button
                          variant="contained"
                          size="small"
                          disabled={!availability}
                          onClick={() => navigate(`/worker/jobs/${job.id}`)}
                        >
                          View Details
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Paper>
        </Container>
      </Box>
    </WorkerLayout>
  );
}

export default WorkerDashboard;
