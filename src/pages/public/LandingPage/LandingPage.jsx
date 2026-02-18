import React from 'react';
import { Box, Container, Typography, Button, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../utils/config';
import Header from '../../../components/layout/Header/Header';

function LandingPage() {
  const navigate = useNavigate();

  return (
    <>
      <Header />
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #4A90E2 0%, #50C878 100%)',
        }}
      >
        <Container maxWidth="md">
          <Stack spacing={4} alignItems="center" textAlign="center">
            <Typography variant="h1" color="white" fontWeight="bold">
              GigMatcher
            </Typography>

            <Typography variant="h5" color="white" sx={{ opacity: 0.9 }}>
              Connect skilled workers with customers instantly
            </Typography>

            <Typography variant="body1" color="white" sx={{ opacity: 0.8 }}>
              AI-powered matching • Tool inventory intelligence • Demand
              prediction
            </Typography>

            <Stack direction="row" spacing={2} sx={{ mt: 4 }}>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate(ROUTES.REGISTER)}
                sx={{
                  bgcolor: 'white',
                  color: 'primary.main',
                  '&:hover': { bgcolor: 'grey.100' },
                }}
              >
                Get Started
              </Button>

              <Button
                variant="outlined"
                size="large"
                onClick={() => navigate(ROUTES.LOGIN)}
                sx={{
                  borderColor: 'white',
                  color: 'white',
                  '&:hover': {
                    borderColor: 'white',
                    bgcolor: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                Login
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Box>
    </>
  );
}

export default LandingPage;
