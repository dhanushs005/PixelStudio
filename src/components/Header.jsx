import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Download,
  Maximize2,
  Menu,
  PanelRight,
  Pencil,
  Redo2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export function PixelStudioLogo({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="64" height="64" rx="16" fill="#18181B" />
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="14.5"
        stroke="#27272A"
        strokeWidth="3"
      />
      <rect x="14" y="14" width="22" height="22" rx="6" fill="#8B5CF6" />
      <rect
        x="28"
        y="28"
        width="22"
        height="22"
        rx="6"
        fill="#A78BFA"
        fillOpacity="0.88"
      />
      <circle cx="25" cy="25" r="4.5" fill="#09090B" />
    </svg>
  );
}

const ZOOM_PRESETS = [25, 50, 75, 100, 150, 200];

export function Header({
  hasImage,
  projectName,
  onProjectNameChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  zoomPercent,
  zoomMode,
  onZoomIn,
  onZoomOut,
  onZoomFit,
  onZoomActual,
  onSetZoomPercent,
  onTriggerUpload,
  onOpenExport,
  onResetAll,
  onCloseProject,
  onApplyTransform,
  onClearDrawing,
  hasStrokes,
  selectedElement,
  onDuplicateSelected,
  onDeleteSelected,
  showCheckerboard,
  onToggleCheckerboard,
  onOpenHelp,
  onOpenAbout,
  isPanelOpen,
  onTogglePanel,
}) {
  const [openMenu, setOpenMenu] = useState(null);
  const [zoomDropdownOpen, setZoomDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(projectName);

  const headerRef = useRef(null);
  const nameInputRef = useRef(null);

  useEffect(() => {
    if (isEditingName && nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, [isEditingName]);

  useEffect(() => {
    const handlePointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpenMenu(null);
        setZoomDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setZoomDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const commitProjectName = () => {
    const trimmed = draftName.trim();
    onProjectNameChange(trimmed || 'Untitled Project');
    setDraftName(trimmed || 'Untitled Project');
    setIsEditingName(false);
  };

  const menus = {
    file: [
      {
        label: 'Open / Upload Image…',
        shortcut: 'Ctrl+O',
        onClick: onTriggerUpload,
      },
      {
        label: 'Export Image…',
        shortcut: 'Ctrl+E',
        disabled: !hasImage,
        onClick: onOpenExport,
      },
      { divider: true },
      {
        label: 'Reset All Edits',
        disabled: !hasImage,
        onClick: onResetAll,
      },
      {
        label: 'Close Project',
        disabled: !hasImage,
        onClick: onCloseProject,
      },
    ],
    edit: [
      {
        label: 'Undo',
        shortcut: 'Ctrl+Z',
        disabled: !canUndo,
        onClick: onUndo,
      },
      {
        label: 'Redo',
        shortcut: 'Ctrl+Y',
        disabled: !canRedo,
        onClick: onRedo,
      },
      { divider: true },
      {
        label: 'Duplicate Selected Layer',
        shortcut: 'Ctrl+D',
        disabled: !selectedElement,
        onClick: onDuplicateSelected,
      },
      {
        label: 'Delete Selected Layer',
        shortcut: 'Del',
        disabled: !selectedElement,
        onClick: onDeleteSelected,
      },
      {
        label: 'Clear Drawing Layer',
        disabled: !hasImage || !hasStrokes,
        onClick: onClearDrawing,
      },
    ],
    view: [
      {
        label: 'Zoom In',
        shortcut: 'Ctrl+=',
        disabled: !hasImage,
        onClick: onZoomIn,
      },
      {
        label: 'Zoom Out',
        shortcut: 'Ctrl+-',
        disabled: !hasImage,
        onClick: onZoomOut,
      },
      {
        label: 'Fit to Screen',
        shortcut: 'Ctrl+0',
        disabled: !hasImage,
        onClick: onZoomFit,
      },
      {
        label: 'Actual Size (100%)',
        shortcut: 'Ctrl+1',
        disabled: !hasImage,
        onClick: onZoomActual,
      },
      { divider: true },
      {
        label: 'Rotate Left 90°',
        shortcut: '[',
        disabled: !hasImage,
        onClick: () => onApplyTransform('rotateLeft'),
      },
      {
        label: 'Rotate Right 90°',
        shortcut: ']',
        disabled: !hasImage,
        onClick: () => onApplyTransform('rotateRight'),
      },
      {
        label: 'Flip Horizontal',
        disabled: !hasImage,
        onClick: () => onApplyTransform('flipX'),
      },
      {
        label: 'Flip Vertical',
        disabled: !hasImage,
        onClick: () => onApplyTransform('flipY'),
      },
      { divider: true },
      {
        label: showCheckerboard ? '✓ Transparency Grid' : 'Transparency Grid',
        disabled: !hasImage,
        onClick: onToggleCheckerboard,
      },
    ],
    help: [
      {
        label: 'Keyboard Shortcuts',
        shortcut: '?',
        onClick: onOpenHelp,
      },
      {
        label: 'About PixelStudio',
        onClick: onOpenAbout,
      },
    ],
  };

  const renderMenuItems = (items) =>
    items.map((item, idx) =>
      item.divider ? (
        <div key={`div-${idx}`} className="my-1 border-t border-[#27272A]" />
      ) : (
        <button
          key={item.label}
          type="button"
          disabled={item.disabled}
          onClick={() => {
            setOpenMenu(null);
            setMobileMenuOpen(false);
            item.onClick?.();
          }}
          className="flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-[#27272A] disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <span>{item.label}</span>
          {item.shortcut && (
            <kbd className="rounded bg-[#09090B] px-1.5 py-0.5 text-[10px] font-mono text-[#A1A1AA] border border-[#27272A]">
              {item.shortcut}
            </kbd>
          )}
        </button>
      )
    );

  return (
    <header
      ref={headerRef}
      className="relative z-40 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-[#27272A] bg-[#111114] px-3 sm:px-4"
    >
      {/* Left: Brand & Editable Project Name */}
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2.5">
          <PixelStudioLogo size={32} />
          <div className="hidden sm:flex flex-col leading-none">
            <span className="text-sm font-semibold tracking-tight text-[#FAFAFA]">
              PixelStudio
            </span>
            <span className="text-[10px] font-medium tracking-wide text-[#A1A1AA]">
              Create. Edit. Transform.
            </span>
          </div>
        </div>

        <span className="hidden sm:inline-block h-5 w-px bg-[#27272A]" />

        {isEditingName ? (
          <div className="flex items-center gap-1">
            <input
              ref={nameInputRef}
              type="text"
              value={draftName}
              maxLength={48}
              onChange={(e) => setDraftName(e.target.value)}
              onBlur={commitProjectName}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitProjectName();
                if (e.key === 'Escape') {
                  setDraftName(projectName);
                  setIsEditingName(false);
                }
              }}
              aria-label="Project name"
              className="w-32 sm:w-44 rounded-lg border border-[#8B5CF6] bg-[#09090B] px-2.5 py-1 text-xs font-medium text-[#FAFAFA]"
            />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={commitProjectName}
              aria-label="Save project name"
              className="rounded-md p-1 text-[#A78BFA] hover:bg-[#27272A]"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setDraftName(projectName);
              setIsEditingName(true);
            }}
            title="Click to rename project"
            className="group flex max-w-[130px] sm:max-w-[200px] items-center gap-1.5 rounded-lg border border-transparent px-2 py-1 text-xs font-medium text-[#FAFAFA] transition-colors hover:border-[#27272A] hover:bg-[#18181B]"
          >
            <span className="truncate">{projectName}</span>
            <Pencil className="h-3 w-3 shrink-0 text-[#A1A1AA] opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
        )}
      </div>

      {/* Center: Desktop Menu Bar */}
      <nav
        aria-label="Main menu"
        className="hidden md:flex items-center gap-1"
      >
        {['file', 'edit', 'view', 'help'].map((menuKey) => {
          const isOpen = openMenu === menuKey;
          return (
            <div key={menuKey} className="relative">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => {
                  setZoomDropdownOpen(false);
                  setOpenMenu(isOpen ? null : menuKey);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  isOpen
                    ? 'bg-[#27272A] text-[#FAFAFA]'
                    : 'text-[#A1A1AA] hover:bg-[#18181B] hover:text-[#FAFAFA]'
                }`}
              >
                {menuKey}
              </button>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.12 }}
                    className="absolute left-0 top-[calc(100%+6px)] z-50 min-w-[230px] rounded-xl border border-[#27272A] bg-[#18181B] p-1.5 shadow-xl"
                  >
                    {renderMenuItems(menus[menuKey])}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      {/* Right: Undo/Redo, Zoom, Panel Toggle & Export */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Mobile Menu Trigger */}
        <div className="relative md:hidden">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:text-[#FAFAFA]"
          >
            <Menu className="h-4 w-4" />
          </button>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.12 }}
                className="absolute right-0 top-[calc(100%+6px)] z-50 w-56 rounded-xl border border-[#27272A] bg-[#18181B] p-1.5 shadow-xl max-h-[70vh] overflow-y-auto"
              >
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  File
                </div>
                {renderMenuItems(menus.file)}
                <div className="my-1 border-t border-[#27272A]" />
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Edit
                </div>
                {renderMenuItems(menus.edit)}
                <div className="my-1 border-t border-[#27272A]" />
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Transform &amp; View
                </div>
                {renderMenuItems(menus.view)}
                <div className="my-1 border-t border-[#27272A]" />
                {renderMenuItems(menus.help)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Undo / Redo */}
        <div className="flex items-center rounded-lg border border-[#27272A] bg-[#18181B] p-0.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#FAFAFA] transition-colors hover:bg-[#27272A] disabled:opacity-35 disabled:hover:bg-transparent"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#FAFAFA] transition-colors hover:bg-[#27272A] disabled:opacity-35 disabled:hover:bg-transparent"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Zoom Controls */}
        <div className="relative hidden sm:flex items-center rounded-lg border border-[#27272A] bg-[#18181B] p-0.5">
          <button
            type="button"
            disabled={!hasImage}
            onClick={onZoomOut}
            title="Zoom Out (Ctrl+-)"
            aria-label="Zoom out"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#A1A1AA] transition-colors hover:bg-[#27272A] hover:text-[#FAFAFA] disabled:opacity-35 disabled:hover:bg-transparent"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            disabled={!hasImage}
            onClick={() => {
              setOpenMenu(null);
              setZoomDropdownOpen((v) => !v);
            }}
            title="Zoom options"
            aria-label="Zoom percentage"
            className="flex h-7 min-w-[60px] items-center justify-center gap-1 rounded-md px-1.5 text-xs font-medium tabular-nums text-[#FAFAFA] transition-colors hover:bg-[#27272A] disabled:opacity-35 disabled:hover:bg-transparent"
          >
            <span>{hasImage ? `${zoomPercent}%` : '—'}</span>
            <ChevronDown className="h-3 w-3 text-[#A1A1AA]" />
          </button>

          <button
            type="button"
            disabled={!hasImage}
            onClick={onZoomIn}
            title="Zoom In (Ctrl+=)"
            aria-label="Zoom in"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#A1A1AA] transition-colors hover:bg-[#27272A] hover:text-[#FAFAFA] disabled:opacity-35 disabled:hover:bg-transparent"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            disabled={!hasImage}
            onClick={onZoomFit}
            title="Fit to screen (Ctrl+0)"
            aria-label="Fit to screen"
            className={`hidden xl:flex h-7 items-center justify-center rounded-md px-2 text-[11px] font-medium transition-colors disabled:opacity-35 ${
              zoomMode === 'fit' && hasImage
                ? 'text-[#A78BFA] bg-[#8B5CF6]/15'
                : 'text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]'
            }`}
          >
            <Maximize2 className="h-3 w-3 mr-1" />
            Fit
          </button>

          <AnimatePresence>
            {zoomDropdownOpen && hasImage && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.12 }}
                className="absolute right-0 top-[calc(100%+6px)] z-50 w-36 rounded-xl border border-[#27272A] bg-[#18181B] p-1.5 shadow-xl"
              >
                <button
                  type="button"
                  onClick={() => {
                    setZoomDropdownOpen(false);
                    onZoomFit();
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#FAFAFA] hover:bg-[#27272A]"
                >
                  <span>Fit to Screen</span>
                  {zoomMode === 'fit' && (
                    <span className="text-[10px] text-[#A78BFA]">Active</span>
                  )}
                </button>
                <div className="my-1 border-t border-[#27272A]" />
                {ZOOM_PRESETS.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      setZoomDropdownOpen(false);
                      onSetZoomPercent(pct);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium tabular-nums text-[#FAFAFA] hover:bg-[#27272A]"
                  >
                    <span>{pct}%</span>
                    {pct === 100 && (
                      <span className="text-[10px] text-[#A1A1AA]">Actual</span>
                    )}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Tablet/Mobile Inspector Panel Toggle */}
        {hasImage && (
          <button
            type="button"
            onClick={onTogglePanel}
            title="Toggle Properties Panel"
            aria-label="Toggle Properties Panel"
            aria-pressed={isPanelOpen}
            className={`flex lg:hidden h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
              isPanelOpen
                ? 'border-[#8B5CF6] bg-[#8B5CF6]/15 text-[#A78BFA]'
                : 'border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:text-[#FAFAFA]'
            }`}
          >
            <PanelRight className="h-4 w-4" />
          </button>
        )}

        {/* Export Button */}
        <button
          type="button"
          disabled={!hasImage}
          onClick={onOpenExport}
          title="Export Image (Ctrl+E)"
          className="flex h-8 sm:h-9 items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3 sm:px-3.5 text-xs font-semibold text-[#FAFAFA] transition-all hover:bg-[#7C3AED] active:scale-[0.98] disabled:opacity-40 disabled:hover:bg-[#8B5CF6]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
}
