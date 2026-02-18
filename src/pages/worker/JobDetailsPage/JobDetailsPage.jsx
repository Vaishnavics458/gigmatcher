// src/pages/worker/JobDetailsPage/JobDetailsPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Chip,
  CircularProgress,
  Alert,
  Divider,
  Grid,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  LocationOn as LocationIcon,
  CurrencyRupee as RupeeIcon,
  Schedule as ScheduleIcon,
  PlayArrow as StartIcon,
  CheckCircle as CompleteIcon,
  Send as ApplyIcon,
  Timer as TimerIcon,
} from '@mui/icons-material';
import { useAuth } from '../../../hooks/useAuth';
import { supabase } from '../../../services/api/supabase';
import {
  startJob,
  completeJob,
  subscribeToJobUpdates,
  unsubscribeFromJobUpdates,
} from '../../../services/api/jobStatus.api';
import JobStatusTimeline from '../../../components/job/JobStatusTimeline/JobStatusTimeline';
import WorkerLayout from '../../../components/layout/WorkerLayout/WorkerLayout';

const JobDetailsPage = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [job, setJob] = useState(null);
  const [application, setApplication] = useState(null);
  const [workerId, setWorkerId] = useState(null);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Apply dialog state
  const [applyDialog, setApplyDialog] = useState(false);
  const [applyMessage, setApplyMessage] = useState('');
  const [quotedPrice, setQuotedPrice] = useState('');
  const [estimatedDuration, setEstimatedDuration] = useState('');

  useEffect(() => {
    loadJobDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  // Real-time subscription
  useEffect(() => {
    if (job?.id) {
      const sub = subscribeToJobUpdates(job.id, (updatedJob) => {
        setJob((prev) => ({ ...prev, ...updatedJob }));
      });
      return () => unsubscribeFromJobUpdates(sub);
    }
  }, [job?.id]);

  const loadJobDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get worker profile
      const { data: workerData, error: workerError } = await supabase
        .from('workers')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (workerError || !workerData) {
        throw new Error('Worker profile not found');
      }

      setWorkerId(workerData.id);

      // Get job details
      const { data: jobData, error: jobError } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', jobId)
        .single();

      if (jobError) throw jobError;
      setJob(jobData);

      // Get worker's application for this job (if any)
      const { data: appData } = await supabase
        .from('job_applications')
        .select('*')
        .eq('job_id', jobId)
        .eq('worker_id', workerData.id)
        .maybeSingle(); // Use maybeSingle so it doesn't throw if no record

      setApplication(appData || null);

      // Pre-fill quoted price with job budget
      if (jobData?.budget) {
        setQuotedPrice(String(jobData.budget));
      }
    } catch (err) {
      setError(err.message || 'Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  // Apply for job
  const handleApply = async () => {
    if (!quotedPrice || parseFloat(quotedPrice) < 1) {
      setError('Please enter a valid quoted price');
      return;
    }

    if (!estimatedDuration || parseInt(estimatedDuration) < 1) {
      setError('Please enter estimated duration');
      return;
    }

    setActionLoading(true);
    setError(null);

    try {
      const { data, error: applyError } = await supabase
        .from('job_applications')
        .insert([
          {
            job_id: jobId,
            worker_id: workerId,
            status: 'pending',
            message: applyMessage || 'I am interested in this job.',
            quoted_price: parseFloat(quotedPrice),
            estimated_duration: parseInt(estimatedDuration),
            applied_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (applyError) throw applyError;

      setApplication(data);
      setApplyDialog(false);
      setSuccessMessage(
        'Application submitted successfully! Waiting for customer response.'
      );
    } catch (err) {
      setError(err.message || 'Failed to submit application');
    } finally {
      setActionLoading(false);
    }
  };

  // Start job
  const handleStartJob = async () => {
    setActionLoading(true);
    setError(null);
    try {
      const updatedJob = await startJob(jobId, workerId);
      setJob(updatedJob);
      setSuccessMessage('Job started! The customer has been notified.');
    } catch (err) {
      setError(err.message || 'Failed to start job');
    } finally {
      setActionLoading(false);
    }
  };

  // Complete job
  const handleCompleteJob = async () => {
    setActionLoading(true);
    setError(null);
    try {
      const updatedJob = await completeJob(jobId, workerId);
      setJob(updatedJob);
      setSuccessMessage('Job marked as completed! Well done! 🎉');
    } catch (err) {
      setError(err.message || 'Failed to complete job');
    } finally {
      setActionLoading(false);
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'info';
      case 'assigned':
        return 'warning';
      case 'in_progress':
        return 'primary';
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <WorkerLayout>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '60vh',
          }}
        >
          <CircularProgress />
        </Box>
      </WorkerLayout>
    );
  }

  if (error && !job) {
    return (
      <WorkerLayout>
        <Container maxWidth="md" sx={{ py: 4 }}>
          <Alert severity="error">{error}</Alert>
          <Button
            startIcon={<BackIcon />}
            onClick={() => navigate('/worker/jobs')}
            sx={{ mt: 2 }}
          >
            Back to Jobs
          </Button>
        </Container>
      </WorkerLayout>
    );
  }

  return (
    <WorkerLayout>
      <Container maxWidth="md" sx={{ py: 4 }}>
        {/* Back Button */}
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/worker/jobs')}
          sx={{ mb: 3 }}
        >
          Back to Jobs
        </Button>

        {/* Alerts */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        {successMessage && (
          <Alert
            severity="success"
            sx={{ mb: 3 }}
            onClose={() => setSuccessMessage(null)}
          >
            {successMessage}
          </Alert>
        )}

        {/* Job Details Card */}
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Box sx={{ mb: 2 }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              {job.service_type}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <Chip
                label={job.urgency.replace('_', ' ').toUpperCase()}
                color={getUrgencyColor(job.urgency)}
                size="small"
              />
              <Chip
                label={job.status.replace('_', ' ').toUpperCase()}
                color={getStatusColor(job.status)}
                size="small"
              />
            </Box>
            <Typography variant="body1" color="text.secondary">
              {job.description}
            </Typography>
          </Box>
          <Divider sx={{ my: 2 }} />
          <Grid container spacing={3}>
            <Grid item xs={12} sm={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <RupeeIcon color="primary" />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Budget
                  </Typography>
                  <Typography
                    variant="h5"
                    fontWeight="bold"
                    color="primary.main"
                  >
                    ₹{job.budget}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocationIcon color="action" />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Location
                  </Typography>
                  <Typography variant="body2" fontWeight="600">
                    {job.address}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Pincode: {job.pincode}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ScheduleIcon color="action" />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Posted On
                  </Typography>
                  <Typography variant="body2" fontWeight="600">
                    {new Date(job.created_at).toLocaleDateString('en-IN', {
                      dateStyle: 'medium',
                    })}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
          {/* Required Tools */}
          {job.required_tools && job.required_tools.length > 0 && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" fontWeight="600" gutterBottom>
                Required Tools:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {job.required_tools.map((tool, i) => (
                  <Chip key={i} label={tool} size="small" variant="outlined" />
                ))}
              </Box>
            </>
          )}
          {/* Job Photos */}
          {job.photos && job.photos.length > 0 && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" fontWeight="600" gutterBottom>
                Job Photos ({job.photos.length})
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {job.photos.map((photo, index) => (
                  <Box
                    key={index}
                    component="img"
                    src={photo}
                    alt={`Photo ${index + 1}`}
                    onClick={() => window.open(photo, '_blank')}
                    sx={{
                      width: 120,
                      height: 100,
                      objectFit: 'cover',
                      borderRadius: 2,
                      cursor: 'pointer',
                      border: '1px solid',
                      borderColor: 'divider',
                      '&:hover': { opacity: 0.8 },
                    }}
                  />
                ))}
              </Box>
            </>
          )}
        </Paper>

        {/* Job Status Timeline */}
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <JobStatusTimeline job={job} />
        </Paper>

        {/* ===================== ACTION SECTION ===================== */}

        {/* CASE 1: Job is OPEN and worker has NOT applied yet */}
        {job.status === 'open' && !application && (
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Interested in this job?
            </Typography>
            <Alert severity="info" sx={{ mb: 2 }}>
              Submit your application with your quoted price and estimated time.
            </Alert>
            <Button
              variant="contained"
              color="primary"
              size="large"
              startIcon={<ApplyIcon />}
              onClick={() => setApplyDialog(true)}
              fullWidth
            >
              Apply for this Job
            </Button>
          </Paper>
        )}

        {/* CASE 2: Worker has applied - show application status */}
        {application && application.status === 'pending' && (
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Alert severity="warning">
              <Typography variant="subtitle2" fontWeight="bold">
                Application Pending
              </Typography>
              Waiting for customer to review your application.
            </Alert>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2">
                <strong>Your Message:</strong> {application.message}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                <strong>Quoted Price:</strong> ₹{application.quoted_price}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                <strong>Estimated Duration:</strong>{' '}
                {Math.floor(application.estimated_duration / 60)}h{' '}
                {application.estimated_duration % 60}m
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                sx={{ mt: 1 }}
              >
                Applied on:{' '}
                {new Date(application.applied_at).toLocaleString('en-IN')}
              </Typography>
            </Box>
          </Paper>
        )}

        {/* CASE 3: Application rejected */}
        {application && application.status === 'rejected' && (
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Alert severity="error">
              Your application was not selected for this job.
            </Alert>
          </Paper>
        )}

        {/* CASE 4: Application accepted - worker can start job */}
        {application && application.status === 'accepted' && (
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Job Actions
            </Typography>

            {/* Start Job Button */}
            {job.status === 'assigned' && (
              <Box>
                <Alert severity="success" sx={{ mb: 2 }}>
                  🎉 Your application was accepted! Click "Start Job" when you
                  arrive at the location.
                </Alert>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  fullWidth
                  startIcon={
                    actionLoading ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      <StartIcon />
                    )
                  }
                  onClick={handleStartJob}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Starting...' : '🚀 Start Job'}
                </Button>
              </Box>
            )}

            {/* Complete Job Button */}
            {job.status === 'in_progress' && (
              <Box>
                <Alert severity="info" sx={{ mb: 2 }}>
                  Job is in progress. Click "Mark as Completed" once you finish
                  the work.
                </Alert>
                <Button
                  variant="contained"
                  color="success"
                  size="large"
                  fullWidth
                  startIcon={
                    actionLoading ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      <CompleteIcon />
                    )
                  }
                  onClick={handleCompleteJob}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Completing...' : '✅ Mark as Completed'}
                </Button>
              </Box>
            )}

            {/* Job Completed */}
            {job.status === 'completed' && (
              <Alert severity="success">
                ✅ Job completed successfully! Payment will be processed
                shortly.
              </Alert>
            )}
          </Paper>
        )}

        {/* ===================== APPLY DIALOG ===================== */}
        <Dialog
          open={applyDialog}
          onClose={() => !actionLoading && setApplyDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Apply for {job.service_type} Job</DialogTitle>
          <DialogContent>
            {error && (
              <Alert
                severity="error"
                sx={{ mb: 2 }}
                onClose={() => setError(null)}
              >
                {error}
              </Alert>
            )}

            {/* Quoted Price */}
            <TextField
              fullWidth
              label="Your Quoted Price *"
              type="number"
              value={quotedPrice}
              onChange={(e) => setQuotedPrice(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <RupeeIcon />
                  </InputAdornment>
                ),
              }}
              helperText={`Customer's budget: ₹${job.budget}`}
              sx={{ mt: 2, mb: 2 }}
            />

            {/* Estimated Duration */}
            <TextField
              fullWidth
              label="Estimated Duration (minutes) *"
              type="number"
              value={estimatedDuration}
              onChange={(e) => setEstimatedDuration(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <TimerIcon />
                  </InputAdornment>
                ),
              }}
              helperText="e.g. 60 = 1 hour, 120 = 2 hours, 90 = 1.5 hours"
              sx={{ mb: 2 }}
            />

            {/* Application Message */}
            <TextField
              fullWidth
              label="Message to Customer (Optional)"
              multiline
              rows={3}
              value={applyMessage}
              onChange={(e) => setApplyMessage(e.target.value)}
              placeholder="Introduce yourself and explain why you're the right person for this job..."
              sx={{ mb: 1 }}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button
              onClick={() => setApplyDialog(false)}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleApply}
              variant="contained"
              disabled={actionLoading || !quotedPrice || !estimatedDuration}
              startIcon={
                actionLoading ? (
                  <CircularProgress size={20} color="inherit" />
                ) : (
                  <ApplyIcon />
                )
              }
            >
              {actionLoading ? 'Submitting...' : 'Submit Application'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </WorkerLayout>
  );
};

export default JobDetailsPage;
