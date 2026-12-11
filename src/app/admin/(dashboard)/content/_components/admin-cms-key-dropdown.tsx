'use client';

import { ChevronDown } from 'lucide-react';
import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import { StatusIndicator } from '@/components/common/status/status-indicator';
import { Card } from '@/components/ui/card';
import { PUBLIC_CMS_KEYS } from '@/constants/content.constant';
import type { AdminCmsEntry } from '@/types/admin-cms';
import type { PublicCmsKey } from '@/types/content';
import { cn } from '@/utils';
import { CMS_KEY_LABELS } from '@/utils/admin-cms';

interface AdminCmsKeyDropdownProps {
  entries: AdminCmsEntry[];
  activeKey: PublicCmsKey | undefined;
  onSelectKey: (key: PublicCmsKey) => void;
  className?: string;
}

/** Accessible custom dropdown for selecting CMS allowlist keys on mobile viewports. */
export function AdminCmsKeyDropdown({
  entries,
  activeKey,
  onSelectKey,
  className,
}: AdminCmsKeyDropdownProps) {
  const [open, setOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const listboxId = useId();
  const labelId = useId();

  const resolvedActiveKey = activeKey ?? PUBLIC_CMS_KEYS[0];
  const activeEntry = entries.find((item) => item.key === resolvedActiveKey);
  const isActivePublished = activeEntry?.status === 'published';

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false);
    setFocusedIndex(-1);
    if (returnFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        closeMenu(false);
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, closeMenu]);

  useEffect(() => {
    if (!open || focusedIndex < 0) return;
    optionRefs.current[focusedIndex]?.focus();
  }, [open, focusedIndex]);

  function handleToggle() {
    if (open) {
      closeMenu(false);
      return;
    }
    const currentIndex = PUBLIC_CMS_KEYS.indexOf(resolvedActiveKey);
    setOpen(true);
    setFocusedIndex(currentIndex >= 0 ? currentIndex : 0);
  }

  function handleSelect(key: PublicCmsKey) {
    onSelectKey(key);
    closeMenu(true);
  }

  function handleListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const total = PUBLIC_CMS_KEYS.length;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setFocusedIndex((prev) => (prev + 1) % total);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setFocusedIndex((prev) => (prev - 1 + total) % total);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setFocusedIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setFocusedIndex(total - 1);
    } else if (event.key === 'Tab') {
      closeMenu(false);
    }
  }

  return (
    <div
      ref={containerRef}
      className={cn('admin-cms-dropdown', className)}
    >
      <Card tone="surface" className="admin-cms-dropdown-card">
        <div className="admin-cms-nav-head">
          <span id={labelId} className="admin-cms-nav-title">
            Daftar Kunci Resmi (Allowlist)
          </span>
        </div>

        <button
          ref={triggerRef}
          type="button"
          className={cn(
            'admin-cms-dropdown-trigger',
            open && 'admin-cms-dropdown-trigger--open',
          )}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-labelledby={labelId}
          onClick={handleToggle}
        >
          <span className="admin-cms-key-meta">
            <span className="admin-cms-key-label">
              {CMS_KEY_LABELS[resolvedActiveKey]}
            </span>
            <code className="admin-cms-key-code">{resolvedActiveKey}</code>
          </span>
          <span className="admin-cms-dropdown-trailing">
            <StatusIndicator
              tone={isActivePublished ? 'success' : 'neutral'}
              label={isActivePublished ? 'Terpublikasi' : 'Draf'}
            />
            <ChevronDown
              className={cn(
                'admin-cms-dropdown-chevron',
                open && 'admin-cms-dropdown-chevron--open',
              )}
              size={18}
              aria-hidden="true"
            />
          </span>
        </button>
      </Card>

      {open ? (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          className="admin-cms-dropdown-menu"
          onKeyDown={handleListKeyDown}
        >
          {PUBLIC_CMS_KEYS.map((key, index) => {
            const entry = entries.find((item) => item.key === key);
            const isActive = resolvedActiveKey === key;
            const isPublished = entry?.status === 'published';

            return (
              <li
                key={key}
                role="option"
                aria-selected={isActive}
                className="admin-cms-key-item"
              >
                <button
                  ref={(node) => {
                    optionRefs.current[index] = node;
                  }}
                  type="button"
                  className={cn(
                    'admin-cms-key-btn',
                    isActive && 'admin-cms-key-btn--active',
                  )}
                  onClick={() => handleSelect(key)}
                >
                  <span className="admin-cms-key-meta">
                    <span className="admin-cms-key-label">
                      {CMS_KEY_LABELS[key]}
                    </span>
                    <code className="admin-cms-key-code">{key}</code>
                  </span>
                  <StatusIndicator
                    tone={isPublished ? 'success' : 'neutral'}
                    label={isPublished ? 'Terpublikasi' : 'Draf'}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
