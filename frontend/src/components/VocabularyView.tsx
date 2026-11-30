import { coastal, coastalBorder, coastalTheme } from "../theme/coastalStone";
import React, { useEffect, useRef, useState } from "react";
import { Box, Typography, ThemeProvider } from "@mui/material";
import BarChartIcon from "@mui/icons-material/BarChart";
import AddIcon from "@mui/icons-material/Add";
import { useRecentVocabulary, useVocabularyStats } from "../hooks/useVocabulary";
import { CustomButton, ErrorAlert, LoadingSpinner } from "./ui";
import AddEditVocabularyModal from "./AddEditVocabularyModal";
import VocabularyStatsModal from "./VocabularyStatsModal";
import VocabularyLedger from "./vocabulary/VocabularyLedger";

const heroActionStyles = {
  flex: { xs: 1, lg: "none" },
  ...coastal.type.action,
  minHeight: coastal.layout.actionHeight,
  borderRadius: coastal.layout.actionRadius,
  px: { xs: 1.5, sm: 2 },
  py: 0.75,
  "& .MuiButton-startIcon": { mr: 0.75, "& > .MuiSvgIcon-root": { fontSize: 18 } },
};

const VocabularyViewContent: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeSearchTerm, setActiveSearchTerm] = useState("");
  const [preciseSearch, setPreciseSearch] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [boostingItemIds, setBoostingItemIds] = useState<Set<number>>(new Set());
  const [boostError, setBoostError] = useState<string | null>(null);
  const [statsModalOpen, setStatsModalOpen] = useState(false);
  const boostingItemIdsRef = useRef<Set<number>>(new Set());
  const loadMoreSentinelRef = useRef<HTMLDivElement | null>(null);

  const {
    stats,
    loading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useVocabularyStats();
  const {
    recentVocabulary,
    loading,
    error,
    loadingMore,
    hasMore,
    loadMore,
    isEditModalOpen,
    editingItem,
    openEditModal,
    closeEditModal,
    updateVocabularyItem,
    createVocabularyItem,
    deleteVocabularyItem,
    lookupVocabularyItem,
  } = useRecentVocabulary(activeSearchTerm, preciseSearch);

  useEffect(() => {
    if (!loading && isInitialLoad) {
      setIsInitialLoad(false);
    }
  }, [loading, isInitialLoad]);

  useEffect(() => {
    if (searchTerm.length > 3) {
      setActiveSearchTerm(searchTerm);
    } else if (searchTerm.length === 0) {
      setActiveSearchTerm("");
    }
  }, [searchTerm]);

  useEffect(() => {
    const sentinel = loadMoreSentinelRef.current;
    if (!sentinel || !hasMore || loading || loadingMore) return;
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void loadMore();
        }
      },
      { rootMargin: "240px 0px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, loadMore]);

  const handleSaveEdit = async (
    updatedItem: Partial<(typeof recentVocabulary)[0]>
  ) => {
    if (editingItem) {
      await updateVocabularyItem(editingItem.id, updatedItem);
    } else {
      await createVocabularyItem(updatedItem);
    }
    await refetchStats();
  };

  const handleDelete = async () => {
    if (!editingItem) return;
    await deleteVocabularyItem(editingItem.id);
    await refetchStats();
  };

  const handleBoostPriority = async (
    event: React.MouseEvent,
    item: (typeof recentVocabulary)[0]
  ) => {
    event.stopPropagation();
    setBoostError(null);

    const nextPriority = Math.max(item.priority_learn - 1, 0);
    if (nextPriority === item.priority_learn) return;
    if (boostingItemIdsRef.current.has(item.id)) return;

    boostingItemIdsRef.current.add(item.id);
    setBoostingItemIds(new Set(boostingItemIdsRef.current));

    try {
      await updateVocabularyItem(item.id, { priority_learn: nextPriority });
      await refetchStats();
    } catch (updateError) {
      const message =
        updateError instanceof Error ? updateError.message : "Unknown error";
      setBoostError(`Failed to boost priority: ${message}`);
    } finally {
      boostingItemIdsRef.current.delete(item.id);
      setBoostingItemIds(new Set(boostingItemIdsRef.current));
    }
  };

  if (loading && isInitialLoad) return <LoadingSpinner />;
  if (error && recentVocabulary.length === 0) return <ErrorAlert message={error} />;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2.5, sm: 3.25 } }}>
      <Box
        component="header"
        sx={{
          display: "flex",
          alignItems: { xs: "flex-start", lg: "flex-end" },
          justifyContent: "space-between",
          flexDirection: { xs: "column", lg: "row" },
          gap: 2,
          px: { xs: 1, sm: 1.5 },
          pr: { lg: 0.5 },
        }}
      >
        <Box>
          <Typography
            sx={{
              color: coastal.colors.text,
              ...coastal.type.eyebrow,
              textTransform: "uppercase",
              mb: 1,
            }}
          >
            Your Swedish study library
          </Typography>
          <Typography
            component="h1"
            sx={{
              color: coastal.colors.text,
              fontFamily: coastal.fonts.heading,
              ...coastal.type.hero,
            }}
          >
            Vocabulary
          </Typography>
          <Typography
            sx={{ color: coastal.colors.text, ...coastal.type.description, mt: 1.25 }}
          >
            Find, refine, and prioritise the words you want to remember.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: { xs: 1, lg: coastal.spacing.heroActionGap }, flexShrink: 0, width: { xs: "100%", lg: "auto" } }}>
          <CustomButton
            variant="secondary"
            startIcon={<BarChartIcon fontSize="small" />}
            aria-label="Open vocabulary statistics"
            onClick={() => { setStatsModalOpen(true); void refetchStats(); }}
            sx={{
              ...heroActionStyles,
              fontWeight: 400,
              minWidth: { xs: 0, lg: 128 },
              color: coastal.colors.text,
              border: coastalBorder,
              backgroundColor: coastal.colors.surface,
              "&:hover": { backgroundColor: coastal.colors.hover },
              "&:active": { backgroundColor: coastal.colors.secondaryActionPressed },
            }}
          >
            Statistics
          </CustomButton>
          <CustomButton
            variant="primary"
            startIcon={<AddIcon fontSize="small" />}
            onClick={() => openEditModal(null)}
            sx={{ ...heroActionStyles, fontWeight: 700, minWidth: { xs: 0, lg: 144 } }}
          >
            Add word
          </CustomButton>
        </Box>
      </Box>

      {boostError && (
        <Typography role="alert" sx={{ color: coastal.colors.error, ...coastal.type.meta }}>
          {boostError}
        </Typography>
      )}

      <VocabularyLedger
        items={recentVocabulary}
        searchTerm={searchTerm}
        hasActiveSearch={Boolean(activeSearchTerm)}
        preciseSearch={preciseSearch}
        loading={loading && !isInitialLoad}
        loadingMore={loadingMore}
        hasMore={hasMore}
        error={error}
        boostingItemIds={boostingItemIds}
        loadMoreSentinelRef={loadMoreSentinelRef}
        onSearchTermChange={setSearchTerm}
        onSearch={() => setActiveSearchTerm(searchTerm)}
        onClearSearch={() => {
          setSearchTerm("");
          setActiveSearchTerm("");
        }}
        onPreciseSearchChange={setPreciseSearch}
        onItemClick={openEditModal}
        onBoostPriority={(event, item) => void handleBoostPriority(event, item)}
      />

      <AddEditVocabularyModal
        visualTheme="coastal"
        open={isEditModalOpen}
        item={editingItem}
        onClose={closeEditModal}
        onSave={handleSaveEdit}
        onDelete={handleDelete}
        onLookup={lookupVocabularyItem}
        onLookupFound={openEditModal}
      />
      <VocabularyStatsModal
        open={statsModalOpen}
        onClose={() => setStatsModalOpen(false)}
        stats={stats}
        statsLoading={statsLoading}
        statsError={statsError}
      />
    </Box>
  );
};

const VocabularyView = () => (
  <ThemeProvider theme={coastalTheme}>
    <Box sx={{ fontFamily: coastal.fonts.ui, color: coastal.colors.text }}>
      <VocabularyViewContent />
    </Box>
  </ThemeProvider>
);

export default VocabularyView;
