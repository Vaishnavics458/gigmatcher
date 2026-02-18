// src/services/api/jobStatus.api.js
import { supabase } from './supabase';

/**
 * Update job status
 */
export const updateJobStatus = async (
  jobId,
  newStatus,
  additionalData = {}
) => {
  const updateData = {
    status: newStatus,
    ...additionalData,
  };

  // Add timestamps based on status
  switch (newStatus) {
    case 'assigned':
      updateData.assigned_at = new Date().toISOString();
      break;
    case 'in_progress':
      updateData.started_at = new Date().toISOString();
      break;
    case 'completed':
      updateData.completed_at = new Date().toISOString();
      break;
    default:
      break;
  }

  const { data, error } = await supabase
    .from('jobs')
    .update(updateData)
    .eq('id', jobId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Start job (Worker marks job as in progress)
 */
export const startJob = async (jobId, workerId) => {
  // Verify the worker is assigned to this job
  const { data: job, error: jobError } = await supabase
    .from('jobs')
    .select('assigned_to, status')
    .eq('id', jobId)
    .single();

  if (jobError) throw jobError;

  if (job.assigned_to !== workerId) {
    throw new Error('You are not assigned to this job');
  }

  if (job.status !== 'assigned') {
    throw new Error('Job must be in assigned status to start');
  }

  return updateJobStatus(jobId, 'in_progress');
};

/**
 * Complete job (Worker marks job as completed)
 */
export const completeJob = async (jobId, workerId, completionNotes = null) => {
  // Verify the worker is assigned to this job
  const { data: job, error: jobError } = await supabase
    .from('jobs')
    .select('assigned_to, status')
    .eq('id', jobId)
    .single();

  if (jobError) throw jobError;

  if (job.assigned_to !== workerId) {
    throw new Error('You are not assigned to this job');
  }

  if (job.status !== 'in_progress') {
    throw new Error('Job must be in progress to complete');
  }

  return updateJobStatus(jobId, 'completed', {
    completion_notes: completionNotes,
  });
};

/**
 * Cancel job (Customer cancels the job)
 */
export const cancelJob = async (
  jobId,
  customerId,
  cancellationReason = null
) => {
  // Verify the customer owns this job
  const { data: job, error: jobError } = await supabase
    .from('jobs')
    .select('customer_id, status')
    .eq('id', jobId)
    .single();

  if (jobError) throw jobError;

  if (job.customer_id !== customerId) {
    throw new Error('You do not have permission to cancel this job');
  }

  if (job.status === 'completed') {
    throw new Error('Cannot cancel a completed job');
  }

  return updateJobStatus(jobId, 'cancelled', {
    cancellation_reason: cancellationReason,
  });
};

/**
 * Get job status history (if you implement a history table)
 */
export const getJobStatusHistory = async (jobId) => {
  const { data, error } = await supabase
    .from('job_status_history')
    .select('*')
    .eq('job_id', jobId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
};

/**
 * Subscribe to job status changes (Real-time)
 */
export const subscribeToJobUpdates = (jobId, callback) => {
  const subscription = supabase
    .channel(`job-${jobId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'jobs',
        filter: `id=eq.${jobId}`,
      },
      (payload) => {
        callback(payload.new);
      }
    )
    .subscribe();

  return subscription;
};

/**
 * Unsubscribe from job updates
 */
export const unsubscribeFromJobUpdates = (subscription) => {
  if (subscription) {
    supabase.removeChannel(subscription);
  }
};
