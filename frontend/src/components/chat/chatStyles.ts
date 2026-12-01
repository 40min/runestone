import type { SxProps, Theme } from "@mui/material";
import { coastal, coastalBorder, coastalControlBorder } from "../../theme/coastalStone";

export const chatPageBackground = coastal.colors.background;

export const chatPanelSx: SxProps<Theme> = {
  position: "relative",
  overflow: "hidden",
  border: coastalBorder,
  borderRadius: coastal.radius.panel,
  backgroundColor: coastal.colors.inputSurface,
  boxShadow: "none",
};

export const chatControlsPanelSx: SxProps<Theme> = {
  border: coastalBorder,
  borderRadius: coastal.radius.panel,
  backgroundColor: coastal.colors.surface,
  boxShadow: "none",
};

export const chatUtilityButtonSx = {
  color: coastal.colors.secondary,
  backgroundColor: coastal.colors.secondaryAction,
  border: coastalControlBorder,
  boxShadow: "none",
  "&:hover": {
    color: coastal.colors.text,
    backgroundColor: coastal.colors.secondaryActionHover,
    boxShadow: "none",
    transform: "none",
  },
  "&:active": { backgroundColor: coastal.colors.secondaryActionPressed },
  "&.Mui-disabled": {
    color: coastal.colors.disabled,
    backgroundColor: coastal.colors.disabledSurface,
    borderColor: coastal.colors.border,
  },
};
