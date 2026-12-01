import React from 'react';
import { TextField, type TextFieldProps } from '@mui/material';

import { coastal, coastalFieldStyles } from "../../theme/coastalStone";

type ChatInputProps = Omit<TextFieldProps, 'variant'>;

export const ChatInput: React.FC<ChatInputProps> = (props) => {
  return (
    <TextField
      fullWidth
      multiline
      maxRows={4}
      {...props}
      sx={{
        ...coastalFieldStyles,
        '& .MuiOutlinedInput-root': {
          ...coastalFieldStyles['& .MuiOutlinedInput-root'],
          ...coastal.type.body,
          lineHeight: '1.4375em',
          borderRadius: '8px',
          minHeight: '46px',
        },
        '& .MuiInputBase-input': {
          ...coastalFieldStyles['& .MuiInputBase-input'],
          ...coastal.type.body,
          lineHeight: '1.4375em',
          py: 0.25,
        },
        ...props.sx,
      }}
    />
  );
};
