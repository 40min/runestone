import type { SxProps, Theme } from '@mui/material';
import { CircularProgress } from '@mui/material';
import React from 'react';
import CustomButton from '../ui/CustomButton';

interface AuthButtonProps {
  loading?: boolean;
  children: React.ReactNode;
  onClick?: (e: React.FormEvent) => void;
  type?: 'submit' | 'button';
  variant?: 'primary' | 'secondary';
  loadingText?: string;
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
}

const AuthButton: React.FC<AuthButtonProps> = ({
  loading = false,
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  loadingText,
  fullWidth = true,
  sx: customSx = {},
}) => {

  return (
    <CustomButton
      type={type}
      onClick={onClick}
      disabled={loading}
      fullWidth={fullWidth}
      variant={variant}
      sx={[{ minHeight: 52, fontSize: 16, fontWeight: 600 }, ...(Array.isArray(customSx) ? customSx : [customSx])]}
    >
      {loading ? (
        <>
          <CircularProgress size={18} sx={{ mr: 1, color: "inherit" }} />
          {loadingText || 'Loading...'}
        </>
      ) : children}
    </CustomButton>
  );

};

export default AuthButton;
