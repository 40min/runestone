import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import React from 'react';
import type { EnrichedVocabularyItem } from '../../hooks/useImageProcessing';
import { coastal, coastalBorder } from '../../theme/coastalStone';
import { analyzerSurfaceCardSx } from './analyzerStyles';
import StyledCheckbox from './StyledCheckbox';

interface VocabularyAnalysisTableProps {
  rows: EnrichedVocabularyItem[];
  selectedItems: Map<string, boolean>;
  onSelectionChange: (id: string, checked: boolean) => void;
  onSelectAll: (checked: boolean) => void;
}

/**
 * Selection table for the analyzer's vocabulary results.
 * Desktop renders a bordered table; small screens render selectable cards.
 */
const VocabularyAnalysisTable: React.FC<VocabularyAnalysisTableProps> = ({
  rows,
  selectedItems,
  onSelectionChange,
  onSelectAll,
}) => {
  const surfaceSx = {
    ...analyzerSurfaceCardSx,
    boxShadow: "none",
  };
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const allSelected = rows.length > 0 && rows.every((row) => selectedItems.get(row.id));
  const someSelected = rows.some((row) => selectedItems.get(row.id)) && !allSelected;

  if (isMobile) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, ...surfaceSx }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            p: 1.2,
            backgroundColor: coastal.colors.tableHeader,
            border: coastalBorder,
            borderRadius: '0.65rem',
          }}
        >
          <StyledCheckbox
            id="vocabulary-master-checkbox"
            checked={allSelected}
            indeterminate={someSelected}
            onChange={onSelectAll}
          />
          <Typography sx={{ ml: 0.75, color: coastal.colors.text, fontWeight: 700 }}>
            Select All
          </Typography>
        </Box>
        {rows.map((row) => (
          <Box
            key={row.id}
            sx={{
              backgroundColor: coastal.colors.surface,
              border: coastalBorder,
              borderRadius: '0.9rem',
              p: 1.35,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <StyledCheckbox
                id={`vocabulary-item-${row.id}`}
                checked={selectedItems.get(row.id) || false}
                onChange={(checked) => onSelectionChange(row.id, checked)}
              />
            </Box>
            <Box sx={{ minWidth: 0, flex: '0 0 30%' }}>
              <Typography
                sx={{
                  color: coastal.colors.text,
                  fontWeight: 700,
                  lineHeight: 1.25,
                  fontSize: '1.05rem',
                  wordBreak: 'break-word',
                }}
              >
                {row.swedish || '—'}
              </Typography>
              <Typography
                sx={{
                  color: coastal.colors.secondary,
                  fontSize: '0.95rem',
                  lineHeight: 1.2,
                  mt: 0.25,
                }}
              >
                {row.english || '—'}
              </Typography>
            </Box>
            <Typography
              sx={{
                color: coastal.colors.secondary,
                flex: 1,
                ...coastal.type.body,
                lineHeight: 1.3,
                whiteSpace: 'normal',
                wordBreak: 'break-word',
              }}
            >
              {row.example_phrase || '—'}
            </Typography>
          </Box>
        ))}
      </Box>
    );
  }

  return (
    <TableContainer component={Paper} sx={surfaceSx}>
      <Table>
        <TableHead sx={{ backgroundColor: coastal.colors.tableHeader }}>
          <TableRow>
            <TableCell
              sx={{
                color: coastal.colors.text,
                fontWeight: 'bold',
                borderBottom: coastalBorder,
                width: '48px',
              }}
            >
              <StyledCheckbox
                id="vocabulary-master-checkbox"
                checked={allSelected}
                indeterminate={someSelected}
                onChange={onSelectAll}
              />
            </TableCell>
            {['Swedish', 'English', 'Example Phrase'].map((label) => (
              <TableCell
                key={label}
                sx={{
                  color: coastal.colors.text,
                  fontWeight: 'bold',
                  borderBottom: coastalBorder,
                }}
              >
                {label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id} sx={{ borderBottom: coastalBorder }}>
              <TableCell sx={{ borderBottom: coastalBorder }}>
                <StyledCheckbox
                  id={`vocabulary-item-${row.id}`}
                  checked={selectedItems.get(row.id) || false}
                  onChange={(checked) => onSelectionChange(row.id, checked)}
                />
              </TableCell>
              <TableCell
                sx={{ color: coastal.colors.text, borderBottom: coastalBorder }}
              >
                {row.swedish || '—'}
              </TableCell>
              <TableCell
                sx={{ color: coastal.colors.secondary, borderBottom: coastalBorder }}
              >
                {row.english || '—'}
              </TableCell>
              <TableCell
                sx={{ color: coastal.colors.secondary, borderBottom: coastalBorder }}
              >
                {row.example_phrase || '—'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default VocabularyAnalysisTable;
