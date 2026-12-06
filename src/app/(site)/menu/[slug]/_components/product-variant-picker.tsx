import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PRODUCT_DETAIL_COPY } from '@/constants/catalog.constant';
import { useProductConfigurator } from '@/hooks/use-product-configurator';
import type {
  BundleBreakdownItem,
  ProductDetail,
  ProductDetailVariant,
} from '@/types/catalog';
import { cn } from '@/utils';

import { BundleCustomizer } from './bundle-customizer';
import { ProductPickerNotice } from './product-picker-notice';
import { ProductPriceSummary } from './product-price-summary';
import { ProductPurchaseControls } from './product-purchase-controls';
import { ProductVariantGrid } from './product-variant-grid';

interface PrepareCartBundleData {
  choiceIds: string[];
  bundleSignature: string | null;
  bundleBreakdown: BundleBreakdownItem[];
  unitPriceIdr: number;
}

interface ProductVariantPickerProps {
  product: ProductDetail;
  selectedVariant: ProductDetailVariant | null;
  onSelectVariant: (variant: ProductDetailVariant) => void;
  quantity: number;
  onChangeQuantity: (qty: number) => void;
  hasBranchSelected: boolean;
  onPrepareCart: (bundleData?: PrepareCartBundleData) => void;
  className?: string;
}

export function ProductVariantPicker({
  product,
  selectedVariant,
  onSelectVariant,
  quantity,
  onChangeQuantity,
  hasBranchSelected,
  onPrepareCart,
  className,
}: ProductVariantPickerProps) {
  const isBundle = product.productType === 'bundle';

  const configurator = useProductConfigurator({
    bundleVariant: isBundle ? selectedVariant : null,
    branchId: product.resolvedBranchId,
  });

  if (!hasBranchSelected) {
    return (
      <ProductPickerNotice
        title={PRODUCT_DETAIL_COPY.VARIANT_BRANCH_REQUIRED_TITLE}
        body={PRODUCT_DETAIL_COPY.VARIANT_BRANCH_REQUIRED_BODY}
        action={
          <Button disabled className="product-picker-cta">
            {PRODUCT_DETAIL_COPY.CTA_BRANCH_REQUIRED}
          </Button>
        }
        className={className}
      />
    );
  }

  if (product.offeredVariants.length === 0) {
    return (
      <ProductPickerNotice
        title={PRODUCT_DETAIL_COPY.VARIANT_NONE_OFFERED_TITLE}
        body={PRODUCT_DETAIL_COPY.VARIANT_NONE_OFFERED_BODY}
        className={className}
      />
    );
  }

  const isSoldOut = selectedVariant?.availabilityStatus === 'sold_out';
  const currentUnitPriceIdr =
    isBundle && configurator.validationResult
      ? configurator.effectivePriceIdr
      : (selectedVariant?.effectivePriceIdr ?? 0);
  const subtotalIdr = currentUnitPriceIdr * quantity;
  const hasPromoDiscount = Boolean(
    selectedVariant &&
    selectedVariant.unitGrossIdr > selectedVariant.effectivePriceIdr,
  );

  const handleVariantClick = (variant: ProductDetailVariant) => {
    configurator.resetSelections();
    onSelectVariant(variant);
  };

  const handleAddToCart = () => {
    if (isBundle) {
      onPrepareCart({
        choiceIds: configurator.selectedChoiceIds,
        bundleSignature: configurator.bundleSignature,
        bundleBreakdown: configurator.breakdown,
        unitPriceIdr: configurator.effectivePriceIdr,
      });
      return;
    }
    onPrepareCart();
  };

  return (
    <Card className={cn('product-picker-card', className)}>
      <div className="product-picker-header">
        <h2 className="product-picker-title">
          {PRODUCT_DETAIL_COPY.VARIANT_SECTION_TITLE}
        </h2>
        {product.offeredVariants.length === 1 ? (
          <p className="product-picker-single-note">
            {PRODUCT_DETAIL_COPY.VARIANT_SINGLE_NOTE}
          </p>
        ) : null}
      </div>

      <ProductVariantGrid
        variants={product.offeredVariants}
        selectedVariantId={selectedVariant?.id ?? null}
        onSelect={handleVariantClick}
      />

      {selectedVariant ? (
        <div className="product-price-section">
          {isBundle ? (
            <div className="product-bundle-section">
              <BundleCustomizer
                variant={selectedVariant}
                selectedChoiceIds={configurator.selectedChoiceIds}
                onSelectChoice={configurator.selectChoice}
                validationResult={configurator.validationResult}
              />
            </div>
          ) : null}

          <ProductPriceSummary
            variant={selectedVariant}
            unitPriceIdr={currentUnitPriceIdr}
            hasPromoDiscount={hasPromoDiscount}
          />

          <ProductPurchaseControls
            quantity={quantity}
            maxQuantity={selectedVariant.maxQuantityPerOrder}
            subtotalIdr={subtotalIdr}
            isBundle={isBundle}
            isBundleComplete={configurator.isComplete}
            isSoldOut={isSoldOut}
            onChangeQuantity={onChangeQuantity}
            onAddToCart={handleAddToCart}
          />
        </div>
      ) : null}
    </Card>
  );
}
