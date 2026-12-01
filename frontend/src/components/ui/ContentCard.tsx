import type { SxProps, Theme } from '@mui/material';
import { Box } from '@mui/material';
import type { ResponsiveStyleValue } from '@mui/system';
import React from 'react';
import { coastal } from '../../theme/coastalStone';

interface ContentCardProps {
  children: React.ReactNode;
  padding?: ResponsiveStyleValue<number | string>;
  backgroundColor?: string;
  borderRadius?: string;
  sx?: SxProps<Theme>;
}

const ContentCard: React.FC<ContentCardProps> = ({
  children,
  padding = { xs: 2, md: 4 },
  backgroundColor = coastal.colors.surface,
  borderRadius = coastal.radius.panel,
  sx = {},
}) => {
  const mergedSx: SxProps<Theme> = [
    {
      p: padding,
      backgroundColor,
      borderRadius,
    },
    ...(Array.isArray(sx) ? sx : [sx]),
  ];

  return (
    <Box sx={mergedSx}>
      {children}
    </Box>
  );
};

export default ContentCard;
