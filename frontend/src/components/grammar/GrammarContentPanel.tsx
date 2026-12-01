import { coastalMarkdownSx } from "../../theme/coastalMarkdown";
import { coastal } from "../../theme/coastalStone";
import { Box, Typography } from "@mui/material";
import { Copy, Link as LinkIcon } from "lucide-react";
import {
  CustomButton,
  LoadingSpinner,
  MarkdownDisplay,
  analyzerShellGradients,
  buildAnalyzerShellSx,
} from "../ui";

type GrammarContentPanelProps = {
  category: string | null;
  title: string | null;
  markdownContent: string | null;
  loading: boolean;
  hasError: boolean;
  onCopyMarkdown: () => void;
  onCopyLink: () => void;
};

/** Paper reading surface using the shared Coastal Stone shell. */
function GrammarContentPanel({
  category,
  title,
  markdownContent,
  loading,
  hasError,
  onCopyMarkdown,
  onCopyLink,
}: GrammarContentPanelProps) {
  return (
    <Box
      component="article"
      aria-label={title ?? "Grammar cheatsheet"}
      sx={{
        minHeight: { xs: 360, lg: 620 },
        p: { xs: 2, sm: 3, lg: 4 },
        ...buildAnalyzerShellSx(analyzerShellGradients.results),
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "stretch", sm: "center" },
          justifyContent: "space-between",
          gap: 2,
          mb: { xs: 3, md: 4 },
        }}
      >
        <Typography
          component="p"
          sx={{
            minWidth: 0,
            color: coastal.colors.secondary,
            fontSize: "0.84rem",
            overflowWrap: "anywhere",
          }}
        >
          {category && category !== "General" ? (
            <>
              <Box component="span" sx={{ textTransform: "capitalize" }}>
                {category}
              </Box>
              <Box component="span" aria-hidden="true" sx={{ px: 1, color: coastal.colors.secondary }}>
                /
              </Box>
            </>
          ) : null}
          <Box component="span" sx={{ color: coastal.colors.text }}>
            {title}
          </Box>
        </Typography>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          <CustomButton
            variant="secondary"
            size="small"
            startIcon={<Copy size={15} aria-hidden="true" />}
            onClick={onCopyMarkdown}
            sx={{ minHeight: 38 }}
          >
            Copy markdown
          </CustomButton>
          <CustomButton
            variant="secondary"
            size="small"
            startIcon={<LinkIcon size={15} aria-hidden="true" />}
            onClick={onCopyLink}
            sx={{ minHeight: 38 }}
          >
            Copy link
          </CustomButton>
        </Box>
      </Box>

      {loading ? (
        <LoadingSpinner />
      ) : markdownContent ? (
        <Box sx={coastalMarkdownSx}>
          <MarkdownDisplay markdownContent={markdownContent} />
        </Box>
      ) : (
        !hasError && (
          <Typography sx={{ color: coastal.colors.secondary }}>
            Failed to load cheatsheet content.
          </Typography>
        )
      )}
    </Box>
  );
}

export default GrammarContentPanel;
