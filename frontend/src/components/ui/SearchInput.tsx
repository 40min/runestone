import ClearIcon from '@mui/icons-material/Clear';
import type { SxProps, Theme } from '@mui/material';
import { Box, IconButton, InputAdornment, TextField } from '@mui/material';
import React from 'react';
import CustomButton from './CustomButton';

import { coastal, coastalFieldStyles } from "../../theme/coastalStone";

interface SearchInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
  inputSx?: SxProps<Theme>;
  onSearch?: () => void;
  onClear?: () => void;
  clearLabel?: string;
  ariaLabel?: string;
}

const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = "Search...",
  fullWidth = true,
  sx = {},
  inputSx = {},
  onSearch,
  onClear,
  clearLabel = "Clear search",
  ariaLabel,
}) => {
  const showClearButton = Boolean(onClear && value);
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && onSearch) {
      event.preventDefault();
      onSearch();
    }
  };

  return (
    <Box sx={{ mb: 4, maxWidth: 400, display: 'flex', alignItems: 'center', ...sx }}>
      <TextField
        fullWidth={fullWidth}
        variant="outlined"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        slotProps={{
          htmlInput: {
            "aria-label": ariaLabel,
          },
          input: {
            endAdornment: showClearButton ? (
              <InputAdornment position="end">
                <IconButton
                  aria-label={clearLabel}
                  edge="end"
                  onClick={onClear}
                  size="small"
                  sx={{ color: coastal.colors.secondary }}
                >
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : undefined,
          },
        }}
        sx={[coastalFieldStyles, ...(Array.isArray(inputSx) ? inputSx : [inputSx])]}
      />
      {onSearch && (
        <CustomButton variant="primary" onClick={onSearch} sx={{ ml: 1 }}>
          Search
        </CustomButton>
      )}
    </Box>
  );
};

export default SearchInput;
