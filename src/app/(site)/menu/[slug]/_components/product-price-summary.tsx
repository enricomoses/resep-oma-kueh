import { AlertCircle, Info } from 'lucide-react';

import { PriceDisplay } from '@/components/common/commerce/price-display';
import { Badge } from '@/components/ui/badge';
import {
  CATALOG_AVAILABILITY_LABELS,
  CATALOG_COPY,
  PRODUCT_DETAIL_COPY,
} from '@/constants/catalog.constant';
import type { ProductDetailVariant } from '@/types/catalog';
import { cn, formatIdr } from '@/utils';

interface ProductPriceSummaryProps {
  variant: ProductDetailVariant;
  unitPriceIdr: number;
  hasPromoDiscount: boolean;
  className?: string;
}

export function ProductPriceSummary({
  variant,
  unitPriceIdr,
  hasPromoDiscount,
  className,
}: ProductPriceSummaryProps) {
  const isSoldOut = variant.availabilityStatus === 'sold_out';
  const isUnconfirmed = variant.availabilityStatus === 'unconfirmed';

  return (
    <div className={cn(className)}>
      <div className="product-price-row">
        <div className="product-price-unit">
          <span className="product-price-label">
            {PRODUCT_DETAIL_COPY.PRICE_UNIT_LABEL}
          </span>
          <PriceDisplay
            effectivePriceIdr={unitPriceIdr}
            grossPriceIdr={hasPromoDiscount ? variant.unitGrossIdr : null}
            priceClassName="product-price-value"
            grossClassName="product-price-gross"
          />
        </div>

        <div className="product-price-badges">
          <Badge
            tone={
              variant.availabilityStatus === 'available'
                ? 'success'
                : isSoldOut
                  ? 'danger'
                  : 'accent'
            }
          >
            {CATALOG_AVAILABILITY_LABELS[variant.availabilityStatus]}
          </Badge>
          {variant.appliedPromotion ? (
            <Badge tone="accent">
              {CATALOG_COPY.BADGE_PROMO_APPLIED}:{' '}
              {variant.appliedPromotion.title}
            </Badge>
          ) : variant.conditionalPromotion ? (
            <Badge tone="neutral">
              {CATALOG_COPY.BADGE_PROMO_CONDITIONAL}:{' '}
              {variant.conditionalPromotion.title} (min.{' '}
              {formatIdr(variant.conditionalPromotion.minSpendIdr)})
            </Badge>
          ) : null}
        </div>
      </div>

      {isUnconfirmed ? (
        <div className="product-warning-banner" role="note">
          <Info size={16} aria-hidden="true" className="product-warning-icon" />
          <p className="product-warning-text">
            {PRODUCT_DETAIL_COPY.UNCONFIRMED_STOCK_WARNING}
          </p>
        </div>
      ) : null}

      {isSoldOut ? (
        <div
          className="product-warning-banner product-warning-banner--danger"
          role="alert"
        >
          <AlertCircle
            size={16}
            aria-hidden="true"
            className="product-warning-icon"
          />
          <p className="product-warning-text">
            {PRODUCT_DETAIL_COPY.SOLD_OUT_WARNING}
          </p>
        </div>
      ) : null}
    </div>
  );
}
