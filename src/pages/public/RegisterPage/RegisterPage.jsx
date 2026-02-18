import React, { useState } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  Alert,
  Link,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import {
  signUpWithPassword,
  createUserProfile,
} from '../../../services/api/auth.api';
import RoleSelector from '../../../components/auth/RoleSelector/RoleSelector';
import { ROUTES } from '../../../utils/config';

function SimpleRegisterPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1 = role, 2 = form
  const [formData, setFormData] = useState({
    role: '',
    name: '',
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: '', message: '' }), 5000);
  };

  const steps = ['Select Role', 'Create Account'];

  const handleRoleNext = () => {
    if (!formData.role) {
      setErrors({ role: true });
      return;
    }
    setErrors({});
    setStep(2);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name || formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    // Email validation - simple regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email || !emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password || formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      // Trim email to avoid hidden whitespace causing server-side validation errors
      const email = (formData.email || '').trim();
      const password = formData.password;

      console.debug('handleRegister - submitting signup for', email);

      // 1) Sign up
      const signUpResult = await signUpWithPassword(email, password);
      console.debug('handleRegister - signUpResult:', signUpResult);

      if (!signUpResult.success) {
        showAlert('error', signUpResult.error || 'Registration failed');
        return;
      }

      // 2) If a session was returned, the user is authenticated — create the profile
      if (signUpResult.session) {
        console.info('handleRegister - session present, creating profile');

        const profileResult = await createUserProfile({
          name: formData.name,
          email,
          phone: null,
          type: formData.role,
        });

        console.debug('handleRegister - profileResult:', profileResult);

        if (profileResult.success) {
          showAlert('success', 'Registration successful!');
          setTimeout(() => {
            if (formData.role === 'worker') navigate('/worker/onboarding');
            else if (formData.role === 'customer')
              navigate('/customer/dashboard');
            else navigate(ROUTES.HOME);
          }, 1200);
        } else {
          console.error(
            'handleRegister - profile creation failed:',
            profileResult.error
          );
          showAlert('error', profileResult.error || 'Failed to create profile');
        }

        return;
      }

      // 3) No session returned — likely email confirmation flow (user must verify email)
      if (signUpResult.requiresConfirmation || signUpResult.user) {
        console.info(
          'handleRegister - signup requires confirmation; user:',
          signUpResult.user
        );
        showAlert(
          'success',
          'Registration successful. Please check your email to confirm your account before logging in.'
        );
        return;
      }

      // 4) Unexpected state
      console.warn('handleRegister - unexpected signUp result:', signUpResult);
      showAlert(
        'error',
        'Registration incomplete. Please try again or contact support.'
      );
    } catch (error) {
      console.error('handleRegister error:', error);
      showAlert('error', error?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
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
          <Typography
            variant="h4"
            gutterBottom
            textAlign="center"
            fontWeight="bold"
          >
            Create Account
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            textAlign="center"
            sx={{ mb: 3 }}
          >
            Join GigMatcher today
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

          <Stepper activeStep={step - 1} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {/* Step 1: Role Selection */}
          {step === 1 && (
            <Stack spacing={3}>
              <RoleSelector
                value={formData.role}
                onChange={(role) => setFormData({ ...formData, role })}
                error={errors.role}
              />
              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={handleRoleNext}
              >
                Continue
              </Button>
            </Stack>
          )}

          {/* Step 2: Registration Form */}
          {step === 2 && (
            <form onSubmit={handleRegister}>
              <Stack spacing={3}>
                <TextField
                  fullWidth
                  label="Full Name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  error={!!errors.name}
                  helperText={errors.name}
                  required
                  autoFocus
                />

                <TextField
                  fullWidth
                  type="email"
                  label="Email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  error={!!errors.email}
                  helperText={errors.email}
                  required
                />

                <TextField
                  fullWidth
                  type="password"
                  label="Password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  error={!!errors.password}
                  helperText={errors.password || 'Minimum 6 characters'}
                  required
                />

                <Stack direction="row" spacing={2}>
                  <Button
                    variant="outlined"
                    fullWidth
                    onClick={() => setStep(1)}
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    disabled={loading}
                  >
                    {loading ? <CircularProgress size={24} /> : 'Register'}
                  </Button>
                </Stack>
              </Stack>
            </form>
          )}

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="body2">
              Already have an account?{' '}
              <Link
                component="button"
                variant="body2"
                onClick={() => navigate(ROUTES.LOGIN)}
                sx={{ cursor: 'pointer' }}
              >
                Login
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}

export default SimpleRegisterPage;
