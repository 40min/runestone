import { Box, CircularProgress, keyframes } from '@mui/material';
import { Mic, Square } from 'lucide-react';
import React from 'react';
import { coastal } from '../../theme/coastalStone';
import CustomButton from './CustomButton';

interface VoiceRecordButtonProps {
  isRecording: boolean;
  isProcessing: boolean;
  duration: number;
  onStartRecording: () => void;
  onStopRecording: () => void;
  disabled?: boolean;
}

const pulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 color-mix(in srgb, ${coastal.colors.error} 70%, transparent);
  }
  70% {
    box-shadow: 0 0 0 10px transparent;
  }
  100% {
    box-shadow: 0 0 0 0 transparent;
  }
`;

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const VoiceRecordButton: React.FC<VoiceRecordButtonProps> = ({
  isRecording,
  isProcessing,
  duration,
  onStartRecording,
  onStopRecording,
  disabled = false,
}) => {
  const handleClick = () => {
    if (isRecording) {
      onStopRecording();
    } else {
      onStartRecording();
    }
  };

  if (isProcessing) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: '40px',
          height: '40px',
        }}
      >
        <CircularProgress size={20} sx={{ color: coastal.colors.success }} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 0.5,
        minWidth: '40px'
      }}
    >
      <CustomButton
        onClick={handleClick}
        disabled={disabled || isProcessing}
        variant="secondary"
        sx={{
          minWidth: '40px',
          height: '40px',
          width: '40px',
          borderRadius: '8px',
          backgroundColor: isRecording ? coastal.colors.error : coastal.colors.secondaryAction,
          color: isRecording ? coastal.colors.surface : coastal.colors.secondary,
          p: 0,
          ...(isRecording && {
            animation: `${pulse} 2s infinite`,
            '&:hover': {
              backgroundColor: coastal.colors.error,
              color: coastal.colors.surface,
            },
            '&:active': { backgroundColor: coastal.colors.error, color: coastal.colors.surface },
          }),
          ...(!isRecording && {
            '&:hover': {
              backgroundColor: coastal.colors.secondaryActionHover,
              color: coastal.colors.text,
            },
          }),
        }}
        size="small"
      >
        {isRecording ? <Square size={16} /> : <Mic size={18} />}
      </CustomButton>
      {isRecording && (
        <Box
          sx={{
            color: coastal.colors.error,
            fontSize: '0.7rem',
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          {formatDuration(duration)}
        </Box>
      )}
    </Box>
  );
};

export default VoiceRecordButton;
