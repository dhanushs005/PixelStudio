import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, FileImage, Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { downloadBlobFile, exportDocumentToBlob } from '../utils/exportUtils.js';
import { formatFileSize } from '../utils/imageUtils.js';

function ExportModalContent({
  onClose,
  doc,
  projectName,
  originalMeta,
  currentDimensions,
}) {
  const [fileName, setFileName] = useState(projectName || 'pixelstudio-edit');
  const [format, setFormat] = useState('png');
  const [quality, setQuality] = useState(0.92);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [estimatedSize, setEstimatedSize] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const previewUrlRef = useRef(null);

  // Generate live preview thumbnail and estimated byte size inside modal
  useEffect(() => {
    if (!doc) return;
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      try {
        const result = await exportDocumentToBlob(doc, { format, quality });
        if (cancelled) return;
        const nextUrl = URL.createObjectURL(result.blob);
        if (previewUrlRef.current) {
          URL.revokeObjectURL(previewUrlRef.current);
        }
        previewUrlRef.current = nextUrl;
        setPreviewUrl(nextUrl);
        setEstimatedSize(formatFileSize(result.blob.size));
      } catch {
        if (!cancelled) setEstimatedSize(null);
      }
    }, 150);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [doc, format, quality]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleDownload = async () => {
    if (!doc) return;
    setIsExporting(true);
    try {
      const { blob } = await exportDocumentToBlob(doc, { format, quality });
      const cleanName = (fileName || 'pixelstudio-edit')
        .trim()
        .replace(/\.(png|jpe?g|webp)$/i, '');
      const ext = format === 'jpeg' ? 'jpg' : 'png';
      const finalFileName = `${cleanName || 'pixelstudio-edit'}.${ext}`;
      downloadBlobFile(blob, finalFileName);
      toast.success(`Exported ${finalFileName} (${formatFileSize(blob.size)})`);
      onClose();
    } catch (err) {
      toast.error(err.message || 'Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.16 }}
        className="relative z-10 w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#27272A] bg-[#18181B] p-4 sm:p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#27272A] pb-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8B5CF6]/20 text-[#A78BFA]">
              <FileImage className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="export-modal-title"
                className="text-sm font-semibold text-[#FAFAFA]"
              >
                Export Image
              </h2>
              <p className="text-[11px] text-[#A1A1AA]">
                Rendered locally with all filters, crops, and layers
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Preview + Dimensions Summary */}
          <div className="flex items-center gap-3.5 rounded-xl border border-[#27272A] bg-[#111114] p-3">
            <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#27272A] checkerboard-bg">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Export preview"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <Loader2 className="h-5 w-5 animate-spin text-[#A78BFA]" />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#A1A1AA]">Output Size</span>
                <span className="font-medium tabular-nums text-[#FAFAFA]">
                  {currentDimensions.width} × {currentDimensions.height} px
                </span>
              </div>
              {originalMeta && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#A1A1AA]">Original</span>
                  <span className="tabular-nums text-[#A1A1AA]">
                    {originalMeta.width} × {originalMeta.height} px
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#A1A1AA]">Estimated File</span>
                <span className="font-medium tabular-nums text-[#A78BFA]">
                  {estimatedSize || 'Calculating…'}
                </span>
              </div>
            </div>
          </div>

          {/* File Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="export-filename"
              className="text-xs font-medium text-[#FAFAFA]"
            >
              File Name
            </label>
            <div className="flex items-center rounded-xl border border-[#27272A] bg-[#111114] pr-3 focus-within:border-[#8B5CF6]">
              <input
                id="export-filename"
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="pixelstudio-edit"
                className="w-full bg-transparent px-3 py-2 text-xs text-[#FAFAFA] focus:outline-none"
              />
              <span className="text-xs font-mono text-[#A1A1AA]">
                .{format === 'jpeg' ? 'jpg' : 'png'}
              </span>
            </div>
          </div>

          {/* Format */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[#FAFAFA]">Format</span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setFormat('png')}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  format === 'png'
                    ? 'border-[#8B5CF6] bg-[#8B5CF6]/15'
                    : 'border-[#27272A] bg-[#111114] hover:border-[#3F3F46]'
                }`}
              >
                <div className="text-xs font-semibold text-[#FAFAFA]">PNG</div>
                <div className="mt-0.5 text-[11px] text-[#A1A1AA]">
                  Lossless &amp; transparent
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFormat('jpeg')}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  format === 'jpeg'
                    ? 'border-[#8B5CF6] bg-[#8B5CF6]/15'
                    : 'border-[#27272A] bg-[#111114] hover:border-[#3F3F46]'
                }`}
              >
                <div className="text-xs font-semibold text-[#FAFAFA]">JPEG</div>
                <div className="mt-0.5 text-[11px] text-[#A1A1AA]">
                  Compact, white backdrop
                </div>
              </button>
            </div>
          </div>

          {/* JPEG Quality */}
          {format === 'jpeg' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="export-quality"
                  className="font-medium text-[#FAFAFA]"
                >
                  JPEG Quality
                </label>
                <span className="font-mono text-[11px] tabular-nums text-[#A78BFA]">
                  {Math.round(quality * 100)}%
                </span>
              </div>
              <input
                id="export-quality"
                type="range"
                min={0.1}
                max={1}
                step={0.02}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="studio-slider w-full"
              />
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#27272A] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#27272A] bg-[#111114] px-4 py-2 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#7C3AED] disabled:opacity-50"
          >
            {isExporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>{isExporting ? 'Exporting…' : 'Download Image'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export function ExportModal(props) {
  return (
    <AnimatePresence>
      {props.isOpen && <ExportModalContent {...props} />}
    </AnimatePresence>
  );
}
