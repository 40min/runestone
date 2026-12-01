import type { SxProps, Theme } from "@mui/material";
import { Autocomplete, Box, TextField } from "@mui/material";
import React from "react";
import { LANGUAGES } from "../../constants";
import { coastal, coastalBorder, coastalFieldStyles } from "../../theme/coastalStone";

interface LanguageAutocompleteProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
  helperText?: string;
  sx?: SxProps<Theme>;
}

const LanguageAutocomplete: React.FC<LanguageAutocompleteProps> = ({
  label,
  value,
  onChange,
  error = false,
  helperText,
  sx = {},
}) => {

  return (
    <Autocomplete
      options={LANGUAGES}
      value={value || null}
      onInputChange={(_event, newInputValue) => {
        onChange(newInputValue || "");
      }}
      freeSolo
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          error={error}
          helperText={helperText}
          fullWidth
          sx={[coastalFieldStyles, ...(Array.isArray(sx) ? sx : [sx])]}
        />
      )}
      PaperComponent={({ children }) => (
        <Box
          sx={{
            backgroundColor: coastal.colors.surface,
            border: coastalBorder,
            color: coastal.colors.text,
            fontFamily: coastal.fonts.ui,
            "& .MuiAutocomplete-option": {
              "&:hover": {
                backgroundColor: coastal.colors.hover,
              },
               "&.Mui-focused": { backgroundColor: coastal.colors.hover } ,
              '&[aria-selected="true"]': {
                backgroundColor: coastal.colors.selected,
              },
            },
          }}
        >
          {children}
        </Box>
      )}
    />
  );
};

export default LanguageAutocomplete;
