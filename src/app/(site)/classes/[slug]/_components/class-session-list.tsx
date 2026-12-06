'use client';

import { CalendarX2 } from 'lucide-react';

import { AskNextClassLink } from '@/app/(site)/classes/_components/ask-next-class-link';
import { EmptyState } from '@/components/common/feedback/empty-state';
import { Card } from '@/components/ui/card';
import { CLASSES_COPY } from '@/constants/classes.constant';
import type { PublicBranch } from '@/types/branch';
import type { PublicClassSession } from '@/types/classes';
import { cn } from '@/utils';

import { ClassSessionCard } from './class-session-card';

interface ClassSessionListProps {
  programTitle: string;
  sessions: PublicClassSession[];
  activeSessionId: string | null;
  evaluatedMs: number;
  fallbackBranch: PublicBranch | null;
  branchCode: string | null;
  onSelectSession: (sessionId: string) => void;
  className?: string;
}

export function ClassSessionList({
  programTitle,
  sessions,
  activeSessionId,
  evaluatedMs,
  fallbackBranch,
  branchCode,
  onSelectSession,
  className,
}: ClassSessionListProps) {
  return (
    <Card tone="surface" className={cn('classes-sessions-card', className)}>
      <h2>Jadwal Sesi Cabang (WIB)</h2>
      {sessions.length === 0 ? (
        <EmptyState
          size="sm"
          tone="cream"
          headingAs="h3"
          icon={<CalendarX2 size={20} strokeWidth={1.65} aria-hidden="true" />}
          title={CLASSES_COPY.NO_FUTURE_SESSIONS_TITLE}
          description={CLASSES_COPY.NO_FUTURE_SESSIONS_BODY}
          action={
            <AskNextClassLink
              contactBranch={fallbackBranch}
              branchCode={branchCode}
              programTitle={programTitle}
            />
          }
        />
      ) : (
        <div className="classes-session-list">
          {sessions.map((session) => (
            <ClassSessionCard
              key={session.id}
              session={session}
              isSelected={activeSessionId === session.id}
              evaluatedMs={evaluatedMs}
              onSelect={onSelectSession}
            />
          ))}
        </div>
      )}
    </Card>
  );
}
