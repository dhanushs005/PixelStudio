import {
  Brush,
  Crop,
  ImagePlus,
  MousePointer2,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Sticker,
  Type,
} from 'lucide-react';
import { ToolButton } from './ToolButton.jsx';

const EDITOR_TOOLS = [
  { id: 'select', label: 'Select', icon: MousePointer2, shortcut: 'V' },
  { id: 'upload', label: 'Upload', icon: ImagePlus, shortcut: 'U' },
  { id: 'crop', label: 'Crop', icon: Crop, shortcut: 'C' },
  { id: 'filters', label: 'Filters', icon: Sparkles, shortcut: 'F' },
  { id: 'adjustments', label: 'Adjust', icon: SlidersHorizontal, shortcut: 'A' },
  { id: 'text', label: 'Text', icon: Type, shortcut: 'T' },
  { id: 'shapes', label: 'Shapes', icon: Shapes, shortcut: 'S' },
  { id: 'stickers', label: 'Stickers', icon: Sticker, shortcut: 'K' },
  { id: 'draw', label: 'Draw', icon: Brush, shortcut: 'B' },
];

export function Toolbar({ activeTool, onSelectTool, disabled = false }) {
  return (
    <aside
      aria-label="Editing tools"
      className="order-last md:order-first flex md:flex-col shrink-0 items-center gap-1 border-t md:border-t-0 md:border-r border-[#27272A] bg-[#111114] px-2 py-1.5 md:py-2.5 md:px-1.5 md:w-16 lg:w-[76px] overflow-x-auto snap-x touch-pan-x no-scrollbar md:overflow-visible"
    >
      {EDITOR_TOOLS.map((tool) => (
        <ToolButton
          key={tool.id}
          icon={tool.icon}
          label={tool.label}
          shortcut={tool.shortcut}
          active={activeTool === tool.id}
          disabled={disabled && tool.id !== 'upload'}
          onClick={() => onSelectTool(tool.id)}
        />
      ))}
    </aside>
  );
}
