import React from 'react';
import { Stack, TextField, Button, Typography, Box } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

function BasicInfoStep({ data, onChange, onNext }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onNext();
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack spacing={3}>
        <Typography variant="h6" gutterBottom>
          Basic Information
        </Typography>

        <TextField
          fullWidth
          label="Full Name"
          value={data.name}
          onChange={(e) => onChange('name', e.target.value)}
          required
          helperText="As per official documents"
        />

        <TextField
          fullWidth
          label="Phone Number"
          value={data.phone}
          onChange={(e) => onChange('phone', e.target.value)}
          helperText="Verified during signup"
          placeholder="Enter phone number"
        />

        <TextField
          fullWidth
          label="Email Address"
          type="email"
          value={data.email}
          onChange={(e) => onChange('email', e.target.value)}
          helperText="Optional - for important notifications"
        />

        <Box>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Years of Experience
          </Typography>
          <TextField
            fullWidth
            select
            SelectProps={{ native: true }}
            value={data.experience}
            onChange={(e) => onChange('experience', e.target.value)}
            required
          >
            <option value="">Select experience</option>
            <option value="0-1">Less than 1 year</option>
            <option value="1-3">1-3 years</option>
            <option value="3-5">3-5 years</option>
            <option value="5-10">5-10 years</option>
            <option value="10+">10+ years</option>
          </TextField>
        </Box>

        <Button
          type="submit"
          variant="contained"
          size="large"
          endIcon={<ArrowForwardIcon />}
          disabled={!data.name || !data.experience}
        >
          Continue
        </Button>
      </Stack>
    </form>
  );
}

export default BasicInfoStep;
