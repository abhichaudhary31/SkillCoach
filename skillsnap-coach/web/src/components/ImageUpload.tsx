import { useState, useRef, useCallback } from 'react';
import { compressImage } from '../utils';

interface ImageUploadProps {
  onImageSelect: (base64: string) => void;
  currentImage?: string;
}

export function ImageUpload({ onImageSelect, currentImage }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    setIsProcessing(true);
    try {
      const base64 = await compressImage(file);
      onImageSelect(base64);
    } catch (error) {
      console.error('Image processing error:', error);
      alert('Failed to process image');
    } finally {
      setIsProcessing(false);
    }
  }, [onImageSelect]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div>
      <div
        className={`upload-zone ${isDragging ? 'drag-over' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInput}
          style={{ display: 'none' }}
        />
        {isProcessing ? (
          <p>Processing image...</p>
        ) : (
          <>
            <p style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📷</p>
            <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
              Upload Photo (Optional)
            </p>
            <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
              Click to select or drag and drop
            </p>
          </>
        )}
      </div>

      {currentImage && (
        <div className="image-preview">
          <img src={currentImage} alt="Preview" />
        </div>
      )}
    </div>
  );
}
