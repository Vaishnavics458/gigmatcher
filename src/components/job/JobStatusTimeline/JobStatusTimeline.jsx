// src/components/job/JobStatusTimeline/JobStatusTimeline.jsx
import React from 'react';
import {
  Box,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Typography,
  Chip,
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  RadioButtonUnchecked as PendingIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';

const JobStatusTimeline = ({ job }) => {
  const getStepStatus = (stepStatus) => {
    if (job.status === 'cancelled') {
      return stepStatus === 'open' ? 1 : 0;
    }

    const statusOrder = ['open', 'assigned', 'in_progress', 'completed'];
    const currentIndex = statusOrder.indexOf(job.status);
    const stepIndex = statusOrder.indexOf(stepStatus);

    if (stepIndex <= currentIndex) return 1; // Completed
    return 0; // Pending
  };

  const steps = [
    {
      label: 'Job Posted',
      status: 'open',
      date: job.created_at,
      description: 'Job posted and visible to workers',
    },
    {
      label: 'Worker Assigned',
      status: 'assigned',
      date: job.assigned_at,
      description: job.assigned_at
        ? 'Worker accepted the job'
        : 'Waiting for worker acceptance',
    },
    {
      label: 'Work In Progress',
      status: 'in_progress',
      date: job.started_at,
      description: job.started_at
        ? 'Worker started the job'
        : 'Waiting for work to begin',
    },
    {
      label: 'Completed',
      status: 'completed',
      date: job.completed_at,
      description: job.completed_at
        ? 'Job completed successfully'
        : 'Waiting for completion',
    },
  ];

  if (job.status === 'cancelled') {
    return (
      <Box sx={{ p: 3, bgcolor: 'error.lighter', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <CancelIcon color="error" />
          <Typography variant="h6" color="error.main" fontWeight="bold">
            Job Cancelled
          </Typography>
        </Box>
        {job.cancellation_reason && (
          <Typography variant="body2" color="text.secondary">
            Reason: {job.cancellation_reason}
          </Typography>
        )}
        <Typography
          variant="caption"
          color="text.secondary"
          display="block"
          sx={{ mt: 1 }}
        >
          Cancelled on: {new Date(job.updated_at).toLocaleString('en-IN')}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h6" fontWeight="bold" gutterBottom>
        Job Progress
      </Typography>
      <Stepper
        activeStep={steps.findIndex((s) => s.status === job.status)}
        orientation="vertical"
      >
        {steps.map((step, index) => (
          <Step key={step.status} completed={getStepStatus(step.status) === 1}>
            <StepLabel
              StepIconComponent={() =>
                getStepStatus(step.status) === 1 ? (
                  <CheckIcon color="success" />
                ) : (
                  <PendingIcon color="disabled" />
                )
              }
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="subtitle1" fontWeight="600">
                  {step.label}
                </Typography>
                {step.status === job.status && (
                  <Chip label="Current" size="small" color="primary" />
                )}
              </Box>
            </StepLabel>
            <StepContent>
              <Typography variant="body2" color="text.secondary">
                {step.description}
              </Typography>
              {step.date && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  sx={{ mt: 0.5 }}
                >
                  {new Date(step.date).toLocaleString('en-IN', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </Typography>
              )}
            </StepContent>
          </Step>
        ))}
      </Stepper>
    </Box>
  );
};

export default JobStatusTimeline;
