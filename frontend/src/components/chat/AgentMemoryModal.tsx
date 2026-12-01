import { coastal, coastalBorder } from "../../theme/coastalStone";
import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  IconButton,
  Chip,
  Card,
  CardContent,
  CardActions,
  CircularProgress,
  FormControl,
  Collapse,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Tooltip,
  Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import CheckIcon from "@mui/icons-material/Check";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import TuneIcon from "@mui/icons-material/Tune";
import PsychologyIcon from "@mui/icons-material/Psychology";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import LightbulbOutlinedIcon from "@mui/icons-material/LightbulbOutlined";
import {
  analyzerShellGradients,
  buildAnalyzerShellSx,
  CustomButton,
  TabNavigation,
} from "../ui";
import useMemoryItems, {
  type MemoryItem,
  type MemoryCategory,
  type MemoryItemCreate,
  type MemorySortBy,
  type SortDirection,
} from "../../hooks/useMemoryItems";

interface AgentMemoryModalProps {
  open: boolean;
  onClose: () => void;
  refreshToken?: number;
}

const CATEGORIES: { id: MemoryCategory; label: string }[] = [
  { id: "personal_info", label: "Personal Info" },
  { id: "area_to_improve", label: "Areas to Improve" },
];

const STATUS_OPTIONS: Record<
  string,
  {
    label: string;
    color:
      | "default"
      | "primary"
      | "secondary"
      | "error"
      | "info"
      | "success"
      | "warning";
  }
> = {
  // Common/Personal Info
  active: { label: "Active", color: "info" },
  outdated: { label: "Outdated", color: "default" },
  // Areas to Improve
  struggling: { label: "Struggling", color: "error" },
  improving: { label: "Improving", color: "warning" },
  mastered: { label: "Mastered", color: "success" },
};

const STATUS_VALUES_BY_CATEGORY: Record<MemoryCategory, string[]> = {
  personal_info: ["active", "outdated"],
  area_to_improve: ["struggling", "improving", "mastered"],
};

const PRIORITY_OPTIONS = [
  { value: "", label: "P9 (default lowest)" },
  { value: "0", label: "P0 (highest)" },
  { value: "1", label: "P1" },
  { value: "2", label: "P2" },
  { value: "3", label: "P3" },
  { value: "4", label: "P4" },
  { value: "5", label: "P5" },
  { value: "6", label: "P6" },
  { value: "7", label: "P7" },
  { value: "8", label: "P8" },
  { value: "9", label: "P9 (lowest)" },
];

const MEMORY_FONT_FAMILY = coastal.fonts.ui;
const MEMORY_PRIMARY_TEXT = coastal.colors.text;
const MEMORY_SECONDARY_TEXT = coastal.colors.secondary;
const MEMORY_MUTED_TEXT = coastal.colors.secondary;
const MEMORY_BORDER = coastalBorder;

const memoryPanelSx = {
  border: MEMORY_BORDER,
  borderRadius: "1rem",
  backgroundColor: coastal.colors.surface,
  boxShadow: "none",
};

const getPriorityChipStyles = (priority: number | null | undefined) => {
  if (priority == null) {
    return { bgcolor: coastal.colors.disabledSurface, color: coastal.colors.disabled };
  }
  if (priority <= 2) {
    return { bgcolor: coastal.colors.errorSurface, color: coastal.colors.error };
  }
  if (priority <= 5) {
    return { bgcolor: coastal.colors.warningSurface, color: coastal.colors.warning };
  }
  return { bgcolor: coastal.colors.navigation, color: coastal.colors.secondary };
};

const getStatusChipStyles = (status: string) => {
  switch (status) {
    case "struggling":
      return {
        bgcolor: coastal.colors.errorSurface,
        color: coastal.colors.error,
        border: coastalBorder,
      };
    case "improving":
      return {
        bgcolor: coastal.colors.warningSurface,
        color: coastal.colors.warning,
        border: coastalBorder,
      };
    case "mastered":
    case "active":
      return {
        bgcolor: coastal.colors.successSurface,
        color: coastal.colors.success,
        border: coastalBorder,
      };
    default:
      return {
        bgcolor: coastal.colors.navigation,
        color: MEMORY_MUTED_TEXT,
        border: MEMORY_BORDER,
      };
  }
};

const CATEGORY_HELP_TEXT: Record<MemoryCategory, string> = {
  personal_info:
    "These are the personal details your teacher uses to keep guidance relevant and consistent.",
  area_to_improve:
    "These are areas where you've shown difficulty. Focus on them to improve faster!",
};

const MEMORY_DATE_LOCALE = "en-GB";
const textFieldStyles = {
  "& .MuiOutlinedInput-root": {
    color: MEMORY_PRIMARY_TEXT,
    fontFamily: MEMORY_FONT_FAMILY,
    backgroundColor: coastal.colors.inputSurface,
    borderRadius: 1.5,
    "& fieldset": { borderColor: coastal.colors.controlBorder },
    "&:hover fieldset": { borderColor: coastal.colors.secondary },
    "&.Mui-focused fieldset": { borderColor: coastal.colors.focus },
  },
  "& .MuiInputLabel-root": {
    color: coastal.colors.secondary,
    fontFamily: MEMORY_FONT_FAMILY,
    "&.Mui-focused": { color: coastal.colors.focus },
  },
  "& .MuiSelect-icon": {
    color: MEMORY_MUTED_TEXT,
  },
};

const AgentMemoryModal: React.FC<AgentMemoryModalProps> = ({
  open,
  onClose,
  refreshToken = 0,
}) => {
  const dialogPaperRef = useRef<HTMLDivElement | null>(null);
  const [isCompactLayout, setIsCompactLayout] = useState(false);
  const [activeTab, setActiveTab] = useState<MemoryCategory>("personal_info");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<MemorySortBy>("updated_at");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const {
    items,
    loading,
    error,
    hasMore,
    fetchItems,
    createItem,
    updateItem,
    updatePriority,
    deleteItem,
    clearCategory,
    checkMaintenanceStatus,
  } = useMemoryItems();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MemoryItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [editingPriorityId, setEditingPriorityId] = useState<number | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [formData, setFormData] = useState<MemoryItemCreate>({
    category: "personal_info",
    key: "",
    content: "",
    status: undefined,
    priority: null,
  });

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const refreshTimerRef = useRef<number | null>(null);
  const maintenancePollCycleRef = useRef(0);
  const lastHandledRefreshTokenRef = useRef<number>(refreshToken);
  const displayedCountLabel = `${items.length} item${items.length === 1 ? "" : "s"}`;
  const showStatusControls = activeTab === "area_to_improve";
  const sortSummaryLabel =
    sortBy === "priority"
      ? sortDirection === "asc"
        ? "Priority low-high"
        : "Priority high-low"
      : sortDirection === "asc"
        ? "Oldest first"
        : "Newest first";
  const statusSummaryLabel =
    statusFilter === "all"
      ? "All statuses"
      : (STATUS_OPTIONS[statusFilter]?.label ?? statusFilter);

  const getItemTitle = (item: MemoryItem): string => {
    if (!item.metadata_json) return item.key;
    try {
      const meta = JSON.parse(item.metadata_json) as { title?: unknown };
      if (typeof meta?.title === "string" && meta.title.trim()) {
        return meta.title.trim();
      }
    } catch {
      // ignore invalid metadata_json
    }
    return item.key;
  };

  const copyKeyToClipboard = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key);
    } catch (err) {
      console.error("Failed to copy key", err);
    }
  };

  const refreshActiveItems = useCallback(async () => {
    const requestedStatus =
      activeTab === "personal_info"
        ? "active"
        : statusFilter === "all"
          ? undefined
          : statusFilter;
    await fetchItems(
      activeTab,
      requestedStatus,
      true,
      sortBy,
      sortDirection,
    );
  }, [activeTab, fetchItems, sortBy, sortDirection, statusFilter]);

  const refreshActiveItemsRef = useRef(refreshActiveItems);
  useEffect(() => {
    refreshActiveItemsRef.current = refreshActiveItems;
  }, [refreshActiveItems]);

  useEffect(() => {
    if (open) {
      void refreshActiveItems();
    }
  }, [open, activeTab, statusFilter, sortBy, sortDirection, refreshActiveItems]);

  useEffect(() => {
    if (!open || lastHandledRefreshTokenRef.current === refreshToken) {
      return;
    }

    setSyncNotice("Teacher memory is refreshing after the new chat reset.");

    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }

    let cancelled = false;
    const cycleId = maintenancePollCycleRef.current + 1;
    maintenancePollCycleRef.current = cycleId;
    const POLL_INTERVAL_MS = 5000;
    const STATUS_REQUEST_TIMEOUT_MS = 4000;
    const MAX_DURATION_MS = 240000; // 240 seconds backend timeout
    const startTime = Date.now();
    const isCurrentCycle = () => !cancelled && maintenancePollCycleRef.current === cycleId;
    const markRefreshHandled = () => {
      lastHandledRefreshTokenRef.current = refreshToken;
    };

    const getMaintenanceStatusWithTimeout = async (): Promise<boolean | null> => {
      let timeoutId: number | undefined;
      const timeoutPromise = new Promise<null>((resolve) => {
        timeoutId = window.setTimeout(() => resolve(null), STATUS_REQUEST_TIMEOUT_MS);
      });
      try {
        return await Promise.race<boolean | null>([
          Promise.resolve(checkMaintenanceStatus()).catch(() => null),
          timeoutPromise,
        ]);
      } finally {
        if (timeoutId !== undefined) {
          window.clearTimeout(timeoutId);
        }
      }
    };

    const checkStatusAndSchedule = async () => {
      if (!isCurrentCycle()) {
        return;
      }

      const isRunning = await getMaintenanceStatusWithTimeout();
      if (!isCurrentCycle()) {
        return;
      }

      if (!isRunning) {
        if (isRunning === null) {
          const elapsedAfterError = Date.now() - startTime;
          if (elapsedAfterError >= MAX_DURATION_MS) {
            if (isCurrentCycle()) {
              await refreshActiveItemsRef.current();
            }
            if (isCurrentCycle()) {
              markRefreshHandled();
              setSyncNotice(null);
            }
            return;
          }

          refreshTimerRef.current = window.setTimeout(() => {
            void checkStatusAndSchedule();
          }, POLL_INTERVAL_MS);
          return;
        }

        if (isCurrentCycle()) {
          await refreshActiveItemsRef.current();
        }
        if (isCurrentCycle()) {
          markRefreshHandled();
          setSyncNotice(null);
        }
        return;
      }

      const elapsed = Date.now() - startTime;
      if (elapsed >= MAX_DURATION_MS) {
        if (isCurrentCycle()) {
          // Safety timeout reached: fetch items one last time and hide notice
          await refreshActiveItemsRef.current();
        }
        if (isCurrentCycle()) {
          markRefreshHandled();
          setSyncNotice(null);
        }
        return;
      }

      // Schedule next check
      refreshTimerRef.current = window.setTimeout(() => {
        void checkStatusAndSchedule();
      }, POLL_INTERVAL_MS);
    };

    // Wait 5 seconds before checking status for the first time
    refreshTimerRef.current = window.setTimeout(() => {
      void checkStatusAndSchedule();
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    };
  }, [open, refreshToken, checkMaintenanceStatus]);

  useEffect(() => {
    if (!open) {
      setConfirmDeleteId(null);
      setConfirmClear(false);
      setEditingPriorityId(null);
      setIsFiltersOpen(false);
      setSyncNotice(null);
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    }
  }, [open]);

  useEffect(() => {
    const paper = dialogPaperRef.current;

    const updateCompactLayout = () => {
      const measuredWidth = paper?.clientWidth ?? 0;
      if (measuredWidth > 0) {
        setIsCompactLayout(measuredWidth < 760);
        return;
      }

      if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
        setIsCompactLayout(window.matchMedia("(max-width: 760px)").matches);
      }
    };

    updateCompactLayout();

    if (typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(() => {
      updateCompactLayout();
    });
    if (paper) {
      observer.observe(paper);
    }
    return () => observer.disconnect();
  }, [open]);

  const handleScroll = useCallback(() => {
    if (!scrollContainerRef.current || loading || !hasMore) return;

    const { scrollTop, scrollHeight, clientHeight } =
      scrollContainerRef.current;
    if (scrollHeight - scrollTop <= clientHeight + 100) {
      fetchItems(
        activeTab,
        statusFilter === "all" ? undefined : statusFilter,
        false,
        sortBy,
        sortDirection,
      );
    }
  }, [loading, hasMore, fetchItems, activeTab, statusFilter, sortBy, sortDirection]);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId as MemoryCategory);
    setStatusFilter("all");
    setSortBy("updated_at");
    setSortDirection("desc");
    setIsFiltersOpen(false);
    setConfirmDeleteId(null);
    setConfirmClear(false);
    setEditingPriorityId(null);
  };

  const handleOpenForm = (item?: MemoryItem) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        category: item.category,
        key: item.key,
        content: item.content,
        status: item.status,
        priority: item.priority,
      });
    } else {
      setEditingItem(null);
      setFormData({
        category: activeTab,
        key: "",
        content: "",
        status: undefined,
        priority: null,
      });
    }
    setIsFormOpen(true);
  };

  const handleSaveItem = async () => {
    try {
      if (editingItem) {
        await updateItem(editingItem.id, {
          key: formData.key,
          content: formData.content,
          status: formData.category === "area_to_improve" ? formData.status : undefined,
          priority: formData.category === "area_to_improve" ? formData.priority : undefined,
        });
      } else {
        await createItem(formData);
      }
      setSyncNotice(null);
      setIsFormOpen(false);
      setEditingItem(null);
    } catch (err) {
      console.error("Failed to save memory item", err);
    }
  };

  const handleDelete = async (id: number) => {
    setConfirmDeleteId(id);
  };

  const handleClearCategory = async () => {
    setConfirmClear(true);
  };

  const handlePriorityChange = async (id: number, value: string) => {
    const priority = value === "" ? null : Number(value);
    setEditingPriorityId(null);
    try {
      await updatePriority(id, priority);
      setSyncNotice(null);
    } catch (err) {
      console.error("Failed to update memory priority", err);
      setSyncNotice("That memory item changed during background cleanup. Refreshed the list.");
      await refreshActiveItems();
    }
  };

  const renderStatusMenuItems = (category: MemoryCategory) =>
    STATUS_VALUES_BY_CATEGORY[category].map((val) => {
      const info = STATUS_OPTIONS[val];
      return (
        <MenuItem key={val} value={val}>
          {info?.label ?? val}
        </MenuItem>
      );
    });

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth={false}
        sx={{
          "& .MuiBackdrop-root": {
            bgcolor: coastal.colors.backdrop,
          },
        }}
        PaperProps={{
          ref: dialogPaperRef,
          sx: {
            ...buildAnalyzerShellSx(analyzerShellGradients.results),
            width: { xs: "calc(100vw - 16px)", sm: "calc(100vw - 48px)", lg: "1220px" },
            maxWidth: "1220px",
            maxHeight: { xs: "calc(100vh - 16px)", sm: "calc(100vh - 40px)" },
            color: MEMORY_PRIMARY_TEXT,
            fontFamily: MEMORY_FONT_FAMILY,
            overflow: "hidden",
            "& .MuiTypography-root, & .MuiButton-root, & .MuiInputBase-root, & .MuiInputLabel-root, & .MuiChip-root": {
              fontFamily: MEMORY_FONT_FAMILY,
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            px: { xs: 2.25, md: 4.5 },
            pt: { xs: 1.75, md: 4 },
            pb: { xs: 1.5, md: 2.5 },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1.5, md: 2 } }}>
            <PsychologyIcon
              sx={{ color: coastal.colors.success, fontSize: { xs: "2rem", md: "2.5rem" } }}
            />
            <Box>
              <Typography
                variant="h6"
                fontWeight="bold"
                sx={{
                  color: MEMORY_PRIMARY_TEXT,
                  fontSize: { xs: "1.25rem", md: "1.45rem" },
                  lineHeight: 1.1,
                  letterSpacing: "-0.02em",
                  mb: 0.35,
                }}
              >
                Teacher&apos;s Memory
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: MEMORY_SECONDARY_TEXT, fontSize: { xs: "0.8rem", md: "0.9rem" } }}
              >
                What your teacher remembers about your learning journey
              </Typography>
            </Box>
          </Box>
          <IconButton
            onClick={onClose}
            sx={{
              color: MEMORY_MUTED_TEXT,
              mt: { xs: -0.5, md: -1 },
              mr: { xs: -0.5, md: -1 },
              "&:hover": { bgcolor: coastal.colors.navigation, color: MEMORY_PRIMARY_TEXT },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <TabNavigation
          tabs={CATEGORIES}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          containerSx={{
            px: { xs: 2.25, md: 4.5 },
            borderColor: coastal.colors.border,
          }}
          tabsSx={{
            display: "grid",
            gridTemplateColumns: `repeat(${CATEGORIES.length}, minmax(0, 1fr))`,
            gap: { xs: 0.5, md: 1.5 },
            alignItems: "stretch",
          }}
          buttonSx={{
            px: { xs: 0.5, md: 0 },
            py: { xs: 1, md: 1.15 },
            color: MEMORY_MUTED_TEXT,
            fontSize: { xs: "0.82rem", md: "0.9rem" },
            fontWeight: 500,
            whiteSpace: "normal",
            textAlign: "center",
            lineHeight: { xs: 1.25, md: 1.35 },
            minWidth: 0,
            "&:hover": {
              color: MEMORY_PRIMARY_TEXT,
            },
          }}
          activeButtonSx={{
            color: coastal.colors.focus,
            fontWeight: 700,
            "&:hover": {
              color: coastal.colors.focus,
            },
          }}
        />

        <DialogContent
          sx={{
            px: { xs: 2.25, md: 4.5 },
            pt: { xs: 2, md: 2.25 },
            pb: { xs: 2.25, md: 3 },
            height: { xs: "auto", md: "68vh" },
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box
            sx={{
              ...memoryPanelSx,
              p: { xs: 1.25, sm: 2, md: 2.25 },
              mb: 2,
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "stretch", sm: "center" },
                justifyContent: "space-between",
                gap: 1,
              }}
            >
              <Typography
                variant="body2"
                sx={{ color: MEMORY_SECONDARY_TEXT, whiteSpace: "nowrap", fontSize: { xs: "0.8rem", md: "0.84rem" } }}
              >
                {displayedCountLabel}
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  gap: 1,
                  flexWrap: "wrap",
                  justifyContent: { xs: "stretch", sm: "flex-end" },
                }}
              >
                <CustomButton
                  variant="secondary"
                  onClick={() => handleOpenForm()}
                  startIcon={<AddIcon />}
                  sx={{
                    border: MEMORY_BORDER,
                    bgcolor: coastal.colors.inputSurface,
                    color: MEMORY_MUTED_TEXT,
                    px: 2.5,
                    minHeight: 42,
                    flex: { xs: "1 1 0", sm: "0 0 auto" },
                    "&:hover": {
                      bgcolor: coastal.colors.selected,
                      color: MEMORY_PRIMARY_TEXT,
                    },
                  }}
                >
                  Add Item
                </CustomButton>

                {isCompactLayout ? (
                  <CustomButton
                    variant="secondary"
                    onClick={() => setIsFiltersOpen((current) => !current)}
                    startIcon={<TuneIcon />}
                    endIcon={isFiltersOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    aria-expanded={isFiltersOpen}
                    aria-controls="memory-mobile-filters"
                    sx={{
                      border: MEMORY_BORDER,
                      color: MEMORY_MUTED_TEXT,
                      minHeight: 42,
                      flex: "1 1 0",
                    }}
                  >
                    Filters
                  </CustomButton>
                ) : (
                  <>
                    {confirmClear ? (
                      <>
                        <CustomButton
                          variant="secondary"
                          onClick={async () => {
                            await clearCategory(activeTab);
                            setConfirmClear(false);
                          }}
                          disabled={items.length === 0}
                          sx={{
                            color: coastal.colors.error,
                            border: coastalBorder,
                            bgcolor: coastal.colors.errorSurface,
                            "&:hover": { bgcolor: coastal.colors.errorSurface },
                          }}
                        >
                          Confirm Clear
                        </CustomButton>
                        <CustomButton
                          variant="secondary"
                          onClick={() => setConfirmClear(false)}
                          sx={{
                            border: MEMORY_BORDER,
                          }}
                        >
                          Cancel
                        </CustomButton>
                      </>
                    ) : (
                      <CustomButton
                        variant="secondary"
                        onClick={handleClearCategory}
                        disabled={items.length === 0}
                        sx={{
                          color: coastal.colors.error,
                          "&:hover": { bgcolor: coastal.colors.errorSurface },
                        }}
                      >
                        Clear Category
                      </CustomButton>
                    )}
                  </>
                )}
              </Box>
            </Box>

            {isCompactLayout && (
              <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap", mt: 1.25 }}>
                {showStatusControls && (
                  <Chip
                    label={statusSummaryLabel}
                    size="small"
                    sx={{
                      bgcolor: coastal.colors.inputSurface,
                      color: MEMORY_MUTED_TEXT,
                      border: MEMORY_BORDER,
                    }}
                  />
                )}
                <Chip
                  label={sortSummaryLabel}
                  size="small"
                  sx={{
                    bgcolor: coastal.colors.inputSurface,
                    color: MEMORY_MUTED_TEXT,
                    border: MEMORY_BORDER,
                  }}
                />
              </Box>
            )}

            <Collapse in={!isCompactLayout || isFiltersOpen} id="memory-mobile-filters">
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: { xs: 1.25, md: 1.5 },
                  alignItems: { xs: "stretch", md: "flex-end" },
                  mt: 1.5,
                }}
              >
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(3, minmax(0, 1fr))" },
                    gap: { xs: 1, md: 1.5 },
                    flex: "1 1 560px",
                    minWidth: 0,
                  }}
                >
                  {showStatusControls && (
                    <FormControl size="small" sx={{ minWidth: 0, ...textFieldStyles }}>
                      <Typography
                        id="status-filter-label"
                        component="label"
                        sx={{ mb: 0.5, color: MEMORY_MUTED_TEXT, fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}
                      >
                        Status
                      </Typography>
                      <Select
                        labelId="status-filter-label"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                      >
                        <MenuItem value="all">All statuses</MenuItem>
                        {renderStatusMenuItems(activeTab)}
                      </Select>
                    </FormControl>
                  )}

                  <FormControl size="small" sx={{ minWidth: 0, ...textFieldStyles }}>
                    <Typography
                      id="sort-by-label"
                      component="label"
                      sx={{ mb: 0.5, color: MEMORY_MUTED_TEXT, fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}
                    >
                      Sort by
                    </Typography>
                    <Select
                      labelId="sort-by-label"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as MemorySortBy)}
                    >
                      <MenuItem value="updated_at">Last updated</MenuItem>
                      {activeTab === "area_to_improve" && (
                        <MenuItem value="priority">Priority</MenuItem>
                      )}
                    </Select>
                  </FormControl>

                  <FormControl size="small" sx={{ minWidth: 0, ...textFieldStyles }}>
                    <Typography
                      id="sort-direction-label"
                      component="label"
                      sx={{ mb: 0.5, color: MEMORY_MUTED_TEXT, fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}
                    >
                      Direction
                    </Typography>
                    <Select
                      labelId="sort-direction-label"
                      value={sortDirection}
                      onChange={(e) => setSortDirection(e.target.value as SortDirection)}
                    >
                      <MenuItem value="asc">Ascending</MenuItem>
                      <MenuItem value="desc">Descending</MenuItem>
                    </Select>
                  </FormControl>
                </Box>

                {isCompactLayout && (
                  <Box
                    sx={{
                      display: "flex",
                      gap: 1,
                      flexWrap: "wrap",
                      width: "100%",
                    }}
                  >
                    {confirmClear ? (
                      <>
                        <CustomButton
                          variant="secondary"
                          onClick={async () => {
                            await clearCategory(activeTab);
                            setConfirmClear(false);
                          }}
                          disabled={items.length === 0}
                          sx={{
                            color: coastal.colors.error,
                            border: coastalBorder,
                            bgcolor: coastal.colors.errorSurface,
                            flex: "1 1 0",
                            "&:hover": { bgcolor: coastal.colors.errorSurface },
                          }}
                        >
                          Confirm Clear
                        </CustomButton>
                        <CustomButton
                          variant="secondary"
                          onClick={() => setConfirmClear(false)}
                          sx={{
                            border: MEMORY_BORDER,
                            flex: "1 1 0",
                          }}
                        >
                          Cancel
                        </CustomButton>
                      </>
                    ) : (
                      <CustomButton
                        variant="secondary"
                        onClick={handleClearCategory}
                        disabled={items.length === 0}
                        sx={{
                          color: coastal.colors.error,
                          width: "100%",
                          "&:hover": { bgcolor: coastal.colors.errorSurface },
                        }}
                      >
                        Clear Category
                      </CustomButton>
                    )}
                  </Box>
                )}
              </Box>
            </Collapse>
          </Box>

          <Box
            ref={scrollContainerRef}
            onScroll={handleScroll}
            sx={{
              flexGrow: 1,
              overflowY: "auto",
              pr: { xs: 0.25, md: 0.5 },
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            {error && (
              <Box
                sx={{
                  p: 2,
                  bgcolor: coastal.colors.errorSurface,
                  border: coastalBorder,
                  borderRadius: 1,
                }}
              >
                <Typography color="error">{error}</Typography>
              </Box>
            )}

            {syncNotice && (
              <Box
                sx={{
                  p: 2,
                  bgcolor: coastal.colors.successSurface,
                  border: coastalBorder,
                  borderRadius: 1,
                }}
              >
                <Typography sx={{ color: coastal.colors.success, fontSize: "0.9rem" }}>{syncNotice}</Typography>
              </Box>
            )}

            {items.length === 0 && !loading && (
              <Box sx={{ py: 8, textAlign: "center", color: MEMORY_SECONDARY_TEXT }}>
                <Typography variant="body1" sx={{ color: MEMORY_PRIMARY_TEXT }}>
                  No memory items found in this category.
                </Typography>
                <Typography variant="body2" sx={{ color: MEMORY_SECONDARY_TEXT, fontSize: "0.85rem" }}>
                  The agent will add information here as you chat.
                </Typography>
              </Box>
            )}

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: 2,
              }}
            >
              {items.map((item) => (
                <Card
                  key={item.id}
                  sx={{
                    ...memoryPanelSx,
                    bgcolor: coastal.colors.surface,
                    color: MEMORY_PRIMARY_TEXT,
                    transition: "border-color 160ms ease, background-color 160ms ease",
                    "&:hover": {
                      borderColor: coastal.colors.controlBorder,
                      bgcolor: coastal.colors.hover,
                    },
                  }}
                >
                  <CardContent
                    sx={{
                      p: { xs: 2, md: 2.5 },
                      pb: 1.5,
                      display: "flex",
                      flexDirection: "column",
                      gap: 2,
                    }}
                  >
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "minmax(0, 1fr) auto" },
                        gap: 1.5,
                        alignItems: "flex-start",
                      }}
                    >
                      <Box sx={{ minWidth: 0, pr: { lg: 1 }, width: "100%" }}>
                        <Typography
                          variant="subtitle1"
                          fontWeight="bold"
                          sx={{
                            color: coastal.colors.success,
                            fontSize: { xs: "1.1rem", md: "1.18rem" },
                            lineHeight: 1.35,
                            mb: 1.25,
                            overflowWrap: "anywhere",
                          }}
                        >
                          {getItemTitle(item)}
                        </Typography>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.75,
                            minWidth: 0,
                          }}
                        >
                          <Tooltip title={item.key}>
                            <Typography
                              variant="body2"
                              sx={{
                                color: MEMORY_SECONDARY_TEXT,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                minWidth: 0,
                                fontSize: { xs: "0.88rem", md: "0.95rem" },
                              }}
                            >
                              {item.key}
                            </Typography>
                          </Tooltip>
                          <Tooltip title="Copy key">
                            <IconButton
                              size="small"
                              onClick={() => copyKeyToClipboard(item.key)}
                              sx={{
                                color: MEMORY_SECONDARY_TEXT,
                                p: 0.25,
                                "&:hover": { color: MEMORY_PRIMARY_TEXT, bgcolor: "transparent" },
                              }}
                              aria-label="Copy memory item key"
                            >
                              <ContentCopyIcon fontSize="inherit" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 0.75,
                          flexWrap: "wrap",
                          justifyContent: { xs: "flex-start", lg: "flex-end" },
                          width: "100%",
                          minWidth: 0,
                        }}
                      >
                        {/* Priority badge — area_to_improve only */}
                        {item.category === "area_to_improve" && (
                          editingPriorityId === item.id ? (
                            <Select
                              value={String(item.priority ?? "")}
                              size="small"
                              autoFocus
                              onChange={(e) => handlePriorityChange(item.id, e.target.value)}
                              onClose={() => setEditingPriorityId(null)}
                              aria-label="Priority selector"
                              sx={{
                                color: MEMORY_PRIMARY_TEXT,
                                fontSize: "0.74rem",
                                height: 30,
                                minWidth: 78,
                                bgcolor: coastal.colors.inputSurface,
                                ".MuiOutlinedInput-notchedOutline": {
                                  borderColor: coastal.colors.controlBorder,
                                },
                                ".MuiSvgIcon-root": { color: MEMORY_PRIMARY_TEXT },
                              }}
                            >
                              {PRIORITY_OPTIONS.map((opt) => (
                                <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: "0.75rem" }}>
                                  {opt.label}
                                </MenuItem>
                              ))}
                            </Select>
                          ) : (
                            <Tooltip title="Click to set priority">
                              <Chip
                                label={item.priority != null ? `P${item.priority}` : "P–"}
                                size="small"
                                onClick={() => setEditingPriorityId(item.id)}
                                aria-label="Priority badge"
                                sx={{
                                  height: 28,
                                  fontSize: "0.78rem",
                                  fontWeight: "bold",
                                  cursor: "pointer",
                                  borderRadius: "999px",
                                  ...getPriorityChipStyles(item.priority),
                                  "&:hover": { opacity: 0.8 },
                                }}
                              />
                            </Tooltip>
                          )
                        )}
                        {item.category === "area_to_improve" && (
                          <Chip
                            label={STATUS_OPTIONS[item.status]?.label || item.status}
                            size="small"
                            sx={{
                              height: 28,
                              fontSize: "0.8rem",
                              fontWeight: "bold",
                              borderRadius: "999px",
                              ...getStatusChipStyles(item.status),
                            }}
                          />
                        )}
                      </Box>
                    </Box>
                    <Typography
                      variant="body1"
                      sx={{
                        whiteSpace: "pre-wrap",
                        color: MEMORY_PRIMARY_TEXT,
                        lineHeight: 1.65,
                        minHeight: { md: 110 },
                      }}
                    >
                      {item.content}
                    </Typography>
                    <Divider sx={{ borderColor: coastal.colors.border }} />
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 1,
                        flexWrap: "wrap",
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.85, color: MEMORY_SECONDARY_TEXT }}>
                        <CalendarTodayOutlinedIcon sx={{ fontSize: "0.95rem" }} />
                        <Typography variant="body2" sx={{ fontSize: "0.8rem", color: MEMORY_SECONDARY_TEXT }}>
                          Updated {new Date(item.updated_at).toLocaleDateString(MEMORY_DATE_LOCALE)}
                        </Typography>
                      </Box>
                      <CardActions sx={{ justifyContent: "flex-end", p: 0, gap: 0.25 }}>
                        <IconButton
                          size="small"
                          onClick={() => handleOpenForm(item)}
                          aria-label="Edit item"
                          sx={{ color: coastal.colors.secondary }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        {confirmDeleteId === item.id ? (
                          <>
                            <IconButton
                              size="small"
                              onClick={async () => {
                                try {
                                  await deleteItem(item.id);
                                  setSyncNotice(null);
                                  setConfirmDeleteId(null);
                                } catch (err) {
                                  console.error("Failed to delete memory item", err);
                                  setConfirmDeleteId(null);
                                  setSyncNotice(
                                    "That memory item changed during background cleanup. Refreshed the list.",
                                  );
                                  await refreshActiveItems();
                                }
                              }}
                              aria-label="Confirm delete"
                              sx={{ color: coastal.colors.error }}
                            >
                              <CheckIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={() => setConfirmDeleteId(null)}
                              aria-label="Cancel delete"
                              sx={{ color: coastal.colors.secondary }}
                            >
                              <CloseIcon fontSize="small" />
                            </IconButton>
                          </>
                        ) : (
                          <IconButton
                            size="small"
                            onClick={() => handleDelete(item.id)}
                            aria-label="Delete item"
                            sx={{ color: coastal.colors.error }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        )}
                      </CardActions>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>

            <Box
              sx={{
                ...memoryPanelSx,
                display: "flex",
                alignItems: "center",
                gap: 1.25,
                px: { xs: 1.5, md: 2 },
                py: 1.5,
              }}
            >
              <LightbulbOutlinedIcon
                sx={{ color: coastal.colors.success, fontSize: "1.05rem", flexShrink: 0 }}
              />
              <Typography
                variant="body2"
                sx={{ color: MEMORY_MUTED_TEXT, fontSize: { xs: "0.84rem", md: "0.9rem" } }}
              >
                {CATEGORY_HELP_TEXT[activeTab]}
              </Typography>
            </Box>

            {loading && (
              <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
                <CircularProgress size={24} />
              </Box>
            )}
          </Box>
        </DialogContent>
      </Dialog>

      {/* Item Form Dialog */}
      <Dialog
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        PaperProps={{
          sx: {
            ...buildAnalyzerShellSx(analyzerShellGradients.processing),
            width: { xs: "calc(100vw - 32px)", sm: 480 },
            color: MEMORY_PRIMARY_TEXT,
            fontFamily: MEMORY_FONT_FAMILY,
            "& .MuiTypography-root, & .MuiButton-root, & .MuiInputBase-root, & .MuiInputLabel-root": {
              fontFamily: MEMORY_FONT_FAMILY,
            },
          },
        }}
      >
        <DialogTitle sx={{ fontSize: "1.2rem", fontWeight: 700 }}>
          {editingItem ? "Edit Memory Item" : "Add Memory Item"}
        </DialogTitle>
        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
            pt: 2,
            minWidth: { xs: 0, sm: 400 },
          }}
        >
          <TextField
            label="Key"
            value={formData.key}
            onChange={(e) => setFormData({ ...formData, key: e.target.value })}
            fullWidth
            required
            placeholder="e.g. topic-name, interest-label"
            sx={textFieldStyles}
          />
          <TextField
            label="Content"
            value={formData.content}
            onChange={(e) =>
              setFormData({ ...formData, content: e.target.value })
            }
            fullWidth
            required
            multiline
            rows={3}
            placeholder="Describe what the agent should remember..."
            sx={textFieldStyles}
          />
          {formData.category === "area_to_improve" && (
            <FormControl fullWidth sx={textFieldStyles}>
              <InputLabel id="form-status-label">Status</InputLabel>
              <Select
                labelId="form-status-label"
                value={formData.status ?? ""}
                label="Status"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value ? String(e.target.value) : undefined,
                  })
                }
              >
                <MenuItem value="">Default</MenuItem>
                {renderStatusMenuItems(formData.category)}
              </Select>
            </FormControl>
          )}
          {/* Priority — only for area_to_improve */}
          {formData.category === "area_to_improve" && (
            <FormControl fullWidth sx={textFieldStyles}>
              <InputLabel id="form-priority-label">Priority</InputLabel>
              <Select
                labelId="form-priority-label"
                value={formData.priority !== null && formData.priority !== undefined ? String(formData.priority) : ""}
                label="Priority"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    priority: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
              >
                {PRIORITY_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <CustomButton
            variant="secondary"
            onClick={() => setIsFormOpen(false)}
          >
            Cancel
          </CustomButton>
          <CustomButton
            variant="save"
            onClick={handleSaveItem}
            disabled={!formData.key.trim() || !formData.content.trim()}
          >
            Save
          </CustomButton>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default AgentMemoryModal;
