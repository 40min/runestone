import type { SxProps, Theme } from '@mui/material';
import { Checkbox, FormControlLabel } from '@mui/material';
import React from 'react';
import { coastal } from "../../theme/coastalStone";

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
  const labelColor = coastal.colors.text;
  const checkbox = (
    <Checkbox
      id={id}
      checked={checked}
      indeterminate={indeterminate}
      onChange={(e) => onChange(e.target.checked)}
      sx={{
        color: coastal.colors.controlBorder,
        '&.Mui-checked, &.MuiCheckbox-indeterminate': {
          color: coastal.colors.success,
        },
         '&:hover': { backgroundColor: coastal.colors.hover } ,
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
