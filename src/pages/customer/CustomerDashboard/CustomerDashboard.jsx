// src/pages/customer/CustomerDashboard/CustomerDashboard.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  Chip,
  Alert,
  CircularProgress,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  Tabs,
  Tab,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  Work as WorkIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Delete as DeleteIcon,
  Publish as PublishIcon,
  Edit as EditIcon,
  DraftsOutlined as DraftIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { supabase } from '../../../services/api/supabase';
import { updateJob, deleteJob } from '../../../services/api/jobs.api';
import CustomerLayout from '../../../components/layout/CustomerLayout/CustomerLayout';

function CustomerDashboard() {
  const navigate = useNavigate();
  const { user, userProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [tabValue, setTabValue] = useState(0); // 0=All, 1=Active, 2=Drafts, 3=Completed
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    completed: 0,
    draft: 0,
  });

  // Dialog states
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    jobId: null,
    jobTitle: null,
  });
  const [publishDialog, setPublishDialog] = useState({
    open: false,
    jobId: null,
    jobTitle: null,
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const loadDashboard = async () => {
    try {
      setLoading(true);

      // Get customer profile
      const { data: customer, error: customerError } = await supabase
        .from('customers')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (customerError) throw customerError;

      // Get all customer jobs
      const { data: jobsList, error: jobsError } = await supabase
        .from('jobs')
        .select('*')
        .eq('customer_id', customer.id)
        .order('created_at', { ascending: false });

      if (jobsError) throw jobsError;

      setJobs(jobsList || []);

      // Calculate stats
      setStats({
        total: jobsList?.length || 0,
        open: jobsList?.filter((j) => j.status === 'open').length || 0,
        inProgress:
          jobsList?.filter((j) => j.status === 'in_progress').length || 0,
        completed:
          jobsList?.filter((j) => j.status === 'completed').length || 0,
        draft: jobsList?.filter((j) => j.status === 'draft').length || 0,
      });
    } catch (err) {
      setError('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  // Publish draft job
  const handlePublishDraft = async () => {
    setActionLoading(true);
    setError(null);
    try {
      // Check if job has photos before publishing
      const job = jobs.find((j) => j.id === publishDialog.jobId);
      if (!job.photos || job.photos.length === 0) {
        setError('Please add at least one photo before publishing this job.');
        setPublishDialog({ open: false, jobId: null, jobTitle: null });
        setActionLoading(false);
        return;
      }

      await updateJob(publishDialog.jobId, {
        status: 'open',
      });

      setSuccessMessage(
        `"${publishDialog.jobTitle}" has been published successfully!`
      );
      await loadDashboard();
    } catch (err) {
      setError(err.message || 'Failed to publish job');
    } finally {
      setActionLoading(false);
      setPublishDialog({ open: false, jobId: null, jobTitle: null });
    }
  };

  // Delete draft job
  const handleDeleteDraft = async () => {
    setActionLoading(true);
    setError(null);
    try {
      await deleteJob(deleteDialog.jobId);
      setSuccessMessage(`"${deleteDialog.jobTitle}" has been deleted.`);
      await loadDashboard();
    } catch (err) {
      setError(err.message || 'Failed to delete job');
    } finally {
      setActionLoading(false);
      setDeleteDialog({ open: false, jobId: null, jobTitle: null });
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

  const getStatusLabel = (status) => {
    return status.replace('_', ' ').toUpperCase();
  };

  // Filter jobs based on tab
  const getFilteredJobs = () => {
    switch (tabValue) {
      case 1:
        return jobs.filter((j) =>
          ['open', 'assigned', 'in_progress'].includes(j.status)
        );
      case 2:
        return jobs.filter((j) => j.status === 'draft');
      case 3:
        return jobs.filter((j) =>
          ['completed', 'cancelled'].includes(j.status)
        );
      default:
        return jobs;
    }
  };

  const filteredJobs = getFilteredJobs();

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
    <CustomerLayout>
      <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 4 }}>
        <Container maxWidth="lg">
          {/* Welcome Header */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              Welcome back, {userProfile?.name || 'Customer'}!
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Manage your service requests and find skilled workers
            </Typography>
          </Box>

          {/* Alerts */}
          {error && (
            <Alert
              severity="error"
              sx={{ mb: 3 }}
              onClose={() => setError(null)}
            >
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

          {/* Stats Cards */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                  <WorkIcon
                    sx={{ fontSize: 36, color: 'primary.main', mb: 1 }}
                  />
                  <Typography variant="h4" fontWeight="bold">
                    {stats.total}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Jobs
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                  <PendingIcon
                    sx={{ fontSize: 36, color: 'info.main', mb: 1 }}
                  />
                  <Typography variant="h4" fontWeight="bold">
                    {stats.open}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Open
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                  <DraftIcon
                    sx={{ fontSize: 36, color: 'text.secondary', mb: 1 }}
                  />
                  <Typography variant="h4" fontWeight="bold">
                    {stats.draft}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Drafts
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                  <CheckCircleIcon
                    sx={{ fontSize: 36, color: 'success.main', mb: 1 }}
                  />
                  <Typography variant="h4" fontWeight="bold">
                    {stats.completed}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Completed
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Jobs List */}
          <Paper elevation={2} sx={{ p: 3 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2,
              }}
            >
              <Typography variant="h6" fontWeight="bold">
                My Service Requests
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => navigate('/customer/post-job')}
              >
                Post New Job
              </Button>
            </Box>

            {/* Filter Tabs */}
            <Tabs
              value={tabValue}
              onChange={(e, newValue) => setTabValue(newValue)}
              sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
            >
              <Tab label={`All (${stats.total})`} />
              <Tab label={`Active (${stats.open + stats.inProgress})`} />
              <Tab
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    Drafts
                    {stats.draft > 0 && (
                      <Chip
                        label={stats.draft}
                        size="small"
                        color="warning"
                        sx={{ height: 18, fontSize: 11 }}
                      />
                    )}
                  </Box>
                }
              />
              <Tab label={`Completed (${stats.completed})`} />
            </Tabs>

            {/* Draft Warning Banner */}
            {tabValue === 2 && stats.draft > 0 && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                You have {stats.draft} draft job(s). Add photos and publish them
                to find workers.
              </Alert>
            )}

            {/* No Jobs Empty State */}
            {filteredJobs.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                {tabValue === 2 ? (
                  <>
                    <DraftIcon
                      sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }}
                    />
                    <Typography
                      variant="h6"
                      color="text.secondary"
                      gutterBottom
                    >
                      No draft jobs
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 3 }}
                    >
                      Your saved drafts will appear here
                    </Typography>
                  </>
                ) : (
                  <>
                    <Typography
                      variant="h6"
                      color="text.secondary"
                      gutterBottom
                    >
                      No jobs found
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 3 }}
                    >
                      Get started by posting your first service request
                    </Typography>
                    <Button
                      variant="contained"
                      size="large"
                      startIcon={<AddIcon />}
                      onClick={() => navigate('/customer/post-job')}
                    >
                      Post Your First Job
                    </Button>
                  </>
                )}
              </Box>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {filteredJobs.map((job) => (
                  <Card
                    key={job.id}
                    variant="outlined"
                    sx={{
                      '&:hover': { boxShadow: 3 },
                      border:
                        job.status === 'draft' ? '1px dashed #aaa' : undefined,
                      bgcolor:
                        job.status === 'draft' ? 'grey.50' : 'background.paper',
                    }}
                  >
                    <CardContent>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'start',
                        }}
                      >
                        <Box
                          sx={{ flex: 1, cursor: 'pointer' }}
                          onClick={() => navigate(`/customer/jobs/${job.id}`)}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              gap: 1,
                              mb: 1,
                              alignItems: 'center',
                              flexWrap: 'wrap',
                            }}
                          >
                            <Typography variant="h6" fontWeight="bold">
                              {job.service_type}
                            </Typography>
                            <Chip
                              label={getStatusLabel(job.status)}
                              color={getStatusColor(job.status)}
                              size="small"
                            />
                            {job.status === 'draft' && (
                              <Chip
                                label="Needs Photos to Publish"
                                size="small"
                                color="warning"
                                variant="outlined"
                                sx={{
                                  display:
                                    !job.photos || job.photos.length === 0
                                      ? 'flex'
                                      : 'none',
                                }}
                              />
                            )}
                          </Box>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 1 }}
                          >
                            {job.description}
                          </Typography>
                          <Box
                            sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}
                          >
                            <Typography variant="body2">
                              📍 {job.address}
                            </Typography>
                            <Typography variant="body2" fontWeight="600">
                              💰 ₹{job.budget}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              🕐{' '}
                              {new Date(job.created_at).toLocaleDateString(
                                'en-IN'
                              )}
                            </Typography>
                            {job.photos && job.photos.length > 0 && (
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                📷 {job.photos.length} photo(s)
                              </Typography>
                            )}
                          </Box>
                        </Box>

                        {/* Action Buttons */}
                        <Box
                          sx={{
                            display: 'flex',
                            gap: 1,
                            ml: 2,
                            alignItems: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {/* Draft Actions */}
                          {job.status === 'draft' && (
                            <>
                              {/* Publish Button */}
                              <Tooltip title="Publish Job">
                                <span>
                                  <Button
                                    variant="contained"
                                    color="primary"
                                    size="small"
                                    startIcon={<PublishIcon />}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setPublishDialog({
                                        open: true,
                                        jobId: job.id,
                                        jobTitle: job.service_type,
                                        hasPhotos:
                                          job.photos && job.photos.length > 0,
                                      });
                                    }}
                                    disabled={actionLoading}
                                  >
                                    Publish
                                  </Button>
                                </span>
                              </Tooltip>

                              {/* Delete Button */}
                              <Tooltip title="Delete Draft">
                                <IconButton
                                  color="error"
                                  size="small"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDeleteDialog({
                                      open: true,
                                      jobId: job.id,
                                      jobTitle: job.service_type,
                                    });
                                  }}
                                  disabled={actionLoading}
                                >
                                  <DeleteIcon />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}

                          {/* View Details for non-draft jobs */}
                          {job.status !== 'draft' && (
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/customer/jobs/${job.id}`);
                              }}
                            >
                              View Details
                            </Button>
                          )}
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Paper>

          {/* Floating Action Button for Mobile */}
          <Fab
            color="primary"
            sx={{
              position: 'fixed',
              bottom: 24,
              right: 24,
              display: { sm: 'none' },
            }}
            onClick={() => navigate('/customer/post-job')}
          >
            <AddIcon />
          </Fab>
        </Container>
      </Box>

      {/* ===== PUBLISH DIALOG ===== */}
      <Dialog
        open={publishDialog.open}
        onClose={() =>
          !actionLoading &&
          setPublishDialog({ open: false, jobId: null, jobTitle: null })
        }
      >
        <DialogTitle>Publish "{publishDialog.jobTitle}"?</DialogTitle>
        <DialogContent>
          {publishDialog.hasPhotos === false ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              ⚠️ This draft has no photos! You need to add photos before
              publishing.
            </Alert>
          ) : null}
          <DialogContentText>
            Publishing this job will make it visible to all workers in your
            area. They will be able to apply for this job.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() =>
              setPublishDialog({ open: false, jobId: null, jobTitle: null })
            }
            disabled={actionLoading}
          >
            Cancel
          </Button>
          {publishDialog.hasPhotos === false ? (
            <Button
              variant="contained"
              color="primary"
              onClick={() => {
                setPublishDialog({ open: false, jobId: null, jobTitle: null });
                navigate(`/customer/jobs/${publishDialog.jobId}`);
              }}
            >
              Add Photos First
            </Button>
          ) : (
            <Button
              variant="contained"
              color="primary"
              startIcon={
                actionLoading ? <CircularProgress size={20} /> : <PublishIcon />
              }
              onClick={handlePublishDraft}
              disabled={actionLoading}
            >
              {actionLoading ? 'Publishing...' : 'Publish Job'}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog
        open={deleteDialog.open}
        onClose={() =>
          !actionLoading &&
          setDeleteDialog({ open: false, jobId: null, jobTitle: null })
        }
      >
        <DialogTitle>Delete "{deleteDialog.jobTitle}"?</DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            ⚠️ This action cannot be undone!
          </Alert>
          <DialogContentText>
            Are you sure you want to permanently delete this draft job?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() =>
              setDeleteDialog({ open: false, jobId: null, jobTitle: null })
            }
            disabled={actionLoading}
          >
            Keep Draft
          </Button>
          <Button
            variant="contained"
            color="error"
            startIcon={
              actionLoading ? <CircularProgress size={20} /> : <DeleteIcon />
            }
            onClick={handleDeleteDraft}
            disabled={actionLoading}
          >
            {actionLoading ? 'Deleting...' : 'Delete Draft'}
          </Button>
        </DialogActions>
      </Dialog>
    </CustomerLayout>
  );
}

export default CustomerDashboard;
