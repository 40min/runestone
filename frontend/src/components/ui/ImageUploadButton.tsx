import { Paperclip } from 'lucide-react';
import React, { useRef } from 'react';
import { coastal } from '../../theme/coastalStone';
import CustomButton from './CustomButton';

interface ImageUploadButtonProps {
  onFileSelect: (file: File) => void;
  onError?: (message: string) => void;
  disabled?: boolean;
}

const ImageUploadButton: React.FC<ImageUploadButtonProps> = ({ onFileSelect, onError, disabled = false }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onFileSelect(file);
    } else if (file) {
      if (onError) {
        onError('Please select an image file');
      }
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <>
      <CustomButton
        onClick={handleClick}
        disabled={disabled}
        variant="secondary"
        sx={{
          minWidth: '40px',
          height: '40px',
          width: '40px',
          borderRadius: '8px',
          backgroundColor: coastal.colors.secondaryAction,
          color: coastal.colors.secondary,
          p: 0,
          '&:hover': {
            backgroundColor: coastal.colors.secondaryActionHover,
            color: coastal.colors.text,
          },
        }}
        size="small"
      >
        <Paperclip size={18} />
      </CustomButton>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
        disabled={disabled}
      />
    </>
  );
};

export default ImageUploadButton;
