import { coastal, coastalBorder, coastalControlBorder, coastalFocus } from "../../theme/coastalStone";
import React from "react";
import {
  Box,
  FormControlLabel,
  IconButton,
  Switch,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import type { SavedVocabularyItem } from "../../hooks/useVocabulary";
import { SearchInput } from "../ui";

interface VocabularyLedgerProps {
  items: SavedVocabularyItem[];
  searchTerm: string;
  hasActiveSearch: boolean;
  preciseSearch: boolean;
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  boostingItemIds: Set<number>;
  loadMoreSentinelRef: React.RefObject<HTMLDivElement | null>;
  onSearchTermChange: (value: string) => void;
  onSearch: () => void;
  onClearSearch: () => void;
  onPreciseSearchChange: (checked: boolean) => void;
  onItemClick: (item: SavedVocabularyItem) => void;
  onBoostPriority: (
    event: React.MouseEvent,
    item: SavedVocabularyItem
  ) => void;
}

const ledgerBorder = coastalBorder;
const desktopColumns = {
  gridTemplateColumns: coastal.layout.ledgerColumns,
  columnGap: 2,
  px: 2.75,
};

const iconButtonSize = {
  width: { xs: coastal.layout.actionHeight, lg: 32 },
  height: { xs: coastal.layout.actionHeight, lg: 32 },
  "@media (pointer: coarse)": {
    width: coastal.layout.actionHeight,
    height: coastal.layout.actionHeight,
  },
};

const priorityLabels = [
  "highest",
  "very high",
  "high",
  "above average",
  "average",
  "standard",
  "low",
  "very low",
  "minimal",
  "lowest",
];

const getPriorityLabel = (priority: number) =>
  priorityLabels[Math.min(Math.max(priority, 0), 9)];

const formatDate = (value: string | null | undefined) =>
  value ? new Date(value).toLocaleDateString() : "—";

const learningNote = (item: SavedVocabularyItem) => {
  if (item.learned_times === 0) return "Not learned yet";
  const times = `${item.learned_times} time${item.learned_times === 1 ? "" : "s"}`;
  return item.last_learned
    ? `Learned ${times} · ${formatDate(item.last_learned)}`
    : `Learned ${times}`;
};

const VocabularyLedger: React.FC<VocabularyLedgerProps> = ({
  items,
  searchTerm,
  hasActiveSearch,
  preciseSearch,
  loading,
  loadingMore,
  hasMore,
  error,
  boostingItemIds,
  loadMoreSentinelRef,
  onSearchTermChange,
  onSearch,
  onClearSearch,
  onPreciseSearchChange,
  onItemClick,
  onBoostPriority,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"));

  return (
    <Box
      component="section"
      aria-label="Vocabulary list"
      sx={{
        overflow: "hidden",
        border: ledgerBorder,
        borderRadius: coastal.layout.ledgerRadius,
        backgroundColor: coastal.colors.surface,
        boxShadow: "none",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: { xs: "stretch", lg: "center" },
          flexDirection: { xs: "column", lg: "row" },
          gap: { xs: 1, lg: 2.25 },
          px: { xs: 1.5, lg: 2 },
          py: { xs: 1.25, lg: 2.5 },
          borderBottom: ledgerBorder,
        }}
      >
        <SearchInput
          value={searchTerm}
          onChange={(event) => onSearchTermChange(event.target.value)}
          placeholder="Search vocabulary..."
          onSearch={onSearch}
          onClear={onClearSearch}
          sx={{
            mb: 0,
            maxWidth: 520,
            width: "100%",
            gap: 1.25,
            flex: 1,
            "& .MuiButton-root": {
              minHeight: coastal.layout.actionHeight,
              minWidth: 86,
              ...coastal.type.action,
              fontWeight: 400,
              ml: 0,
              px: { xs: 1.5, lg: 2 },
              py: 0.75,
              borderRadius: coastal.layout.actionRadius,
              backgroundColor: coastal.colors.secondaryAction,
              color: coastal.colors.text,
              "&:hover": {
                backgroundColor: coastal.colors.secondaryActionHover,
                transform: "none",
              },
              "&:active, &:hover:active": { backgroundColor: coastal.colors.secondaryActionPressed },
            },
          }}
          inputSx={{
            "& .MuiOutlinedInput-root": {
              minHeight: coastal.layout.actionHeight,
              color: coastal.colors.text,
              backgroundColor: coastal.colors.inputSurface,
              borderRadius: coastal.layout.actionRadius,
              "& fieldset": { borderColor: coastal.colors.controlBorder },
              "&:hover fieldset": { borderColor: coastal.colors.secondary },
              "&.Mui-focused fieldset": { borderColor: coastal.colors.focus },
            },
            "& .MuiInputBase-input": {
              ...coastal.type.action,
              px: { xs: 1.25, lg: 1.75 },
              py: 1,
              color: coastal.colors.text,
              WebkitTextFillColor: coastal.colors.text,
              caretColor: coastal.colors.focus,
            },
            "& .MuiInputBase-input::placeholder": {
              color: coastal.colors.secondary,
              opacity: 1,
            },
            "& .MuiIconButton-root": {
              ...iconButtonSize,
              "& .MuiSvgIcon-root": { fontSize: 16 },
            },
          }}
        />
        <FormControlLabel
          label="Precise search"
          control={
            <Switch
              id="precise-search-checkbox"
              checked={preciseSearch}
              onChange={(event) => onPreciseSearchChange(event.target.checked)}
              size="small"
              sx={{
                width: coastal.layout.actionHeight,
                height: coastal.layout.actionHeight,
                padding: "13px 5px",
                "& .MuiSwitch-switchBase": { padding: "14px 6px", color: coastal.colors.inputSurface },
                "& .MuiSwitch-thumb": { width: 16, height: 16, boxShadow: "none", border: coastalControlBorder, boxSizing: "border-box" },
                "& .MuiSwitch-switchBase.Mui-checked": { color: coastal.colors.text, transform: "translateX(16px)" },
                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                  backgroundColor: coastal.colors.selected,
                  opacity: 1,
                },
                "& .MuiSwitch-track": {
                  borderRadius: "9px",
                  backgroundColor: coastal.colors.track,
                  border: coastalControlBorder,
                  boxSizing: "border-box",
                  opacity: 1,
                },
              }}
            />
          }
          sx={{
            m: 0,
            columnGap: coastal.spacing.preciseSearchGap,
            color: coastal.colors.text,
            alignSelf: { xs: "flex-start", lg: "auto" },
            whiteSpace: "nowrap",
            "& .MuiFormControlLabel-label": coastal.type.action,
          }}
        />
      </Box>

      {!isMobile && items.length > 0 && (
        <Box
          sx={{
            display: "grid",
            ...desktopColumns,
            alignItems: "center",
            minHeight: coastal.layout.ledgerHeaderHeight,
            py: 1.25,
            borderBottom: ledgerBorder,
            backgroundColor: coastal.colors.tableHeader,
          }}
        >
          {["Word", "Usage & grammar", "Study status", "Learning progress", "Updated", ""].map(
            (label, index) => (
              <Typography
                key={label || "actions"}
                sx={{
                  color: coastal.colors.secondary,
                  ...coastal.type.tableLabel,
                  textTransform: "uppercase",
                  justifySelf: index === 4 ? "center" : "start",
                  textAlign: index === 4 ? "center" : "left",
                  width: index === 4 ? "100%" : "auto",
                }}
              >
                {label}
              </Typography>
            )
          )}
        </Box>
      )}

      {items.length === 0 && !loading ? (
        <Box sx={{ textAlign: "center", px: 2, py: 5 }}>
          <Typography sx={{ color: coastal.colors.text, ...coastal.type.action, mb: 0.5 }}>
            {hasActiveSearch
              ? "No vocabulary matches your search."
              : "No vocabulary saved yet."}
          </Typography>
          <Typography sx={{ color: coastal.colors.secondary, ...coastal.type.meta }}>
            {hasActiveSearch
              ? "Try a different search term."
              : "Analyze some text and save vocabulary items to see them here."}
          </Typography>
        </Box>
      ) : (
        items.map((item) => {
          const isHighestPriority = item.priority_learn <= 0;
          const isBoosting = boostingItemIds.has(item.id);

          return (
            <Box
              component="article"
              key={item.id}
              onClick={() => onItemClick(item)}
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr auto",
                  lg: desktopColumns.gridTemplateColumns,
                },
                rowGap: 1.25,
                columnGap: { xs: 1.5, lg: desktopColumns.columnGap },
                alignItems: "center",
                minHeight: { xs: 0, lg: coastal.layout.rowHeight },
                px: { xs: 1.5, lg: desktopColumns.px },
                py: { xs: 1.5, lg: 2 },
                "& p, & time": { overflowWrap: "anywhere" },
                borderBottom: ledgerBorder,
                cursor: "pointer",
                outline: "none",
                "&:focus-visible, &:focus-within": { ...coastalFocus, outlineOffset: "-2px" },
                transition: "background-color 160ms ease, box-shadow 160ms ease",
                "&:hover": {
                  backgroundColor: coastal.colors.hover,
                  boxShadow: "none",
                },
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    color: coastal.colors.text,
                    fontFamily: coastal.fonts.heading,
                    ...coastal.type.word,
                    overflowWrap: "anywhere",
                  }}
                >
                  {item.word_phrase}
                </Typography>
                <Typography
                  sx={{ color: coastal.colors.secondary, ...coastal.type.translation, mt: 0.5 }}
                >
                  {item.translation}
                </Typography>
              </Box>

              <Box
                sx={{
                  minWidth: 0,
                  gridColumn: { xs: "1 / -1", lg: "auto" },
                  gridRow: { xs: 2, lg: "auto" },
                }}
              >
                <Typography
                  sx={{ color: coastal.colors.text, fontFamily: coastal.fonts.heading, ...coastal.type.example, mb: 0.5 }}
                >
                  {item.example_phrase || "—"}
                </Typography>
                <Typography
                  sx={{ color: coastal.colors.secondary, ...coastal.type.grammar }}
                >
                  {item.extra_info || "—"}
                </Typography>
              </Box>

              <Box sx={{ gridRow: { xs: 3, lg: "auto" } }}>
                <Box
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.75,
                    px: 1,
                    py: 0.4,
                    borderRadius: coastal.layout.actionRadius,
                    color: coastal.colors.text,
                    backgroundColor: item.in_learn
                      ? coastal.colors.successSurface
                      : coastal.colors.background,
                    border: coastalBorder,
                  }}
                >
                  <Box
                    aria-hidden="true"
                    sx={{
                      width: 7,
                      height: 7,
                      flexShrink: 0,
                      borderRadius: "50%",
                      backgroundColor: item.in_learn ? coastal.colors.statusDot : coastal.colors.secondary,
                    }}
                  />
                  <Typography sx={{ ...coastal.type.status }}>
                    {item.in_learn ? "In Learning" : "Skipped"}
                  </Typography>
                </Box>
                <Typography sx={{ color: coastal.colors.secondary, ...coastal.type.meta, mt: 0.5 }}>
                  {item.in_learn ? "Active queue" : "Outside study flow"}
                </Typography>
              </Box>

              <Box
                sx={{
                  gridRow: { xs: 4, sm: 3, lg: "auto" },
                  gridColumn: { xs: "1 / -1", sm: 2, lg: "auto" },
                  minWidth: 0,
                  width: { xs: "100%", sm: 176, lg: "auto" },
                  justifySelf: { xs: "stretch", sm: "end", lg: "stretch" },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Typography
                    sx={{ color: coastal.colors.text, ...coastal.type.priority, flex: 1 }}
                  >
                    Priority{" "}
                    <Box
                      component="span"
                      sx={{
                        color: item.priority_learn <= 3 ? coastal.colors.priorityText : coastal.colors.secondary,
                        fontWeight: 700,
                      }}
                    >
                      {getPriorityLabel(item.priority_learn)} · {item.priority_learn}
                    </Box>
                  </Typography>
                  {/* Disabled MUI controls use pointer-events: none, so activation of the
                      boost action area must be isolated here instead of on the button. */}
                  <Box
                    onClick={(event) => event.stopPropagation()}
                    sx={{ display: "inline-flex" }}
                  >
                    <Tooltip
                      title={
                        isBoosting
                          ? "Updating priority..."
                          : isHighestPriority
                            ? "Already highest priority"
                            : "Boost priority"
                      }
                    >
                      <span>
                        <IconButton
                          aria-label={`Boost priority for ${item.word_phrase}`}
                          size="small"
                          disabled={isHighestPriority || isBoosting}
                          onClick={(event) => onBoostPriority(event, item)}
                          sx={{
                            ...iconButtonSize,
                            color: coastal.colors.secondary,
                            border: coastalControlBorder,
                            borderRadius: coastal.radius.small,
                            "&:hover": { backgroundColor: coastal.colors.hover },
                            "&.Mui-disabled": {
                              color: coastal.colors.disabled,
                              borderColor: coastal.colors.border,
                            },
                          }}
                        >
                          <TrendingUpIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Box>
                </Box>
                <Typography sx={{ color: coastal.colors.secondary, ...coastal.type.meta, mt: 0.5 }}>
                  {learningNote(item)}
                </Typography>
              </Box>

              <Typography
                component="time"
                sx={{
                  color: coastal.colors.secondary,
                  ...coastal.type.date,
                  display: { xs: "none", md: "block" },
                  gridColumn: { md: "1 / -1", lg: "auto" },
                  justifySelf: "center",
                  textAlign: "center",
                  width: "100%",
                }}
              >
                {formatDate(item.updated || item.updated_at)}
              </Typography>

              <IconButton
                aria-label={`Edit ${item.word_phrase}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onItemClick(item);
                }}
                sx={{
                  color: coastal.colors.secondary,
                  ...iconButtonSize,
                  justifySelf: "end",
                  gridColumn: { xs: 2, lg: "auto" },
                  gridRow: { xs: 1, lg: "auto" },
                }}
              >
                <ChevronRightIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          );
        })
      )}

      {loading && (
        <Box sx={{ textAlign: "center", py: 1 }}>
          <Typography sx={{ color: coastal.colors.secondary, ...coastal.type.meta }}>
            Loading...
          </Typography>
        </Box>
      )}

      <Box
        ref={loadMoreSentinelRef}
        data-testid="vocabulary-load-more-sentinel"
        sx={{ height: 1 }}
      />

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          px: { xs: 1.5, lg: desktopColumns.px },
          py: 1,
          color: coastal.colors.secondary,
        }}
      >
        <Typography sx={coastal.type.meta}>
          {loadingMore
            ? "Loading more..."
            : hasMore
              ? "Loading more as you scroll"
              : items.length > 0
                ? "All vocabulary loaded."
                : "Ready"}
        </Typography>
        <Typography sx={coastal.type.meta}>
          {items.length.toLocaleString()} shown
        </Typography>
      </Box>

      {error && items.length > 0 && (
        <Typography
          role="alert"
          sx={{ color: coastal.colors.error, textAlign: "center", px: 1.5, pb: 1, ...coastal.type.meta }}
        >
          {error}
        </Typography>
      )}
    </Box>
  );
};

export default VocabularyLedger;
