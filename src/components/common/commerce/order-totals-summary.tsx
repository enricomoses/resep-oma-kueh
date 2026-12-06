import { Info } from 'lucide-react';

import { CART_COPY } from '@/constants/cart.constant';
import { CHECKOUT_COPY } from '@/constants/checkout.constant';
import '@/styles/components/order-summary.css';
import { cn, formatIdr } from '@/utils';

interface OrderTotalsSummaryProps {
  subtotalIdr: number;
  discountIdr: number;
  estimatedTotalIdr: number;
  showZeroDiscount?: boolean;
  showShippingPending?: boolean;
  showPriceCaveat?: boolean;
  className?: string;
}

export function OrderTotalsSummary({
  subtotalIdr,
  discountIdr,
  estimatedTotalIdr,
  showZeroDiscount = false,
  showShippingPending = false,
  showPriceCaveat = false,
  className,
}: OrderTotalsSummaryProps) {
  return (
    <>
      <dl className={cn('cart-summary-rows', className)}>
        <div className="cart-summary-row">
          <dt>{CART_COPY.SUBTOTAL}</dt>
          <dd className="cart-summary-value">{formatIdr(subtotalIdr)}</dd>
        </div>

        {discountIdr > 0 || showZeroDiscount ? (
          <div
            className={cn(
              'cart-summary-row',
              !showZeroDiscount && 'cart-summary-row--discount',
            )}
          >
            <dt>{CART_COPY.DISCOUNT}</dt>
            <dd className={showZeroDiscount ? 'cart-summary-value' : undefined}>
              {discountIdr > 0 ? `-${formatIdr(discountIdr)}` : formatIdr(0)}
            </dd>
          </div>
        ) : null}

        {showShippingPending ? (
          <div className="cart-summary-row">
            <dt>Ongkos Kirim</dt>
            <dd className="cart-summary-shipping-pending">
              {CHECKOUT_COPY.SHIPPING_PENDING_LABEL}
            </dd>
          </div>
        ) : null}

        <div className="cart-summary-row cart-summary-total">
          <dt>{CART_COPY.TOTAL_ESTIMATE}</dt>
          <dd>{formatIdr(estimatedTotalIdr)}</dd>
        </div>
      </dl>

      {showPriceCaveat ? (
        <div className="cart-price-caveat">
          <Info
            size={15}
            aria-hidden="true"
            className="cart-price-caveat-icon"
          />
          <p>{CART_COPY.PRICE_CAVEAT_NOTE}</p>
        </div>
      ) : null}
    </>
  );
}
