import React from "react";
import { Autocomplete, TextField, Box, useTheme } from "@mui/material";
import type { SxProps, Theme } from "@mui/material";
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
  const isCoastal = useTheme().coastalStone;
  const defaultSx = {
    "& .MuiOutlinedInput-root": {
      color: "white",
      "& fieldset": { borderColor: "rgba(255, 255, 255, 0.3)" },
      "&:hover fieldset": { borderColor: "rgba(255, 255, 255, 0.5)" },
      "&.Mui-focused fieldset": {
        borderColor: "rgba(255, 255, 255, 0.8)",
      },
    },
    "& .MuiInputLabel-root": { color: "rgba(255, 255, 255, 0.7)" },
    "& .MuiInputLabel-root.Mui-focused": { color: "white" },
    "& .MuiAutocomplete-endAdornment .MuiIconButton-root": {
      color: "rgba(255, 255, 255, 0.7)",
    },
  };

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
          sx={[isCoastal ? coastalFieldStyles : defaultSx, ...(Array.isArray(sx) ? sx : [sx])]}
        />
      )}
      PaperComponent={({ children }) => (
        <Box
          sx={{
            backgroundColor: isCoastal ? coastal.colors.surface : "#0d1534",
            border: isCoastal ? coastalBorder : "1px solid rgba(99, 114, 173, 0.35)",
            color: isCoastal ? coastal.colors.text : "white",
            fontFamily: isCoastal ? coastal.fonts.ui : "inherit",
            "& .MuiAutocomplete-option": {
              "&:hover": {
                backgroundColor: isCoastal ? coastal.colors.hover : "rgba(148, 163, 184, 0.08)",
              },
              ...(isCoastal ? { "&.Mui-focused": { backgroundColor: coastal.colors.hover } } : {}),
              '&[aria-selected="true"]': {
                backgroundColor: isCoastal ? coastal.colors.selected : "rgba(56, 224, 123, 0.12)",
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
