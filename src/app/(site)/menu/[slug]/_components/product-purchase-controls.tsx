import { ShoppingBag } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Quantity } from '@/components/ui/quantity';
import { PRODUCT_DETAIL_COPY } from '@/constants/catalog.constant';
import { cn, formatIdr } from '@/utils';

interface ProductPurchaseControlsProps {
  quantity: number;
  maxQuantity: number;
  subtotalIdr: number;
  isBundle: boolean;
  isBundleComplete: boolean;
  isSoldOut: boolean;
  onChangeQuantity: (qty: number) => void;
  onAddToCart: () => void;
  className?: string;
}

export function ProductPurchaseControls({
  quantity,
  maxQuantity,
  subtotalIdr,
  isBundle,
  isBundleComplete,
  isSoldOut,
  onChangeQuantity,
  onAddToCart,
  className,
}: ProductPurchaseControlsProps) {
  const showSoldOutCta = !isBundle && isSoldOut;
  const isAddDisabled = isSoldOut || (isBundle && !isBundleComplete);

  return (
    <div className={cn(className)}>
      <div className="product-qty-subtotal-grid">
        <div className="product-qty-block">
          <span className="product-qty-label">
            {PRODUCT_DETAIL_COPY.QUANTITY_LABEL}
          </span>
          <Quantity
            value={quantity}
            min={1}
            max={maxQuantity}
            onChange={onChangeQuantity}
            label={PRODUCT_DETAIL_COPY.QUANTITY_LABEL}
            disabled={isSoldOut}
            className="product-qty-control"
          />
        </div>

        <div className="product-subtotal-block">
          <span className="product-subtotal-label">
            {PRODUCT_DETAIL_COPY.PRICE_SUBTOTAL_LABEL}
          </span>
          <span className="product-subtotal-value">
            {formatIdr(subtotalIdr)}
          </span>
        </div>
      </div>

      <p className="product-stock-caveat">
        {PRODUCT_DETAIL_COPY.STOCK_CAVEAT_NOTE}
      </p>

      <div className="product-picker-actions">
        {showSoldOutCta ? (
          <Button
            disabled
            variant="secondary"
            size="lg"
            className="product-picker-cta"
          >
            {PRODUCT_DETAIL_COPY.CTA_SOLD_OUT}
          </Button>
        ) : (
          <Button
            disabled={isAddDisabled}
            onClick={onAddToCart}
            size="lg"
            className="product-picker-cta"
          >
            <ShoppingBag size={18} aria-hidden="true" />
            {PRODUCT_DETAIL_COPY.CTA_PREPARE_CART}
          </Button>
        )}
      </div>
    </div>
  );
}
