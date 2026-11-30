import {
  Box,
  Chip,
  CircularProgress,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  CheckCircleOutline,
  Refresh,
  ShieldOutlined,
} from "@mui/icons-material";
import { CustomButton } from "../ui";
import { coastal, coastalBorder } from "../../theme/coastalStone";

const REFRESH_TOOLTIP =
  "Refresh selection: lowers the priority of all current words and replaces the selection.";

interface RecallSummaryPanelProps {
  wordCount: number;
  configured: boolean;
  deliveryEnabled: boolean;
  refreshing: boolean;
  disabled: boolean;
  onRefresh: () => void;
}

const RecallSummaryPanel = ({
  wordCount,
  configured,
  deliveryEnabled,
  refreshing,
  disabled,
  onRefresh,
}: RecallSummaryPanelProps) => {
  const deliveryLabel = configured
    ? `Delivery ${deliveryEnabled ? "enabled" : "disabled"}`
    : "Not configured";

  return (
    <Box
      component="aside"
      aria-label="Recall session summary"
      sx={{
        backgroundColor: coastal.colors.surface,
        border: coastalBorder,
        borderRadius: coastal.radius.panel,
        p: { xs: 3, md: 4 },
        display: "flex",
        flexDirection: "column",
        "@media (min-width: 1200px)": {
          minHeight: 520,
          position: "sticky",
          top: 96,
        },
      }}
    >
      <Typography
        sx={{
          color: coastal.colors.secondary,
          ...coastal.type.eyebrow,
          textTransform: "uppercase",
        }}
      >
        Next session
      </Typography>

      <Stack
        direction="row"
        alignItems="baseline"
        spacing={1.25}
        sx={{ mt: 2.5 }}
      >
        <Typography
          sx={{
            color: coastal.colors.text,
            fontFamily: coastal.fonts.heading,
            fontSize: { xs: "4rem", md: "4.5rem" },
            fontWeight: 700,
            letterSpacing: "-0.06em",
            lineHeight: 0.95,
          }}
        >
          {wordCount}
        </Typography>
        <Typography
          sx={{
            color: coastal.colors.text,
            fontFamily: coastal.fonts.heading,
            fontSize: { xs: "1.6rem", md: "1.8rem" },
            fontWeight: 700,
          }}
        >
          {wordCount === 1 ? "word" : "words"}
        </Typography>
      </Stack>

      <Chip
        icon={deliveryEnabled ? <CheckCircleOutline /> : undefined}
        label={deliveryLabel}
        variant="outlined"
        sx={{
          alignSelf: "flex-start",
          mt: 3,
          height: 42,
          px: 1,
          color: deliveryEnabled ? coastal.colors.success : coastal.colors.secondary,
          backgroundColor: deliveryEnabled ? coastal.colors.successSurface : coastal.colors.navigation,
          border: coastalBorder,
          ...coastal.type.status,
          "& .MuiChip-icon": {
            color: "inherit",
          },
        }}
      />

      <Typography
        sx={{
          color: coastal.colors.secondary,
          ...coastal.type.translation,
          lineHeight: 1.65,
          mt: 3.5,
        }}
      >
        {configured
          ? "Your queue is ready for the next scheduled session."
          : "Connect Recall to prepare your next scheduled session."}
      </Typography>

      <Tooltip title={REFRESH_TOOLTIP}>
        <span>
          <CustomButton
            type="button"
            fullWidth
            size="large"
            startIcon={
              refreshing ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <Refresh fontSize="small" />
              )
            }
            disabled={disabled}
            onClick={onRefresh}
            aria-label="Refresh selection"
            sx={{
              mt: 4.5,
              minHeight: 54,
              ...coastal.type.action,
              borderRadius: coastal.layout.actionRadius,
              border: coastalBorder,
              backgroundColor: coastal.colors.oliveAction,
              "&:hover": {
                backgroundColor: coastal.colors.oliveActionHover,
              },
              "&:active": { backgroundColor: coastal.colors.oliveActionPressed },
            }}
          >
            Refresh selection
          </CustomButton>
        </span>
      </Tooltip>

      <Box
        sx={{
          mt: "auto",
          pt: 3.5,
          borderTop: coastalBorder,
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          color: coastal.colors.secondary,
        }}
      >
        <ShieldOutlined fontSize="small" />
        <Typography sx={coastal.type.meta}>
          Changes sync with Telegram.
        </Typography>
      </Box>
    </Box>
  );
};

export default RecallSummaryPanel;
