import React, { useState } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Stack,
  Alert,
  Tabs,
  Tab,
  CircularProgress,
  Link,
  TextField,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import PhoneInput from '../../../components/auth/PhoneInput/PhoneInput';
import OTPInput from '../../../components/auth/OTPInput/OTPInput';
import {
  validatePhone,
  validateEmail,
  validateOTP,
  formatPhoneDisplay,
} from '../../../utils/validation';
import { ROUTES, USER_TYPES } from '../../../utils/config';
import { signInWithPassword } from '../../../services/api/auth.api';
import { supabase } from '../../../services/api/supabase';

function SimpleLoginPage() {
  const navigate = useNavigate();
  const { loading: authLoading } = useAuth();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: '', message: '' }), 5000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await signInWithPassword(formData.email, formData.password);

    if (result.success) {
      showAlert('success', 'Login successful!');

      // Get user profile to determine redirect
      const { data: profile } = await supabase
        .from('users')
        .select('type')
        .eq('id', result.user.id)
        .single();

      setTimeout(() => {
        if (profile?.type === USER_TYPES.WORKER) {
          // Check if worker profile exists
          supabase
            .from('workers')
            .select('id')
            .eq('user_id', result.user.id)
            .single()
            .then(({ data }) => {
              if (data) {
                navigate('/worker/dashboard');
              } else {
                navigate('/worker/onboarding');
              }
            });
        } else if (profile?.type === USER_TYPES.CUSTOMER) {
          navigate('/customer/dashboard');
        } else {
          navigate(ROUTES.HOME);
        }
      }, 1000);
    } else {
      showAlert('error', result.error || 'Login failed');
    }

    setLoading(false);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        bgcolor: 'background.default',
      }}
    >
      <Container maxWidth="sm">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography
            variant="h4"
            gutterBottom
            textAlign="center"
            fontWeight="bold"
          >
            Login
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            textAlign="center"
            sx={{ mb: 3 }}
          >
            Development Mode - Email/Password
          </Typography>

          {alert.show && (
            <Alert
              severity={alert.type}
              sx={{ mb: 2 }}
              onClose={() => setAlert({ show: false })}
            >
              {alert.message}
            </Alert>
          )}

          <form onSubmit={handleLogin}>
            <Stack spacing={3}>
              <TextField
                fullWidth
                type="email"
                label="Email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
                autoFocus
              />

              <TextField
                fullWidth
                type="password"
                label="Password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                required
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Login'}
              </Button>
            </Stack>
          </form>

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="body2">
              Don't have an account?{' '}
              <Link
                component="button"
                variant="body2"
                onClick={() => navigate(ROUTES.REGISTER)}
                sx={{ cursor: 'pointer' }}
              >
                Register
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}

export default SimpleLoginPage;
