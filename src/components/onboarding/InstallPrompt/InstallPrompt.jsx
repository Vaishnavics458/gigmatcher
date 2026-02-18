import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Paper,
  Typography,
  IconButton,
  Slide,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import GetAppIcon from '@mui/icons-material/GetApp';
import IosShareIcon from '@mui/icons-material/IosShare';
import { usePWAInstall } from '../../../hooks/usePWAInstall';

function InstallPrompt() {
  const { canInstall, isIOS, isInstalled, promptInstall } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    // For testing - show immediately if install available
    // In production, add back the delay and dismissal logic

    if (canInstall || isIOS) {
      // Show immediately for testing
      setShow(true);
    }
  }, [canInstall, isIOS]);

  const handleInstall = async () => {
    if (isIOS) {
      // For iOS, we can't trigger install, just show instructions
      setShow(true);
      return;
    }

    const installed = await promptInstall();
    if (installed) {
      setDismissed(true);
      setShow(false);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    setShow(false);
    localStorage.setItem('pwa_install_dismissed', 'true');
    localStorage.setItem('pwa_install_dismissed_date', Date.now().toString());
  };

  // Don't show if:
  // - Already installed
  // - User dismissed
  // - Can't install and not iOS
  if (isInstalled || dismissed || (!canInstall && !isIOS)) {
    return null;
  }

  // iOS instructions
  if (isIOS) {
    return (
      <Slide direction="up" in={show} mountOnEnter unmountOnExit>
        <Paper
          elevation={6}
          sx={{
            position: 'fixed',
            bottom: 20,
            left: 20,
            right: 20,
            p: 3,
            zIndex: 1300,
            maxWidth: 450,
            margin: '0 auto',
            borderRadius: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
            <GetAppIcon color="primary" sx={{ fontSize: 40 }} />
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" gutterBottom fontWeight="600">
                Install GigMatcher
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Tap{' '}
                <IosShareIcon
                  sx={{ fontSize: 18, verticalAlign: 'middle', mx: 0.5 }}
                />
                then scroll down and tap "Add to Home Screen"
              </Typography>
              <Button variant="text" size="small" onClick={handleDismiss}>
                Got it
              </Button>
            </Box>
            <IconButton size="small" onClick={handleDismiss}>
              <CloseIcon />
            </IconButton>
          </Box>
        </Paper>
      </Slide>
    );
  }

  // Android/Desktop prompt
  return (
    <Slide direction="up" in={show} mountOnEnter unmountOnExit>
      <Paper
        elevation={6}
        sx={{
          position: 'fixed',
          bottom: 20,
          left: 20,
          right: 20,
          p: 3,
          zIndex: 1300,
          maxWidth: 450,
          margin: '0 auto',
          borderRadius: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          <GetAppIcon color="primary" sx={{ fontSize: 40 }} />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" gutterBottom fontWeight="600">
              Install GigMatcher
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Install our app for:
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 2, mb: 2 }}>
              <Typography component="li" variant="body2" color="text.secondary">
                Instant access from home screen
              </Typography>
              <Typography component="li" variant="body2" color="text.secondary">
                Offline job browsing
              </Typography>
              <Typography component="li" variant="body2" color="text.secondary">
                Push notifications for new jobs
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="contained"
                size="small"
                onClick={handleInstall}
                startIcon={<GetAppIcon />}
              >
                Install
              </Button>
              <Button variant="text" size="small" onClick={handleDismiss}>
                Not Now
              </Button>
            </Box>
          </Box>
          <IconButton size="small" onClick={handleDismiss}>
            <CloseIcon />
          </IconButton>
        </Box>
      </Paper>
    </Slide>
  );
}

export default InstallPrompt;
