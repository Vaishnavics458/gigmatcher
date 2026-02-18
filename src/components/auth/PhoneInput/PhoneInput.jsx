import React from 'react';
import { TextField, InputAdornment, Box } from '@mui/material';
import PhoneIcon from '@mui/icons-material/Phone';

function PhoneInput({
  value,
  onChange,
  error,
  helperText,
  disabled,
  ...props
}) {
  const handleChange = (e) => {
    // Only allow digits, max 10
    const cleaned = e.target.value.replace(/\D/g, '').slice(0, 10);
    onChange(cleaned);
  };

  return (
    <TextField
      fullWidth
      type="tel"
      label="Phone Number"
      value={value}
      onChange={handleChange}
      error={error}
      helperText={helperText || 'Enter 10-digit mobile number'}
      disabled={disabled}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <PhoneIcon color="action" />
            <Box component="span" sx={{ ml: 1, color: 'text.secondary' }}>
              +91
            </Box>
          </InputAdornment>
        ),
      }}
      inputProps={{
        maxLength: 10,
        inputMode: 'numeric',
        pattern: '[0-9]*',
      }}
      {...props}
    />
  );
}

export default PhoneInput;
