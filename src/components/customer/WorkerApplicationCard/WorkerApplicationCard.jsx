// src/components/customer/WorkerApplicationCard/WorkerApplicationCard.jsx
import React from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  Avatar,
  Chip,
  Button,
  Grid,
  Divider,
  Rating,
  Stack,
  Alert,
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Verified as VerifiedIcon,
  Work as WorkIcon,
  Build as BuildIcon,
  Timer as TimerIcon,
  CurrencyRupee as RupeeIcon,
} from '@mui/icons-material';

const WorkerApplicationCard = ({
  application,
  onAccept,
  onReject,
  disabled = false,
  jobStatus,
}) => {
  const worker = application.worker;
  const user = worker.user;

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

  const getStatusLabel = (status) => {
    return status.toUpperCase();
  };

  return (
    <Card
      variant="outlined"
      sx={{
        mb: 2,
        position: 'relative',
        '&:hover': application.status === 'pending' ? { boxShadow: 3 } : {},
      }}
    >
      <CardContent>
        {/* Status Badge */}
        {application.status !== 'pending' && (
          <Chip
            label={getStatusLabel(application.status)}
            color={getStatusColor(application.status)}
            size="small"
            sx={{ position: 'absolute', top: 16, right: 16 }}
          />
        )}

        <Grid container spacing={3}>
          {/* Worker Profile Section */}
          <Grid item xs={12} md={4}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
              }}
            >
              <Avatar
                src={worker.profile_picture}
                alt={user.name}
                sx={{ width: 80, height: 80, mb: 2 }}
              >
                {user.name.charAt(0).toUpperCase()}
              </Avatar>

              <Box
                sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}
              >
                <Typography variant="h6" fontWeight="bold">
                  {user.name}
                </Typography>
                {worker.verification_status === 'verified' && (
                  <VerifiedIcon color="primary" fontSize="small" />
                )}
              </Box>

              <Box
                sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}
              >
                <Rating
                  value={worker.rating || 0}
                  precision={0.5}
                  size="small"
                  readOnly
                />
                <Typography variant="body2" color="text.secondary">
                  ({worker.rating?.toFixed(1) || '0.0'})
                </Typography>
              </Box>

              <Box
                sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1 }}
              >
                <WorkIcon fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary">
                  {worker.completed_jobs || 0} jobs completed
                </Typography>
              </Box>

              <Typography variant="caption" color="text.secondary">
                📞 {user.phone}
              </Typography>
            </Box>
          </Grid>

          <Divider
            orientation="vertical"
            flexItem
            sx={{ display: { xs: 'none', md: 'block' } }}
          />

          {/* Application Details Section */}
          <Grid item xs={12} md={7}>
            <Stack spacing={2}>
              {/* Price and Duration */}
              <Box>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <RupeeIcon color="primary" />
                      <Box>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          display="block"
                        >
                          Quoted Price
                        </Typography>
                        <Typography
                          variant="h6"
                          fontWeight="bold"
                          color="primary.main"
                        >
                          ₹{application.quoted_price}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <TimerIcon color="action" />
                      <Box>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          display="block"
                        >
                          Estimated Time
                        </Typography>
                        <Typography variant="body1" fontWeight="600">
                          {Math.floor(application.estimated_duration / 60)}h{' '}
                          {application.estimated_duration % 60}m
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </Box>

              <Divider />

              {/* Skills */}
              <Box>
                <Typography variant="subtitle2" gutterBottom fontWeight="600">
                  Skills:
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {worker.skills && worker.skills.length > 0 ? (
                    worker.skills.map((skill, index) => (
                      <Chip
                        key={index}
                        label={skill}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No skills listed
                    </Typography>
                  )}
                </Box>
              </Box>

              {/* Tools */}
              <Box>
                <Typography variant="subtitle2" gutterBottom fontWeight="600">
                  <BuildIcon
                    fontSize="small"
                    sx={{ verticalAlign: 'middle', mr: 0.5 }}
                  />
                  Tools Available:
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {worker.tools && worker.tools.length > 0 ? (
                    worker.tools
                      .slice(0, 5)
                      .map((tool, index) => (
                        <Chip
                          key={index}
                          label={tool}
                          size="small"
                          variant="outlined"
                        />
                      ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No tools listed
                    </Typography>
                  )}
                  {worker.tools && worker.tools.length > 5 && (
                    <Chip
                      label={`+${worker.tools.length - 5} more`}
                      size="small"
                      variant="outlined"
                    />
                  )}
                </Box>
              </Box>

              {/* Message */}
              {application.message && (
                <Box>
                  <Typography variant="subtitle2" gutterBottom fontWeight="600">
                    Message:
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {application.message}
                  </Typography>
                </Box>
              )}

              {/* Applied Date */}
              <Typography variant="caption" color="text.secondary">
                Applied:{' '}
                {new Date(application.applied_at).toLocaleString('en-IN', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </Typography>

              {/* Action Buttons */}
              {application.status === 'pending' && jobStatus === 'open' && (
                <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<CheckIcon />}
                    onClick={() => onAccept(application.id)}
                    disabled={disabled}
                    fullWidth
                  >
                    Accept Worker
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<CancelIcon />}
                    onClick={() => onReject(application.id)}
                    disabled={disabled}
                    fullWidth
                  >
                    Reject
                  </Button>
                </Box>
              )}

              {application.status === 'accepted' && (
                <Alert severity="success" sx={{ mt: 2 }}>
                  ✓ You accepted this worker's application
                </Alert>
              )}

              {application.status === 'rejected' && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  ✗ You rejected this application
                </Alert>
              )}
            </Stack>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default WorkerApplicationCard;
