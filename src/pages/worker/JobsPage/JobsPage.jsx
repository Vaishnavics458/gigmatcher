import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Tabs,
  Tab,
  Card,
  CardContent,
  Chip,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { supabase } from '../../../services/api/supabase';
import Header from '../../../components/layout/Header/Header';
import WorkerLayout from '../../../components/layout/WorkerLayout/WorkerLayout';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
//import WorkerLayout from '@components/layout/WorkerLayout/WorkerLayout';

function JobsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [applications, setApplications] = useState([]);
  const [workerProfile, setWorkerProfile] = useState(null);

  useEffect(() => {
    loadApplications();
  }, [user]);

  const loadApplications = async () => {
    try {
      // Get worker profile
      const { data: worker, error: workerError } = await supabase
        .from('workers')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (workerError) throw workerError;
      setWorkerProfile(worker);

      // Get applications with job details
      const { data: apps, error: appsError } = await supabase
        .from('job_applications')
        .select(
          `
          *,
          jobs (*)
        `
        )
        .eq('worker_id', worker.id)
        .order('applied_at', { ascending: false });

      if (appsError) throw appsError;
      setApplications(apps || []);
    } catch (err) {
      console.error('Error loading applications:', err);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredApplications = () => {
    switch (tabValue) {
      case 0: // All
        return applications;
      case 1: // Pending
        return applications.filter((app) => app.status === 'pending');
      case 2: // Accepted
        return applications.filter((app) => app.status === 'accepted');
      default:
        return applications;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'accepted':
        return 'success';
      case 'rejected':
        return 'error';
      default:
        return 'default';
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

  const filteredApps = getFilteredApplications();

  return (
    <>
      <WorkerLayout>
        <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 4 }}>
          <Container maxWidth="lg">
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              My Job Applications
            </Typography>

            <Paper sx={{ mb: 3 }}>
              <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
                <Tab label={`All (${applications.length})`} />
                <Tab
                  label={`Pending (${applications.filter((a) => a.status === 'pending').length})`}
                />
                <Tab
                  label={`Accepted (${applications.filter((a) => a.status === 'accepted').length})`}
                />
              </Tabs>
            </Paper>

            {filteredApps.length === 0 ? (
              <Alert severity="info">
                No applications found. Start applying to jobs from the
                dashboard!
              </Alert>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {filteredApps.map((app) => (
                  <Card key={app.id} variant="outlined">
                    <CardContent>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'start',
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
                              {app.jobs.service_type}
                            </Typography>
                            <Chip
                              label={app.status.toUpperCase()}
                              color={getStatusColor(app.status)}
                              size="small"
                            />
                          </Box>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 2 }}
                          >
                            {app.jobs.description}
                          </Typography>
                          <Box
                            sx={{
                              display: 'flex',
                              gap: 2,
                              flexWrap: 'wrap',
                              mb: 1,
                            }}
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
                                {app.jobs.address}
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
                              <Typography variant="body2">
                                Quoted: ₹{app.quoted_price} (Budget: ₹
                                {app.jobs.budget})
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
                                Applied:{' '}
                                {new Date(app.applied_at).toLocaleDateString(
                                  'en-IN'
                                )}
                              </Typography>
                            </Box>
                          </Box>
                          {app.message && (
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ fontStyle: 'italic' }}
                            >
                              Your message: "{app.message}"
                            </Typography>
                          )}
                        </Box>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => navigate(`/worker/jobs/${app.job_id}`)}
                        >
                          View Job
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Container>
        </Box>
      </WorkerLayout>
    </>
  );
}

export default JobsPage;
