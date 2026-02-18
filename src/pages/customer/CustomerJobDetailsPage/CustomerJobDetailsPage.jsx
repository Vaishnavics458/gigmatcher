// src/pages/customer/CustomerJobDetailsPage/CustomerJobDetailsPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Grid,
  Chip,
  CircularProgress,
  Alert,
  Divider,
  ImageList,
  ImageListItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  LocationOn as LocationIcon,
  CurrencyRupee as RupeeIcon,
  Schedule as ScheduleIcon,
  People as PeopleIcon,
  CheckCircle as CheckIcon,
} from '@mui/icons-material';
import { useAuth } from '../../../hooks/useAuth';
import { supabase } from '../../../services/api/supabase';
import {
  getJobApplications,
  acceptApplication,
  rejectApplication,
  getApplicationStats,
} from '../../../services/api/applications.api';
import {
  subscribeToJobUpdates,
  unsubscribeFromJobUpdates,
  cancelJob,
} from '../../../services/api/jobStatus.api';
import WorkerApplicationCard from '../../../components/customer/WorkerApplicationCard/WorkerApplicationCard';
import JobStatusTimeline from '../../../components/job/JobStatusTimeline/JobStatusTimeline';
import CustomerLayout from '../../../components/layout/CustomerLayout/CustomerLayout';
import PaymentButton from '../../../components/payment/PaymentButton/PaymentButton';
import { getTransactionByJobId } from '../../../services/api/transactions.api';
const CustomerJobDetailsPage = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
  });
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  // Confirmation dialog
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    type: null,
    applicationId: null,
    workerName: null,
  });

  // Cancel dialog
  const [cancelDialog, setCancelDialog] = useState(false);
  const [transaction, setTransaction] = useState(null);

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

      // Fetch job directly using supabase (simpler query)
      const { data: jobData, error: jobError } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', jobId)
        .single();

      if (jobError) throw jobError;
      if (!jobData) throw new Error('Job not found');

      setJob(jobData);
      const txn = await getTransactionByJobId(jobId);
      setTransaction(txn);

      // Fetch applications
      try {
        const applicationsData = await getJobApplications(jobId);
        setApplications(applicationsData || []);

        const statsData = await getApplicationStats(jobId);
        setStats(statsData);
      } catch (appErr) {
        // Applications might fail if none exist yet - that's ok
        setApplications([]);
      }
    } catch (err) {
      setError(err.message || 'Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptClick = (applicationId, workerName) => {
    setConfirmDialog({ open: true, type: 'accept', applicationId, workerName });
  };

  const handleRejectClick = (applicationId, workerName) => {
    setConfirmDialog({ open: true, type: 'reject', applicationId, workerName });
  };

  const handleConfirmAction = async () => {
    const { type, applicationId, workerName } = confirmDialog;
    setActionLoading(true);
    setError(null);

    try {
      if (type === 'accept') {
        await acceptApplication(applicationId, jobId);
        setSuccessMessage(
          `✅ ${workerName} has been accepted! They will be notified.`
        );
      } else {
        await rejectApplication(applicationId);
        setSuccessMessage(`Application from ${workerName} has been rejected.`);
      }
      await loadJobDetails();
    } catch (err) {
      setError(err.message || 'Failed to process application');
    } finally {
      setActionLoading(false);
      setConfirmDialog({
        open: false,
        type: null,
        applicationId: null,
        workerName: null,
      });
    }
  };

  const handleCancelJob = async () => {
    setActionLoading(true);
    try {
      await cancelJob(jobId, user.customerId);
      setSuccessMessage('Job has been cancelled.');
      setCancelDialog(false);
      await loadJobDetails();
    } catch (err) {
      setError(err.message || 'Failed to cancel job');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'info';
      case 'draft':
        return 'default';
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

  if (loading) {
    return (
      <CustomerLayout>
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
      </CustomerLayout>
    );
  }

  if (!job) {
    return (
      <CustomerLayout>
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Alert severity="error">{error || 'Job not found'}</Alert>
          <Button
            startIcon={<BackIcon />}
            onClick={() => navigate('/customer/dashboard')}
            sx={{ mt: 2 }}
          >
            Back to Dashboard
          </Button>
        </Container>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Back Button */}
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/customer/dashboard')}
          sx={{ mb: 3 }}
        >
          Back to Dashboard
        </Button>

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

        {/* ===== JOB DETAILS CARD ===== */}
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          {/* Header */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              {job.service_type}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip
                label={job.status.replace('_', ' ').toUpperCase()}
                color={getStatusColor(job.status)}
                size="small"
              />
              <Chip
                label={job.urgency.replace('_', ' ').toUpperCase()}
                color={getUrgencyColor(job.urgency)}
                size="small"
                variant="outlined"
              />
            </Box>
          </Box>

          <Grid container spacing={3}>
            {/* Left: Job Info */}
            <Grid item xs={12} md={job.photos?.length > 0 ? 7 : 12}>
              {/* Description */}
              <Typography variant="h6" fontWeight="600" gutterBottom>
                Job Description
              </Typography>
              <Typography variant="body1" paragraph color="text.secondary">
                {job.description}
              </Typography>

              <Divider sx={{ my: 2 }} />

              {/* Details Grid */}
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Box
                    sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}
                  >
                    <LocationIcon color="action" sx={{ mt: 0.3 }} />
                    <Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        display="block"
                      >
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

                <Grid item xs={12} sm={6}>
                  <Box
                    sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}
                  >
                    <RupeeIcon color="primary" sx={{ mt: 0.3 }} />
                    <Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        display="block"
                      >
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

                <Grid item xs={12} sm={6}>
                  <Box
                    sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}
                  >
                    <ScheduleIcon color="action" sx={{ mt: 0.3 }} />
                    <Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        display="block"
                      >
                        Posted On
                      </Typography>
                      <Typography variant="body2" fontWeight="600">
                        {new Date(job.created_at).toLocaleDateString('en-IN', {
                          dateStyle: 'long',
                        })}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                {job.assigned_at && (
                  <Grid item xs={12} sm={6}>
                    <Box
                      sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}
                    >
                      <CheckIcon color="success" sx={{ mt: 0.3 }} />
                      <Box>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          display="block"
                        >
                          Assigned On
                        </Typography>
                        <Typography variant="body2" fontWeight="600">
                          {new Date(job.assigned_at).toLocaleDateString(
                            'en-IN',
                            { dateStyle: 'long' }
                          )}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}
              </Grid>

              {/* Required Tools */}
              {job.required_tools && job.required_tools.length > 0 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" fontWeight="600" gutterBottom>
                    Required Tools:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {job.required_tools.map((tool, index) => (
                      <Chip
                        key={index}
                        label={tool}
                        size="small"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </>
              )}
            </Grid>

            {/* Right: Job Photos */}
            {job.photos && job.photos.length > 0 && (
              <Grid item xs={12} md={5}>
                <Typography variant="subtitle2" fontWeight="600" gutterBottom>
                  Job Photos ({job.photos.length})
                </Typography>
                <ImageList cols={2} gap={8}>
                  {job.photos.map((photo, index) => (
                    <ImageListItem key={index}>
                      <img
                        src={photo}
                        alt={`Photo ${index + 1}`}
                        loading="lazy"
                        style={{
                          height: 130,
                          objectFit: 'cover',
                          borderRadius: 8,
                          cursor: 'pointer',
                          width: '100%',
                        }}
                        onClick={() => window.open(photo, '_blank')}
                      />
                    </ImageListItem>
                  ))}
                </ImageList>
              </Grid>
            )}
          </Grid>
        </Paper>

        {/* ===== JOB STATUS TIMELINE ===== */}
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <JobStatusTimeline job={job} />
        </Paper>

        {/* ===== PAYMENT SECTION - shows when job is completed ===== */}
        {job.status === 'completed' && (
          <Paper
            elevation={2}
            sx={{
              p: 3,
              mb: 3,
              border: '2px solid',
              borderColor: 'success.main',
            }}
          >
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              💳 Payment Required
            </Typography>
            <Alert severity="warning" sx={{ mb: 2 }}>
              🎉 Job completed! Please release payment to the worker.
            </Alert>
            <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2, mb: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Your Budget
                  </Typography>
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{ textDecoration: 'line-through' }}
                  >
                    ₹{job.budget}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Agreed Price (Worker's Quote)
                  </Typography>
                  <Typography
                    variant="h5"
                    fontWeight="bold"
                    color="success.main"
                  >
                    ₹{job.accepted_price || job.budget}
                  </Typography>
                </Grid>
              </Grid>
              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                sx={{ mt: 1 }}
              >
                Platform fee (10%): ₹
                {((job.accepted_price || job.budget) * 0.1).toFixed(0)} | Worker
                receives: ₹
                {((job.accepted_price || job.budget) * 0.9).toFixed(0)}
              </Typography>
            </Box>
            <Button
              variant="contained"
              color="success"
              size="large"
              fullWidth
              startIcon={<RupeeIcon />}
              onClick={() => navigate(`/customer/payment/${job.id}`)}
              sx={{ py: 2, fontSize: '1.1rem', fontWeight: 'bold' }}
            >
              Pay ₹{job.accepted_price || job.budget} to Worker
            </Button>
          </Paper>
        )}

        {/* ===== CANCEL JOB BUTTON ===== */}
        {['open', 'assigned', 'in_progress'].includes(job.status) && (
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Button
              variant="outlined"
              color="error"
              fullWidth
              onClick={() => setCancelDialog(true)}
              disabled={actionLoading}
            >
              Cancel Job
            </Button>
          </Paper>
        )}

        {/* ===== WORKER APPLICATIONS ===== */}
        <Paper elevation={2} sx={{ p: 3 }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 3,
            }}
          >
            <Typography variant="h5" fontWeight="bold">
              Worker Applications
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip icon={<PeopleIcon />} label={`${stats.total} Total`} />
              {stats.pending > 0 && (
                <Chip label={`${stats.pending} Pending`} color="warning" />
              )}
              {stats.accepted > 0 && (
                <Chip label={`${stats.accepted} Accepted`} color="success" />
              )}
              {stats.rejected > 0 && (
                <Chip label={`${stats.rejected} Rejected`} color="error" />
              )}
            </Box>
          </Box>

          {/* Refresh button */}
          <Button
            size="small"
            onClick={loadJobDetails}
            sx={{ mb: 2 }}
            disabled={loading}
          >
            🔄 Refresh Applications
          </Button>

          {applications.length === 0 ? (
            <Alert severity="info">
              No applications yet. Workers will be notified about this job
              opportunity.
            </Alert>
          ) : (
            applications.map((application) => (
              <WorkerApplicationCard
                key={application.id}
                application={application}
                onAccept={(appId) =>
                  handleAcceptClick(appId, application.worker.user.name)
                }
                onReject={(appId) =>
                  handleRejectClick(appId, application.worker.user.name)
                }
                disabled={actionLoading}
                jobStatus={job.status}
              />
            ))
          )}
        </Paper>

        {/* ===== CONFIRM ACCEPT/REJECT DIALOG ===== */}
        <Dialog
          open={confirmDialog.open}
          onClose={() =>
            !actionLoading &&
            setConfirmDialog({ ...confirmDialog, open: false })
          }
        >
          <DialogTitle>
            {confirmDialog.type === 'accept'
              ? 'Accept Worker?'
              : 'Reject Application?'}
          </DialogTitle>
          <DialogContent>
            <DialogContentText>
              {confirmDialog.type === 'accept' ? (
                <>
                  Accept <strong>{confirmDialog.workerName}</strong>? This will:
                  <ul>
                    <li>Assign the job to this worker</li>
                    <li>Reject all other pending applications</li>
                    <li>Change job status to "Assigned"</li>
                  </ul>
                </>
              ) : (
                <>
                  Reject <strong>{confirmDialog.workerName}</strong>'s
                  application?
                </>
              )}
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() =>
                setConfirmDialog({ ...confirmDialog, open: false })
              }
              disabled={actionLoading}
            >
              Cancel
            </Button>
            {job.status === 'completed' && (
              <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  💳 Payment
                </Typography>
                <PaymentButton job={job} transaction={transaction} />
              </Paper>
            )}
            <Button
              onClick={handleConfirmAction}
              variant="contained"
              color={confirmDialog.type === 'accept' ? 'success' : 'error'}
              disabled={actionLoading}
              startIcon={actionLoading && <CircularProgress size={20} />}
            >
              {actionLoading
                ? 'Processing...'
                : confirmDialog.type === 'accept'
                  ? 'Accept'
                  : 'Reject'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ===== CANCEL JOB DIALOG ===== */}
        <Dialog open={cancelDialog} onClose={() => setCancelDialog(false)}>
          <DialogTitle>Cancel this Job?</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to cancel this job? This action cannot be
              undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setCancelDialog(false)}
              disabled={actionLoading}
            >
              Keep Job
            </Button>
            <Button
              onClick={handleCancelJob}
              variant="contained"
              color="error"
              disabled={actionLoading}
              startIcon={actionLoading && <CircularProgress size={20} />}
            >
              {actionLoading ? 'Cancelling...' : 'Cancel Job'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </CustomerLayout>
  );
};

export default CustomerJobDetailsPage;
