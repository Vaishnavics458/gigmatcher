// src/pages/worker/EarningsPage/EarningsPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Button,
} from '@mui/material';
import {
  CurrencyRupee as RupeeIcon,
  CheckCircle as PaidIcon,
  Pending as PendingIcon,
  TrendingUp as TrendIcon,
  ArrowBack as BackIcon,
  Work as WorkIcon,
} from '@mui/icons-material';
import { useAuth } from '../../../hooks/useAuth';
import { supabase } from '../../../services/api/supabase';
import {
  getWorkerTransactions,
  getWorkerEarningsSummary,
} from '../../../services/api/transactions.api';
import WorkerLayout from '../../../components/layout/WorkerLayout/WorkerLayout';

const EarningsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    today: 0,
    thisWeek: 0,
    thisMonth: 0,
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    loadEarnings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadEarnings = async () => {
    try {
      setLoading(true);

      // Get worker ID
      const { data: workerData, error: workerError } = await supabase
        .from('workers')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (workerError) throw workerError;

      // Load transactions and summary in parallel
      const [txns, earningsSummary] = await Promise.all([
        getWorkerTransactions(workerData.id),
        getWorkerEarningsSummary(workerData.id),
      ]);

      setTransactions(txns);
      setSummary(earningsSummary);
    } catch (err) {
      setError(err.message || 'Failed to load earnings');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'failed':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <PaidIcon color="success" />;
      case 'pending':
        return <PendingIcon color="warning" />;
      default:
        return <PendingIcon color="error" />;
    }
  };

  if (loading) {
    return (
      <WorkerLayout>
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
      </WorkerLayout>
    );
  }

  return (
    <WorkerLayout>
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/worker/dashboard')}
          sx={{ mb: 3 }}
        >
          Back to Dashboard
        </Button>

        <Typography variant="h4" fontWeight="bold" gutterBottom>
          My Earnings
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Earnings Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={6} sm={3}>
            <Card sx={{ bgcolor: 'primary.main', color: 'white' }}>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <TrendIcon sx={{ fontSize: 32, mb: 1, opacity: 0.8 }} />
                <Typography variant="h5" fontWeight="bold">
                  ₹{summary.total.toFixed(0)}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  Total Earned
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={6} sm={3}>
            <Card sx={{ bgcolor: 'success.main', color: 'white' }}>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <RupeeIcon sx={{ fontSize: 32, mb: 1, opacity: 0.8 }} />
                <Typography variant="h5" fontWeight="bold">
                  ₹{summary.thisMonth.toFixed(0)}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  This Month
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={6} sm={3}>
            <Card sx={{ bgcolor: 'warning.main', color: 'white' }}>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <WorkIcon sx={{ fontSize: 32, mb: 1, opacity: 0.8 }} />
                <Typography variant="h5" fontWeight="bold">
                  ₹{summary.thisWeek.toFixed(0)}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  This Week
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={6} sm={3}>
            <Card sx={{ bgcolor: 'info.main', color: 'white' }}>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <PaidIcon sx={{ fontSize: 32, mb: 1, opacity: 0.8 }} />
                <Typography variant="h5" fontWeight="bold">
                  ₹{summary.today.toFixed(0)}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  Today
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Platform Fee Info */}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 3,
            bgcolor: 'info.lighter',
            border: '1px solid',
            borderColor: 'info.light',
          }}
        >
          <Typography variant="subtitle2" color="info.dark" fontWeight="600">
            💡 Earnings Info
          </Typography>
          <Typography variant="caption" color="info.dark">
            You receive 90% of each job amount. GigMatcher charges a 10%
            platform fee. Payments are credited to your bank account within T+1
            business day.
          </Typography>
        </Paper>

        {/* Transaction History */}
        <Paper elevation={2} sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Payment History
          </Typography>

          {transactions.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <RupeeIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
              <Typography variant="body1" color="text.secondary">
                No payments yet
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Complete jobs to start earning
              </Typography>
            </Box>
          ) : (
            <List>
              {transactions.map((txn, index) => (
                <React.Fragment key={txn.id}>
                  <ListItem sx={{ px: 0 }}>
                    <ListItemIcon>{getStatusIcon(txn.status)}</ListItemIcon>
                    <ListItemText
                      primary={
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <Typography variant="subtitle2" fontWeight="600">
                            {txn.jobs?.service_type || 'Service Job'}
                          </Typography>
                          <Typography
                            variant="h6"
                            fontWeight="bold"
                            color={
                              txn.status === 'completed'
                                ? 'success.main'
                                : 'text.secondary'
                            }
                          >
                            {txn.status === 'completed' ? '+' : ''}₹
                            {parseFloat(txn.worker_earnings).toFixed(0)}
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            mt: 0.5,
                          }}
                        >
                          <Box>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              display="block"
                            >
                              📍 {txn.jobs?.address || 'N/A'}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {new Date(txn.created_at).toLocaleDateString(
                                'en-IN',
                                { dateStyle: 'medium' }
                              )}
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'flex-end',
                              gap: 0.5,
                            }}
                          >
                            <Chip
                              label={txn.status.toUpperCase()}
                              color={getStatusColor(txn.status)}
                              size="small"
                            />
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Job total: ₹{parseFloat(txn.amount).toFixed(0)}
                            </Typography>
                          </Box>
                        </Box>
                      }
                    />
                  </ListItem>
                  {index < transactions.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          )}
        </Paper>
      </Container>
    </WorkerLayout>
  );
};

export default EarningsPage;
