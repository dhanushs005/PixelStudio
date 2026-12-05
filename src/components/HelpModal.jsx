import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Keyboard, ShieldCheck, X } from 'lucide-react';
import { PixelStudioLogo } from './Header.jsx';

const SHORTCUTS = [
  { action: 'Undo', keys: 'Ctrl + Z' },
  { action: 'Redo', keys: 'Ctrl + Y / Ctrl + Shift + Z' },
  { action: 'Upload Image', keys: 'Ctrl + O' },
  { action: 'Export Image', keys: 'Ctrl + E' },
  { action: 'Zoom In / Out', keys: 'Ctrl + = / Ctrl + -' },
  { action: 'Fit to Screen / 100%', keys: 'Ctrl + 0 / Ctrl + 1' },
  { action: 'Rotate Left / Right 90°', keys: '[ / ]' },
  { action: 'Duplicate Selected Layer', keys: 'Ctrl + D' },
  { action: 'Delete Selected Layer', keys: 'Delete / Backspace' },
  { action: 'Tool Shortcuts', keys: 'V, U, C, F, A, T, S, K, B' },
];

export function HelpModal({ mode, onClose }) {
  const isOpen = Boolean(mode);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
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
            className="relative z-10 w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#27272A] bg-[#18181B] p-4 sm:p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
              <div className="flex items-center gap-2">
                {mode === 'shortcuts' ? (
                  <Keyboard className="h-4 w-4 text-[#A78BFA]" />
                ) : (
                  <PixelStudioLogo size={24} />
                )}
                <h2 className="text-sm font-semibold text-[#FAFAFA]">
                  {mode === 'shortcuts'
                    ? 'Keyboard Shortcuts'
                    : 'About PixelStudio'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-lg p-1 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {mode === 'shortcuts' ? (
              <div className="mt-4 space-y-2 max-h-[60vh] overflow-y-auto pr-1">
                {SHORTCUTS.map((item) => (
                  <div
                    key={item.action}
                    className="flex items-center justify-between rounded-lg border border-[#27272A] bg-[#111114] px-3 py-2 text-xs"
                  >
                    <span className="text-[#FAFAFA]">{item.action}</span>
                    <kbd className="rounded bg-[#09090B] px-2 py-0.5 font-mono text-[11px] text-[#A78BFA] border border-[#27272A]">
                      {item.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#A1A1AA]">
                <div>
                  <p className="text-sm font-semibold text-[#FAFAFA]">
                    PixelStudio
                  </p>
                  <p className="text-[#A78BFA] font-medium">
                    Create. Edit. Transform.
                  </p>
                </div>
                <p>
                  A modern, browser-based creative image editing studio powered
                  by React and the HTML5 Canvas API. Apply filters, fine-tune
                  lighting adjustments, crop with custom aspect ratios, design
                  typography, insert vector shapes and stickers, draw freehand,
                  and export crisp PNG or JPEG files.
                </p>
                <div className="flex items-center gap-2 rounded-xl border border-[#27272A] bg-[#111114] p-3 text-[#FAFAFA]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#A78BFA]" />
                  <span>
                    100% client-side processing — your images never leave your
                    device.
                  </span>
                </div>
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-[#FAFAFA] hover:bg-[#7C3AED]"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
