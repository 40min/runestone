import type { SxProps, Theme } from "@mui/material";
import { coastal, coastalBorder } from "../../theme/coastalStone";

export const analyzerSurfaceBackground = coastal.colors.inputSurface;
export const analyzerSurfaceRadius = coastal.radius.panel;
export const analyzerSurfaceCardSx: SxProps<Theme> = {
  backgroundColor: analyzerSurfaceBackground,
  borderRadius: analyzerSurfaceRadius,
  border: coastalBorder,
};

export const analyzerShellSx = {
  borderRadius: coastal.radius.panel,
  border: coastalBorder,
  background: coastal.colors.surface,
  boxShadow: "none",
} satisfies SxProps<Theme>;
