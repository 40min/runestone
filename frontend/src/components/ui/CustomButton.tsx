import type { SxProps, Theme } from '@mui/material';
import { Button } from '@mui/material';
import React from 'react';

import { coastal } from '../../theme/coastalStone';

interface CustomButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'tab' | 'save';
  size?: 'small' | 'medium' | 'large';
  children: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
  active?: boolean; // For tab variant
}

const CustomButton = ({
  variant = 'primary',
  size = 'medium',
  children,
  onClick,
  disabled = false,
  startIcon,
  endIcon,
  fullWidth = false,
  sx,
  active = false,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  color: _, // Omit from props spread to avoid MUI conflict
  ...props
}: CustomButtonProps) => {
  const getMuiVariant = (): 'contained' | 'outlined' | 'text' => {
    if (variant === 'tab' || variant === 'secondary') return 'text';
    return 'contained';
  };

  return (
    <Button
      component="button"
      variant={getMuiVariant()}
      color="primary"
      onClick={onClick}
      disabled={disabled}
      startIcon={startIcon}
      endIcon={endIcon}
      fullWidth={fullWidth}
      sx={[
        {
          ...coastal.type.action,
          minHeight: coastal.layout.actionHeight,
          px: size === 'small' ? 2 : size === 'large' ? 4 : 3,
          py: size === 'small' ? 1 : size === 'large' ? 2 : 1.5,
          fontWeight: variant === 'save' ? 700 : 500,
          textTransform: 'none',
          fontFamily: coastal.fonts.ui,
          borderRadius: coastal.radius.control,
          color: coastal.colors.text,
          backgroundColor: variant === 'primary' || variant === 'save' ? coastal.colors.primary : 'transparent',
          ...(variant === 'tab' ? {
            borderRadius: 0,
            borderBottom: active ? `2px solid ${coastal.colors.focus}` : '2px solid transparent',
            color: active ? coastal.colors.text : coastal.colors.secondary,
            backgroundColor: active ? coastal.colors.hover : 'transparent',
          } : {}),
          boxShadow: 'none',
          transition: 'background-color 160ms ease',
          '&:hover': {
            color: coastal.colors.text,
            backgroundColor: variant === 'primary' || variant === 'save' ? coastal.colors.primaryHover : coastal.colors.hover,
            opacity: 1, transform: 'none', boxShadow: 'none',
          },
          '&:active': { backgroundColor: variant === 'primary' || variant === 'save' ? coastal.colors.primaryPressed : coastal.colors.secondaryActionPressed, transform: 'none' },
          '&.Mui-disabled': { color: coastal.colors.disabled, backgroundColor: coastal.colors.disabledSurface },
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
      {...props}
    >
      {children}
    </Button>
  );
};

export default CustomButton;
