import React, { useEffect, useRef, useState } from "react";
import {
  Box,
  Dialog,
  FormControl,
  IconButton,
  MenuItem,
  type MenuProps,
  Select,
  type SelectChangeEvent,
  Typography,
} from "@mui/material";
import {
  CloudUpload,
  LockKeyhole,
  RefreshCw,
  Replace,
  X,
  ZoomIn,
} from "lucide-react";
import {
  coastal,
  coastalBorder,
  coastalControlBorder,
  coastalFocus,
} from "../theme/coastalStone";
import {
  CustomButton,
  analyzerShellGradients,
  buildAnalyzerShellSx,
} from "./ui";

const modeSelectSx = {
  bgcolor: coastal.colors.inputSurface,
  color: coastal.colors.text,
  borderRadius: coastal.radius.control,
  "& .MuiOutlinedInput-notchedOutline": { borderColor: coastal.colors.controlBorder },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: coastal.colors.secondary },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: coastal.colors.focus },
  "&.Mui-focused": coastalFocus,
  "&.Mui-disabled .MuiOutlinedInput-notchedOutline": { borderColor: coastal.colors.border },
  "& .MuiSelect-icon": { color: coastal.colors.text },
  "& .MuiSelect-icon.Mui-disabled": { color: coastal.colors.disabled },
};

const modeMenuProps: Partial<MenuProps> = {
  slotProps: {
    paper: {
      sx: {
        border: coastalBorder,
        borderRadius: coastal.radius.control,
        boxShadow: "none",
        "& .MuiMenuItem-root.Mui-selected, & .MuiMenuItem-root.Mui-selected:hover, & .MuiMenuItem-root.Mui-selected.Mui-focusVisible": {
          backgroundColor: coastal.colors.selected,
        },
        "& .MuiMenuItem-root.Mui-focusVisible": {
          ...coastalFocus,
          outlineOffset: "-2px",
        },
      },
    },
  },
};

interface DimmedContentProps {
  children: React.ReactNode;
  isDimmed: boolean;
  sx?: React.ComponentProps<typeof Box>["sx"];
}

const DimmedContent: React.FC<DimmedContentProps> = ({
  children,
  isDimmed,
  sx,
}) => (
  <Box
    sx={{
      filter: isDimmed ? "blur(1.5px)" : "none",
      opacity: isDimmed ? 0.45 : 1,
      transition: "filter 0.2s ease, opacity 0.2s ease",
      ...(sx || {}),
    }}
  >
    {children}
  </Box>
);

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
  recognizeOnly?: boolean;
  onRecognizeOnlyChange?: (recognizeOnly: boolean) => void;
  compact?: boolean;
  selectedFileOverride?: File | null;
}

const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  isProcessing,
  recognizeOnly = false,
  onRecognizeOnlyChange,
  compact = false,
  selectedFileOverride = null,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const applySelectedFile = (file: File) => {
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    applySelectedFile(file);
    onFileSelect(file);
  };

  useEffect(() => {
    return () => {
      if (previewUrl && typeof URL !== "undefined" && URL.revokeObjectURL) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (selectedFileOverride && selectedFileOverride !== selectedFile) {
      setSelectedFile(selectedFileOverride);
      setPreviewUrl(URL.createObjectURL(selectedFileOverride));
    }
  }, [selectedFileOverride, selectedFile]);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isProcessing) return;
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleModeChange = (event: SelectChangeEvent) => {
    const mode = event.target.value;
    onRecognizeOnlyChange?.(mode === "ocr");
  };

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const triggerReanalyze = () => {
    if (selectedFile && !isProcessing) {
      onFileSelect(selectedFile);
    }
  };

  const modeDescription = recognizeOnly
    ? "OCR-only extracts text and lets you analyze later."
    : "Full analysis extracts text, identifies grammar points, and builds vocabulary.";

  const zoomDialog = (
    <Dialog
      open={isZoomed}
      onClose={() => setIsZoomed(false)}
      aria-label="Image preview"
      maxWidth="md"
      fullWidth
      sx={{
        "& .MuiBackdrop-root": {
          bgcolor: coastal.colors.backdrop,
          backdropFilter: "blur(12px)",
        },
      }}
      PaperProps={{
        sx: {
          bgcolor: "transparent",
          boxShadow: "none",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        },
      }}
    >
      <Box
        sx={{ position: "relative", maxWidth: "100%", maxHeight: "90vh", display: "inline-block" }}
      >
        <IconButton
          onClick={() => setIsZoomed(false)}
          aria-label="close zoom"
          sx={{
            position: "absolute",
            top: 12,
            right: 12,
            color: coastal.colors.text,
            bgcolor: coastal.colors.surface,
            "&:hover": {
              bgcolor: coastal.colors.hover,
            },
            zIndex: 10,
          }}
        >
          <X size={20} />
        </IconButton>
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Enlarged Preview"
            style={{
              maxWidth: "100%",
              maxHeight: "90vh",
              objectFit: "contain",
              borderRadius: "0.75rem",
              border: coastalBorder,
            }}
          />
        )}
      </Box>
    </Dialog>
  );

  if (compact) {
    return (
      <>
        <Box
          sx={{
            position: "relative",
            p: { xs: 2, md: 2.25 },
            overflow: "hidden",
            ...buildAnalyzerShellSx(analyzerShellGradients.uploadCompact),
          }}
        >
          <DimmedContent
            isDimmed={isProcessing}
            sx={{
              display: "flex",
              gap: 1.5,
              alignItems: "center",
            }}
          >
            {previewUrl ? (
              <IconButton
                data-testid="compact-preview-trigger"
                aria-label="Zoom preview image"
                onClick={() => setIsZoomed(true)}
                disableRipple
                sx={{
                  width: 98,
                  height: 98,
                  borderRadius: coastal.radius.control,
                  border: coastalBorder,
                  overflow: "hidden",
                  flexShrink: 0,
                  bgcolor: coastal.colors.inputSurface,
                  p: 0,
                  transition: "transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease",
                  "&:hover": {
                    transform: "scale(1.04)",
                    borderColor: coastal.colors.focus,
                    boxShadow: "none",
                  },
                }}
              >
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
              </IconButton>
            ) : (
              <Box
                data-testid="compact-preview-trigger"
                sx={{
                  width: 98,
                  height: 98,
                  borderRadius: coastal.radius.control,
                  border: coastalBorder,
                  overflow: "hidden",
                  flexShrink: 0,
                  bgcolor: coastal.colors.inputSurface,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CloudUpload size={26} color={coastal.colors.secondary} />
              </Box>
            )}
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  color: coastal.colors.text,
                  fontWeight: 800,
                  lineHeight: 1.25,
                  fontSize: "1rem",
                  wordBreak: "break-word",
                }}
              >
                {selectedFile?.name ?? "No file selected"}
              </Typography>
              <Typography sx={{ color: coastal.colors.secondary, mt: 0.6, fontSize: "0.9rem" }}>
                {selectedFile ? "Uploaded" : "Upload a textbook page"}
              </Typography>
            </Box>
          </DimmedContent>

          <DimmedContent
            isDimmed={isProcessing}
            sx={{
              mt: 2.25,
            }}
          >
            <Typography sx={{ color: coastal.colors.secondary, mb: 0.75, fontSize: "0.85rem" }}>
              Analysis mode
            </Typography>
            <FormControl fullWidth>
              <Select
                value={recognizeOnly ? "ocr" : "full"}
                onChange={handleModeChange}
                size="small"
                disabled={isProcessing}
                sx={modeSelectSx}
                MenuProps={modeMenuProps}
              >
                <MenuItem value="full">Full analysis</MenuItem>
                <MenuItem value="ocr">OCR only</MenuItem>
              </Select>
            </FormControl>
          </DimmedContent>

          <DimmedContent
            isDimmed={isProcessing}
            sx={{
              mt: 2,
              display: "flex",
              gap: 1.5,
            }}
          >
            <CustomButton
              variant="secondary"
              onClick={triggerFilePicker}
              disabled={isProcessing}
              startIcon={<Replace size={16} />}
              sx={{
                flex: 1,
                minHeight: "3.6rem",
                border: coastalControlBorder,
              }}
            >
              Replace File
            </CustomButton>
            <CustomButton
              onClick={triggerReanalyze}
              disabled={isProcessing || !selectedFile}
              startIcon={<RefreshCw size={16} />}
              sx={{ flex: 1, minHeight: "3.6rem" }}
            >
              Re-analyze
            </CustomButton>
          </DimmedContent>

          {isProcessing && (
            <Box
              data-testid="compact-processing-overlay"
              sx={{
                position: "absolute",
                inset: 0,
                background: coastal.colors.backdrop,
                backdropFilter: "blur(6px)",
                pointerEvents: "auto",
              }}
            />
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileInputChange}
            style={{ display: "none" }}
            disabled={isProcessing}
          />
        </Box>

        {zoomDialog}
      </>
    );
  }

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3 },
        ...buildAnalyzerShellSx(analyzerShellGradients.uploadFull),
      }}
    >
      <Box
        sx={{
          border: `1px dashed ${coastal.colors.controlBorder}`,
          borderRadius: coastal.radius.control,
          px: 2.5,
          py: 4,
          textAlign: "center",
          transition: "all 0.2s ease",
          bgcolor: isDragging ? coastal.colors.hover : "transparent",
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        {previewUrl ? (
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Box sx={{ position: "relative" }}>
              <img
                src={previewUrl}
                alt="Preview"
                className="max-w-full object-contain rounded-lg transition-all duration-300 max-h-72"
              />
              <IconButton
                data-testid="full-preview-trigger"
                aria-label="Zoom preview image"
                onClick={() => setIsZoomed(true)}
                sx={{
                  position: "absolute",
                  top: 8,
                  right: 8,
                  color: coastal.colors.text,
                  bgcolor: coastal.colors.surface,
                  "&:hover": {
                    bgcolor: coastal.colors.hover,
                  },
                }}
              >
                <ZoomIn size={20} />
              </IconButton>
            </Box>
            <Typography
              sx={{
                mt: 1.5,
                color: coastal.colors.text,
                fontWeight: 700,
                wordBreak: "break-word",
              }}
            >
              {selectedFile?.name}
            </Typography>
          </Box>
        ) : (
          <>
            <CloudUpload size={52} color={coastal.colors.text} />
            <Typography
              sx={{
                mt: 2,
                color: coastal.colors.text,
                fontWeight: 600,
                fontSize: "1.15rem",
              }}
            >
              Drag and drop an image here
            </Typography>
            <Typography sx={{ mt: 0.8, color: coastal.colors.secondary }}>or</Typography>
          </>
        )}

        <CustomButton
          onClick={triggerFilePicker}
          disabled={isProcessing}
          sx={{
            mt: 2,
            minWidth: 150,
            height: "3rem",
            fontSize: "1rem",
            borderRadius: coastal.radius.control,
          }}
        >
          Choose File
        </CustomButton>
      </Box>

      <Box sx={{ mt: 2 }}>
        <Typography sx={{ color: coastal.colors.secondary, mb: 0.75, fontSize: "0.85rem" }}>
          Analysis mode
        </Typography>
        <FormControl fullWidth>
          <Select
            value={recognizeOnly ? "ocr" : "full"}
            onChange={handleModeChange}
            size="small"
            disabled={isProcessing}
            sx={modeSelectSx}
            MenuProps={modeMenuProps}
          >
            <MenuItem value="full">Full analysis</MenuItem>
            <MenuItem value="ocr">OCR only</MenuItem>
          </Select>
        </FormControl>

        <Typography sx={{ mt: 1, color: coastal.colors.secondary, fontSize: "0.92rem" }}>
          {modeDescription}
        </Typography>
      </Box>

      <CustomButton
        onClick={triggerReanalyze}
        disabled={isProcessing || !selectedFile}
        startIcon={<RefreshCw size={16} />}
        fullWidth
        sx={{
          mt: 2,
          height: "3.1rem",
          fontSize: "1.05rem",
          fontWeight: 700,
          borderRadius: coastal.radius.control,
        }}
      >
        Analyze Page
      </CustomButton>

      <Box
        sx={{
          mt: 2.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 0.75,
          color: coastal.colors.secondary,
          textAlign: "center",
          fontSize: "0.9rem",
          px: 1,
        }}
      >
        <LockKeyhole size={14} />
        <span>Your files are processed securely and never stored permanently.</span>
      </Box>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        style={{ display: "none" }}
        disabled={isProcessing}
      />

      {zoomDialog}
    </Box>
  );
};

export default FileUpload;
