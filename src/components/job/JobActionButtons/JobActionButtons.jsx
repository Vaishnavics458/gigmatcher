// src/components/job/JobActionButtons/JobActionButtons.jsx
import React, { useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  PlayArrow as StartIcon,
  CheckCircle as CompleteIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import {
  startJob,
  completeJob,
  cancelJob,
} from '../../../services/api/jobStatus.api';

const JobActionButtons = ({ job, userType, userId, onStatusUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState(null); // 'start', 'complete', 'cancel'
  const [notes, setNotes] = useState('');

  const handleOpenDialog = (type) => {
    setDialogType(type);
    setDialogOpen(true);
    setNotes('');
    setError(null);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setDialogType(null);
    setNotes('');
    setError(null);
  };

  const handleAction = async () => {
    setLoading(true);
    setError(null);

    try {
      let result;

      switch (dialogType) {
        case 'start':
          result = await startJob(job.id, userId);
          break;
        case 'complete':
          result = await completeJob(job.id, userId, notes);
          break;
        case 'cancel':
          result = await cancelJob(job.id, userId, notes);
          break;
        default:
          throw new Error('Invalid action type');
      }

      onStatusUpdate(result);
      handleCloseDialog();
    } catch (err) {
      console.error('Error updating job status:', err);
      setError(err.message || 'Failed to update job status');
    } finally {
      setLoading(false);
    }
  };

  // Worker actions
  if (userType === 'worker' && job.assigned_to === userId) {
    if (job.status === 'assigned') {
      return (
        <>
          <Button
            variant="contained"
            color="primary"
            size="large"
            startIcon={<StartIcon />}
            onClick={() => handleOpenDialog('start')}
            fullWidth
          >
            Start Job
          </Button>

          <Dialog
            open={dialogOpen && dialogType === 'start'}
            onClose={handleCloseDialog}
          >
            <DialogTitle>Start Job?</DialogTitle>
            <DialogContent>
              Are you ready to start working on this job? The customer will be
              notified.
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog} disabled={loading}>
                Cancel
              </Button>
              <Button
                onClick={handleAction}
                variant="contained"
                disabled={loading}
                startIcon={loading && <CircularProgress size={20} />}
              >
                Start Job
              </Button>
            </DialogActions>
          </Dialog>
        </>
      );
    }

    if (job.status === 'in_progress') {
      return (
        <>
          <Button
            variant="contained"
            color="success"
            size="large"
            startIcon={<CompleteIcon />}
            onClick={() => handleOpenDialog('complete')}
            fullWidth
          >
            Mark as Completed
          </Button>

          <Dialog
            open={dialogOpen && dialogType === 'complete'}
            onClose={handleCloseDialog}
          >
            <DialogTitle>Complete Job?</DialogTitle>
            <DialogContent>
              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}
              <TextField
                autoFocus
                margin="dense"
                label="Completion Notes (Optional)"
                type="text"
                fullWidth
                multiline
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any notes about the completed work..."
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog} disabled={loading}>
                Cancel
              </Button>
              <Button
                onClick={handleAction}
                variant="contained"
                color="success"
                disabled={loading}
                startIcon={loading && <CircularProgress size={20} />}
              >
                Complete Job
              </Button>
            </DialogActions>
          </Dialog>
        </>
      );
    }
  }

  // Customer actions
  if (userType === 'customer' && job.customer_id === userId) {
    if (['open', 'assigned', 'in_progress'].includes(job.status)) {
      return (
        <>
          <Button
            variant="outlined"
            color="error"
            size="large"
            startIcon={<CancelIcon />}
            onClick={() => handleOpenDialog('cancel')}
            fullWidth
          >
            Cancel Job
          </Button>

          <Dialog
            open={dialogOpen && dialogType === 'cancel'}
            onClose={handleCloseDialog}
          >
            <DialogTitle>Cancel Job?</DialogTitle>
            <DialogContent>
              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}
              <Alert severity="warning" sx={{ mb: 2 }}>
                Are you sure you want to cancel this job? This action cannot be
                undone.
              </Alert>
              <TextField
                autoFocus
                margin="dense"
                label="Cancellation Reason (Optional)"
                type="text"
                fullWidth
                multiline
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Why are you cancelling this job?"
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog} disabled={loading}>
                Keep Job
              </Button>
              <Button
                onClick={handleAction}
                variant="contained"
                color="error"
                disabled={loading}
                startIcon={loading && <CircularProgress size={20} />}
              >
                Cancel Job
              </Button>
            </DialogActions>
          </Dialog>
        </>
      );
    }
  }

  return null;
};

export default JobActionButtons;
