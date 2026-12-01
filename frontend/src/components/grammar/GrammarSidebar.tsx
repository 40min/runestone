import { coastal, coastalFieldStyles, coastalFocus } from "../../theme/coastalStone";
import React from "react";
import {
  Box,
  Collapse,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import { ExpandLess, ExpandMore } from "@mui/icons-material";
import { BookOpen, Layers3 } from "lucide-react";
import { LoadingSpinner } from "../ui";
import SearchInput from "../ui/SearchInput";
import type { CheatsheetInfo } from "./types";

const selectedCheatsheetSx = {
  minHeight: 42,
  borderRadius: "0.7rem",
  color: coastal.colors.text,
  transition: "background-color 160ms ease, color 160ms ease, transform 160ms ease",
  "&:hover": {
    backgroundColor: coastal.colors.hover,
    color: coastal.colors.text,
    transform: "translateX(2px)",
  },
  "&.Mui-selected": {
    position: "relative",
    color: coastal.colors.text,
    background:
      coastal.colors.selected,
    boxShadow: "none",
    "&::before": {
      content: '""',
      position: "absolute",
      left: 0,
      top: 8,
      bottom: 8,
      width: 3,
      borderRadius: 999,
      backgroundColor: coastal.colors.success,
    },
    "&:hover": {
      background:
        coastal.colors.secondaryActionPressed,
    },
  },
};

const cheatsheetTextSx = {
  "& .MuiListItemText-primary": {
    color: "inherit",
    ...coastal.type.meta,
    fontWeight: 500,
  },
};

function groupCheatsheets(cheatsheets: CheatsheetInfo[]) {
  return cheatsheets.reduce<{
    generalCheatsheets: CheatsheetInfo[];
    categorizedCheatsheets: Record<string, CheatsheetInfo[]>;
  }>(
    (acc, cheatsheet) => {
      if (cheatsheet.category === "General") {
        acc.generalCheatsheets.push(cheatsheet);
      } else {
        if (!acc.categorizedCheatsheets[cheatsheet.category]) {
          acc.categorizedCheatsheets[cheatsheet.category] = [];
        }
        acc.categorizedCheatsheets[cheatsheet.category].push(cheatsheet);
      }
      return acc;
    },
    { generalCheatsheets: [], categorizedCheatsheets: {} }
  );
}

type CheatsheetListItemProps = {
  cheatsheet: CheatsheetInfo;
  selectedFilename: string | null;
  onSelect: (filename: string) => void;
  nested?: boolean;
};

function CheatsheetListItem({
  cheatsheet,
  selectedFilename,
  onSelect,
  nested = false,
}: CheatsheetListItemProps) {
  return (
    <ListItem disablePadding>
      <ListItemButton
        onClick={() => onSelect(cheatsheet.filename)}
        selected={selectedFilename === cheatsheet.filename}
        sx={nested ? { pl: 4, ...selectedCheatsheetSx } : selectedCheatsheetSx}
      >
        <ListItemText primary={cheatsheet.title} sx={cheatsheetTextSx} />
      </ListItemButton>
    </ListItem>
  );
}

type GrammarSidebarProps = {
  cheatsheets: CheatsheetInfo[];
  loading: boolean;
  selectedFilename: string | null;
  expandedCategories: Set<string>;
  onBackToStart: () => void;
  onSelectCheatsheet: (filename: string) => void;
  onToggleCategory: (category: string) => void;
  filterQuery: string;
  onFilterQueryChange: (value: string) => void;
};

function GrammarSidebar({
  cheatsheets,
  loading,
  selectedFilename,
  expandedCategories,
  onBackToStart,
  onSelectCheatsheet,
  onToggleCategory,
  filterQuery,
  onFilterQueryChange,
}: GrammarSidebarProps) {
  const {
    generalCheatsheets,
    categorizedCheatsheets,
    sortedCategoryKeys,
    visibleCheatsheetCount,
  } =
    React.useMemo(() => {
      const normalizedQuery = filterQuery.trim().toLocaleLowerCase();
      const visibleCheatsheets = normalizedQuery
        ? cheatsheets.filter(
            (cheatsheet) =>
              cheatsheet.title.toLocaleLowerCase().includes(normalizedQuery) ||
              cheatsheet.category.toLocaleLowerCase().includes(normalizedQuery)
          )
        : cheatsheets;
      const grouped = groupCheatsheets(visibleCheatsheets);
      return {
        ...grouped,
        sortedCategoryKeys: Object.keys(grouped.categorizedCheatsheets).sort(),
        visibleCheatsheetCount: visibleCheatsheets.length,
      };
    }, [cheatsheets, filterQuery]);

  return (
    <Box
      component="nav"
      aria-label="Grammar cheatsheet library"
      sx={{
        display: "flex",
        minWidth: 0,
        flexDirection: "column",
        color: coastal.colors.text,
      }}
    >
      <Box
        component="button"
        type="button"
        aria-label="Cheatsheet library"
        onClick={onBackToStart}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          width: "fit-content",
          mb: 2.5,
          color: coastal.colors.text,
          background: "none",
          border: 0,
          p: 0,
          font: "inherit",
          cursor: "pointer",
          textAlign: "left",
          "&:focus-visible": coastalFocus,
          "&:hover .library-title": {
            color: coastal.colors.success,
          },
        }}
      >
        <BookOpen
          size={26}
          strokeWidth={1.8}
          aria-hidden="true"
          style={{ color: coastal.colors.success }}
        />
        <Typography
          className="library-title"
          variant="h6"
          sx={{
            fontSize: "1.05rem",
            fontWeight: 700,
            transition: "color 160ms ease",
          }}
        >
          Cheatsheet library
        </Typography>
      </Box>

      <SearchInput
        value={filterQuery}
        onChange={(event) => onFilterQueryChange(event.target.value)}
        onClear={() => onFilterQueryChange("")}
        placeholder="Filter cheatsheets"
        ariaLabel="Filter cheatsheet library"
        clearLabel="Clear cheatsheet filter"
        sx={{ mb: 2.5, maxWidth: "none" }}
        inputSx={{
          ...coastalFieldStyles,
          "& .MuiOutlinedInput-root": {
            ...coastalFieldStyles["& .MuiOutlinedInput-root"],
            minHeight: 44,
          },
          "& .MuiInputBase-input": {
            ...coastalFieldStyles["& .MuiInputBase-input"],
            ...coastal.type.meta,
            py: 1.15,
          },
        }}
      />

      {loading && cheatsheets.length === 0 ? (
        <LoadingSpinner />
      ) : cheatsheets.length > 0 &&
        generalCheatsheets.length === 0 &&
        sortedCategoryKeys.length === 0 ? (
        <Typography sx={{ px: 1, py: 2, color: coastal.colors.secondary, ...coastal.type.meta }}>
          No cheatsheets match “{filterQuery}”.
        </Typography>
      ) : (
        <List disablePadding sx={{ display: "grid", gap: 0.5 }}>
          {generalCheatsheets.map((cheatsheet) => (
            <CheatsheetListItem
              key={cheatsheet.filename}
              cheatsheet={cheatsheet}
              selectedFilename={selectedFilename}
              onSelect={onSelectCheatsheet}
            />
          ))}

          {sortedCategoryKeys.map((category) => (
            <React.Fragment key={category}>
              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => {
                    if (!filterQuery.trim()) {
                      onToggleCategory(category);
                    }
                  }}
                  aria-expanded={
                    expandedCategories.has(category) || Boolean(filterQuery.trim())
                  }
                  sx={{
                    minHeight: 44,
                    borderRadius: "0.7rem",
                    px: 1,
                    color: coastal.colors.text,
                    "&:hover": {
                      backgroundColor: coastal.colors.hover,
                    },
                  }}
                >
                  <ListItemText
                    primary={category}
                    primaryTypographyProps={{
                      fontWeight: 700,
                      textTransform: "capitalize",
                      ...coastal.type.meta,
                    }}
                    sx={cheatsheetTextSx}
                  />
                  {expandedCategories.has(category) || filterQuery.trim() ? (
                    <ExpandLess sx={{ color: coastal.colors.secondary, fontSize: 20 }} />
                  ) : (
                    <ExpandMore sx={{ color: coastal.colors.secondary, fontSize: 20 }} />
                  )}
                </ListItemButton>
              </ListItem>
              <Collapse
                in={expandedCategories.has(category) || Boolean(filterQuery.trim())}
              >
                <List component="div" disablePadding>
                  {categorizedCheatsheets[category].map((cheatsheet) => (
                    <CheatsheetListItem
                      key={cheatsheet.filename}
                      cheatsheet={cheatsheet}
                      selectedFilename={selectedFilename}
                      onSelect={onSelectCheatsheet}
                      nested
                    />
                  ))}
                </List>
              </Collapse>
            </React.Fragment>
          ))}
        </List>
      )}

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          mt: 3,
          px: 1,
          color: coastal.colors.secondary,
        }}
      >
        <Layers3 size={16} aria-hidden="true" />
        <Typography sx={{ ...coastal.type.meta }}>
          {filterQuery.trim()
            ? `${visibleCheatsheetCount} matching ${
                visibleCheatsheetCount === 1 ? "cheatsheet" : "cheatsheets"
              }`
            : `${cheatsheets.length} ${
                cheatsheets.length === 1 ? "cheatsheet" : "cheatsheets"
              } available`}
        </Typography>
      </Box>
    </Box>
  );
}

export default GrammarSidebar;
