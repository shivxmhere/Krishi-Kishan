import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  ImagePlus,
  RefreshCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  formatFileSize,
  validateCropImage,
} from '@/data/cropDoctorDemoData';
import { useLanguage } from '@/i18n/LanguageContext';
import { cn } from '@/utils/cn';

interface CropImageUploaderProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
}

export function CropImageUploader({
  selectedFile,
  onFileSelect,
}: CropImageUploaderProps) {
  const { t } = useLanguage();
  const inputId = useId();
  const cameraInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  const handleIncomingFile = (file: File | undefined) => {
    if (!file) return;
    const validation = validateCropImage(file);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }
    setError(null);
    onFileSelect(file);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    handleIncomingFile(file);
    event.target.value = '';
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    handleIncomingFile(file);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDropzoneKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      fileInputRef.current?.click();
    }
  };

  const handleRemove = () => {
    setError(null);
    onFileSelect(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-sm font-semibold text-ink-primary"
        >
          {t('cropDoctor.photoLabel')}
        </label>
        <span className="text-xs text-ink-muted">
          {t('cropDoctor.photoLimits')}
        </span>
      </div>

      <input
        id={inputId}
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleInputChange}
        className="sr-only"
      />

      <input
        id={cameraInputId}
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleInputChange}
        className="sr-only"
      />

      {!selectedFile || !previewUrl ? (
        <div
          role="button"
          tabIndex={0}
          aria-label={t('cropDoctor.dropTitle')}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={handleDropzoneKeyDown}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            'flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agri-500 focus-visible:ring-offset-2',
            isDragging
              ? 'border-agri-600 bg-agri-50'
              : 'border-border-subtle bg-surface-muted/50 hover:border-agri-500/60 hover:bg-agri-50/40'
          )}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-agri-100 text-forest-800">
            <UploadCloud className="h-6 w-6" />
          </div>
          <p className="mt-3 font-display text-sm font-semibold text-ink-primary">
            {t('cropDoctor.dropTitle')}
          </p>
          <p className="mt-1 text-xs text-ink-secondary max-w-sm">
            {t('cropDoctor.dropDesc')}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
            >
              <ImagePlus className="h-4 w-4" />
              <span>{t('cropDoctor.browseFiles')}</span>
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                cameraInputRef.current?.click();
              }}
            >
              <Camera className="h-4 w-4" />
              <span>{t('cropDoctor.takePhoto')}</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-border-subtle bg-surface p-3.5 sm:p-4 space-y-3">
          <div className="relative overflow-hidden rounded-xl bg-surface-muted border border-border-subtle">
            <img
              src={previewUrl}
              alt={selectedFile.name}
              className="h-60 w-full object-contain bg-stone-900/5"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink-primary truncate">
                {selectedFile.name}
              </p>
              <p className="text-xs text-ink-muted">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{t('cropDoctor.replace')}</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleRemove}
                className="text-red-700 hover:bg-red-50 hover:text-red-800"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t('cropDoctor.remove')}</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
