import React, { useRef, useState } from 'react';
import { Box, TextField, Typography } from '@mui/material';

function OTPInput({ length = 6, value, onChange, error, disabled }) {
  const [otp, setOtp] = useState(new Array(length).fill(''));
  const inputRefs = useRef([]);

  const handleChange = (index, e) => {
    const val = e.target.value;

    // Only allow digits
    if (!/^\d*$/.test(val)) return;

    const newOtp = [...otp];

    // If pasting
    if (val.length > 1) {
      const pastedData = val.slice(0, length).split('');
      for (let i = 0; i < length; i++) {
        newOtp[i] = pastedData[i] || '';
      }
      setOtp(newOtp);
      onChange(newOtp.join(''));

      // Focus last filled input
      const lastFilledIndex = pastedData.length - 1;
      inputRefs.current[Math.min(lastFilledIndex, length - 1)]?.focus();
      return;
    }

    // Single digit
    newOtp[index] = val;
    setOtp(newOtp);
    onChange(newOtp.join(''));

    // Auto-focus next input
    if (val && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Move to previous input on backspace if current is empty
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData
      .getData('text')
      .slice(0, length)
      .split('');
    const newOtp = [...otp];

    pastedData.forEach((char, i) => {
      if (/^\d$/.test(char)) {
        newOtp[i] = char;
      }
    });

    setOtp(newOtp);
    onChange(newOtp.join(''));
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
        {otp.map((digit, index) => (
          <TextField
            key={index}
            inputRef={(ref) => (inputRefs.current[index] = ref)}
            value={digit}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            disabled={disabled}
            error={error}
            inputProps={{
              maxLength: 1,
              style: {
                textAlign: 'center',
                fontSize: '1.5rem',
                fontWeight: 'bold',
              },
              inputMode: 'numeric',
              pattern: '[0-9]*',
            }}
            sx={{
              width: '3rem',
              '& input': {
                padding: '12px',
              },
            }}
          />
        ))}
      </Box>
      {error && (
        <Typography
          color="error"
          variant="caption"
          sx={{ mt: 1, display: 'block', textAlign: 'center' }}
        >
          Invalid OTP. Please try again.
        </Typography>
      )}
    </Box>
  );
}

export default OTPInput;
