'use client';

import { X } from 'lucide-react';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CHAT_COPY } from '@/constants/chat.constant';
import { UI_COPY } from '@/constants/ui.constant';
import { cn } from '@/utils';

interface AskOmaDesktopPanelProps {
  panelId: string;
  isOpen: boolean;
  hasActiveBranch: boolean;
  branchBadgeText: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}

export function AskOmaDesktopPanel({
  panelId,
  isOpen,
  hasActiveBranch,
  branchBadgeText,
  onClose,
  children,
  className,
}: AskOmaDesktopPanelProps) {
  return (
    <section
      id={panelId}
      aria-label={CHAT_COPY.PANEL_LABEL}
      aria-hidden={!isOpen}
      inert={!isOpen ? true : undefined}
      className={cn('chat-panel', isOpen ? 'is-open' : 'is-closed', className)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <header className="chat-panel-header">
        <div className="chat-panel-heading">
          <div className="chat-panel-title-row">
            <h2 className="chat-panel-title">{CHAT_COPY.MOBILE_TITLE}</h2>
            <Badge tone={hasActiveBranch ? 'accent' : 'neutral'}>
              {branchBadgeText}
            </Badge>
          </div>
        </div>
        <div className="chat-panel-header-actions">
          <Button
            type="button"
            variant="ghost"
            size="md"
            className="chat-icon-btn"
            aria-label={UI_COPY.CLOSE}
            onClick={onClose}
          >
            <X size={18} aria-hidden="true" />
          </Button>
        </div>
      </header>
      {children}
    </section>
  );
}
