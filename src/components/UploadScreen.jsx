import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ImagePlus, ShieldCheck, Sparkles, Upload } from 'lucide-react';
import { PixelStudioLogo } from './Header.jsx';
import { getSampleThumbnailUrl, SAMPLE_IMAGE_SPECS } from '../utils/sampleImages.js';

export function UploadScreen({ onFileSelect, onSelectSample, isLoading }) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const sampleThumbs = useMemo(() => {
    const map = {};
    SAMPLE_IMAGE_SPECS.forEach((spec) => {
      map[spec.id] = getSampleThumbnailUrl(spec.id);
    });
    return map;
  }, []);

  const handleFiles = (files) => {
    const file = files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-y-auto p-4 sm:p-8 workspace-grid-bg">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="w-full max-w-2xl space-y-6 my-auto"
      >
        {/* Main Dropzone Card */}
        <div
          onDragEnter={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setIsDragging(false);
            }
          }}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`relative rounded-2xl border-2 border-dashed p-6 sm:p-10 text-center transition-all duration-200 bg-[#111114]/95 ${
            isDragging
              ? 'border-[#8B5CF6] bg-[#8B5CF6]/10 scale-[1.01]'
              : 'border-[#27272A] hover:border-[#3F3F46]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />

          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#27272A] bg-[#18181B]">
            <PixelStudioLogo size={42} />
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#FAFAFA]">
            Bring your creativity to life.
          </h1>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#A1A1AA]">
            Edit photos with real-time filters, precision adjustments, cropping,
            text overlays, vector shapes, stickers, and freehand drawing — right
            in your browser.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#8B5CF6] px-6 text-sm font-semibold text-[#FAFAFA] transition-all hover:bg-[#7C3AED] active:scale-[0.98] disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              <span>{isLoading ? 'Loading Image…' : 'Upload Image'}</span>
            </button>
          </div>

          <p className="mt-4 text-xs text-[#A1A1AA]">
            Or drag &amp; drop an image file directly into this area
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {['PNG', 'JPG', 'JPEG', 'WEBP'].map((fmt) => (
              <span
                key={fmt}
                className="rounded-md border border-[#27272A] bg-[#18181B] px-2.5 py-1 text-[11px] font-medium tracking-wide text-[#A1A1AA]"
              >
                {fmt}
              </span>
            ))}
          </div>

          <div className="mt-5 inline-flex items-center gap-1.5 text-xs text-[#A1A1AA]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#A78BFA]" />
            <span>Your images stay on your device.</span>
          </div>
        </div>

        {/* Built-in Local Samples */}
        <div className="rounded-2xl border border-[#27272A] bg-[#111114]/90 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-[#A1A1AA]">
              <Sparkles className="h-3.5 w-3.5 text-[#A78BFA]" />
              <span>Try a local sample canvas</span>
            </div>
            <span className="text-[11px] text-[#A1A1AA]">
              Generated offline
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {SAMPLE_IMAGE_SPECS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                disabled={isLoading}
                onClick={() => onSelectSample(sample.id)}
                className="group flex items-center sm:flex-col sm:items-stretch gap-3 sm:gap-2 rounded-xl border border-[#27272A] bg-[#18181B] p-2 text-left transition-all hover:border-[#8B5CF6]/70 hover:bg-[#1E1E24] disabled:opacity-50"
              >
                <div className="relative h-14 w-20 sm:h-24 sm:w-full overflow-hidden rounded-lg border border-[#27272A] bg-[#09090B] shrink-0">
                  <img
                    src={sampleThumbs[sample.id]}
                    alt={sample.title}
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 px-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-xs font-medium text-[#FAFAFA]">
                      {sample.title}
                    </span>
                    <ImagePlus className="h-3.5 w-3.5 shrink-0 text-[#A1A1AA] group-hover:text-[#A78BFA]" />
                  </div>
                  <p className="truncate text-[11px] text-[#A1A1AA]">
                    {sample.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
