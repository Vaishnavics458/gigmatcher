import React from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './styles/theme';
import AppRoutes from './routes';
import { AuthProvider } from './context/AuthContext';
import InstallPrompt from './components/onboarding/InstallPrompt/InstallPrompt';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <AppRoutes />
        <InstallPrompt />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
