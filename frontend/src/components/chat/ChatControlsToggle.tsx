import { ExpandLess, ExpandMore } from "@mui/icons-material";
import { ButtonBase } from "@mui/material";

import { coastal, coastalControlBorder, coastalFocus } from "../../theme/coastalStone";

interface ChatControlsToggleProps {
  expanded: boolean;
  disabled: boolean;
  onToggle: () => void;
}

export const ChatControlsToggle: React.FC<ChatControlsToggleProps> = ({
  expanded,
  disabled,
  onToggle,
}) => (
  <ButtonBase
    onClick={onToggle}
    disabled={disabled}
    aria-expanded={expanded}
    aria-controls="teacher-chat-controls-panel"
    aria-label={expanded ? "Hide chat controls" : "Show chat controls"}
    sx={{
      position: "absolute",
      top: 0,
      left: "50%",
      transform: "translate(-50%, -50%)",
      zIndex: 1,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: 64,
      height: 34,
      borderRadius: "10px",
      border: coastalControlBorder,
      backgroundColor: expanded ? coastal.colors.selected : coastal.colors.secondaryAction,
      boxShadow: "none",
      color: coastal.colors.secondary,
      transition: "background-color 160ms ease",
      "&:hover": { backgroundColor: coastal.colors.secondaryActionHover },
      "&:focus-visible": coastalFocus,
      "&.Mui-disabled": {
        opacity: 0.58,
        color: coastal.colors.disabled,
        cursor: "not-allowed",
      },
    }}
  >
    {expanded ? (
      <ExpandLess fontSize="small" />
    ) : (
      <ExpandMore fontSize="small" />
    )}
  </ButtonBase>
);
