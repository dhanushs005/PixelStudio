import { useMemo, useRef, useState } from 'react';
import { ImagePlus, RefreshCw, Trash2, Upload } from 'lucide-react';
import { getSampleThumbnailUrl, SAMPLE_IMAGE_SPECS } from '../../utils/sampleImages.js';

export function UploadPanel({
  onFileSelect,
  onSelectSample,
  onCloseProject,
  isLoading,
  originalMeta,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const sampleThumbs = useMemo(() => {
    const map = {};
    SAMPLE_IMAGE_SPECS.forEach((spec) => {
      map[spec.id] = getSampleThumbnailUrl(spec.id);
    });
    return map;
  }, []);

  const handleFiles = (files) => {
    const file = files?.[0];
    if (file) onFileSelect(file);
  };

  return (
    <div className="space-y-5">
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Replace Current Image
        </h3>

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
          className={`rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
            isDragging
              ? 'border-[#8B5CF6] bg-[#8B5CF6]/10'
              : 'border-[#27272A] bg-[#111114]'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />

          <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-[#18181B] border border-[#27272A]">
            <Upload className="h-4 w-4 text-[#A78BFA]" />
          </div>
          <p className="text-xs font-medium text-[#FAFAFA]">
            Drop a new image here
          </p>
          <p className="mt-1 text-[11px] text-[#A1A1AA]">
            PNG, JPG, JPEG or WEBP (max 25 MB)
          </p>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => inputRef.current?.click()}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#8B5CF6] py-2 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#7C3AED] disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{isLoading ? 'Loading…' : 'Choose File'}</span>
          </button>
        </div>
      </section>

      {originalMeta && (
        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Active Source
          </h3>
          <div className="rounded-xl border border-[#27272A] bg-[#111114] p-3 text-xs space-y-1">
            <p className="truncate font-medium text-[#FAFAFA]">{originalMeta.name}</p>
            <p className="text-[#A1A1AA] tabular-nums">
              {originalMeta.width} × {originalMeta.height} px • {originalMeta.format} • {originalMeta.sizeLabel}
            </p>
          </div>
        </section>
      )}

      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Local Sample Images
        </h3>
        <div className="space-y-2">
          {SAMPLE_IMAGE_SPECS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={isLoading}
              onClick={() => onSelectSample(sample.id)}
              className="flex w-full items-center gap-2.5 rounded-xl border border-[#27272A] bg-[#111114] p-2 text-left transition-colors hover:border-[#8B5CF6]/60 hover:bg-[#1E1E24] disabled:opacity-50"
            >
              <img
                src={sampleThumbs[sample.id]}
                alt={sample.title}
                className="h-10 w-14 rounded-lg object-cover border border-[#27272A]"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-[#FAFAFA]">
                  {sample.title}
                </p>
                <p className="truncate text-[11px] text-[#A1A1AA]">
                  {sample.subtitle}
                </p>
              </div>
              <ImagePlus className="h-3.5 w-3.5 text-[#A1A1AA]" />
            </button>
          ))}
        </div>
      </section>

      {originalMeta && (
        <button
          type="button"
          onClick={onCloseProject}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#27272A] bg-[#111114] py-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Close Project</span>
        </button>
      )}
    </div>
  );
}
