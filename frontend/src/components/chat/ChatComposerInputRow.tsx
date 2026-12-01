import React from "react";
import { Box } from "@mui/material";
import { Send } from "lucide-react";
import { ChatInput, CustomButton } from "../ui";

import { coastal, coastalControlBorder } from "../../theme/coastalStone";

interface ChatComposerInputRowProps {
  inputMessage: string;
  isAnyProcessing: boolean;
  isInputDisabled: boolean;
  isRecording: boolean;
  inputRef: React.Ref<HTMLTextAreaElement>;
  onInputChange: (value: string) => void;
  onKeyPress: (event: React.KeyboardEvent) => void;
  onSendMessage: () => void;
}

export const ChatComposerInputRow: React.FC<ChatComposerInputRowProps> = ({
  inputMessage,
  isAnyProcessing,
  isInputDisabled,
  isRecording,
  inputRef,
  onInputChange,
  onKeyPress,
  onSendMessage,
}) => {
  return (
    <Box
      sx={{
        display: "flex",
        gap: { xs: 1, md: 1.5 },
        alignItems: "center",
      }}
    >
      <ChatInput
        inputRef={inputRef}
        value={inputMessage}
        onChange={(event) => onInputChange(event.target.value)}
        onKeyPress={onKeyPress}
        placeholder="Skriv ditt svar här..."
        disabled={isInputDisabled || isRecording}
      />
      <CustomButton
        onClick={onSendMessage}
        disabled={!inputMessage.trim() || isAnyProcessing || isRecording}
        aria-label="Send message"
        sx={{
          minWidth: { xs: "48px", sm: "96px" },
          height: "46px",
          borderRadius: "8px",
          px: { xs: 0, sm: 3 },
          fontWeight: 700,
          letterSpacing: 0,
          color: coastal.colors.text,
          backgroundColor: coastal.colors.oliveAction,
          border: coastalControlBorder,
          "&:hover": { backgroundColor: coastal.colors.oliveActionHover },
          "&:active": { backgroundColor: coastal.colors.oliveActionPressed },
          "&.Mui-disabled": {
            backgroundColor: coastal.colors.disabledSurface,
            color: coastal.colors.disabled,
            opacity: 1,
          },
        }}
      >
        <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
          Send
        </Box>
        <Box component="span" sx={{ display: { xs: "inline-flex", sm: "none" } }}>
          <Send size={18} />
        </Box>
      </CustomButton>
    </Box>
  );
};
