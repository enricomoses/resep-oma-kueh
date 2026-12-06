'use client';

import { SiteClassDetailLayoutSkeleton } from '@/app/(site)/_components/skeletons/site-class-detail-skeleton';
import { BackLink } from '@/components/common/layout/back-link';
import { Feedback } from '@/components/ui/feedback';
import { CLASSES_COPY } from '@/constants/classes.constant';
import { ROUTES } from '@/constants/routes.constant';
import { SITE_COPY } from '@/constants/site.constant';
import { useBranches } from '@/hooks/use-branches';
import { usePublicClassDetail } from '@/hooks/queries/use-classes';
import '@/styles/features/classes.css';
import type { InitialPublicClassDetail } from '@/types/classes';
import { cn } from '@/utils';
import { withBranch } from '@/utils/branch-url';

import { ClassProgramSummaryCard } from './class-program-summary-card';
import { ClassRegistrationPanel } from './class-registration-panel';

interface ClassDetailViewProps {
  slug: string;
  initial: InitialPublicClassDetail;
  className?: string;
}

export function ClassDetailView({
  slug,
  initial,
  className,
}: ClassDetailViewProps) {
  const { selected, code, items: activeBranches } = useBranches();
  const branchCode = selected?.code ?? code;

  const query = usePublicClassDetail(
    slug,
    branchCode,
    initial.status === 'success' ? initial.data : undefined,
  );

  const detail = query.data;

  return (
    <main
      id={SITE_COPY.MAIN_ID}
      tabIndex={-1}
      className={cn('content-container classes-main', className)}
    >
      <div className="classes-back-row">
        <BackLink
          href={withBranch(ROUTES.CLASSES, branchCode)}
          label="Kembali ke Daftar Kelas"
          prefetch={false}
        />
      </div>

      {query.isError || (!detail && initial.status === 'error') ? (
        <Feedback tone="error" title={CLASSES_COPY.ERROR_LOAD} />
      ) : detail ? (
        <div className="classes-detail-layout">
          <ClassProgramSummaryCard program={detail.program} />

          <ClassRegistrationPanel
            program={detail.program}
            evaluatedAtUtc={detail.evaluatedAtUtc}
            selectedBranch={selected}
            activeBranches={activeBranches}
            branchCode={branchCode}
          />
        </div>
      ) : query.isPending ? (
        <SiteClassDetailLayoutSkeleton />
      ) : null}
    </main>
  );
}
