'use client';

import { MessageCircle, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { CHAT_COPY } from '@/constants/chat.constant';
import { useChat } from '@/hooks/use-chat';
import { cn } from '@/utils';
import '@/styles/components/ask-oma-widget.css';

import { AskOmaComposer } from './ask-oma-composer';
import { AskOmaDesktopPanel } from './ask-oma-desktop-panel';
import { AskOmaMessages } from './ask-oma-messages';

interface AskOmaWidgetProps {
  className?: string;
}

export function AskOmaWidget({ className }: AskOmaWidgetProps) {
  const {
    isOpen,
    setIsOpen,
    messages,
    isSending,
    errorState,
    branchNotice,
    quickPrompts,
    activeBranch,
    branches,
    sendMessage,
    abortPending,
  } = useChat();

  const [draft, setDraft] = useState('');
  const [isMobile, setIsMobile] = useState(false);

  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (isOpen && !isMobile) {
      requestAnimationFrame(() => {
        composerRef.current?.focus();
      });
    }
  }, [isOpen, isMobile]);

  function closePanel() {
    setIsOpen(false);
    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }

  function handleSendDraft() {
    const toSend = draft;
    if (!toSend.trim() || isSending) return;
    setDraft('');
    void sendMessage(toSend);
  }

  function handleQuickPrompt(prompt: string) {
    if (isSending) return;
    void sendMessage(prompt);
  }

  function handleRetry() {
    if (!errorState || isSending) return;
    void sendMessage(errorState.lastFailedText);
  }

  const branchBadgeText = activeBranch
    ? activeBranch.name
    : CHAT_COPY.NO_BRANCH_BADGE;

  const content = (
    <>
      <AskOmaMessages
        messages={messages}
        quickPrompts={quickPrompts}
        isSending={isSending}
        branchNotice={branchNotice}
        errorState={errorState}
        branches={branches}
        onSelectQuickPrompt={handleQuickPrompt}
        onRetry={handleRetry}
      />
      <AskOmaComposer
        value={draft}
        onChange={setDraft}
        onSubmit={handleSendDraft}
        onStop={abortPending}
        isSending={isSending}
        textareaRef={composerRef}
      />
    </>
  );

  return (
    <div className={cn('chat-widget-root', className)}>
      {!isMobile ? (
        <AskOmaDesktopPanel
          panelId={panelId}
          isOpen={isOpen}
          hasActiveBranch={Boolean(activeBranch)}
          branchBadgeText={branchBadgeText}
          onClose={closePanel}
        >
          {content}
        </AskOmaDesktopPanel>
      ) : null}

      <Button
        ref={triggerRef}
        type="button"
        variant="primary"
        size="md"
        className="chat-trigger"
        aria-label={isOpen ? CHAT_COPY.TRIGGER_CLOSE : CHAT_COPY.TRIGGER_OPEN}
        aria-expanded={isOpen}
        aria-controls={isMobile ? undefined : panelId}
        aria-haspopup={isMobile ? 'dialog' : undefined}
        onClick={() => {
          if (isOpen) {
            closePanel();
          } else {
            setIsOpen(true);
          }
        }}
      >
        <span className="chat-trigger-icon" aria-hidden="true">
          <MessageCircle size={18} className="chat-trigger-icon-chat" />
          <X size={18} className="chat-trigger-icon-close" />
        </span>
        <span>{CHAT_COPY.TRIGGER_OPEN}</span>
      </Button>

      {isMobile ? (
        <Drawer
          open={isOpen}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) {
              closePanel();
            } else {
              setIsOpen(true);
            }
          }}
          title={`${CHAT_COPY.MOBILE_TITLE} · ${branchBadgeText}`}
          description={CHAT_COPY.MOBILE_DESCRIPTION}
          initialFocusRef={composerRef}
          className="chat-mobile-modal"
        >
          {content}
        </Drawer>
      ) : null}
    </div>
  );
}
