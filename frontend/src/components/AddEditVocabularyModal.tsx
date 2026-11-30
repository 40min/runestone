import React, { useEffect, useRef, useState } from "react";
import {
  Box,
  Checkbox,
  CircularProgress,
  Dialog,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import AutoFixNormalIcon from "@mui/icons-material/AutoFixNormal";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { CustomButton, Snackbar } from "./ui";
import {
  improveVocabularyItem,
  type SavedVocabularyItem,
} from "../hooks/useVocabulary";
import { useApi } from "../utils/api";
import {
  VOCABULARY_IMPROVEMENT_MODES,
  type VocabularyImprovementMode,
} from "../constants";

import { coastal, coastalBorder, coastalControlBorder, coastalFieldStyles, coastalFocus } from "../theme/coastalStone";

interface AddEditVocabularyModalProps {
  visualTheme?: "coastal";
  open: boolean;
  item: SavedVocabularyItem | null;
  onClose: () => void;
  onSave: (updatedItem: Partial<SavedVocabularyItem>) => Promise<void>;
  onDelete?: () => Promise<void>;
  onLookup?: (wordPhrase: string) => Promise<SavedVocabularyItem | null>;
  onLookupFound?: (item: SavedVocabularyItem) => void;
}

const DEFAULT_PRIORITY_LEARN = 5;
const dialogBorder = "1px solid rgba(99, 114, 173, 0.5)";

const textFieldStyles = {
  "& .MuiInputLabel-root": {
    color: "#9eaccd",
    fontSize: "0.86rem",
    "&.Mui-focused": { color: "#61e99a" },
  },
  "& .MuiOutlinedInput-root": {
    color: "#f2f5ff",
    backgroundColor: "rgba(6, 12, 43, 0.62)",
    borderRadius: 1.5,
    "& fieldset": { borderColor: "rgba(103, 121, 181, 0.5)" },
    "&:hover fieldset": { borderColor: "rgba(137, 155, 211, 0.72)" },
    "&.Mui-focused fieldset": { borderColor: "#38e07b" },
  },
};

const sectionLabelStyles = {
  color: "#e9eeff",
  fontSize: "0.72rem",
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const panelStyles = {
  p: { xs: 2, sm: 2.5 },
  border: dialogBorder,
  borderRadius: 2,
  backgroundColor: "rgba(255,255,255,.025)",
};

const AddEditVocabularyModal: React.FC<AddEditVocabularyModalProps> = ({
  open,
  item,
  onClose,
  onSave,
  onDelete,
  onLookup,
  onLookupFound,
  visualTheme,
}) => {
  const isCoastal = visualTheme === "coastal";
  const border = isCoastal ? coastalBorder : dialogBorder;
  const fieldStyles = isCoastal ? coastalFieldStyles : textFieldStyles;
  const sectionStyles = isCoastal ? { ...sectionLabelStyles, ...coastal.type.section, color: coastal.colors.text } : sectionLabelStyles;
  const sectionPanelStyles = isCoastal ? { ...panelStyles, border: coastalBorder, borderRadius: coastal.radius.panel, backgroundColor: coastal.colors.surface } : panelStyles;
  const [wordPhrase, setWordPhrase] = useState("");
  const [translation, setTranslation] = useState("");
  const [examplePhrase, setExamplePhrase] = useState("");
  const [extraInfo, setExtraInfo] = useState("");
  const [inLearn, setInLearn] = useState(false);
  const [priorityLearn, setPriorityLearn] = useState(DEFAULT_PRIORITY_LEARN);
  const [isImproving, setIsImproving] = useState(false);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lookupMessage, setLookupMessage] = useState<string | null>(null);
  const [lookupSeverity, setLookupSeverity] = useState<"success" | "info">("info");
  const [error, setError] = useState<string | null>(null);
  const lookupRequestIdRef = useRef(0);
  const improveRequestIdRef = useRef(0);
  const saveInFlightRef = useRef(false);
  const api = useApi();

  useEffect(() => {
    setError(null);
    setLookupMessage(null);
    if (item) {
      setWordPhrase(item.word_phrase);
      setTranslation(item.translation);
      setExamplePhrase(item.example_phrase || "");
      setExtraInfo(item.extra_info || "");
      setInLearn(item.in_learn);
      setPriorityLearn(item.priority_learn);
    } else {
      setWordPhrase("");
      setTranslation("");
      setExamplePhrase("");
      setExtraInfo("");
      setInLearn(true);
      setPriorityLearn(DEFAULT_PRIORITY_LEARN);
    }
  }, [item, open]);

  const handleClose = () => {
    lookupRequestIdRef.current += 1;
    improveRequestIdRef.current += 1;
    setIsLookingUp(false);
    setIsImproving(false);
    setLookupMessage(null);
    onClose();
  };

  const handleSave = async () => {
    if (
      !wordPhrase.trim() ||
      !translation.trim() ||
      saveInFlightRef.current
    ) {
      return;
    }

    saveInFlightRef.current = true;
    setError(null);
    setIsSaving(true);
    try {
      await onSave({
        word_phrase: wordPhrase.trim(),
        translation: translation.trim(),
        example_phrase: examplePhrase.trim() || null,
        extra_info: extraInfo.trim() || null,
        in_learn: inLearn,
        priority_learn: priorityLearn,
      });
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Failed to save vocabulary item"
      );
    } finally {
      saveInFlightRef.current = false;
      setIsSaving(false);
    }
  };

  const handleImproveVocabulary = async (mode: VocabularyImprovementMode) => {
    if (!wordPhrase.trim()) return;

    const requestId = improveRequestIdRef.current + 1;
    improveRequestIdRef.current = requestId;
    setError(null);
    setIsImproving(true);
    try {
      const result = await improveVocabularyItem(api, wordPhrase.trim(), mode);
      if (requestId !== improveRequestIdRef.current) return;

      if (result.translation) setTranslation(result.translation);
      if (result.example_phrase) setExamplePhrase(result.example_phrase);
      if (result.extra_info) setExtraInfo(result.extra_info);
    } catch (improveError) {
      if (requestId === improveRequestIdRef.current) {
        setError(
          improveError instanceof Error
            ? improveError.message
            : "Failed to improve vocabulary item"
        );
      }
    } finally {
      if (requestId === improveRequestIdRef.current) setIsImproving(false);
    }
  };

  const handleLookupVocabulary = async () => {
    const trimmedWordPhrase = wordPhrase.trim();
    if (!trimmedWordPhrase || !onLookup) return;

    const requestId = lookupRequestIdRef.current + 1;
    lookupRequestIdRef.current = requestId;
    setError(null);
    setIsLookingUp(true);

    try {
      const foundItem = await onLookup(trimmedWordPhrase);
      if (requestId !== lookupRequestIdRef.current) return;

      if (foundItem) {
        setLookupSeverity("success");
        setLookupMessage(
          `Found existing word: ${foundItem.word_phrase}. Editing saved entry.`
        );
        onLookupFound?.(foundItem);
      } else {
        setLookupSeverity("info");
        setLookupMessage("No existing word found.");
      }
    } catch (lookupError) {
      if (requestId === lookupRequestIdRef.current) {
        setError(
          lookupError instanceof Error
            ? lookupError.message
            : "Failed to look up vocabulary item"
        );
      }
    } finally {
      if (requestId === lookupRequestIdRef.current) setIsLookingUp(false);
    }
  };

  const hasWord = Boolean(wordPhrase.trim());
  const canSave = hasWord && Boolean(translation.trim());

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        aria-labelledby="edit-vocabulary-modal"
        PaperProps={{
          sx: {
            width: "min(920px, calc(100vw - 24px))",
            maxHeight: "calc(100vh - 32px)",
            m: 1.5,
            overflow: "hidden",
            color: (isCoastal ? coastal.colors.text : "#f4f7ff"),
            fontFamily: isCoastal ? coastal.fonts.ui : undefined,
            border,
            borderRadius: isCoastal ? coastal.radius.panel : 2.5,
            background:
              isCoastal ? coastal.colors.surface : "linear-gradient(155deg, rgba(18, 26, 65, 0.99), rgba(7, 12, 43, 0.99) 72%)",
            boxShadow: (isCoastal ? "none" : "0 32px 100px rgba(0, 0, 0, 0.58)"),
          },
        }}
      >
        <Box
          component="header"
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 2,
            ...(isCoastal ? { flexShrink: 0 } : {}),
            px: { xs: 2.25, sm: 3.5 },
            py: { xs: 2, sm: 2.75 },
            borderBottom: border,
          }}
        >
          <Box>
            <Typography
              id="edit-vocabulary-modal"
              component="h2"
              sx={{ fontFamily: isCoastal ? coastal.fonts.heading : undefined, fontSize: "1.35rem", fontWeight: 700, letterSpacing: "-0.025em", ...(isCoastal ? coastal.type.dialogTitle : {}) }}
            >
              {item ? "Edit vocabulary item" : "Add a vocabulary item"}
            </Typography>
            <Typography sx={{ color: (isCoastal ? coastal.colors.secondary : "#99a8ca"), ...(isCoastal ? coastal.type.label : { fontSize: "0.78rem" }), mt: 0.6 }}>
              {item
                ? "Refine the meaning, study context, or learning settings."
                : "Start with the Swedish word. Runestone can help fill in the rest."}
            </Typography>
          </Box>
          <IconButton
            aria-label="Close vocabulary dialog"
            onClick={handleClose}
            sx={{ ...(isCoastal ? { width: 44, height: 44, flexShrink: 0 } : {}), color: (isCoastal ? coastal.colors.secondary : "#8e9bbd"), border, borderRadius: isCoastal ? coastal.radius.control : 1.25 }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        <Box
          component="form"
          onSubmit={(event) => {
            event.preventDefault();
            void handleSave();
          }}
          sx={{ display: "contents" }}
        >
        <Box sx={{ px: { xs: 2.25, sm: 3.5 }, py: 3, overflowY: "auto", ...(isCoastal ? { minHeight: 0 } : {}) }}>
          <Box sx={{ ...sectionPanelStyles, mb: 2.25 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, mb: 2 }}>
              <Box>
                <Typography sx={sectionStyles}>Word &amp; meaning</Typography>
                <Typography sx={{ color: (isCoastal ? coastal.colors.secondary : "#7f8db1"), ...(isCoastal ? coastal.type.helper : { fontSize: "0.72rem" }), mt: 0.55 }}>
                  The two details needed to save this entry.
                </Typography>
              </Box>
              <Typography sx={{ color: (isCoastal ? coastal.colors.success : "#65eaa0"), ...(isCoastal ? coastal.type.helper : { fontSize: "0.68rem" }), fontWeight: 700 }}>
                Required
              </Typography>
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "minmax(0, 1fr) auto" },
                gap: 1,
                alignItems: "stretch",
              }}
            >
              <TextField
                label="Swedish Word/Phrase"
                value={wordPhrase}
                onChange={(event) => setWordPhrase(event.target.value)}
                fullWidth
                sx={fieldStyles}
              />
              {isLookingUp ? (
                <Box
                  role="status"
                  sx={{
                    minWidth: 132,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 1,
                    color: (isCoastal ? coastal.colors.secondary : "#b8c4df"),
                    ...(isCoastal ? coastal.type.helper : { fontSize: "0.75rem" }),
                  }}
                >
                  <CircularProgress size={16} color="inherit" />
                  Checking library…
                </Box>
              ) : (
                hasWord &&
                onLookup && (
                  <CustomButton
                    type="button"
                    variant="secondary"
                    title="Look up existing word"
                    aria-label="Look up existing word"
                    onClick={() => void handleLookupVocabulary()}
                    startIcon={<SearchIcon fontSize="small" />}
                    sx={{
                      color: (isCoastal ? coastal.colors.text : "#dce4fa"),
                      ...(isCoastal ? { ...coastal.type.form, minHeight: 56 } : {}),
                      border,
                      backgroundColor: (isCoastal ? coastal.colors.surface : "rgba(255,255,255,.02)"),
                    }}
                  >
                    Look up
                  </CustomButton>
                )
              )}
            </Box>

            <TextField
              label="English Translation"
              value={translation}
              onChange={(event) => setTranslation(event.target.value)}
              fullWidth
              sx={{ ...fieldStyles, mt: 1.5 }}
            />

            {hasWord && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: { xs: "flex-start", sm: "center" },
                  justifyContent: "space-between",
                  flexDirection: { xs: "column", sm: "row" },
                  gap: 1.5,
                  mt: 2,
                  p: 1.5,
                  border: (isCoastal ? coastalBorder : "1px solid rgba(56,224,123,.22)"),
                  borderRadius: isCoastal ? coastal.radius.control : 1.5,
                  backgroundColor: (isCoastal ? coastal.colors.successSurface : "rgba(56,224,123,.055)"),
                }}
              >
                <Box>
                  <Typography sx={{ color: (isCoastal ? coastal.colors.text : "#dfe8ff"), ...(isCoastal ? coastal.type.label : { fontSize: "0.78rem" }), fontWeight: 700 }}>
                    Runestone assist
                  </Typography>
                  <Typography sx={{ color: (isCoastal ? coastal.colors.secondary : "#8291b4"), ...(isCoastal ? coastal.type.helper : { fontSize: "0.68rem" }), mt: 0.25 }}>
                    Suggest the translation, example, and grammar details in one pass.
                  </Typography>
                </Box>
                {isImproving ? (
                  <Box role="status" sx={{ display: "flex", alignItems: "center", gap: 1, color: (isCoastal ? coastal.colors.success : "#65eaa0"), ...(isCoastal ? coastal.type.helper : { fontSize: "0.75rem" }) }}>
                    <CircularProgress size={16} color="inherit" />
                    Building suggestions…
                  </Box>
                ) : (
                  <CustomButton
                    type="button"
                    variant="secondary"
                    size="small"
                    title="Fill All"
                    aria-label="Fill with AI"
                    onClick={() => void handleImproveVocabulary(VOCABULARY_IMPROVEMENT_MODES.ALL_FIELDS)}
                    startIcon={<AutoFixHighIcon fontSize="small" />}
                    sx={{
                      flexShrink: 0,
                      ...(isCoastal ? { ...coastal.type.label, minHeight: 44 } : {}),
                      color: (isCoastal ? coastal.colors.success : "#65eaa0"),
                      border: (isCoastal ? coastalBorder : "1px solid rgba(56,224,123,.34)"),
                      backgroundColor: (isCoastal ? coastal.colors.successSurface : "rgba(56,224,123,.08)"),
                    }}
                  >
                    Fill with AI
                  </CustomButton>
                )}
              </Box>
            )}
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1.45fr) minmax(250px, .75fr)" },
              gap: 2.25,
            }}
          >
            <Box sx={sectionPanelStyles}>
              <Box sx={{ mb: 2 }}>
                <Typography sx={sectionStyles}>Learning context</Typography>
                <Typography sx={{ color: (isCoastal ? coastal.colors.secondary : "#7f8db1"), ...(isCoastal ? coastal.type.helper : { fontSize: "0.72rem" }), mt: 0.55 }}>
                  Optional details that make the word easier to remember.
                </Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, mb: 0.8 }}>
                  <Typography sx={{ color: (isCoastal ? coastal.colors.secondary : "#a8b6d8"), ...(isCoastal ? coastal.type.label : { fontSize: "0.72rem" }) }}>Example phrase</Typography>
                  {hasWord && !isImproving && (
                    <CustomButton
                      type="button"
                      variant="secondary"
                      size="small"
                      title="Fill Example"
                      aria-label="Suggest example"
                      onClick={() => void handleImproveVocabulary(VOCABULARY_IMPROVEMENT_MODES.EXAMPLE_ONLY)}
                      startIcon={<AutoFixNormalIcon sx={{ fontSize: 14 }} />}
                      sx={{ py: 0.5, px: 1.25, ...(isCoastal ? { fontSize: 15, minHeight: 44 } : {}), color: (isCoastal ? coastal.colors.success : "#65eaa0") }}
                    >
                      Suggest
                    </CustomButton>
                  )}
                </Box>
                <TextField
                  label="Example Phrase (Optional)"
                  placeholder="A natural sentence using this word"
                  value={examplePhrase}
                  onChange={(event) => setExamplePhrase(event.target.value)}
                  fullWidth
                  multiline
                  minRows={3}
                  sx={fieldStyles}
                />
              </Box>

              <Box>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, mb: 0.8 }}>
                  <Typography sx={{ color: (isCoastal ? coastal.colors.secondary : "#a8b6d8"), ...(isCoastal ? coastal.type.label : { fontSize: "0.72rem" }) }}>Grammar &amp; notes</Typography>
                  {hasWord && !isImproving && (
                    <CustomButton
                      type="button"
                      variant="secondary"
                      size="small"
                      title="Fill Extra Info"
                      aria-label="Suggest grammar"
                      onClick={() => void handleImproveVocabulary(VOCABULARY_IMPROVEMENT_MODES.EXTRA_INFO_ONLY)}
                      startIcon={<AutoFixNormalIcon sx={{ fontSize: 14 }} />}
                      sx={{ py: 0.5, px: 1.25, ...(isCoastal ? { fontSize: 15, minHeight: 44 } : {}), color: (isCoastal ? coastal.colors.success : "#65eaa0") }}
                    >
                      Suggest
                    </CustomButton>
                  )}
                </Box>
                <TextField
                  label="Extra Info (Optional)"
                  placeholder="Word form, usage notes, or a memory cue"
                  value={extraInfo}
                  onChange={(event) => setExtraInfo(event.target.value)}
                  fullWidth
                  multiline
                  minRows={3}
                  sx={fieldStyles}
                />
              </Box>
            </Box>

            <Box sx={sectionPanelStyles}>
              <Typography sx={sectionStyles}>Study settings</Typography>
              <Typography sx={{ color: (isCoastal ? coastal.colors.secondary : "#7f8db1"), ...(isCoastal ? coastal.type.helper : { fontSize: "0.72rem" }), mt: 0.55, mb: 2 }}>
                Choose when this word enters your review flow.
              </Typography>

              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
                <Checkbox
                  checked={inLearn}
                  onChange={(event) => setInLearn(event.target.checked)}
                  inputProps={{ "aria-label": "In Learning" }}
                  sx={{
                    p: 0.5,
                    color: isCoastal ? coastal.colors.controlBorder : "#6f7fa7",
                    "&.Mui-checked": isCoastal ? {
                      color: coastal.colors.text,
                      backgroundColor: coastal.colors.selected,
                      borderRadius: coastal.radius.small,
                      "&:hover": { backgroundColor: coastal.colors.selected },
                    } : { color: "#38e07b" },
                  }}
                />
                <Box>
                  <Typography sx={{ ...(isCoastal ? coastal.type.label : { fontSize: "0.8rem" }), fontWeight: 700 }}>Add to learning</Typography>
                  <Typography sx={{ color: (isCoastal ? coastal.colors.secondary : "#7f8db1"), ...(isCoastal ? coastal.type.helper : { fontSize: "0.66rem" }), mt: 0.25 }}>
                    {inLearn ? "Active in your study set." : "Saved, but outside the study set."}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ mt: 2.5 }}>
                <Typography sx={{ color: (isCoastal ? coastal.colors.secondary : "#a8b6d8"), ...(isCoastal ? coastal.type.label : { fontSize: "0.72rem" }), mb: 0.35 }}>Study priority</Typography>
                <Typography sx={{ color: (isCoastal ? coastal.colors.secondary : "#7180a7"), ...(isCoastal ? coastal.type.helper : { fontSize: "0.64rem" }), mb: 1 }}>0 = sooner · 9 = later</Typography>
                <Box
                  role="group"
                  aria-label="Priority (0-9)"
                  sx={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 0.55 }}
                >
                  {Array.from({ length: 10 }, (_, priority) => (
                    <Box
                      component="button"
                      type="button"
                      key={priority}
                      aria-label={`Priority ${priority}`}
                      aria-pressed={priorityLearn === priority}
                      onClick={() => setPriorityLearn(priority)}
                      sx={{
                        minWidth: 0,
                        height: isCoastal ? 44 : 34,
                        p: 0,
                        borderRadius: isCoastal ? coastal.radius.small : 1,
                        border: isCoastal ? coastalControlBorder : priorityLearn === priority ? "1px solid #38e07b" : border,
                        color: priorityLearn === priority ? (isCoastal ? coastal.colors.text : "#071b11") : (isCoastal ? coastal.colors.secondary : "#8593b7"),
                        backgroundColor: priorityLearn === priority ? (isCoastal ? coastal.colors.selected : "#38e07b") : (isCoastal ? coastal.colors.surface : "rgba(255,255,255,.02)"),
                        font: "inherit",
                        ...(isCoastal ? coastal.type.label : { fontSize: "0.68rem" }),
                        fontWeight: priorityLearn === priority ? 700 : 400,
                        cursor: "pointer",
                        ...(isCoastal ? { "&:hover": { backgroundColor: priorityLearn === priority ? coastal.colors.selected : coastal.colors.hover }, "&:focus-visible": coastalFocus } : {}),
                      }}
                    >
                      {priority}
                    </Box>
                  ))}
                </Box>
              </Box>
            </Box>
          </Box>

          {error && (
            <Typography role="alert" sx={{ color: (isCoastal ? coastal.colors.error : "#fda4af"), ...(isCoastal ? coastal.type.label : { fontSize: "0.8rem" }), mt: 2 }}>
              {error}
            </Typography>
          )}
        </Box>

        <Box
          component="footer"
          sx={{
            ...(isCoastal ? { flexShrink: 0, "& .MuiButton-root": { ...coastal.type.form, minHeight: 50, px: { xs: 2, sm: 3 } } } : {}),
            display: "flex",
            alignItems: { xs: "stretch", sm: "center" },
            justifyContent: "space-between",
            flexDirection: { xs: "column", sm: "row" },
            gap: 2,
            px: { xs: 2.25, sm: 3.5 },
            py: 2,
            borderTop: border,
            backgroundColor: (isCoastal ? coastal.colors.surface : "rgba(5, 10, 38, 0.52)"),
          }}
        >
          <Box>
            {item && onDelete && (
              <CustomButton
                type="button"
                variant="secondary"
                startIcon={<DeleteOutlineIcon fontSize="small" />}
                onClick={() => void onDelete()}
                sx={{ color: (isCoastal ? coastal.colors.error : "#fda4af") }}
              >
                Delete
              </CustomButton>
            )}
          </Box>

          <Box sx={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 1, ...(isCoastal ? { flexWrap: "wrap" } : {}) }}>
            {!canSave && !isSaving && (
              <Typography sx={{ color: (isCoastal ? coastal.colors.secondary : "#7180a7"), ...(isCoastal ? coastal.type.helper : { fontSize: "0.68rem" }), mr: 0.5 }}>
                Add a word and translation to continue.
              </Typography>
            )}
            <CustomButton type="button" variant="secondary" onClick={handleClose}>
              Cancel
            </CustomButton>
            {isSaving ? (
              <Box role="status" sx={{ display: "flex", alignItems: "center", gap: 1, color: (isCoastal ? coastal.colors.success : "#65eaa0"), ...(isCoastal ? coastal.type.helper : { fontSize: "0.75rem" }), px: 1.5 }}>
                <CircularProgress size={16} color="inherit" />
                Saving…
              </Box>
            ) : (
              canSave && (
                <CustomButton type="submit" variant="primary">
                  {item ? "Save changes" : "Add to vocabulary"}
                </CustomButton>
              )
            )}
          </Box>
        </Box>
        </Box>
      </Dialog>

      <Snackbar
        open={Boolean(lookupMessage)}
        message={lookupMessage || ""}
        severity={lookupSeverity}
        autoHideDuration={3500}
        onClose={() => setLookupMessage(null)}
      />
    </>
  );
};

export default AddEditVocabularyModal;
