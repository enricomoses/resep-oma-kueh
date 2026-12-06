'use client';

import { CalendarDays, MapPin, Users } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CLASSES_COPY } from '@/constants/classes.constant';
import type { PublicClassSession } from '@/types/classes';
import { cn } from '@/utils';
import { formatJakartaDateTimeDisplay } from '@/utils/admin-promotions';
import {
  evaluateClassSessionAvailability,
  formatClassScheduleJakarta,
} from '@/utils/classes';
import { formatIdr } from '@/utils/currency';

interface ClassSessionCardProps {
  session: PublicClassSession;
  isSelected: boolean;
  evaluatedMs: number;
  onSelect: (sessionId: string) => void;
  className?: string;
}

export function ClassSessionCard({
  session,
  isSelected,
  evaluatedMs,
  onSelect,
  className,
}: ClassSessionCardProps) {
  const evaluation = evaluateClassSessionAvailability(
    {
      startsAt: session.startsAt,
      endsAt: session.endsAt,
      registrationDeadlineAt: session.registrationDeadlineAt,
      capacity: session.capacity,
      seatsLeft: session.seatsLeft,
      status: session.status,
      isRegistrationOpen: session.isRegistrationOpen,
      branchIsActive: true,
      programIsPublic: true,
    },
    evaluatedMs,
  );

  return (
    <Card
      tone={isSelected ? 'cream' : 'surface'}
      className={cn(
        'classes-session-item',
        !session.isRegisterable && 'classes-session-item--closed',
        className,
      )}
    >
      <div className="classes-badge-row">
        <Badge tone="accent">
          <MapPin size={14} aria-hidden="true" />
          {session.branch.name}
        </Badge>
        <Badge tone={session.isRegisterable ? 'success' : 'neutral'}>
          {evaluation.statusBadgeLabel}
        </Badge>
        <Badge tone="neutral">
          {formatIdr(session.effectivePriceIdr)} / peserta
          {session.hasPriceOverride ? ' (Harga cabang)' : ''}
        </Badge>
      </div>

      <p className="classes-schedule-line">
        <CalendarDays size={16} aria-hidden="true" />
        <span>
          {formatClassScheduleJakarta(session.startsAt, session.endsAt)}
        </span>
      </p>

      <p className="classes-meta-note">
        <Users size={14} aria-hidden="true" className="mr-1 inline" />
        {session.seatsLeft !== null
          ? `Perkiraan sisa kuota: ${session.seatsLeft} dari ${session.capacity} kursi`
          : `Kapasitas perkiraan: ${session.capacity} kursi (${CLASSES_COPY.UNKNOWN_SEATS_NOTE})`}
      </p>

      {session.registrationDeadlineAt ? (
        <p className="classes-meta-note">
          Batas pendaftaran:{' '}
          {formatJakartaDateTimeDisplay(session.registrationDeadlineAt)}
        </p>
      ) : null}

      {session.isRegisterable ? (
        <Button
          type="button"
          size="sm"
          variant={isSelected ? 'primary' : 'secondary'}
          onClick={() => onSelect(session.id)}
        >
          {isSelected ? 'Sesi Terpilih' : 'Pilih Sesi Ini'}
        </Button>
      ) : (
        <Button type="button" size="sm" variant="secondary" disabled>
          {evaluation.statusBadgeLabel}
        </Button>
      )}
    </Card>
  );
}
