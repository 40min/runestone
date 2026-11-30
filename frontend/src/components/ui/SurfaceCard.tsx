import React from "react";
import { useTheme } from "@mui/material";
import { coastal, coastalBorder } from "../../theme/coastalStone";
import type { SxProps, Theme } from "@mui/material";
import ContentCard from "./ContentCard";
import {
  analyzerSurfaceBackground,
  analyzerSurfaceCardSx,
  analyzerSurfaceRadius,
} from "./analyzerStyles";

interface SurfaceCardProps {
  children: React.ReactNode;
  padding?: number | string;
  sx?: SxProps<Theme>;
}

const SurfaceCard: React.FC<SurfaceCardProps> = ({
  children,
  padding = { xs: 2, md: 4 },
  sx = {},
}) => {
  const theme = useTheme();
  const mergedSx: SxProps<Theme> = [
    analyzerSurfaceCardSx,
    ...(theme.coastalStone ? [{ backgroundColor: coastal.colors.inputSurface, border: coastalBorder, borderRadius: coastal.radius.panel }] : []),
    ...(Array.isArray(sx) ? sx : [sx]),
  ];

  return (
    <ContentCard
      padding={padding}
      backgroundColor={analyzerSurfaceBackground}
      borderRadius={analyzerSurfaceRadius}
      sx={mergedSx}
    >
      {children}
    </ContentCard>
  );
};

export default SurfaceCard;
