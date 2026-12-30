import React, { useEffect, useId, useRef, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export interface MenuButtonProps {
  label: string;
  icon?: ReactNode;
  /** How many of the choices inside are in force; shown on the button when above zero. */
  count?: number;
  children: ReactNode;
}

const GAP_PX = 4;
/** With less room than this under the button, the panel opens upwards if there is more room there. */
const ROOM_BELOW_PX = 260;

/**
 * A button that opens a small panel of occasional controls. The browser's own popover closes it on Escape or an
 * outside click and draws it above any clipping container. An element marked `data-menu-close` closes it on click.
 */
export const MenuButton: React.FC<MenuButtonProps> = ({ label, icon, count = 0, children }) => {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // Hangs from the button's nearer side, so the panel never leaves the screen.
  const place = () => {
    const box = trigger.current?.getBoundingClientRect();
    const style = panel.current?.style;
    if (!box || !style) return;
    const width = document.documentElement.clientWidth;
    const hangRight = box.left + box.width / 2 > width / 2;
    const height = window.innerHeight;
    const below = height - box.bottom;
    const upwards = below < ROOM_BELOW_PX && box.top > below;
    style.top = upwards ? 'auto' : `${box.bottom + GAP_PX}px`;
    style.bottom = upwards ? `${height - box.top + GAP_PX}px` : 'auto';
    style.left = hangRight ? 'auto' : `${box.left}px`;
    style.right = hangRight ? `${width - box.right}px` : 'auto';
    style.maxHeight = `${(upwards ? box.top : below) - GAP_PX * 2}px`;
  };

  useEffect(() => {
    const follow = () => {
      if (panel.current?.matches(':popover-open')) place();
    };
    window.addEventListener('scroll', follow, true);
    window.addEventListener('resize', follow);
    return () => {
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', follow);
    };
  }, []);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        popoverTarget={id}
        className="ui-button ui-button--outline ui-button--md whitespace-nowrap shrink-0"
      >
        {icon}
        {label}
        {count > 0 && <span className="ui-menu-button__count">{count}</span>}
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      <div
        ref={panel}
        id={id}
        popover="auto"
        role="group"
        aria-label={label}
        className="ui-menu-button__panel"
        onBeforeToggle={(e) => {
          if (e.newState === 'open') place();
        }}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('[data-menu-close]')) panel.current?.hidePopover();
        }}
      >
        {children}
      </div>
    </>
  );
};
