// src/pages/customer/PaymentPage/PaymentPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Divider,
  Alert,
  CircularProgress,
  Chip,
  Grid,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  CheckCircle as CheckIcon,
  CurrencyRupee as RupeeIcon,
  AccountCircle as WorkerIcon,
  Work as JobIcon,
  Security as SecurityIcon,
  Star as StarIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { useAuth } from '../../../hooks/useAuth';
import { supabase } from '../../../services/api/supabase';
import {
  createTransaction,
  completeTransaction,
  failTransaction,
  getTransactionByJobId,
} from '../../../services/api/transactions.api';
import {
  openRazorpayCheckout,
  formatAmount,
} from '../../../services/payment/razorpay';
import CustomerLayout from '../../../components/layout/CustomerLayout/CustomerLayout';

const PaymentPage = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [job, setJob] = useState(null);
  const [worker, setWorker] = useState(null);
  const [workerUser, setWorkerUser] = useState(null);
  const [existingTransaction, setExistingTransaction] = useState(null);
  const [error, setError] = useState(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  useEffect(() => {
    loadPaymentDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  const loadPaymentDetails = async () => {
    try {
      setLoading(true);

      // Get job details
      const { data: jobData, error: jobError } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', jobId)
        .single();

      if (jobError) throw jobError;
      setJob(jobData);

      // Get assigned worker details
      if (jobData.assigned_to) {
        const { data: workerData } = await supabase
          .from('workers')
          .select('*')
          .eq('id', jobData.assigned_to)
          .single();

        if (workerData) {
          setWorker(workerData);

          // Get worker user info using worker.user_id
          const { data: userData } = await supabase
            .from('users')
            .select('name, phone')
            .eq('id', workerData.user_id)
            .single();

          setWorkerUser(userData);
        }
      }

      // Check if transaction already exists
      const existingTxn = await getTransactionByJobId(jobId);
      if (existingTxn) {
        setExistingTransaction(existingTxn);
        if (existingTxn.status === 'completed') {
          setPaymentSuccess(true);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load payment details');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    setPaymentLoading(true);
    setError(null);

    let transaction = existingTransaction;

    try {
      // Step 1: Get customer ID
      const { data: customerData } = await supabase
        .from('customers')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!customerData) throw new Error('Customer profile not found');

      // Step 2: Use accepted_price (worker's quote), fallback to budget
      const finalAmount = parseFloat(job.accepted_price || job.budget);

      // Step 3: Create transaction record if not exists
      if (!transaction) {
        transaction = await createTransaction(
          jobId,
          job.assigned_to,
          customerData.id,
          finalAmount // Worker's quoted price, NOT customer's budget
        );
        setExistingTransaction(transaction);
      }

      // Step 4: Open Razorpay with CORRECT amount
      await openRazorpayCheckout({
        amount: finalAmount,
        jobId: jobId,
        transactionId: transaction.id,
        customerPhone: user.phone || '',
        customerName: user.name || '',
        onSuccess: async (response) => {
          try {
            // Step 5: Mark transaction as completed
            const updatedTxn = await completeTransaction(
              transaction.id,
              response.razorpay_payment_id,
              response.razorpay_order_id || transaction.id,
              'upi'
            );

            // Step 6: Update worker completed_jobs count
            await supabase
              .from('workers')
              .update({
                completed_jobs: (worker?.completed_jobs || 0) + 1,
              })
              .eq('id', job.assigned_to);

            setExistingTransaction(updatedTxn);
            setPaymentSuccess(true);
            setPaymentLoading(false);
          } catch (err) {
            setError(
              'Payment recorded but failed to update records. Please contact support.'
            );
            setPaymentLoading(false);
          }
        },
        onFailure: async (err) => {
          if (transaction?.id) {
            await failTransaction(transaction.id);
          }
          setError(err.message || 'Payment failed. Please try again.');
          setPaymentLoading(false);
        },
      });
    } catch (err) {
      setError(err.message || 'Failed to initiate payment');
      setPaymentLoading(false);
    }
  };

  // KEY FIX: Use accepted_price (worker's quote), NOT job.budget
  const payableAmount = job ? parseFloat(job.accepted_price || job.budget) : 0;
  const platformFee = parseFloat((payableAmount * 0.1).toFixed(2));
  const workerEarnings = parseFloat((payableAmount - platformFee).toFixed(2));

  // Check if worker's price differs from original budget
  const isPriceNegotiated =
    job?.accepted_price &&
    parseFloat(job.accepted_price) !== parseFloat(job.budget);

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

  // ===== PAYMENT SUCCESS SCREEN =====
  if (paymentSuccess) {
    return (
      <CustomerLayout>
        <Container maxWidth="sm" sx={{ py: 6 }}>
          <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
            <CheckIcon sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
            <Typography
              variant="h4"
              fontWeight="bold"
              color="success.main"
              gutterBottom
            >
              Payment Successful! 🎉
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              Your payment of <strong>{formatAmount(payableAmount)}</strong> has
              been processed successfully.
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              <strong>{workerUser?.name || 'Worker'}</strong> will receive{' '}
              <strong>{formatAmount(workerEarnings)}</strong> within T+1
              business day.
            </Typography>

            {existingTransaction?.razorpay_payment_id && (
              <Chip
                label={`Payment ID: ${existingTransaction.razorpay_payment_id}`}
                variant="outlined"
                color="success"
                sx={{ mb: 3, fontSize: '0.7rem' }}
              />
            )}

            <Divider sx={{ my: 3 }} />

            {/* Payment Summary */}
            <Box
              sx={{
                textAlign: 'left',
                mb: 3,
                p: 2,
                bgcolor: 'grey.50',
                borderRadius: 2,
              }}
            >
              <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                Payment Summary
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  mb: 0.5,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Amount Paid
                </Typography>
                <Typography variant="body2" fontWeight="600">
                  {formatAmount(payableAmount)}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  mb: 0.5,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Platform Fee (10%)
                </Typography>
                <Typography variant="body2">
                  {formatAmount(platformFee)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">
                  Worker Receives
                </Typography>
                <Typography
                  variant="body2"
                  color="success.main"
                  fontWeight="600"
                >
                  {formatAmount(workerEarnings)}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => navigate(`/customer/review/${jobId}`)}
                startIcon={<StarIcon />}
                size="large"
              >
                Rate & Review Worker
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate('/customer/dashboard')}
              >
                Back to Dashboard
              </Button>
            </Box>
          </Paper>
        </Container>
      </CustomerLayout>
    );
  }

  // ===== MAIN PAYMENT PAGE =====
  return (
    <CustomerLayout>
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate(`/customer/jobs/${jobId}`)}
          sx={{ mb: 3 }}
        >
          Back to Job
        </Button>

        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Complete Payment
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Job has been completed. Release payment to the worker.
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* ===== JOB SUMMARY ===== */}
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Job Summary
          </Typography>
          <Box sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
            <JobIcon color="primary" sx={{ mt: 0.3, flexShrink: 0 }} />
            <Box>
              <Typography variant="subtitle1" fontWeight="600">
                {job?.service_type}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {job?.description}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                📍 {job?.address}
              </Typography>
            </Box>
          </Box>
          <Chip label="✅ Completed" color="success" size="small" />
        </Paper>

        {/* ===== WORKER DETAILS ===== */}
        {workerUser && (
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Worker Details
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <WorkerIcon sx={{ fontSize: 48, color: 'primary.main' }} />
              <Box>
                <Typography variant="subtitle1" fontWeight="600">
                  {workerUser.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  📞 {workerUser.phone}
                </Typography>
                {worker?.rating > 0 && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <StarIcon sx={{ fontSize: 16, color: 'warning.main' }} />
                    <Typography variant="body2">
                      {worker.rating.toFixed(1)} rating
                    </Typography>
                  </Box>
                )}
                {worker?.completed_jobs > 0 && (
                  <Typography variant="caption" color="text.secondary">
                    {worker.completed_jobs} jobs completed
                  </Typography>
                )}
              </Box>
            </Box>
          </Paper>
        )}

        {/* ===== PRICE NEGOTIATION NOTICE ===== */}
        {isPriceNegotiated && (
          <Alert severity="info" icon={<InfoIcon />} sx={{ mb: 3 }}>
            <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
              Worker's Price vs Your Budget
            </Typography>
            <Box sx={{ display: 'flex', gap: 4 }}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Your Budget
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    textDecoration: 'line-through',
                    color: 'text.secondary',
                  }}
                >
                  ₹{parseFloat(job.budget).toFixed(0)}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Worker Quoted
                </Typography>
                <Typography
                  variant="body2"
                  fontWeight="bold"
                  color="primary.main"
                >
                  ₹{parseFloat(job.accepted_price).toFixed(0)}
                </Typography>
              </Box>
            </Box>
          </Alert>
        )}

        {/* ===== PAYMENT BREAKDOWN ===== */}
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Payment Breakdown
          </Typography>

          <List dense disablePadding>
            {/* Job Amount */}
            <ListItem sx={{ px: 0, py: 1 }}>
              <ListItemText
                primary="Job Amount"
                secondary={
                  isPriceNegotiated
                    ? `Worker's quoted price (your budget was ₹${parseFloat(job?.budget).toFixed(0)})`
                    : 'Agreed amount for the service'
                }
              />
              <Typography variant="body1" fontWeight="600">
                {formatAmount(payableAmount)}
              </Typography>
            </ListItem>

            <Divider />

            {/* Platform Fee */}
            <ListItem sx={{ px: 0, py: 1 }}>
              <ListItemText
                primary="Platform Fee"
                secondary="10% service charge (GigMatcher)"
              />
              <Typography variant="body2" color="text.secondary">
                -{formatAmount(platformFee)}
              </Typography>
            </ListItem>

            {/* Worker Earnings */}
            <ListItem sx={{ px: 0, py: 1 }}>
              <ListItemText
                primary="Worker Receives"
                secondary="90% of the job amount"
              />
              <Typography variant="body2" color="success.main" fontWeight="600">
                {formatAmount(workerEarnings)}
              </Typography>
            </ListItem>

            <Divider />

            {/* Total */}
            <ListItem sx={{ px: 0, py: 1.5 }}>
              <ListItemText
                primary={
                  <Typography variant="h6" fontWeight="bold">
                    Total to Pay
                  </Typography>
                }
              />
              <Typography variant="h5" fontWeight="bold" color="primary.main">
                {formatAmount(payableAmount)}
              </Typography>
            </ListItem>
          </List>
        </Paper>

        {/* ===== SECURITY NOTE ===== */}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 3,
            bgcolor: '#f0fdf4',
            border: '1px solid #86efac',
          }}
        >
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
            <SecurityIcon sx={{ color: '#16a34a', mt: 0.3 }} />
            <Box>
              <Typography
                variant="subtitle2"
                sx={{ color: '#15803d' }}
                fontWeight="600"
              >
                Secure Payment
              </Typography>
              <Typography variant="caption" sx={{ color: '#166534' }}>
                Powered by Razorpay. We never store your card details. PCI DSS
                Level 1 certified.
              </Typography>
            </Box>
          </Box>
        </Paper>

        {/* ===== PAYMENT METHODS ===== */}
        <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
          <Typography variant="subtitle2" fontWeight="600" gutterBottom>
            Accepted Payment Methods
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {['UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Wallet'].map(
              (method) => (
                <Chip
                  key={method}
                  label={method}
                  size="small"
                  variant="outlined"
                />
              )
            )}
          </Box>
        </Paper>

        {/* ===== PAY BUTTON ===== */}
        <Button
          variant="contained"
          color="primary"
          size="large"
          fullWidth
          onClick={handlePayment}
          disabled={paymentLoading}
          startIcon={
            paymentLoading ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              <RupeeIcon />
            )
          }
          sx={{ py: 2, fontSize: '1.1rem', fontWeight: 'bold' }}
        >
          {paymentLoading
            ? 'Processing...'
            : `Pay ${formatAmount(payableAmount)}`}
        </Button>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', textAlign: 'center', mt: 2 }}
        >
          By proceeding, you confirm the job has been completed to your
          satisfaction.
        </Typography>
      </Container>
    </CustomerLayout>
  );
};

export default PaymentPage;
