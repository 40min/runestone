import React, { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { Box, ThemeProvider, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material";
import { useAuth } from "../../context/AuthContext";
import { useAuthActions } from "../../hooks/useAuth";
import { ErrorAlert } from "../ui";
import AuthButton from "./AuthButton";
import AuthTextField from "./AuthTextField";
import LanguageAutocomplete from "./LanguageAutocomplete";
import TimezoneAutocomplete, { isValidTimezone } from "./TimezoneAutocomplete";
import { coastal, coastalBorder, coastalTheme } from "../../theme/coastalStone";

const profileFontFamily = coastal.fonts.ui;

const profileFieldSx: SxProps<Theme> = {
  "& .MuiFormHelperText-root": {
    color: coastal.colors.secondary,
  },
  "& .MuiInputLabel-root.Mui-error, & .MuiFormHelperText-root.Mui-error": {
    color: coastal.colors.error,
  },
  "& .MuiOutlinedInput-root.Mui-error fieldset": { borderColor: coastal.colors.error },
};

const Profile: React.FC = () => {
  const { userData } = useAuth();
  const { updateProfile, refreshUserData, loading } = useAuthActions();
  const [formData, setFormData] = useState<{
    name: string;
    surname: string;
    telegram_username: string;
    mother_tongue: string;
    timezone: string;
    password: string;
    confirmPassword: string;
    email: string;
  }>({
    name: "",
    surname: "",
    telegram_username: "",
    mother_tongue: "",
    timezone: "UTC",
    password: "",
    confirmPassword: "",
    email: "",
  });
  const [successMessage, setSuccessMessage] = useState("");
  const [error, setError] = useState("");

  // Refresh user data on mount and whenever the auth token re-synchronizes.
  useEffect(() => {
    refreshUserData();
  }, [refreshUserData]);

  useEffect(() => {
    if (userData) {
      setFormData({
        name: userData.name || "",
        surname: userData.surname || "",
        telegram_username: userData.telegram_username || "",
        mother_tongue: userData.mother_tongue || "",
        timezone:
          userData.timezone && isValidTimezone(userData.timezone)
            ? userData.timezone
            : "UTC",
        password: "",
        confirmPassword: "",
        email: userData.email || "",
      });
    }
  }, [userData]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!userData) {
      setError("User data not available");
      return;
    }

    if (formData.password && formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password && formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    try {
      const updateData: Record<string, string | null> = {
        name: formData.name || null,
        surname: formData.surname || null,
        telegram_username: formData.telegram_username || null,
        mother_tongue: formData.mother_tongue || null,
        timezone: formData.timezone,
      };

      if (formData.password) {
        updateData.password = formData.password;
      }

      if (formData.email && formData.email !== userData.email) {
        updateData.email = formData.email;
      }

      await updateProfile(updateData);
      setSuccessMessage("Profile updated successfully!");
      setFormData((prev) => ({
        ...prev,
        password: "",
        confirmPassword: "",
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    }
  };

  if (!userData) {
    return null;
  }

  return (
    <ThemeProvider theme={coastalTheme}>
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2.25,
          maxWidth: 720,
          mx: "auto",
          py: { xs: 2, sm: 4 },
          px: { xs: 2, sm: 3 },
          backgroundColor: coastal.colors.surface,
          border: coastalBorder,
          borderRadius: coastal.radius.panel,
          boxShadow: "none",
          fontFamily: profileFontFamily,
        }}
      >
        <Typography
          component="h1"
          sx={{
            color: coastal.colors.text,
            fontFamily: coastal.fonts.heading,
            fontSize: { xs: "2.5rem", sm: "3.25rem" },
            fontWeight: 700,
            letterSpacing: "-0.055em",
            lineHeight: 1,
            textAlign: "center",
            mb: 0.5,
          }}
        >
          Profile
        </Typography>

        <Box
          sx={{
            color: coastal.colors.secondary,
            textAlign: "center",
            mb: 1,
            fontFamily: profileFontFamily,
          }}
        >
          <Typography
            variant="body1"
            sx={{ color: "inherit", fontFamily: "inherit" }}
          >
            <Box component="strong" sx={{ color: coastal.colors.success }}>
              Pages Recognised:
            </Box>{" "}
            {userData.pages_recognised_count || 0}
          </Typography>
        </Box>

        <AuthTextField
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={(e) => handleChange("email", e.target.value)}
          sx={profileFieldSx}
        />

        {error && <ErrorAlert message={error} />}

        {successMessage && (
          <Box
            sx={{
              p: 2,
              backgroundColor: coastal.colors.successSurface,
              border: coastalBorder,
              borderRadius: 1,
              color: coastal.colors.success,
              fontFamily: profileFontFamily,
            }}
          >
            {successMessage}
          </Box>
        )}

        <AuthTextField
          label="Name"
          name="name"
          value={formData.name}
          onChange={(e) => handleChange("name", e.target.value)}
          sx={profileFieldSx}
        />

        <AuthTextField
          label="Surname"
          name="surname"
          value={formData.surname}
          onChange={(e) => handleChange("surname", e.target.value)}
          sx={profileFieldSx}
        />

        <AuthTextField
          label="Telegram Username"
          name="telegram_username"
          value={formData.telegram_username}
          onChange={(e) => handleChange("telegram_username", e.target.value)}
          helperText="Use your Telegram @username so RuneRecall can link /start to your account."
          sx={profileFieldSx}
        />

        <LanguageAutocomplete
          label="Preferred Language (Mother Tongue)"
          value={formData.mother_tongue || ""}
          onChange={(value) => handleChange("mother_tongue", value)}
          sx={profileFieldSx}
        />

        <TimezoneAutocomplete
          label="Timezone"
          value={formData.timezone}
          onChange={(value) => handleChange("timezone", value)}
          helperText="Search and select a valid IANA timezone. The browser suggestion is not saved until you choose it."
          sx={profileFieldSx}
        />

        <AuthTextField
          label="New Password (optional)"
          name="password"
          type="password"
          value={formData.password}
          onChange={(e) => handleChange("password", e.target.value)}
          autoComplete="new-password"
          sx={profileFieldSx}
        />

        <AuthTextField
          label="Confirm New Password"
          name="confirmPassword"
          type="password"
          value={formData.confirmPassword}
          onChange={(e) => handleChange("confirmPassword", e.target.value)}
          autoComplete="new-password"
          sx={profileFieldSx}
        />

        <AuthButton
          type="submit"
          loading={loading}
          loadingText="Updating..."
          sx={{
            fontFamily: profileFontFamily,
            borderRadius: coastal.radius.control,
            backgroundColor: coastal.colors.oliveAction,
            "&:hover": { backgroundColor: coastal.colors.oliveActionHover },
            "&:active": { backgroundColor: coastal.colors.oliveActionPressed },
          }}
        >
          Update Profile
        </AuthButton>
      </Box>
    </ThemeProvider>
  );
};

export default Profile;
