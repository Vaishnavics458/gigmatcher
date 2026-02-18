import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Radio,
  Stack,
} from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import PersonIcon from '@mui/icons-material/Person';
import { USER_TYPES } from '../../../utils/config';

function RoleSelector({ value, onChange, error }) {
  const roles = [
    {
      type: USER_TYPES.WORKER,
      title: 'I am a Worker',
      description: 'Find jobs and earn income',
      icon: <WorkIcon sx={{ fontSize: 40 }} />,
    },
    {
      type: USER_TYPES.CUSTOMER,
      title: 'I need a Service',
      description: 'Hire skilled workers',
      icon: <PersonIcon sx={{ fontSize: 40 }} />,
    },
  ];

  return (
    <Stack spacing={2}>
      {roles.map((role) => (
        <Card
          key={role.type}
          onClick={() => onChange(role.type)}
          sx={{
            cursor: 'pointer',
            border: 2,
            borderColor: value === role.type ? 'primary.main' : 'transparent',
            '&:hover': {
              borderColor: value === role.type ? 'primary.main' : 'grey.300',
            },
          }}
        >
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Radio checked={value === role.type} />
              <Box sx={{ color: 'primary.main' }}>{role.icon}</Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6">{role.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {role.description}
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      ))}
      {error && (
        <Typography color="error" variant="caption">
          Please select a role
        </Typography>
      )}
    </Stack>
  );
}

export default RoleSelector;
