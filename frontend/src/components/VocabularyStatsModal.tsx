import { coastal, coastalBorder, coastalPriorityGradient } from "../theme/coastalStone";
import React from "react";
import { Box, Drawer, Typography } from "@mui/material";
import { useVocabularyDistribution } from "../hooks/useVocabulary";
import type { VocabularyStats } from "../hooks/useVocabulary";
import { ErrorAlert, LoadingSpinner } from "./ui";
import {
  buildLearnedDistributionGradient,
  LEARNED_COLORS,
} from "./vocabulary/visualization";
import VocabularyOverview from "./vocabulary/VocabularyOverview";

interface VocabularyStatsModalProps {
  open: boolean;
  onClose: () => void;
  stats: VocabularyStats | null;
  statsLoading: boolean;
  statsError: string | null;
}

const PRIORITY_COLORS = coastal.priorities;

const PRIORITY_NAMES = [
  "Highest",
  "Very high",
  "High",
  "Above average",
  "Average",
  "Standard",
  "Low",
  "Very low",
  "Minimal",
  "Lowest",
];

const learnedLabel = (label: string) => {
  const normalized = label.toLowerCase();
  if (normalized.includes("never")) return "Never learned";
  if (normalized.includes("1") && normalized.includes("10")) return "1–10 times";
  if (normalized.includes("11") && normalized.includes("30")) return "11–30 times";
  if (normalized.includes(">30") || normalized.includes("over")) return "Over 30";
  return label;
};

const VocabularyStatsModal: React.FC<VocabularyStatsModalProps> = ({
  open,
  onClose,
  stats,
  statsLoading,
  statsError,
}) => {
  const { data, loading, error } = useVocabularyDistribution(open);
  const priorities = data?.priority_distribution ?? [];
  const learned = data?.learned_times_distribution ?? [];
  const priorityTotal = priorities.reduce((sum, item) => sum + item.count, 0);
  const learnedTotal = learned.reduce((sum, item) => sum + item.count, 0);
  const total = Math.max(priorityTotal, learnedTotal);
  const neverLearned = learned.find((item) =>
    item.label.toLowerCase().includes("never")
  )?.count ?? 0;
  const unseenPercentage = learnedTotal
    ? Math.round((neverLearned / learnedTotal) * 100)
    : 0;
  const maximumPriorityCount = Math.max(
    ...priorities.map((item) => item.count),
    0
  );
  const allEmpty = data !== null && total === 0;
  const showLoading = loading || (!data && !error);
  const learnedGradient = buildLearnedDistributionGradient(
    learned.map((item) => item.count)
  );

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={(_, reason) => {
        if (reason === "backdropClick" || reason === "escapeKeyDown") {
          onClose();
        }
      }}
      aria-labelledby="vocab-stats-title"
      ModalProps={{
        slotProps: {
          backdrop: {
            sx: {
              backgroundColor: coastal.colors.backdrop,
            },
          },
        },
      }}
      PaperProps={{
        "aria-labelledby": "vocab-stats-title",
        onClick: onClose,
        sx: {
          width: "min(650px, 94vw)",
          color: coastal.colors.text,
          cursor: "pointer",
          borderLeft: coastalBorder,
          background: coastal.colors.surface,
          boxShadow: "none",
        },
      }}
    >
      <Box
        component="header"
        sx={{
          display: "flex",
          alignItems: "flex-start",
          gap: 2,
          px: { xs: 2.5, sm: 4 },
          py: { xs: 2.5, sm: 3.5 },
          borderBottom: coastalBorder,
        }}
      >
        <Box>
          <Typography
            id="vocab-stats-title"
            component="h2"
            sx={{ fontFamily: coastal.fonts.heading, ...coastal.type.drawer.title }}
          >
            Vocabulary statistics
          </Typography>
          <Typography sx={{ color: coastal.colors.secondary, ...coastal.type.drawer.label, mt: 0.6 }}>
            A clearer view of what is active, learned, and waiting.
          </Typography>
        </Box>
      </Box>

      <Box sx={{ px: { xs: 2.5, sm: 4 }, py: 3.5 }}>
        <Box sx={{ mb: 2.5 }}>
          {statsError
            ? <ErrorAlert message={statsError} />
            : <VocabularyOverview stats={stats} loading={statsLoading} compact />}
        </Box>
        {showLoading && <LoadingSpinner />}
        {!showLoading && error && <ErrorAlert message={error} />}

        {!showLoading && !error && allEmpty && (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <Typography sx={{ color: coastal.colors.text, mb: 1 }}>
              No vocabulary data yet
            </Typography>
            <Typography sx={{ color: coastal.colors.secondary, ...coastal.type.drawer.label }}>
              Add words to your active vocabulary to see statistics here.
            </Typography>
          </Box>
        )}

        {!showLoading && !error && !allEmpty && data && (
          <>
            {/* ── Card 1: total words + learning history ─────────────── */}
            <Box
              component="section"
              aria-labelledby="learning-history-title"
              sx={{
                mb: 2.25,
                borderRadius: coastal.radius.panel,
                border: coastalBorder,
                background: coastal.colors.surface,
                overflow: "hidden",
              }}
            >
            {/* ── Header: total words + unseen donut ─────────────────── */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "1fr auto",
                alignItems: "center",
                gap: 2,
                px: 2.5,
                py: 2,
              }}
            >
              <Box>
                <Typography
                  sx={{
                    color: coastal.colors.text,
                    ...coastal.type.drawer.total,
                    fontWeight: 700,
                    lineHeight: 1,
                    letterSpacing: "-0.045em",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {total.toLocaleString()}
                </Typography>
                <Typography sx={{ color: coastal.colors.secondary, ...coastal.type.drawer.note, mt: 0.65 }}>
                  words included in these distributions
                </Typography>
              </Box>
              <Box
                aria-label={`${unseenPercentage}% unseen`}
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  position: "relative",
                  background: learnedGradient,
                  "&::after": {
                    content: '""',
                    position: "absolute",
                    inset: 12,
                    borderRadius: "50%",
                    backgroundColor: coastal.colors.surface,
                  },
                }}
              >
                <Box sx={{ position: "relative", zIndex: 1, textAlign: "center" }}>
                  <Typography sx={{ fontSize: 14, fontWeight: 700, lineHeight: 1 }}>
                    {unseenPercentage}%
                  </Typography>
                  <Typography sx={{ color: coastal.colors.secondary, fontSize: 11, mt: 0.3 }}>
                    unseen
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* ── Learning history ──────────────────────────────────── */}
            <Box
              component="section"
              aria-labelledby="learning-history-title"
              sx={{
                px: 2.5,
                py: 2,
                borderTop: coastalBorder,
              }}
            >
              <Typography id="learning-history-title" sx={{ fontFamily: coastal.fonts.ui, ...coastal.type.drawer.heading, mb: 0.4 }}>
                Learning history
              </Typography>
              <Typography sx={{ color: coastal.colors.secondary, ...coastal.type.drawer.note, mb: 1.5 }}>
                How many times each word has been reviewed.
              </Typography>

              {learnedTotal === 0 ? (
                <Typography sx={{ color: coastal.colors.secondary, ...coastal.type.drawer.label }}>
                  No data yet
                </Typography>
              ) : (
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 1.1 }}>
                  {learned.map((item, index) => (
                    <Box key={item.label} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Box
                        aria-hidden="true"
                        sx={{
                          width: 8, flexShrink: 0,
                          height: 8,
                          borderRadius: "50%",
                          backgroundColor: LEARNED_COLORS[index % LEARNED_COLORS.length],
                          opacity: item.count === 0 ? 0.35 : 1,
                        }}
                      />
                      <Typography sx={{ color: coastal.colors.secondary, ...coastal.type.drawer.note }}>
                        {learnedLabel(item.label)}
                      </Typography>
                      <Typography
                        sx={{ ml: "auto", color: coastal.colors.text, ...coastal.type.drawer.note, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}
                      >
                        {item.count.toLocaleString()}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}
            </Box>

            </Box>

            {/* ── Card 2: priority distribution ──────────────────────── */}
            <Box
              component="section"
              aria-labelledby="priority-distribution-title"
              sx={{
                p: 2.5,
                borderRadius: coastal.radius.panel,
                border: coastalBorder,
                backgroundColor: coastal.colors.surface,
              }}
            >
              <Typography id="priority-distribution-title" sx={{ fontFamily: coastal.fonts.ui, ...coastal.type.drawer.heading, mb: 0.4 }}>
                Priority distribution
              </Typography>
              <Typography sx={{ color: coastal.colors.secondary, ...coastal.type.drawer.note, mb: 1.5 }}>
                Relative count across the ten priority levels.
              </Typography>

              {priorities.map((item) => {
                const priority = Math.min(Math.max(item.priority, 0), 9);
                const width = maximumPriorityCount
                  ? (item.count / maximumPriorityCount) * 100
                  : 0;

                return (
                  <Box
                    key={item.priority}
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "120px minmax(0, 1fr) 30px", sm: "132px minmax(0, 1fr) 44px" },
                      alignItems: "center",
                      gap: 1.25,
                      my: 1,
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.9, minWidth: 0 }}>
                      <Box
                        aria-hidden="true"
                        sx={{ width: 8, flexShrink: 0, height: 8, borderRadius: "50%", backgroundColor: PRIORITY_COLORS[priority] }}
                      />
                      <Typography sx={{ color: coastal.colors.secondary, ...coastal.type.drawer.note }}>
                        {PRIORITY_NAMES[priority]} · {priority}
                      </Typography>
                    </Box>
                    <Box sx={{ height: 8, overflow: "hidden", borderRadius: 99, backgroundColor: coastal.colors.track }}>
                      <Box
                        data-testid={`priority-bar-${priority}`}
                        data-color={PRIORITY_COLORS[priority]}
                        sx={{
                          width: item.count > 0 ? `${Math.max(width, 1)}%` : 0,
                          height: "100%",
                          borderRadius: "inherit",
                          background: coastalPriorityGradient(priority),
                        }}
                      />
                    </Box>
                    <Typography sx={{ color: coastal.colors.secondary, ...coastal.type.drawer.note, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {item.count.toLocaleString()}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </>
        )}
      </Box>
    </Drawer>
  );
};

export default VocabularyStatsModal;
