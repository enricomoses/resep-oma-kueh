'use client';

import { MessageCircle } from 'lucide-react';
import type { FormEventHandler } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Feedback } from '@/components/ui/feedback';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { CLASSES_COPY, CLASSES_LIMITS } from '@/constants/classes.constant';
import type {
  PrepareClassRegistrationResult,
  PublicClassSession,
} from '@/types/classes';
import { cn } from '@/utils';
import { formatClassScheduleJakarta } from '@/utils/classes';
import { formatIdr } from '@/utils/currency';

import { ClassRegistrationHandoff } from './class-registration-handoff';

interface ClassRegistrationFormProps {
  registerableSessions: readonly PublicClassSession[];
  sessionId: string;
  attendeeCount: number;
  adultContactName: string;
  manualConfirmed: boolean;
  maxSeatsAllowed: number;
  errors: {
    sessionId?: string;
    attendeeCount?: string;
    adultContactName?: string;
    manualConfirmed?: string;
  };
  serverError: string | null;
  isPending: boolean;
  prepared: PrepareClassRegistrationResult | null;
  isCopied: boolean;
  onSessionChange: (sessionId: string) => void;
  onAttendeeCountChange: (count: number) => void;
  onAdultContactNameChange: (name: string) => void;
  onManualConfirmedChange: (checked: boolean) => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onCopyMessage: () => void;
  className?: string;
}

export function ClassRegistrationForm({
  registerableSessions,
  sessionId,
  attendeeCount,
  adultContactName,
  manualConfirmed,
  maxSeatsAllowed,
  errors,
  serverError,
  isPending,
  prepared,
  isCopied,
  onSessionChange,
  onAttendeeCountChange,
  onAdultContactNameChange,
  onManualConfirmedChange,
  onSubmit,
  onCopyMessage,
  className,
}: ClassRegistrationFormProps) {
  return (
    <Card tone="cream" className={cn('classes-register-card', className)}>
      <h2>{CLASSES_COPY.REGISTER_SECTION_TITLE}</h2>
      <Feedback tone="info" title={CLASSES_COPY.PRIVACY_NO_CHILD_NOTE} />

      {serverError ? (
        <Feedback tone="error" title={serverError} announce />
      ) : null}

      <form className="classes-register-form" onSubmit={onSubmit} noValidate>
        <FormField
          id="class-session-select"
          label="Pilih Sesi Tersedia"
          error={errors.sessionId}
          required
        >
          {(fieldProps) => (
            <Select
              {...fieldProps}
              value={sessionId}
              onChange={(e) => onSessionChange(e.target.value)}
            >
              {registerableSessions.map((session) => (
                <option key={session.id} value={session.id}>
                  {session.branch.name} —{' '}
                  {formatClassScheduleJakarta(session.startsAt, session.endsAt)}{' '}
                  ({formatIdr(session.effectivePriceIdr)})
                </option>
              ))}
            </Select>
          )}
        </FormField>

        <FormField
          id="class-attendee-count"
          label="Jumlah Peserta"
          helper={`Maksimal ${maxSeatsAllowed} peserta per pengajuan WhatsApp.`}
          error={errors.attendeeCount}
          required
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="number"
              min={1}
              max={maxSeatsAllowed}
              value={attendeeCount}
              onChange={(e) => {
                const nextVal = Number.parseInt(e.target.value || '1', 10);
                onAttendeeCountChange(Number.isFinite(nextVal) ? nextVal : 1);
              }}
            />
          )}
        </FormField>

        <FormField
          id="class-adult-contact-name"
          label="Nama Kontak Wali / Orang Tua (opsional)"
          helper="Opsional agar admin dapat menyapa saat membalas di WhatsApp. Jangan masukkan identitas anak."
          error={errors.adultContactName}
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              maxLength={CLASSES_LIMITS.MAX_ADULT_CONTACT_NAME_LENGTH}
              placeholder="Contoh: Ibu Rina"
              value={adultContactName}
              onChange={(e) => onAdultContactNameChange(e.target.value)}
            />
          )}
        </FormField>

        <div className="classes-consent-row">
          <label
            htmlFor="class-manual-confirmed"
            className="classes-checkbox-label"
          >
            <input
              id="class-manual-confirmed"
              type="checkbox"
              checked={manualConfirmed}
              onChange={(e) => onManualConfirmedChange(e.target.checked)}
            />
            <span>{CLASSES_COPY.MANUAL_CONFIRM_LABEL}</span>
          </label>
          {errors.manualConfirmed ? (
            <p className="ui-field-error" role="alert">
              {errors.manualConfirmed}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          variant="primary"
          loading={isPending}
          disabled={isPending}
        >
          <MessageCircle size={16} aria-hidden="true" />
          {isPending
            ? CLASSES_COPY.REGISTER_SUBMITTING
            : CLASSES_COPY.REGISTER_SUBMIT_CTA}
        </Button>
      </form>

      {prepared ? (
        <ClassRegistrationHandoff
          prepared={prepared}
          isCopied={isCopied}
          onCopyMessage={onCopyMessage}
        />
      ) : null}
    </Card>
  );
}
