import { Check } from 'lucide-react';

import {
  CATALOG_AVAILABILITY_LABELS,
  PRODUCT_DETAIL_COPY,
} from '@/constants/catalog.constant';
import type { ProductDetailVariant } from '@/types/catalog';
import { cn, formatIdr } from '@/utils';

interface ProductVariantGridProps {
  variants: readonly ProductDetailVariant[];
  selectedVariantId: string | null;
  onSelect: (variant: ProductDetailVariant) => void;
  className?: string;
}

export function ProductVariantGrid({
  variants,
  selectedVariantId,
  onSelect,
  className,
}: ProductVariantGridProps) {
  return (
    <div
      role="radiogroup"
      aria-label={PRODUCT_DETAIL_COPY.VARIANT_PICKER_LABEL}
      className={cn('product-variant-grid', className)}
    >
      {variants.map((variant) => {
        const isSelected = selectedVariantId === variant.id;
        const isVariantSoldOut = variant.availabilityStatus === 'sold_out';
        const sizeText = variant.sizeLabel || variant.name;

        return (
          <button
            key={variant.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={isVariantSoldOut}
            onClick={() => onSelect(variant)}
            className={cn(
              'product-variant-btn',
              isSelected && 'product-variant-btn-active',
              isVariantSoldOut && 'product-variant-btn-disabled',
            )}
          >
            <span className="product-variant-btn-top">
              <span className="product-variant-btn-label">{sizeText}</span>
              {isSelected && !isVariantSoldOut ? (
                <Check
                  size={14}
                  aria-hidden="true"
                  className="product-variant-btn-check"
                />
              ) : null}
            </span>
            <span className="product-variant-btn-price">
              {isVariantSoldOut
                ? CATALOG_AVAILABILITY_LABELS.sold_out
                : formatIdr(variant.effectivePriceIdr)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
