import React from 'react';
import { Stack, Button, Typography, TextField } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

function LocationStep({ data, onChange, onNext, onBack }) {
  return (
    <Stack spacing={3}>
      <Typography variant="h6" gutterBottom>
        Your Location
      </Typography>
      <Typography variant="body2" color="text.secondary">
        This helps us match you with nearby jobs
      </Typography>

      <TextField
        fullWidth
        label="Pincode"
        placeholder="e.g., 560001"
        value={data.pincode}
        onChange={(e) => onChange('pincode', e.target.value)}
        required
        inputProps={{ maxLength: 6, pattern: '[0-9]*' }}
      />

      <TextField
        fullWidth
        label="Full Address"
        placeholder="Street, Area, Landmark"
        value={data.address}
        onChange={(e) => onChange('address', e.target.value)}
        multiline
        rows={3}
        helperText="GPS location will be added in next update"
      />

      <Stack direction="row" spacing={2}>
        <Button
          variant="outlined"
          onClick={onBack}
          startIcon={<ArrowBackIcon />}
          fullWidth
        >
          Back
        </Button>
        <Button
          variant="contained"
          onClick={onNext}
          endIcon={<ArrowForwardIcon />}
          fullWidth
          disabled={!data.pincode}
        >
          Continue
        </Button>
      </Stack>
    </Stack>
  );
}

export default LocationStep;
