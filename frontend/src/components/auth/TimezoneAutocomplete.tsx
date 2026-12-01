import type { SxProps, Theme } from "@mui/material";
import { Autocomplete, Box, TextField } from "@mui/material";
import React, { useMemo } from "react";
import { coastal, coastalBorder, coastalFieldStyles } from "../../theme/coastalStone";

interface TimezoneAutocompleteProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
  helperText?: string;
  sx?: SxProps<Theme>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const isValidTimezone = (value: string): boolean => {
  const trimmed = value.trim();
  if (trimmed === "UTC") {
    return true;
  }
  if (!trimmed.includes("/")) {
    return false;
  }

  try {
    new Intl.DateTimeFormat("en-US", { timeZone: trimmed }).format();
    return true;
  } catch {
    return false;
  }
};

// eslint-disable-next-line react-refresh/only-export-components
export const getTimezoneOptions = (
  savedTimezone: string,
  detectedTimezone?: string
): string[] => {
  const options = new Set<string>(["UTC"]);
  const supportedValuesOf = Intl.supportedValuesOf;
  if (typeof supportedValuesOf === "function") {
    try {
      for (const timezone of supportedValuesOf("timeZone")) {
        if (isValidTimezone(timezone)) {
          options.add(timezone);
        }
      }
    } catch {
      // Keep the small UTC/saved/detected fallback if the browser API is unavailable.
    }
  }

  for (const timezone of [savedTimezone, detectedTimezone ?? ""]) {
    if (isValidTimezone(timezone)) {
      options.add(timezone.trim());
    }
  }

  return Array.from(options).sort((left, right) => {
    if (left === "UTC") return -1;
    if (right === "UTC") return 1;
    return left.localeCompare(right);
  });
};

const detectTimezone = (): string | undefined => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
};

const TimezoneAutocomplete: React.FC<TimezoneAutocompleteProps> = ({
  label,
  value,
  onChange,
  error = false,
  helperText,
  sx = {},
}) => {
  const detectedTimezone = useMemo(detectTimezone, []);
  const options = useMemo(
    () => getTimezoneOptions(value, detectedTimezone),
    [value, detectedTimezone]
  );
  const selectedValue = options.includes(value) ? value : options[0] ?? "UTC";


  return (
    <Autocomplete
      options={options}
      value={selectedValue}
      disableClearable
      autoHighlight
      onChange={(_event, newValue) => {
        if (typeof newValue === "string") {
          onChange(newValue);
        }
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          name="timezone"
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

export default TimezoneAutocomplete;
