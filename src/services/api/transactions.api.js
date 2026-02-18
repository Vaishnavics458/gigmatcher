// src/services/api/transactions.api.js
import { supabase } from './supabase';

/**
 * Create a transaction record (escrow - pending state)
 */
export const createTransaction = async (
  jobId,
  workerId,
  customerId,
  amount
) => {
  const platformFee = parseFloat((amount * 0.1).toFixed(2)); // 10% platform fee
  const workerEarnings = parseFloat((amount - platformFee).toFixed(2)); // 90% to worker

  const { data, error } = await supabase
    .from('transactions')
    .insert([
      {
        job_id: jobId,
        worker_id: workerId,
        customer_id: customerId,
        amount: amount,
        platform_fee: platformFee,
        worker_earnings: workerEarnings,
        status: 'pending',
        payment_method: 'upi',
        created_at: new Date().toISOString(),
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Update transaction after Razorpay payment success
 */
export const completeTransaction = async (
  transactionId,
  razorpayPaymentId,
  razorpayOrderId,
  paymentMethod = 'upi'
) => {
  const { data, error } = await supabase
    .from('transactions')
    .update({
      status: 'completed',
      razorpay_payment_id: razorpayPaymentId,
      razorpay_order_id: razorpayOrderId,
      payment_method: paymentMethod,
      completed_at: new Date().toISOString(),
    })
    .eq('id', transactionId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get transaction by job ID
 */
export const getTransactionByJobId = async (jobId) => {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('job_id', jobId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
};

/**
 * Get all transactions for a customer
 */
export const getCustomerTransactions = async (customerId) => {
  const { data, error } = await supabase
    .from('transactions')
    .select(
      `
      *,
      jobs (
        service_type,
        description,
        address
      )
    `
    )
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
};

/**
 * Get all transactions for a worker
 */
export const getWorkerTransactions = async (workerId) => {
  const { data, error } = await supabase
    .from('transactions')
    .select(
      `
      *,
      jobs (
        service_type,
        description,
        address
      )
    `
    )
    .eq('worker_id', workerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
};

/**
 * Get worker earnings summary
 */
export const getWorkerEarningsSummary = async (workerId) => {
  const { data, error } = await supabase
    .from('transactions')
    .select('worker_earnings, created_at, status')
    .eq('worker_id', workerId)
    .eq('status', 'completed');

  if (error) throw error;

  const now = new Date();
  const startOfDay = new Date(now.setHours(0, 0, 0, 0));
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  return {
    total:
      data?.reduce((sum, t) => sum + parseFloat(t.worker_earnings), 0) || 0,
    today:
      data
        ?.filter((t) => new Date(t.created_at) >= startOfDay)
        .reduce((sum, t) => sum + parseFloat(t.worker_earnings), 0) || 0,
    thisWeek:
      data
        ?.filter((t) => new Date(t.created_at) >= startOfWeek)
        .reduce((sum, t) => sum + parseFloat(t.worker_earnings), 0) || 0,
    thisMonth:
      data
        ?.filter((t) => new Date(t.created_at) >= startOfMonth)
        .reduce((sum, t) => sum + parseFloat(t.worker_earnings), 0) || 0,
  };
};

/**
 * Mark transaction as failed
 */
export const failTransaction = async (transactionId) => {
  const { data, error } = await supabase
    .from('transactions')
    .update({ status: 'failed' })
    .eq('id', transactionId)
    .select()
    .single();

  if (error) throw error;
  return data;
};
