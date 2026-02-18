import React from 'react';
import { Stack, Button, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

function ToolsStep({ onNext, onBack }) {
  return (
    <Stack spacing={3}>
      <Typography variant="h6" gutterBottom>
        Tools & Materials (Coming Soon)
      </Typography>
      <Typography variant="body2" color="text.secondary">
        This step will let you specify which tools and materials you own. For
        now, you can skip this step.
      </Typography>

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
        >
          Skip for Now
        </Button>
      </Stack>
    </Stack>
  );
}

export default ToolsStep;
