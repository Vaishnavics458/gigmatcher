import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Button,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import BasicInfoStep from './steps/BasicInfoStep';
import SkillsStep from './steps/SkillsStep';
import ToolsStep from './steps/ToolsStep';
import LocationStep from './steps/LocationStep';
import ReviewStep from './steps/ReviewStep';
import { supabase } from '../../../services/api/supabase';

const steps = [
  'Basic Info',
  'Skills',
  'Tools & Materials',
  'Location',
  'Review',
];

function WorkerOnboarding() {
  const navigate = useNavigate();
  const { user, userProfile } = useAuth();

  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form data
  const [formData, setFormData] = useState({
    // Basic Info
    name: userProfile?.name || '',
    phone: userProfile?.phone || user?.phone || '',
    email: userProfile?.email || user?.email || '',
    profilePicture: null,

    // Skills
    skills: [],
    experience: '',

    // Tools
    tools: [],
    materials: [],

    // Location
    location: null,
    pincode: '',
    address: '',

    // Settings
    dailyCapacity: 3,
    availability: true,
  });

  // Check if already completed onboarding
  useEffect(() => {
    const checkOnboarding = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from('workers')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (data) {
        // Already completed onboarding
        navigate('/worker/dashboard');
      }
    };

    checkOnboarding();
  }, [user, navigate]);

  const handleNext = () => {
    setError('');
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    try {
      // Prepare worker data
      const workerData = {
        user_id: user.id,
        skills: formData.skills,
        tools: formData.tools,
        materials: formData.materials,
        pincode: formData.pincode,
        daily_capacity: formData.dailyCapacity,
        availability: formData.availability,
        profile_picture: formData.profilePicture,
      };

      // Only add location if it exists
      // For now, we'll skip location since we don't have GPS coordinates yet
      // We'll add this in Day 5 when we implement Google Maps

      // Create worker profile
      const { data: worker, error: workerError } = await supabase
        .from('workers')
        .insert([workerData])
        .select()
        .single();

      if (workerError) throw workerError;

      console.log('Worker profile created:', worker);

      // Success! Redirect to dashboard
      navigate('/worker/dashboard');
    } catch (err) {
      console.error('Onboarding error:', err);
      setError(err.message || 'Failed to complete onboarding');
    } finally {
      setLoading(false);
    }
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <BasicInfoStep
            data={formData}
            onChange={handleChange}
            onNext={handleNext}
          />
        );
      case 1:
        return (
          <SkillsStep
            data={formData}
            onChange={handleChange}
            onNext={handleNext}
            onBack={handleBack}
          />
        );
      case 2:
        return (
          <ToolsStep
            data={formData}
            onChange={handleChange}
            onNext={handleNext}
            onBack={handleBack}
          />
        );
      case 3:
        return (
          <LocationStep
            data={formData}
            onChange={handleChange}
            onNext={handleNext}
            onBack={handleBack}
          />
        );
      case 4:
        return (
          <ReviewStep
            data={formData}
            onBack={handleBack}
            onSubmit={handleSubmit}
            loading={loading}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: 4 }}>
      <Container maxWidth="md">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography
            variant="h4"
            gutterBottom
            textAlign="center"
            fontWeight="bold"
          >
            Worker Registration
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            textAlign="center"
            sx={{ mb: 4 }}
          >
            Complete your profile to start receiving job requests
          </Typography>

          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {getStepContent(activeStep)}
        </Paper>
      </Container>
    </Box>
  );
}

export default WorkerOnboarding;
