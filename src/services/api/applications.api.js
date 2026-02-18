// src/services/api/applications.api.js
import { supabase } from './supabase';

/**
 * Get all applications for a specific job with worker details
 */
export const getJobApplications = async (jobId) => {
  // Step 1: Get raw applications
  const { data: applications, error: appsError } = await supabase
    .from('job_applications')
    .select('*')
    .eq('job_id', jobId)
    .order('applied_at', { ascending: false });

  if (appsError) throw appsError;
  if (!applications || applications.length === 0) return [];

  // Step 2: Enrich with worker + user data
  const enriched = await Promise.all(
    applications.map(async (app) => {
      try {
        // Get worker
        const { data: workerData } = await supabase
          .from('workers')
          .select(
            'id, user_id, rating, completed_jobs, skills, tools, profile_picture, verification_status'
          )
          .eq('id', app.worker_id)
          .single();

        if (!workerData) {
          return { ...app, worker: { user: { name: 'Worker', phone: '' } } };
        }

        // Get user using worker.user_id  ← KEY FIX
        const { data: userData } = await supabase
          .from('users')
          .select('id, name, phone, email')
          .eq('id', workerData.user_id) // ← Use worker.user_id not app.worker_id
          .single();

        return {
          ...app,
          worker: {
            ...workerData,
            user: userData || { name: 'Worker', phone: '' },
          },
        };
      } catch (err) {
        return {
          ...app,
          worker: {
            id: app.worker_id,
            rating: 0,
            completed_jobs: 0,
            skills: [],
            tools: [],
            user: { name: 'Worker', phone: '' },
          },
        };
      }
    })
  );

  return enriched;
};

/**
 * Accept a worker application
 */
export const acceptApplication = async (applicationId, jobId) => {
  try {
    // 1. Get the application with quoted price
    const { data: application, error: getError } = await supabase
      .from('job_applications')
      .select('worker_id, quoted_price')
      .eq('id', applicationId)
      .single();

    if (getError) throw getError;

    // 2. Accept this application
    const { data: updatedApp, error: appError } = await supabase
      .from('job_applications')
      .update({
        status: 'accepted',
        responded_at: new Date().toISOString(),
      })
      .eq('id', applicationId)
      .select()
      .single();

    if (appError) throw appError;

    // 3. Update job: assigned + save accepted_price (worker's quoted price)
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .update({
        status: 'assigned',
        assigned_to: application.worker_id,
        assigned_at: new Date().toISOString(),
        accepted_price: application.quoted_price, // ← SAVE WORKER'S PRICE
      })
      .eq('id', jobId)
      .select()
      .single();

    if (jobError) throw jobError;

    // 4. Reject all other pending applications
    await supabase
      .from('job_applications')
      .update({
        status: 'rejected',
        responded_at: new Date().toISOString(),
      })
      .eq('job_id', jobId)
      .neq('id', applicationId)
      .eq('status', 'pending');

    return { application: updatedApp, job };
  } catch (error) {
    throw error;
  }
};

/**
 * Reject a worker application
 */
export const rejectApplication = async (applicationId) => {
  const { data, error } = await supabase
    .from('job_applications')
    .update({
      status: 'rejected',
      responded_at: new Date().toISOString(),
    })
    .eq('id', applicationId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get application statistics for a job
 */
export const getApplicationStats = async (jobId) => {
  const { data, error } = await supabase
    .from('job_applications')
    .select('status')
    .eq('job_id', jobId);

  if (error) throw error;

  return {
    total: data?.length || 0,
    pending: data?.filter((app) => app.status === 'pending').length || 0,
    accepted: data?.filter((app) => app.status === 'accepted').length || 0,
    rejected: data?.filter((app) => app.status === 'rejected').length || 0,
  };
};
