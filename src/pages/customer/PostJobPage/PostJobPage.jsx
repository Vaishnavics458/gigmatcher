// src/pages/customer/PostJobPage/PostJobPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  InputAdornment,
  ToggleButtonGroup,
  ToggleButton,
  Grid,
  Alert,
  CircularProgress,
  Chip,
  IconButton,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  Divider,
  LinearProgress,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Delete as DeleteIcon,
  Speed as SpeedIcon,
  Today as TodayIcon,
  DateRange as DateRangeIcon,
  Save as SaveIcon,
  Send as SendIcon,
  CurrencyRupee as RupeeIcon,
} from '@mui/icons-material';
import { useAuth } from '../../../hooks/useAuth';
import {
  getSkillCategories,
  createJob,
  updateJob,
  uploadJobPhotos,
} from '../../../services/api/jobs.api';
import CustomerLayout from '../../../components/layout/CustomerLayout/CustomerLayout';

const PostJobPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [skillCategories, setSkillCategories] = useState([]);
  const [photoFiles, setPhotoFiles] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      service_type: '',
      description: '',
      address: '',
      pincode: '',
      budget: '',
      urgency: 'this_week',
    },
  });

  // Fetch skill categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categories = await getSkillCategories();
        setSkillCategories(categories);
      } catch (err) {
        setError('Failed to load service types. Please refresh the page.');
      }
    };
    fetchCategories();
  }, []);

  // Watch service_type to show required tools
  const selectedServiceType = watch('service_type');
  const selectedCategory = skillCategories.find(
    (cat) => cat.name === selectedServiceType
  );

  // Handle photo selection
  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);

    // Validate file types
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const invalidFiles = files.filter((f) => !validTypes.includes(f.type));
    if (invalidFiles.length > 0) {
      setError('Please upload only JPG, PNG, or WebP images');
      return;
    }

    // Validate file sizes (max 5MB each)
    const oversizedFiles = files.filter((f) => f.size > 5 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      setError('Each image must be less than 5MB');
      return;
    }

    // Limit to 5 photos
    if (photoFiles.length + files.length > 5) {
      setError('Maximum 5 photos allowed');
      return;
    }

    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setPhotoFiles((prev) => [...prev, ...files]);
    setPhotoPreviews((prev) => [...prev, ...newPreviews]);
    setError(null);
  };

  // Remove photo
  const handleRemovePhoto = (index) => {
    URL.revokeObjectURL(photoPreviews[index]);
    setPhotoFiles((prev) => prev.filter((_, i) => i !== index));
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // MAIN SUBMIT HANDLER
  const onSubmit = async (formData, isDraft = false) => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Check if user has customerId
      if (!user?.customerId) {
        throw new Error(
          'Customer profile not found. Please refresh and try again.'
        );
      }

      // For publishing (not draft), photos are required
      if (!isDraft && photoFiles.length === 0) {
        setError('Please upload at least one photo before posting the job.');
        setLoading(false);
        return;
      }

      // Step 1: Build job data
      const jobData = {
        customer_id: user.customerId,
        service_type: formData.service_type,
        description: formData.description,
        address: formData.address,
        pincode: formData.pincode,
        budget: parseFloat(formData.budget),
        urgency: formData.urgency,
        required_tools: selectedCategory?.required_tools || [],
        status: isDraft ? 'draft' : 'open', // KEY FIX: explicitly set status
        photos: [],
        location: null,
        assigned_to: null,
        preferred_time: null,
      };

      // Step 2: Create job in database
      const newJob = await createJob(jobData);

      // Step 3: Upload photos if any
      if (photoFiles.length > 0) {
        setUploadingPhotos(true);
        setUploadProgress(20);

        const photoUrls = await uploadJobPhotos(photoFiles, newJob.id);
        setUploadProgress(80);

        // Update job with photo URLs
        await updateJob(newJob.id, { photos: photoUrls });
        setUploadProgress(100);
      }

      // Step 4: Show success and redirect
      if (isDraft) {
        setSuccess('Job saved as draft successfully!');
        setTimeout(() => navigate('/customer/dashboard'), 1500);
      } else {
        setSuccess('Job posted successfully! Finding workers...');
        setTimeout(() => navigate(`/customer/jobs/${newJob.id}`), 1500);
      }

      // Reset form
      reset();
      setPhotoFiles([]);
      setPhotoPreviews([]);
    } catch (err) {
      setError(err.message || 'Failed to post job. Please try again.');
    } finally {
      setLoading(false);
      setUploadingPhotos(false);
      setUploadProgress(0);
    }
  };

  // Save as Draft - doesn't require photos
  const handleSaveAsDraft = () => {
    handleSubmit((data) => onSubmit(data, true))();
  };

  // Post Job - requires photos
  const handlePostJob = () => {
    if (photoFiles.length === 0) {
      setError('Please upload at least one photo before posting the job.');
      return;
    }
    handleSubmit((data) => onSubmit(data, false))();
  };

  const urgencyOptions = [
    { value: 'immediate', label: 'Immediate', icon: <SpeedIcon /> },
    { value: 'today', label: 'Today', icon: <TodayIcon /> },
    { value: 'this_week', label: 'This Week', icon: <DateRangeIcon /> },
  ];

  return (
    <CustomerLayout>
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Paper elevation={2} sx={{ p: 4 }}>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Post a New Job
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Describe your service requirement and we'll match you with skilled
            workers
          </Typography>

          {/* Upload progress bar */}
          {uploadingPhotos && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" gutterBottom>
                Uploading photos... {uploadProgress}%
              </Typography>
              <LinearProgress variant="determinate" value={uploadProgress} />
            </Box>
          )}

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 3 }}
              onClose={() => setError(null)}
            >
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 3 }}>
              {success}
            </Alert>
          )}

          <Box component="form">
            {/* Service Type */}
            <Controller
              name="service_type"
              control={control}
              rules={{ required: 'Service type is required' }}
              render={({ field }) => (
                <FormControl
                  fullWidth
                  error={!!errors.service_type}
                  sx={{ mb: 3 }}
                >
                  <InputLabel>Service Type *</InputLabel>
                  <Select {...field} label="Service Type *">
                    <MenuItem value="">
                      <em>Select a service</em>
                    </MenuItem>
                    {skillCategories.map((category) => (
                      <MenuItem key={category.id} value={category.name}>
                        {category.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.service_type && (
                    <FormHelperText>
                      {errors.service_type.message}
                    </FormHelperText>
                  )}
                </FormControl>
              )}
            />

            {/* Required Tools */}
            {selectedCategory?.required_tools?.length > 0 && (
              <Box sx={{ mb: 3, p: 2, bgcolor: 'white', borderRadius: 1 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Required Tools for {selectedServiceType}:
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {selectedCategory.required_tools.map((tool, index) => (
                    <Chip
                      key={index}
                      label={tool}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  ))}
                </Box>
              </Box>
            )}

            {/* Description */}
            <Controller
              name="description"
              control={control}
              rules={{
                required: 'Job description is required',
                minLength: {
                  value: 20,
                  message: 'Description must be at least 20 characters',
                },
                maxLength: {
                  value: 500,
                  message: 'Description must not exceed 500 characters',
                },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  multiline
                  rows={4}
                  label="Job Description *"
                  placeholder="Describe the work you need done in detail..."
                  error={!!errors.description}
                  helperText={
                    errors.description?.message ||
                    `${field.value.length}/500 characters`
                  }
                  sx={{ mb: 3 }}
                />
              )}
            />

            {/* Location Fields */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={8}>
                <Controller
                  name="address"
                  control={control}
                  rules={{
                    required: 'Address is required',
                    minLength: {
                      value: 10,
                      message: 'Please enter a complete address',
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Complete Address *"
                      placeholder="House no, Street, Area, Landmark"
                      error={!!errors.address}
                      helperText={errors.address?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Controller
                  name="pincode"
                  control={control}
                  rules={{
                    required: 'Pincode is required',
                    pattern: {
                      value: /^[1-9][0-9]{5}$/,
                      message: 'Invalid pincode',
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Pincode *"
                      placeholder="560001"
                      error={!!errors.pincode}
                      helperText={errors.pincode?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>

            {/* Budget */}
            <Controller
              name="budget"
              control={control}
              rules={{
                required: 'Budget is required',
                min: { value: 100, message: 'Minimum budget is ₹100' },
                max: { value: 100000, message: 'Maximum budget is ₹1,00,000' },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  type="number"
                  label="Budget *"
                  placeholder="Enter amount"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <RupeeIcon />
                      </InputAdornment>
                    ),
                  }}
                  error={!!errors.budget}
                  helperText={
                    errors.budget?.message ||
                    'Enter your expected budget (₹100 - ₹1,00,000)'
                  }
                  sx={{ mb: 3 }}
                />
              )}
            />

            {/* Urgency */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Urgency *
              </Typography>
              <Controller
                name="urgency"
                control={control}
                render={({ field }) => (
                  <ToggleButtonGroup
                    {...field}
                    exclusive
                    fullWidth
                    onChange={(e, value) => {
                      if (value !== null) field.onChange(value);
                    }}
                  >
                    {urgencyOptions.map((option) => (
                      <ToggleButton
                        key={option.value}
                        value={option.value}
                        sx={{ py: 1.5, flexDirection: 'column', gap: 0.5 }}
                      >
                        {option.icon}
                        <Typography variant="caption">
                          {option.label}
                        </Typography>
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                )}
              />
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Photo Upload */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Job Photos * (Required to Post - Max 5 photos)
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                sx={{ mb: 2 }}
              >
                Upload clear photos of the work area. JPG, PNG, WebP (Max 5MB
                each)
              </Typography>

              <Button
                variant="outlined"
                component="label"
                startIcon={<UploadIcon />}
                disabled={photoFiles.length >= 5}
                fullWidth
                sx={{ mb: 2 }}
              >
                Upload Photos ({photoFiles.length}/5)
                <input
                  type="file"
                  hidden
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  multiple
                  onChange={handlePhotoChange}
                />
              </Button>

              {photoPreviews.length > 0 && (
                <ImageList cols={3} gap={8}>
                  {photoPreviews.map((preview, index) => (
                    <ImageListItem key={index}>
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        loading="lazy"
                        style={{
                          height: 120,
                          objectFit: 'cover',
                          borderRadius: 4,
                        }}
                      />
                      <ImageListItemBar
                        position="top"
                        sx={{ background: 'rgba(0,0,0,0.5)' }}
                        actionIcon={
                          <IconButton
                            sx={{ color: 'white' }}
                            onClick={() => handleRemovePhoto(index)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        }
                        actionPosition="right"
                      />
                    </ImageListItem>
                  ))}
                </ImageList>
              )}

              {/* Photo requirement warning */}
              {photoFiles.length === 0 && (
                <Alert severity="warning" sx={{ mt: 1 }}>
                  ⚠️ Photos are required to publish the job. You can still save
                  as draft without photos.
                </Alert>
              )}

              {photoFiles.length > 0 && (
                <Alert severity="success" sx={{ mt: 1 }}>
                  ✅ {photoFiles.length} photo(s) ready to upload
                </Alert>
              )}
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Action Buttons */}
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Button
                  fullWidth
                  variant="outlined"
                  size="large"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveAsDraft}
                  disabled={loading || uploadingPhotos}
                >
                  Save as Draft
                </Button>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={handlePostJob}
                  startIcon={
                    loading || uploadingPhotos ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      <SendIcon />
                    )
                  }
                  disabled={loading || uploadingPhotos}
                >
                  {uploadingPhotos
                    ? 'Uploading Photos...'
                    : loading
                      ? 'Posting...'
                      : 'Post Job'}
                </Button>
              </Grid>
            </Grid>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mt: 2, display: 'block', textAlign: 'center' }}
            >
              By posting, you agree to our Terms of Service and Privacy Policy
            </Typography>
          </Box>
        </Paper>
      </Container>
    </CustomerLayout>
  );
};

export default PostJobPage;
