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
import { ROUTES } from '../../../utils/config';

function LoginPage() {
  const navigate = useNavigate();
  const { loginWithPhone, verifyPhone, loginWithEmail, verifyEmail, loading } =
    useAuth();

  const [method, setMethod] = useState('phone'); // 'phone' or 'email'
  const [step, setStep] = useState(1); // 1 = enter phone/email, 2 = enter OTP

  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');

  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: '', message: '' }), 5000);
  };

  const handleSendOTP = async () => {
    setErrors({});

    if (method === 'phone') {
      if (!validatePhone(phone)) {
        setErrors({ phone: 'Please enter a valid 10-digit phone number' });
        return;
      }

      const result = await loginWithPhone(phone);
      if (result.success) {
        setStep(2);
        showAlert('success', `OTP sent to ${formatPhoneDisplay(phone)}`);
      } else {
        showAlert('error', result.error || 'Failed to send OTP');
      }
    } else {
      if (!validateEmail(email)) {
        setErrors({ email: 'Please enter a valid email address' });
        return;
      }

      const result = await loginWithEmail(email);
      if (result.success) {
        setStep(2);
        showAlert('success', `OTP sent to ${email}`);
      } else {
        showAlert('error', result.error || 'Failed to send OTP');
      }
    }
  };

  const handleVerifyOTP = async () => {
    if (!validateOTP(otp)) {
      setErrors({ otp: true });
      showAlert('error', 'Please enter a valid 6-digit OTP');
      return;
    }

    let result;
    if (method === 'phone') {
      result = await verifyPhone(phone, otp);
    } else {
      result = await verifyEmail(email, otp);
    }

    if (result.success) {
      showAlert('success', 'Login successful!');
      // User will be redirected by auth state change
      // For now, go to home (we'll add role-based routing later)
      setTimeout(() => navigate(ROUTES.HOME), 1000);
    } else {
      setErrors({ otp: true });
      showAlert('error', result.error || 'Invalid OTP');
    }
  };

  const handleResendOTP = () => {
    setOtp('');
    setErrors({});
    handleSendOTP();
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        bgcolor: 'background.default',
        py: 4,
      }}
    >
      <Container maxWidth="sm">
        <Paper elevation={3} sx={{ p: 4 }}>
          {/* Header */}
          <Typography
            variant="h4"
            gutterBottom
            textAlign="center"
            fontWeight="bold"
          >
            Welcome Back
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            textAlign="center"
            sx={{ mb: 3 }}
          >
            Login to continue to GigMatcher
          </Typography>

          {/* Alert */}
          {alert.show && (
            <Alert
              severity={alert.type}
              sx={{ mb: 2 }}
              onClose={() => setAlert({ show: false })}
            >
              {alert.message}
            </Alert>
          )}

          {/* Method Tabs */}
          <Tabs
            value={method}
            onChange={(e, v) => {
              setMethod(v);
              setStep(1);
              setErrors({});
            }}
            sx={{ mb: 3 }}
          >
            <Tab label="Phone" value="phone" />
            <Tab label="Email" value="email" />
          </Tabs>

          {/* Step 1: Enter Phone/Email */}
          {step === 1 && (
            <Stack spacing={3}>
              {method === 'phone' ? (
                <PhoneInput
                  value={phone}
                  onChange={setPhone}
                  error={!!errors.phone}
                  helperText={errors.phone}
                  disabled={loading}
                />
              ) : (
                <input
                  type="email"
                  placeholder="Enter email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    padding: '12px',
                    fontSize: '16px',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                  }}
                  disabled={loading}
                />
              )}

              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={handleSendOTP}
                disabled={loading || (method === 'phone' ? !phone : !email)}
              >
                {loading ? <CircularProgress size={24} /> : 'Send OTP'}
              </Button>
            </Stack>
          )}

          {/* Step 2: Enter OTP */}
          {step === 2 && (
            <Stack spacing={3}>
              <Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  textAlign="center"
                  sx={{ mb: 2 }}
                >
                  Enter the 6-digit code sent to{' '}
                  <strong>
                    {method === 'phone' ? formatPhoneDisplay(phone) : email}
                  </strong>
                </Typography>
                <OTPInput
                  value={otp}
                  onChange={setOtp}
                  error={!!errors.otp}
                  disabled={loading}
                />
              </Box>

              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={handleVerifyOTP}
                disabled={loading || otp.length !== 6}
              >
                {loading ? <CircularProgress size={24} /> : 'Verify & Login'}
              </Button>

              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Button size="small" onClick={() => setStep(1)}>
                  Change {method === 'phone' ? 'Number' : 'Email'}
                </Button>
                <Button
                  size="small"
                  onClick={handleResendOTP}
                  disabled={loading}
                >
                  Resend OTP
                </Button>
              </Stack>
            </Stack>
          )}

          {/* Register Link */}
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

export default LoginPage;
