import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Alert, Box, Typography } from '@mui/material';
import { CurrencyRupee as RupeeIcon } from '@mui/icons-material';

const PaymentButton = ({ job, transaction }) => {
  const navigate = useNavigate();

  // Only show for completed jobs
  if (job.status !== 'completed') return null;

  // Already paid
  if (transaction?.status === 'completed') {
    return (
      <Alert severity="success" icon={<RupeeIcon />}>
        <Typography variant="subtitle2" fontWeight="bold">
          Payment Completed ✅
        </Typography>
        <Typography variant="body2">
          ₹{parseFloat(transaction.amount).toFixed(0)} paid successfully. Worker
          received ₹{parseFloat(transaction.worker_earnings).toFixed(0)}.
        </Typography>
        {transaction.razorpay_payment_id && (
          <Typography variant="caption" color="text.secondary">
            Payment ID: {transaction.razorpay_payment_id}
          </Typography>
        )}
      </Alert>
    );
  }

  return (
    <Box>
      <Alert severity="warning" sx={{ mb: 2 }}>
        Job is completed! Please release payment to the worker.
      </Alert>
      <Button
        variant="contained"
        color="success"
        size="large"
        fullWidth
        startIcon={<RupeeIcon />}
        onClick={() => navigate(`/customer/payment/${job.id}`)}
        sx={{ py: 1.5, fontWeight: 'bold', fontSize: '1rem' }}
      >
        Pay ₹{job.budget} Now
      </Button>
    </Box>
  );
};

export default PaymentButton;
