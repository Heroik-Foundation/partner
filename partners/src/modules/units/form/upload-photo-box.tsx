import React, { useRef, useState, useMemo } from "react";
import { Camera, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { fileToDataUrl } from "@/helpers/file";
import { ImageCropDialog, useCropEditor } from "./image";

interface UploadPhotoBoxProps {
  value?: string | File;
  onChange: (file: File | string | undefined) => void;
  className?: string;
  label?: string;
}

export const UploadPhotoBox: React.FC<UploadPhotoBoxProps> = ({
  value,
  onChange,
  className,
  label = "Upload Photo",
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const crop = useCropEditor();

  // Compute preview URL
  const resolvedPreview = useMemo(() => {
    if (previewUrl) return previewUrl;
    if (!value) return null;
    if (typeof value === "string") return value;
    if (value instanceof Blob) return URL.createObjectURL(value);
    return null;
  }, [value, previewUrl]);

  const handleFile = async (file: File) => {
    const cropped = await crop.openEditor(file);
    try {
      const dataUrl = await fileToDataUrl(cropped);
      setPreviewUrl(dataUrl);
      onChange(cropped);
    } catch {
      onChange(cropped);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreviewUrl(null);
    onChange(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className={cn("w-full", className)}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
          }
        }}
      />

      {resolvedPreview ? (
        <div className="relative w-full h-52 rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-50 group">
          <img
            src={resolvedPreview}
            alt="Preview"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={handleClear}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors cursor-pointer"
            title="Remove photo"
          >
            <X size={16} />
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-black/60 text-white text-xs font-semibold hover:bg-black/80 transition-colors cursor-pointer"
          >
            Change Photo
          </button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "w-full py-8 px-4 rounded-2xl border-2 border-dashed border-zinc-300 bg-white hover:border-primary/50 flex flex-col items-center justify-center cursor-pointer transition-all select-none",
            isDragging && "border-primary bg-primary/5 scale-[0.99]",
          )}
        >
          {/* Camera Circle Icon */}
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary relative">
            <Camera size={28} strokeWidth={2} />
            <span className="absolute top-3.5 right-3.5 text-xs font-black leading-none">
              +
            </span>
          </div>

          <span className="font-bold text-sm text-primary mt-3 leading-tight">
            {label}
          </span>
          <span className="text-xs text-zinc-400 font-medium mt-1">
            Drag and drop or click to browse
          </span>
        </div>
      )}
      <ImageCropDialog crop={crop} />
    </div>
  );
};
