import type { SxProps, Theme } from '@mui/material';
import { Box, CircularProgress, Typography } from '@mui/material';
import React from 'react';

import { coastal } from "../../theme/coastalStone";

interface LoadingSpinnerProps {
  size?: number;
  color?: string;
  message?: string;
  sx?: SxProps<Theme>;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 32,
  color,
  message,
  sx = {},
}) => {
  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 20,
        right: 20,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        zIndex: 9999,
        pointerEvents: 'none',
        ...sx,
      }}
    >
      <CircularProgress size={size} sx={{ color: color ?? coastal.colors.success }} />
      {message && (
        <Typography
          variant="body2"
          sx={{
            color: coastal.colors.text,
            ...coastal.type.meta,
            fontWeight: 500,
            textAlign: 'center',
            textShadow: 'none',
          }}
        >
          {message}
        </Typography>
      )}
    </Box>
  );
};

export default LoadingSpinner;
