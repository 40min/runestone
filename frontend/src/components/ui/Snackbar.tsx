import { CheckCircle, Close, Error, Info, Warning } from '@mui/icons-material';
import { Box, IconButton, Slide, Typography } from '@mui/material';
import React, { useCallback, useEffect, useState } from 'react';

import { coastal, coastalBorder } from "../../theme/coastalStone";

interface SnackbarProps {
  message: string;
  severity?: 'success' | 'error' | 'warning' | 'info';
  autoHideDuration?: number;
  onClose?: () => void;
  open: boolean;
}

const Snackbar: React.FC<SnackbarProps> = ({
  message,
  severity = 'info',
  autoHideDuration = 6000,
  onClose,
  open,
}) => {
  const semanticColor = coastal.colors[severity];
  const semanticSurface = coastal.colors[`${severity}Surface`];
  const [visible, setVisible] = useState(false);

  const handleClose = useCallback(() => {
    setVisible(false);
    setTimeout(() => {
      onClose?.();
    }, 300); // Allow time for slide animation
  }, [onClose]);

  useEffect(() => {
    setVisible(open);
    if (open && autoHideDuration > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, autoHideDuration);
      return () => clearTimeout(timer);
    }
  }, [open, autoHideDuration, handleClose]);

  const getIcon = () => {
    switch (severity) {
      case 'success':
        return <CheckCircle sx={{ color: semanticColor }} />;
      case 'error':
        return <Error sx={{ color: semanticColor }} />;
      case 'warning':
        return <Warning sx={{ color: semanticColor }} />;
      case 'info':
      default:
        return <Info sx={{ color: semanticColor }} />;
    }
  };

  if (!visible) return null;

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: { xs: 16, sm: 24 },
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 2000,
        maxWidth: { xs: '95vw', sm: '80vw', md: '500px' },
        minWidth: { xs: 'calc(100vw - 32px)', sm: '350px' },
      }}
    >
      <Slide direction="up" in={visible} mountOnEnter unmountOnExit>
        <Box
          sx={{
            backgroundColor: semanticSurface,
            border: coastalBorder,
            borderRadius: '8px',
            boxShadow: 'none',
            p: 2,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 2,
            wordWrap: 'break-word',
            overflowWrap: 'break-word',
            transition: 'all 0.3s ease-in-out',
          }}
        >
          {getIcon()}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="body2"
              sx={{
                color: coastal.colors.text,
                ...coastal.type.meta,
                fontWeight: 500,
              }}
            >
              {message}
            </Typography>
          </Box>
          <IconButton
            size="small"
            aria-label="Dismiss notification"
            onClick={handleClose}
            sx={{
              color: coastal.colors.secondary,
              '&:hover': {
                color: coastal.colors.text,
                backgroundColor: coastal.colors.hover,
              },
            }}
          >
            <Close fontSize="small" />
          </IconButton>
        </Box>
      </Slide>
    </Box>
  );
};

export default Snackbar;
