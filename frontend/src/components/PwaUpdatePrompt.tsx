import { Refresh } from '@mui/icons-material';
import { Box, Button, Typography } from '@mui/material';
import { useCallback, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { coastal, coastalBorder } from '../theme/coastalStone';

/**
 * Registers the generated service worker and offers a user-controlled update
 * prompt. Runestone holds in-progress user input (forms, uploads, recordings,
 * chat drafts), so a new version never reloads the page automatically; the
 * user chooses when to activate it.
 */
const PwaUpdatePrompt = () => {
  const [dismissed, setDismissed] = useState(false);

  const { needRefresh, updateServiceWorker } = useRegisterSW({
    onRegisterError(error) {
      // Registration must stay non-fatal; the web app works without the worker.
      console.error('Service worker registration failed:', error);
    },
  });

  const handleReload = useCallback(() => {
    // Activating the waiting worker requires a page reload; the user has
    // explicitly accepted losing in-progress state by choosing Reload.
    updateServiceWorker(true);
  }, [updateServiceWorker]);

  if (!needRefresh[0] || dismissed) return null;

  return (
    <Box
      role="alertdialog"
      aria-label="Application update available"
      sx={{
        position: 'fixed',
        bottom: { xs: 16, sm: 24 },
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 2100,
        backgroundColor: coastal.colors.infoSurface,
        border: coastalBorder,
        borderRadius: '8px',
        boxShadow: 'none',
        p: 2,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        maxWidth: { xs: '95vw', sm: '80vw', md: '500px' },
        minWidth: { xs: 'calc(100vw - 32px)', sm: '350px' },
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="body2"
          sx={{
            color: coastal.colors.text,
            ...coastal.type.meta,
            fontWeight: 500,
          }}
        >
          A new version of Runestone is ready.
        </Typography>
      </Box>
      <Button
        size="small"
        onClick={() => setDismissed(true)}
        sx={{
          color: coastal.colors.secondary,
          '&:hover': {
            color: coastal.colors.text,
            backgroundColor: coastal.colors.hover,
          },
        }}
      >
        Later
      </Button>
      <Button
        size="small"
        variant="contained"
        startIcon={<Refresh />}
        onClick={handleReload}
        sx={{
          backgroundColor: coastal.colors.primary,
          color: coastal.colors.text,
          fontWeight: 700,
          '&:hover': { backgroundColor: coastal.colors.primaryHover },
        }}
      >
        Reload
      </Button>
    </Box>
  );
};

export default PwaUpdatePrompt;
