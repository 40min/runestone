import {
  Box,
  CircularProgress,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  EditOutlined,
  InfoOutlined,
  RemoveCircleOutline,
  Snooze,
} from "@mui/icons-material";
import type {
  RecallPendingAction,
  RecallWord,
} from "../../types/recall";
import { coastal, coastalBorder } from "../../theme/coastalStone";

const queueActionSx = {
  color: coastal.colors.secondary,
  border: "1px solid transparent",
  "&:hover": {
    color: coastal.colors.text,
    borderColor: coastal.colors.border,
    backgroundColor: coastal.colors.hover,
  },
};

const EDIT_TOOLTIP =
  "Edit vocabulary item: open the full editor for this word.";
const POSTPONE_TOOLTIP =
  "Postpone: moves this word out of the current selection and lowers its recall priority.";
const REMOVE_TOOLTIP =
  "Remove from learning: stops learning this word and removes it from the current selection.";

interface RecallQueuePanelProps {
  configured: boolean;
  words: RecallWord[];
  pendingAction: RecallPendingAction | null;
  isMutating: boolean;
  onEdit: (word: RecallWord) => void;
  onPostpone: (vocabularyId: number, wordPhrase: string) => void;
  onRemove: (vocabularyId: number, wordPhrase: string) => void;
}

const QueueEmptyState = ({ configured }: { configured: boolean }) => (
  <Stack
    alignItems="center"
    justifyContent="center"
    spacing={1.5}
    sx={{ minHeight: 360, px: 3, py: 7, textAlign: "center" }}
  >
    <InfoOutlined sx={{ color: coastal.colors.secondary, fontSize: 38 }} />
    <Typography
      component="h3"
      sx={{ color: coastal.colors.text, fontFamily: coastal.fonts.heading, fontSize: "1.35rem", fontWeight: 700 }}
    >
      {configured ? "No words selected" : "Recall is not configured"}
    </Typography>
    <Typography sx={{ color: coastal.colors.secondary, maxWidth: 560, lineHeight: 1.7 }}>
      {configured ? (
        "There are currently no eligible vocabulary words for recall."
      ) : (
        <>
          Link your Telegram username in Profile, then send{" "}
          <Box
            component="span"
            sx={{ color: coastal.colors.text, fontFamily: "monospace" }}
          >
            /start
          </Box>{" "}
          to the bot to create your recall selection.
        </>
      )}
    </Typography>
  </Stack>
);

const RecallQueuePanel = ({
  configured,
  words,
  pendingAction,
  isMutating,
  onEdit,
  onPostpone,
  onRemove,
}: RecallQueuePanelProps) => (
  <Box
    component="section"
    aria-labelledby="recall-queue-title"
    sx={{
      backgroundColor: coastal.colors.surface,
      border: coastalBorder,
      borderRadius: coastal.radius.panel,
      overflow: "hidden",
      minWidth: 0,
    }}
  >
    <Box
      sx={{
        px: { xs: 2.25, sm: 3 },
        py: 2.5,
        borderBottom: coastalBorder,
        display: "flex",
        alignItems: "baseline",
        gap: 1.5,
        flexWrap: "wrap",
      }}
    >
      <Typography
        id="recall-queue-title"
        component="h3"
        sx={{ color: coastal.colors.text, fontFamily: coastal.fonts.heading, fontSize: "1.3rem", fontWeight: 700 }}
      >
        Selected words
      </Typography>
      <Typography sx={{ color: coastal.colors.secondary, ...coastal.type.meta }}>
        {words.length} in queue
      </Typography>
    </Box>

    {!configured || words.length === 0 ? (
      <QueueEmptyState configured={configured} />
    ) : (
      <Box component="ol" sx={{ listStyle: "none", p: 0, m: 0 }}>
        {words.map((word, index) => {
          const postponing =
            pendingAction?.type === "postpone" &&
            pendingAction.vocabularyId === word.id;
          const removing =
            pendingAction?.type === "remove" &&
            pendingAction.vocabularyId === word.id;

          return (
            <Box
              component="li"
              key={word.id}
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "24px minmax(0, 1fr) auto",
                  sm: "30px minmax(0, 1fr) auto",
                },
                alignItems: "center",
                gap: { xs: 1, sm: 2 },
                px: { xs: 2, sm: 3 },
                py: { xs: 2.25, sm: 2.75 },
                borderBottom:
                  index < words.length - 1
                    ? coastalBorder
                    : "none",
                transition: "background-color 160ms ease",
                "&:hover": {
                  backgroundColor: coastal.colors.hover,
                },
              }}
            >
              <Typography
                aria-hidden="true"
                sx={{
                  color: coastal.colors.secondary,
                  ...coastal.type.meta,
                  fontWeight: 700,
                }}
              >
                {index + 1}
              </Typography>

              <Box sx={{ minWidth: 0 }}>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={{ xs: 0.25, sm: 2 }}
                  alignItems={{ xs: "flex-start", sm: "baseline" }}
                >
                  <Typography
                    sx={{
                      color: coastal.colors.text,
                      fontFamily: coastal.fonts.heading,
                      ...coastal.type.word,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {word.word_phrase}
                  </Typography>
                  {word.translation && (
                    <Typography
                      sx={{
                        color: coastal.colors.secondary,
                        ...coastal.type.translation,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {word.translation}
                    </Typography>
                  )}
                </Stack>
                {word.example_phrase && (
                  <Typography
                    sx={{
                      color: coastal.colors.secondary,
                      ...coastal.type.example,
                      fontStyle: "italic",
                      lineHeight: 1.55,
                      mt: 0.6,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {word.example_phrase}
                  </Typography>
                )}
              </Box>

              <Stack direction="row" spacing={{ xs: 0, sm: 0.5 }}>
                <Tooltip title={EDIT_TOOLTIP}>
                  <span>
                    <IconButton
                      aria-label={`Edit ${word.word_phrase}`}
                      disabled={isMutating}
                      onClick={() => onEdit(word)}
                      sx={queueActionSx}
                    >
                      <EditOutlined fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title={POSTPONE_TOOLTIP}>
                  <span>
                    <IconButton
                      aria-label={`Postpone ${word.word_phrase}`}
                      disabled={isMutating}
                      onClick={() => onPostpone(word.id, word.word_phrase)}
                      sx={queueActionSx}
                    >
                      {postponing ? (
                        <CircularProgress size={20} color="inherit" />
                      ) : (
                        <Snooze fontSize="small" />
                      )}
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title={REMOVE_TOOLTIP}>
                  <span>
                    <IconButton
                      aria-label={`Remove ${word.word_phrase} from learning`}
                      disabled={isMutating}
                      onClick={() => onRemove(word.id, word.word_phrase)}
                      sx={{
                        color: coastal.colors.error,
                        border: "1px solid transparent",
                        "&:hover": {
                          color: coastal.colors.error,
                          borderColor: coastal.colors.error,
                          backgroundColor: coastal.colors.errorSurface,
                        },
                      }}
                    >
                      {removing ? (
                        <CircularProgress size={20} color="inherit" />
                      ) : (
                        <RemoveCircleOutline fontSize="small" />
                      )}
                    </IconButton>
                  </span>
                </Tooltip>
              </Stack>
            </Box>
          );
        })}
      </Box>
    )}
  </Box>
);

export default RecallQueuePanel;
