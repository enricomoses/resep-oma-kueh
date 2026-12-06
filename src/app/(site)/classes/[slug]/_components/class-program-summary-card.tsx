import { CheckCircle2, Clock } from 'lucide-react';
import Image from 'next/image';

import { MediaPlaceholder } from '@/components/common/media-placeholder';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { CLASSES_COPY } from '@/constants/classes.constant';
import type { PublicClassProgram } from '@/types/classes';
import { cn } from '@/utils';
import { formatClassAgeRange } from '@/utils/classes';
import { formatIdr } from '@/utils/currency';

interface ClassProgramSummaryCardProps {
  program: PublicClassProgram;
  className?: string;
}

export function ClassProgramSummaryCard({
  program,
  className,
}: ClassProgramSummaryCardProps) {
  const ageRange = formatClassAgeRange(program.ageMin, program.ageMax);

  return (
    <div className={cn('classes-detail-summary', className)}>
      <Card className="classes-detail-hero-card">
        {program.coverImageUrl ? (
          <div className="classes-detail-media-frame">
            <Image
              src={program.coverImageUrl}
              alt={program.coverAltText}
              fill
              sizes="(max-width: 768px) 100vw, 560px"
              className="classes-card-media-img"
            />
          </div>
        ) : (
          <MediaPlaceholder
            caption={program.coverAltText}
            className="classes-detail-media"
          />
        )}

        <div className="classes-badge-row">
          <Badge tone="accent">{CLASSES_COPY.EYEBROW}</Badge>
          <Badge tone="success">
            Harga dasar {formatIdr(program.basePriceIdr)}
          </Badge>
          {ageRange ? <Badge tone="neutral">{ageRange}</Badge> : null}
          {program.durationMinutes ? (
            <Badge tone="neutral">
              <Clock size={14} aria-hidden="true" />
              {program.durationMinutes} menit
            </Badge>
          ) : null}
        </div>

        <h1 className="editorial-heading">{program.title}</h1>
        {program.shortDescription ? (
          <p className="classes-subtitle">{program.shortDescription}</p>
        ) : null}
        <p className="classes-description">{program.description}</p>

        {program.includedItems.length > 0 ? (
          <div className="classes-included-box">
            <h2>Termasuk dalam Kelas</h2>
            <ul className="classes-included-list">
              {program.includedItems.map((item, idx) => (
                <li key={`${idx}-${item}`}>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
