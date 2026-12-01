import type { SxProps, Theme } from '@mui/material';
import { Alert, Box, Typography } from '@mui/material';
import { AlertTriangle } from 'lucide-react';
import React from 'react';

import { coastal, coastalBorder } from "../../theme/coastalStone";

interface ErrorAlertProps {
  message: string;
  title?: string;
  severity?: 'error' | 'warning' | 'info';
  sx?: SxProps<Theme>;
}

const ErrorAlert: React.FC<ErrorAlertProps> = ({
  message,
  title = 'Error',
  severity = 'error',
  sx = {},
}) => {
  if (severity === 'error') {
    // Custom error display for consistency with existing design
    return (
      <Box sx={{ maxWidth: '64rem', mx: 'auto', mt: 8, ...sx }}>
        <Box
          sx={{
            backgroundColor: coastal.colors.errorSurface,
            border: coastalBorder,
            borderRadius: coastal.radius.panel,
            p: 6,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
            <Box sx={{ flexShrink: 0 }}>
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  backgroundColor: coastal.colors.error,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <AlertTriangle size={20} style={{ color: coastal.colors.error }} />
              </Box>
            </Box>
            <Box sx={{ ml: 4 }}>
              <Typography
                variant="body1"
                sx={{
                  fontSize: '1.125rem',
                  fontWeight: 600,
                  color: coastal.colors.error,
                  mb: 1,
                }}
              >
                {title}
              </Typography>
              <Box sx={{ color: coastal.colors.error }}>
                <Typography>{message}</Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    );
  }

  // Use MUI Alert for other severities
  return (
    <Box sx={{ maxWidth: '64rem', mx: 'auto', mt: 8, ...sx }}>
      <Alert severity={severity}>
        {message}
      </Alert>
    </Box>
  );
};

export default ErrorAlert;
