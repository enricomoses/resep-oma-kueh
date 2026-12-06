import {
  CATALOG_AVAILABILITY_LABELS,
  CATALOG_COPY,
} from '@/constants/catalog.constant';
import type { CatalogProductItem } from '@/types/catalog';

export interface CatalogBadgeDescriptor {
  id: string;
  label: string;
  tone: 'neutral' | 'accent' | 'success' | 'danger';
}

export function buildProductCardBadges(
  product: CatalogProductItem,
  hasBranchSelected: boolean,
): CatalogBadgeDescriptor[] {
  const availabilityTone: CatalogBadgeDescriptor['tone'] =
    product.availabilityStatus === 'available'
      ? 'success'
      : product.availabilityStatus === 'sold_out'
        ? 'danger'
        : 'accent';

  return [
    ...(product.isFeatured
      ? [
          {
            id: 'featured',
            label: CATALOG_COPY.BADGE_FEATURED,
            tone: 'accent' as const,
          },
        ]
      : []),
    ...(product.isBestSeller
      ? [
          {
            id: 'best-seller',
            label: CATALOG_COPY.BADGE_BEST_SELLER,
            tone: 'success' as const,
          },
        ]
      : []),
    ...(product.isNew
      ? [
          {
            id: 'new',
            label: CATALOG_COPY.BADGE_NEW,
            tone: 'neutral' as const,
          },
        ]
      : []),
    ...(product.productType === 'bundle'
      ? [
          {
            id: 'bundle',
            label: CATALOG_COPY.BADGE_BUNDLE,
            tone: 'neutral' as const,
          },
        ]
      : []),
    ...(hasBranchSelected && product.availabilityStatus
      ? [
          {
            id: 'availability',
            label: CATALOG_AVAILABILITY_LABELS[product.availabilityStatus],
            tone: availabilityTone,
          },
        ]
      : []),
    ...(product.appliedPromotion
      ? [
          {
            id: 'applied-promo',
            label: `${CATALOG_COPY.BADGE_PROMO_APPLIED}: ${product.appliedPromotion.title}`,
            tone: 'accent' as const,
          },
        ]
      : product.conditionalPromotion
        ? [
            {
              id: 'conditional-promo',
              label: `${CATALOG_COPY.BADGE_PROMO_CONDITIONAL}: ${product.conditionalPromotion.title}`,
              tone: 'neutral' as const,
            },
          ]
        : []),
    ...product.verifiedDietaryTags.map((tag) => ({
      id: `diet-${tag.slug}`,
      label: tag.name,
      tone: 'neutral' as const,
    })),
  ];
}
