import type { SxProps, Theme } from "@mui/material";
import { IconButton, InputAdornment, TextField } from "@mui/material";
import { Eye, EyeOff } from "lucide-react";
import React, { useState } from "react";
import { coastal, coastalFieldStyles } from "../../theme/coastalStone";

interface AuthTextFieldProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  autoComplete?: string;
  autoFocus?: boolean;
  error?: boolean;
  helperText?: string;
  /** Optional leading icon rendered inside the input. */
  startIcon?: React.ReactNode;
  /** Placeholder text shown inside the input when empty. */
  placeholder?: string;
  /** Optional presentation overrides for pages with a different visual system. */
  sx?: SxProps<Theme>;
}

const AuthTextField: React.FC<AuthTextFieldProps> = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  required = false,
  autoComplete,
  autoFocus = false,
  error = false,
  helperText,
  startIcon,
  placeholder,
  sx = {},
}) => {
  const isPassword = type === "password";
  const [showPassword, setShowPassword] = useState(false);

  const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;


  return (
    <TextField
      label={label}
      name={name}
      type={resolvedType}
      value={value}
      onChange={onChange}
      required={required}
      fullWidth
      autoComplete={autoComplete}
      autoFocus={autoFocus}
      placeholder={placeholder}
      error={error}
      helperText={helperText}
      slotProps={{
        input: {
          startAdornment: startIcon ? (
            <InputAdornment position="start" sx={{ color: coastal.colors.secondary, mr: 0.5 }}>
              {startIcon}
            </InputAdornment>
          ) : undefined,
          endAdornment: isPassword ? (
            <InputAdornment position="end">
              <IconButton
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((v) => !v)}
                edge="end"
                size="small"
                sx={{ color: coastal.colors.secondary, minWidth: 44, minHeight: 44, "&:hover": { color: coastal.colors.text } }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </IconButton>
            </InputAdornment>
          ) : undefined,
        },
      }}
      sx={[coastalFieldStyles, ...(Array.isArray(sx) ? sx : [sx])]}
    />
  );
};

export default AuthTextField;
