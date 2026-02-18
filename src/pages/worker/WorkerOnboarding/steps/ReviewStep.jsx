import React from 'react';
import {
  Stack,
  Button,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

function ReviewStep({ data, onBack, onSubmit, loading }) {
  return (
    <Stack spacing={3}>
      <Typography variant="h6" gutterBottom>
        Review Your Profile
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Please review your information before submitting
      </Typography>

      <Card variant="outlined">
        <CardContent>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Basic Information
          </Typography>
          <Typography variant="body1">
            <strong>Name:</strong> {data.name}
          </Typography>
          <Typography variant="body1">
            <strong>Phone:</strong> {data.phone}
          </Typography>
          {data.email && (
            <Typography variant="body1">
              <strong>Email:</strong> {data.email}
            </Typography>
          )}
          <Typography variant="body1">
            <strong>Experience:</strong> {data.experience} years
          </Typography>
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Skills ({data.skills.length})
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
            {data.skills.map((skill) => (
              <Chip key={skill} label={skill} color="primary" size="small" />
            ))}
          </Box>
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Location
          </Typography>
          <Typography variant="body1">
            <strong>Pincode:</strong> {data.pincode}
          </Typography>
          {data.address && (
            <Typography variant="body1">
              <strong>Address:</strong> {data.address}
            </Typography>
          )}
        </CardContent>
      </Card>

      <Stack direction="row" spacing={2}>
        <Button
          variant="outlined"
          onClick={onBack}
          startIcon={<ArrowBackIcon />}
          fullWidth
          disabled={loading}
        >
          Back
        </Button>
        <Button
          variant="contained"
          onClick={onSubmit}
          startIcon={
            loading ? <CircularProgress size={20} /> : <CheckCircleIcon />
          }
          fullWidth
          disabled={loading}
        >
          {loading ? 'Creating Profile...' : 'Complete Registration'}
        </Button>
      </Stack>
    </Stack>
  );
}

export default ReviewStep;
