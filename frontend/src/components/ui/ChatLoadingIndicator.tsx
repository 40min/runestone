import React from 'react';
import { Box, Typography } from '@mui/material';

import { coastal, coastalBorder } from "../../theme/coastalStone";

interface ChatLoadingIndicatorProps {
  message?: string;
}

export const ChatLoadingIndicator: React.FC<ChatLoadingIndicatorProps> = ({
  message = 'Teacher is typing...',
}) => {
  return (
    <Box
      data-testid="loading-indicator"
      role="status"
      aria-live="polite"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1.25,
        mb: 2,
        px: 1.5,
        py: 0.75,
        borderRadius: 2,
        border: coastalBorder,
        backgroundColor: coastal.colors.surface,
        '@keyframes thinkingPulse': {
          '0%, 60%, 100%': { opacity: 0.35, transform: 'translateY(0)' },
          '30%': { opacity: 1, transform: 'translateY(-3px)' },
        },
      }}
    >
      <Box aria-hidden="true" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {[0, 1, 2].map((index) => (
          <Box
            key={index}
            sx={{
              width: 5,
              height: 5,
              borderRadius: '50%',
              backgroundColor: coastal.colors.focus,
              animation: 'thinkingPulse 1.2s ease-in-out infinite',
              animationDelay: `${index * 0.16}s`,
              '@media (prefers-reduced-motion: reduce)': {
                animation: 'none',
                opacity: 0.8,
              },
            }}
          />
        ))}
      </Box>
      <Typography sx={{ color: coastal.colors.secondary, fontSize: '0.83rem' }}>
        {message}
      </Typography>
    </Box>
  );
};
