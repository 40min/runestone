import React from 'react';
import { Box, Typography } from '@mui/material';
import { MessageCircle } from 'lucide-react';

import { coastal } from "../../theme/coastalStone";

interface ChatEmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
}

export const ChatEmptyState: React.FC<ChatEmptyStateProps> = ({
  title = 'Start a conversation',
  description = 'Ask me anything about Swedish! I\'m here to help you learn vocabulary, understand grammar, or practice conversation.',
  icon,
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        color: coastal.colors.secondary,
      }}
    >
      {icon || <MessageCircle size={64} style={{ marginBottom: '16px', opacity: 0.5 }} />}
      <Typography variant="h6" sx={{ mb: 1, color: coastal.colors.text, fontFamily: coastal.fonts.ui, fontWeight: 600 }}>
        {title}
      </Typography>
      <Typography sx={{ textAlign: 'center', maxWidth: { xs: '90%', md: '400px' } }}>
        {description}
      </Typography>
    </Box>
  );
};
