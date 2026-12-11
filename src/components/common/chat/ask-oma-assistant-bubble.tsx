import Image from 'next/image';
import type { ReactNode } from 'react';

import { cn } from '@/utils';

interface AskOmaAssistantBubbleProps {
  children: ReactNode;
  className?: string;
  bubbleClassName?: string;
}

export function AskOmaAssistantBubble({
  children,
  className,
  bubbleClassName,
}: AskOmaAssistantBubbleProps) {
  return (
    <div className={cn('chat-message-row--assistant', className)}>
      <Image
        src="/images/oma.png"
        alt=""
        width={48}
        height={48}
        aria-hidden="true"
        className="chat-oma-avatar"
      />
      <div
        className={cn('chat-bubble chat-bubble--assistant', bubbleClassName)}
      >
        {children}
      </div>
    </div>
  );
}
