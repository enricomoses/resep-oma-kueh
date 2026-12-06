'use client';

import { CalendarX2 } from 'lucide-react';

import { AskNextClassLink } from '@/app/(site)/classes/_components/ask-next-class-link';
import { EmptyState } from '@/components/common/feedback/empty-state';
import { CLASSES_COPY } from '@/constants/classes.constant';
import { useClassRegistrationFlow } from '@/hooks/use-class-registration-flow';
import type { PublicBranch } from '@/types/branch';
import type { PublicClassProgram } from '@/types/classes';
import { cn } from '@/utils';

import { ClassRegistrationForm } from './class-registration-form';
import { ClassSessionList } from './class-session-list';

interface ClassRegistrationPanelProps {
  program: PublicClassProgram;
  evaluatedAtUtc: string;
  selectedBranch: PublicBranch | null;
  activeBranches: readonly PublicBranch[];
  branchCode: string | null;
  className?: string;
}

export function ClassRegistrationPanel({
  program,
  evaluatedAtUtc,
  selectedBranch,
  activeBranches,
  branchCode,
  className,
}: ClassRegistrationPanelProps) {
  const registerableSessions = program.upcomingSessions.filter(
    (session) => session.isRegisterable,
  );
  const nonRegisterableSessions = program.upcomingSessions.filter(
    (session) => !session.isRegisterable,
  );

  const flow = useClassRegistrationFlow({ registerableSessions, branchCode });

  const evaluatedMs = Date.parse(evaluatedAtUtc);
  const safeEvalMs = Number.isFinite(evaluatedMs) ? evaluatedMs : 0;
  const fallbackBranch = selectedBranch ?? activeBranches[0] ?? null;

  return (
    <div className={cn('classes-registration-stack', className)}>
      <ClassSessionList
        programTitle={program.title}
        sessions={[...registerableSessions, ...nonRegisterableSessions]}
        activeSessionId={flow.activeSession?.id ?? null}
        evaluatedMs={safeEvalMs}
        fallbackBranch={fallbackBranch}
        branchCode={branchCode}
        onSelectSession={(sessionId) =>
          flow.form.setValue('sessionId', sessionId)
        }
      />

      {registerableSessions.length > 0 ? (
        <ClassRegistrationForm
          registerableSessions={registerableSessions}
          sessionId={flow.watchedSessionId}
          attendeeCount={flow.watchedAttendees}
          adultContactName={flow.watchedAdultName}
          manualConfirmed={flow.watchedManualConfirmed}
          maxSeatsAllowed={flow.maxSeatsAllowed}
          errors={{
            sessionId: flow.form.formState.errors.sessionId?.message,
            attendeeCount: flow.form.formState.errors.attendeeCount?.message,
            adultContactName:
              flow.form.formState.errors.adultContactName?.message,
            manualConfirmed:
              flow.form.formState.errors.manualConfirmed?.message,
          }}
          serverError={flow.serverError}
          isPending={flow.isPending}
          prepared={flow.prepared}
          isCopied={flow.isCopied}
          onSessionChange={(sessionId) =>
            flow.form.setValue('sessionId', sessionId)
          }
          onAttendeeCountChange={(count) =>
            flow.form.setValue('attendeeCount', count)
          }
          onAdultContactNameChange={(name) =>
            flow.form.setValue('adultContactName', name)
          }
          onManualConfirmedChange={(checked) =>
            flow.form.setValue('manualConfirmed', checked)
          }
          onSubmit={flow.onSubmitForm}
          onCopyMessage={flow.handleCopyMessage}
        />
      ) : program.upcomingSessions.length > 0 ? (
        <EmptyState
          size="sm"
          tone="cream"
          headingAs="h2"
          icon={<CalendarX2 size={20} strokeWidth={1.65} aria-hidden="true" />}
          title={CLASSES_COPY.NO_FUTURE_SESSIONS_TITLE}
          description={CLASSES_COPY.NO_FUTURE_SESSIONS_BODY}
          action={
            <AskNextClassLink
              contactBranch={fallbackBranch}
              branchCode={branchCode}
              programTitle={program.title}
              allowContactFallback={false}
            />
          }
        />
      ) : null}
    </div>
  );
}
