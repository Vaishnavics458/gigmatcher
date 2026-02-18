import React from 'react';
import { Box, AppBar, Toolbar, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';

function CustomerLayout({ children }) {
  const navigate = useNavigate();
  const { userProfile, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    window.location.href = '/';
  };

  return (
    <Box>
      <AppBar position="static">
        <Toolbar>
          <Typography
            variant="h6"
            sx={{ flexGrow: 1, cursor: 'pointer' }}
            onClick={() => navigate('/customer/dashboard')}
          >
            GigMatcher
          </Typography>

          <Box sx={{ display: 'flex', gap: 2, mr: 2 }}>
            <Button
              color="inherit"
              onClick={() => navigate('/customer/dashboard')}
            >
              Dashboard
            </Button>
            <Button
              color="inherit"
              onClick={() => navigate('/customer/post-job')}
            >
              Post Job
            </Button>
          </Box>

          <Typography variant="body2" sx={{ mr: 2 }}>
            {userProfile?.name || 'Customer'}
          </Typography>
          <Button color="inherit" onClick={handleLogout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>
      {children}
    </Box>
  );
}

export default CustomerLayout;
