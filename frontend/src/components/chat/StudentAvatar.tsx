import { Box } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { coastal } from "../../theme/coastalStone";

interface StudentAvatarProps {
  label: string;
}

export const StudentAvatar: React.FC<StudentAvatarProps> = ({ label }) => (
  <Box
    aria-label={`${label}, student`}
    role="img"
    sx={{
      width: 32,
      height: 32,
      borderRadius: "50%",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      alignSelf: "flex-end",
      background:
        `radial-gradient(circle at 30% 25%, ${coastal.colors.successSurface}, ${coastal.colors.brandMark} 68%, ${coastal.colors.success})`,
      border: `1px solid ${alpha(coastal.colors.selected, 0.92)}`,
      boxShadow:
        `0 0 0 1px ${alpha(coastal.colors.brandMark, 0.24)}, 0 0 18px ${alpha(coastal.colors.brandMark, 0.56)}`,
      color: coastal.colors.surface,
      fontSize: "0.75rem",
      fontWeight: 800,
      letterSpacing: "0.04em",
      textTransform: "uppercase",
    }}
  >
    {label}
  </Box>
);
