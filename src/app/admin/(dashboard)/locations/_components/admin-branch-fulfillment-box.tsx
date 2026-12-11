'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { cn } from '@/utils';

interface AdminBranchFulfillmentBoxProps {
  allowPickup: boolean;
  allowDelivery: boolean;
  fulfillmentReviewed: boolean;
  reviewError?: string;
  onAllowPickupChange: (checked: boolean) => void;
  onAllowDeliveryChange: (checked: boolean) => void;
  onFulfillmentReviewedChange: (checked: boolean) => void;
  className?: string;
}

/** Fulfillment mode switches (pickup/delivery) with conditional owner production review check. */
export function AdminBranchFulfillmentBox({
  allowPickup,
  allowDelivery,
  fulfillmentReviewed,
  reviewError,
  onAllowPickupChange,
  onAllowDeliveryChange,
  onFulfillmentReviewedChange,
  className,
}: AdminBranchFulfillmentBoxProps) {
  return (
    <div className={cn('admin-loc-fulfillment', className)}>
      <div className="admin-loc-fulfillment-options">
        <Checkbox
          className="admin-loc-toggle-option"
          checked={allowPickup}
          onChange={(event) => onAllowPickupChange(event.target.checked)}
          label="Izinkan Pickup Cabang"
        />

        <Checkbox
          className="admin-loc-toggle-option"
          checked={allowDelivery}
          onChange={(event) => onAllowDeliveryChange(event.target.checked)}
          label="Izinkan Delivery Cabang"
        />
      </div>

      {allowPickup || allowDelivery ? (
        <div className="admin-loc-confirm-strip">
          <Checkbox
            checked={fulfillmentReviewed}
            onChange={(event) =>
              onFulfillmentReviewedChange(event.target.checked)
            }
            label={ADMIN_CATALOG_COPY.LOCATIONS.FULFILLMENT_REVIEW_LABEL}
          />
          {reviewError ? (
            <p className="admin-field-error" role="alert">
              {reviewError}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
