import React, { useState } from 'react';
import { Bookmark, BookmarkPlus, Trash2 } from 'lucide-react';
import { Button } from './Button';
import { Checkbox, Input } from './FormControls';
import { MenuButton } from './MenuButton';

export interface SavedViewsMenuProps {
  views: Array<{ id: string; name: string; mine?: boolean }>;
  labels: { pick: string; name: string; save: string; remove: string; empty: string; share?: string };
  onApply: (id: string) => void;
  onSave: (name: string, shared: boolean) => void;
  onRemove: (id: string) => void;
}

/** Pick a saved view, or name the current one. Holds no data of its own: the app loads and stores views. */
export const SavedViewsMenu: React.FC<SavedViewsMenuProps> = ({ views, labels, onApply, onSave, onRemove }) => {
  const [name, setName] = useState('');
  const [shared, setShared] = useState(false);

  return (
    <MenuButton label={labels.pick} icon={<Bookmark size={14} aria-hidden="true" />}>
      {views.length === 0 && <p className="m-0 text-sm text-[var(--text-muted)]">{labels.empty}</p>}
      {views.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {views.map((v) => (
            <li key={v.id} className="flex items-center gap-1">
              <button type="button" data-menu-close className="ui-menu-button__item" onClick={() => onApply(v.id)}>
                {v.name}
              </button>
              {v.mine !== false && (
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`${labels.remove}: ${v.name}`}
                  onClick={() => onRemove(v.id)}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <form
        className="flex flex-col gap-2 border-t border-[var(--border)] pt-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          onSave(name.trim(), shared);
          setName('');
          setShared(false);
        }}
      >
        <Input label={labels.name} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        {labels.share && (
          <Checkbox label={labels.share} checked={shared} onChange={(e) => setShared(e.target.checked)} />
        )}
        <Button type="submit" size="sm" variant="outline" disabled={!name.trim()}>
          <BookmarkPlus size={14} aria-hidden="true" />
          {labels.save}
        </Button>
      </form>
    </MenuButton>
  );
};
