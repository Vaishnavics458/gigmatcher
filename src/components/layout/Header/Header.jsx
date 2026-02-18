import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { ROUTES, USER_TYPES } from '../../../utils/config';

function Header() {
  const navigate = useNavigate();
  const { user, userProfile, logout, isAuthenticated } = useAuth();

  const handleLogout = async () => {
    const result = await logout();
    if (result.success) {
      window.location.href = '/';
    }
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography
          variant="h6"
          component="div"
          sx={{ flexGrow: 1, cursor: 'pointer' }}
          onClick={() => {
            if (isAuthenticated && userProfile?.type === USER_TYPES.WORKER) {
              navigate('/worker/dashboard');
            } else {
              navigate(ROUTES.HOME);
            }
          }}
        >
          GigMatcher
        </Typography>

        {isAuthenticated && userProfile?.type === USER_TYPES.WORKER && (
          <Box sx={{ display: 'flex', gap: 2, mr: 2 }}>
            <Button
              color="inherit"
              onClick={() => navigate('/worker/dashboard')}
            >
              Dashboard
            </Button>
            <Button color="inherit" onClick={() => navigate('/worker/jobs')}>
              My Jobs
            </Button>
          </Box>
        )}

        {isAuthenticated && userProfile?.type === USER_TYPES.WORKER && (
          <Box sx={{ display: 'flex', gap: 2, mr: 2 }}>
            <Button
              color="inherit"
              onClick={() => navigate('/worker/dashboard')}
            >
              Dashboard
            </Button>
            <Button color="inherit" onClick={() => navigate('/worker/jobs')}>
              My Jobs
            </Button>
            <Button color="inherit" onClick={() => navigate('/worker/profile')}>
              Profile
            </Button>
          </Box>
        )}

        {isAuthenticated ? (
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Typography variant="body2">
              {userProfile?.name || user?.email || 'User'}
            </Typography>
            <Button color="inherit" onClick={handleLogout}>
              Logout
            </Button>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button color="inherit" onClick={() => navigate(ROUTES.LOGIN)}>
              Login
            </Button>
            <Button color="inherit" onClick={() => navigate(ROUTES.REGISTER)}>
              Register
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}

export default Header;
