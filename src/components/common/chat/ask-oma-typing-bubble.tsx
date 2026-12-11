import { CHAT_COPY } from '@/constants/chat.constant';
import { cn } from '@/utils';

import { AskOmaAssistantBubble } from './ask-oma-assistant-bubble';

interface AskOmaTypingBubbleProps {
  label?: string;
  className?: string;
}

export function AskOmaTypingBubble({
  label = CHAT_COPY.SENDING_CTA,
  className,
}: AskOmaTypingBubbleProps) {
  return (
    <AskOmaAssistantBubble
      className={cn('chat-typing-row', className)}
      bubbleClassName="chat-bubble--typing"
    >
      <div className="chat-typing-indicator" role="status" aria-live="polite">
        <span className="chat-typing-dots" aria-hidden="true">
          <span className="chat-typing-dot" />
          <span className="chat-typing-dot" />
          <span className="chat-typing-dot" />
        </span>
        <span className="sr-only">{label}</span>
      </div>
    </AskOmaAssistantBubble>
  );
}
