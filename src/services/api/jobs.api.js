// src/services/api/jobs.api.js
import { supabase } from './supabase';

/**
 * Fetch all skill categories for service type selection
 */
export const getSkillCategories = async () => {
  const { data, error } = await supabase
    .from('skill_categories')
    .select('*')
    .order('name');

  if (error) throw error;
  return data;
};

/**
 * Create a new job (draft or published)
 */
export const createJob = async (jobData) => {
  const { data, error } = await supabase
    .from('jobs')
    .insert([jobData])
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Update an existing job
 */
export const updateJob = async (jobId, updates) => {
  const { data, error } = await supabase
    .from('jobs')
    .update(updates)
    .eq('id', jobId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get job by ID with customer details
 */
// Fix getJobById - remove the !inner join which might fail
export const getJobById = async (jobId) => {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', jobId)
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get all jobs for a customer
 */
export const getCustomerJobs = async (customerId) => {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
};

/**
 * Upload job photos to Supabase Storage
 */
export const uploadJobPhotos = async (files, jobId) => {
  const uploadedUrls = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const fileExt = file.name.split('.').pop();
    const fileName = `${jobId}_${Date.now()}_${i}.${fileExt}`;
    const filePath = `job-photos/${fileName}`;

    const { data, error } = await supabase.storage
      .from('jobs')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) throw error;

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from('jobs').getPublicUrl(filePath);

    uploadedUrls.push(publicUrl);
  }

  return uploadedUrls;
};

/**
 * Delete a job photo from storage
 */
export const deleteJobPhoto = async (photoUrl) => {
  // Extract file path from URL
  const urlParts = photoUrl.split('/job-photos/');
  if (urlParts.length < 2) return;

  const filePath = `job-photos/${urlParts[1]}`;

  const { error } = await supabase.storage.from('jobs').remove([filePath]);

  if (error) throw error;
};

/**
 * Get draft jobs for a customer
 */
export const getDraftJobs = async (customerId) => {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('customer_id', customerId)
    .eq('status', 'draft')
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return data;
};

/**
 * Delete a job
 */
export const deleteJob = async (jobId) => {
  const { error } = await supabase.from('jobs').delete().eq('id', jobId);

  if (error) throw error;
};
