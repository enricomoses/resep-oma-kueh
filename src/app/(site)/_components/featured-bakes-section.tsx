import { CakeSlice } from 'lucide-react';

import { EmptyState } from '@/components/common/feedback/empty-state';
import { SectionHeader } from '@/components/common/layout/section-header';
import { ActionLink } from '@/components/ui/action-link';
import { Feedback } from '@/components/ui/feedback';
import { ROUTES } from '@/constants';
import { HOME_COPY, HOME_SECTION_IDS } from '@/constants/home.constant';
import type { HomeFeaturedProduct, HomeSectionResult } from '@/types/home';
import { cn } from '@/utils';
import { withBranch } from '@/utils/branch-url';

import { FeaturedBakeCard } from './featured-bake-card';

interface FeaturedBakesSectionProps {
  featuredProducts: HomeSectionResult<HomeFeaturedProduct[]>;
  selectedBranchId: string | null;
  branchCode: string | null;
  className?: string;
}

export function FeaturedBakesSection({
  featuredProducts,
  selectedBranchId,
  branchCode,
  className,
}: FeaturedBakesSectionProps) {
  return (
    <section
      id={HOME_SECTION_IDS.FEATURED}
      className={cn('home-section', className)}
      aria-labelledby="home-featured-title"
    >
      <SectionHeader
        titleId="home-featured-title"
        title={HOME_COPY.FEATURED_TITLE}
        subtitle={HOME_COPY.FEATURED_SUBTITLE}
        actions={
          <ActionLink
            href={withBranch(ROUTES.MENU, branchCode)}
            variant="secondary"
            prefetch={false}
          >
            {HOME_COPY.FEATURED_ALL_CTA}
          </ActionLink>
        }
      />
      {featuredProducts.status === 'error' ? (
        <Feedback tone="error" title={HOME_COPY.FEATURED_ERROR} />
      ) : featuredProducts.data.length === 0 ? (
        <EmptyState
          icon={<CakeSlice size={24} strokeWidth={1.65} aria-hidden="true" />}
          title={HOME_COPY.FEATURED_EMPTY}
          headingAs="h3"
        />
      ) : (
        <div className="product-grid home-featured-grid">
          {featuredProducts.data.map((product) => (
            <FeaturedBakeCard
              key={product.id}
              product={product}
              selectedBranchId={selectedBranchId}
              branchCode={branchCode}
            />
          ))}
        </div>
      )}
    </section>
  );
}
