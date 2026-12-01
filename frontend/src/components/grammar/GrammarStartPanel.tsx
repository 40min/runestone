import { coastal, coastalBorder, coastalFieldStyles } from "../../theme/coastalStone";
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import type { GrammarSearchResult } from "../../hooks/useGrammar";
import { ErrorAlert, LoadingSpinner, SearchInput } from "../ui";

type GrammarStartPanelProps = {
  searchQuery: string;
  searchResults: GrammarSearchResult[];
  searchLoading: boolean;
  searchError: string | null;
  hasSearched: boolean;
  onSearchQueryChange: (value: string) => void;
  onSearch: () => void;
  onClearSearch: () => void;
  onSelectSearchResult: (filename: string) => void;
};

function GrammarStartPanel({
  searchQuery,
  searchResults,
  searchLoading,
  searchError,
  hasSearched,
  onSearchQueryChange,
  onSearch,
  onClearSearch,
  onSelectSearchResult,
}: GrammarStartPanelProps) {
  return (
    <Box sx={{ maxWidth: 720 }}>
      <Typography
        variant="h4"
        sx={{
          color: coastal.colors.text,
          mb: 1.25,
          fontSize: { xs: "1.65rem", sm: "2rem" },
          fontWeight: 700,
          letterSpacing: "-0.025em",
        }}
      >
        Search grammar cheatsheets
      </Typography>
      <Typography sx={{ maxWidth: 560, color: coastal.colors.secondary, lineHeight: 1.7 }}>
        Search for a grammar topic, or select a cheatsheet from the list.
      </Typography>

      <SearchInput
        value={searchQuery}
        onChange={(event) => onSearchQueryChange(event.target.value)}
        onSearch={onSearch}
        onClear={onClearSearch}
        placeholder="Search grammar topics..."
        ariaLabel="Search grammar topics"
        clearLabel="Clear grammar topic search"
        sx={{ mt: 4, mb: 4, maxWidth: 600 }}
        inputSx={{
          ...coastalFieldStyles,
          "& .MuiOutlinedInput-root": {
            ...coastalFieldStyles["& .MuiOutlinedInput-root"],
            minHeight: 50,
          },
          "& .MuiInputBase-input": {
            ...coastalFieldStyles["& .MuiInputBase-input"],
            ...coastal.type.body,
          },
        }}
      />

      {searchError && (
        <Box sx={{ mb: 3 }}>
          <ErrorAlert message={searchError} />
        </Box>
      )}

      {searchLoading ? (
        <LoadingSpinner />
      ) : hasSearched && searchResults.length === 0 && !searchError ? (
        <Typography sx={{ color: coastal.colors.secondary }}>
          No matching grammar pages found.
        </Typography>
      ) : searchResults.length > 0 ? (
        <List
          disablePadding
          aria-label="Grammar search results"
          sx={{ display: "grid", gap: 1.25 }}
        >
          {searchResults.map((result) => (
            <ListItem key={result.path || result.url} disablePadding>
              <ListItemButton
                onClick={() => onSelectSearchResult(result.path)}
                sx={{
                  border: coastalBorder,
                  borderRadius: "0.75rem",
                  backgroundColor: coastal.colors.inputSurface,
                  transition: "all 160ms ease",
                  "&:hover": {
                    borderColor: coastal.colors.focus,
                    backgroundColor: coastal.colors.hover,
                    transform: "translateY(-1px)",
                  },
                }}
              >
                <ListItemText
                  primary={result.title || result.path}
                  secondary={result.path}
                  sx={{
                    "& .MuiListItemText-primary": {
                      color: coastal.colors.text,
                      fontWeight: 600,
                    },
                    "& .MuiListItemText-secondary": {
                      color: coastal.colors.secondary,
                    },
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      ) : null}
    </Box>
  );
}

export default GrammarStartPanel;
