import { useEffect, useRef } from 'react';

export function ToolButton({
  icon: Icon,
  label,
  shortcut,
  active = false,
  disabled = false,
  onClick,
}) {
  const btnRef = useRef(null);
  const titleText = shortcut ? `${label} (${shortcut})` : label;

  useEffect(() => {
    if (active && btnRef.current && window.innerWidth < 768) {
      btnRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [active]);

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={titleText}
      aria-label={label}
      aria-pressed={active}
      data-testid={`tool-${label.toLowerCase()}`}
      className={`group relative flex shrink-0 snap-center flex-col items-center justify-center rounded-xl transition-all duration-150 min-w-[54px] h-12 px-2 gap-1 md:min-w-0 md:w-14 md:h-[52px] md:px-0 md:py-0 ${
        active
          ? 'bg-[#8B5CF6]/18 text-[#FAFAFA] ring-1 ring-[#8B5CF6]/70'
          : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#18181B]'
      } disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#A1A1AA]`}
    >
      <Icon
        className={`transition-colors w-[17px] h-[17px] md:w-[18px] md:h-[18px] ${
          active ? 'text-[#A78BFA]' : 'text-current group-hover:text-[#FAFAFA]'
        }`}
        strokeWidth={1.85}
      />
      <span className="font-medium leading-none tracking-tight text-[10px] md:text-[10.5px]">
        {label}
      </span>

      {/* Desktop floating tooltip */}
      <span
        role="tooltip"
        className="pointer-events-none absolute left-[calc(100%+10px)] z-50 hidden whitespace-nowrap rounded-lg border border-[#27272A] bg-[#18181B] px-2.5 py-1 text-xs font-medium text-[#FAFAFA] shadow-lg md:group-hover:flex items-center gap-2"
      >
        <span>{label}</span>
        {shortcut && (
          <kbd className="rounded bg-[#09090B] px-1.5 py-0.5 text-[10px] font-mono text-[#A1A1AA] border border-[#27272A]">
            {shortcut}
          </kbd>
        )}
      </span>
    </button>
  );
}
