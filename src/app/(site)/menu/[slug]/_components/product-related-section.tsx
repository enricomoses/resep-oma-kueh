import { HelpCircle } from 'lucide-react';

import { MenuProductCard } from '@/components/common/commerce/menu-product-card';
import { ActionLink } from '@/components/ui/action-link';
import { Card } from '@/components/ui/card';
import { ROUTES } from '@/constants';
import { PRODUCT_DETAIL_COPY } from '@/constants/catalog.constant';
import type { CatalogProductItem } from '@/types/catalog';
import { cn } from '@/utils';
import { withBranch } from '@/utils/branch-url';

interface ProductRelatedSectionProps {
  relatedProducts: readonly CatalogProductItem[];
  hasBranchSelected: boolean;
  branchCode: string | null;
  className?: string;
}

export function ProductRelatedSection({
  relatedProducts,
  hasBranchSelected,
  branchCode,
  className,
}: ProductRelatedSectionProps) {
  return (
    <div className={cn(className)}>
      <Card className="product-detail-faq-banner">
        <div className="flex items-center gap-3">
          <HelpCircle
            size={20}
            className="text-burgundy shrink-0"
            aria-hidden="true"
          />
          <p className="text-foreground/90 text-xs font-medium md:text-sm">
            {PRODUCT_DETAIL_COPY.FAQ_HELP_TEXT}
          </p>
        </div>
        <ActionLink
          href={withBranch(ROUTES.FAQ, branchCode)}
          className="shrink-0 text-xs font-semibold tracking-wider uppercase"
        >
          {PRODUCT_DETAIL_COPY.FAQ_HELP_CTA}
        </ActionLink>
      </Card>

      {relatedProducts.length > 0 ? (
        <section
          aria-label={PRODUCT_DETAIL_COPY.RELATED_TITLE}
          className="product-detail-related"
        >
          <div className="product-detail-related-header">
            <h2 className="product-detail-related-title font-serif">
              {PRODUCT_DETAIL_COPY.RELATED_TITLE}
            </h2>
            <p className="product-detail-related-subtitle">
              {PRODUCT_DETAIL_COPY.RELATED_SUBTITLE}
            </p>
          </div>

          <div className="product-grid">
            {relatedProducts.map((relProduct) => (
              <MenuProductCard
                key={relProduct.id}
                product={relProduct}
                hasBranchSelected={hasBranchSelected}
                branchCode={branchCode}
                previewImageUrl={relProduct.previewImageUrl ?? null}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
