import React from 'react';
import { Checkbox, FormControlLabel, useTheme } from '@mui/material';
import { coastal } from "../../theme/coastalStone";
import type { SxProps, Theme } from '@mui/material';

interface StyledCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  indeterminate?: boolean;
  sx?: SxProps<Theme>;
  id?: string;
}

const StyledCheckbox: React.FC<StyledCheckboxProps> = ({
  checked,
  onChange,
  label,
  indeterminate = false,
  sx = {},
  id,
}) => {
  const theme = useTheme();
  const labelColor = theme.coastalStone ? coastal.colors.text : 'white';
  const checkbox = (
    <Checkbox
      id={id}
      checked={checked}
      indeterminate={indeterminate}
      onChange={(e) => onChange(e.target.checked)}
      sx={{
        color: theme.coastalStone ? coastal.colors.controlBorder : '#9ca3af',
        '&.Mui-checked, &.MuiCheckbox-indeterminate': {
          color: theme.coastalStone ? coastal.colors.success : 'var(--primary-color)',
        },
        ...(theme.coastalStone ? { '&:hover': { backgroundColor: coastal.colors.hover } } : {}),
        ...sx,
      }}
    />
  );

  if (label) {
    return (
      <FormControlLabel
        control={checkbox}
        label={label}
        sx={{
          color: labelColor,
          '& .MuiFormControlLabel-label': {
            color: labelColor,
          },
        }}
      />
    );
  }

  return checkbox;
};

export default StyledCheckbox;
