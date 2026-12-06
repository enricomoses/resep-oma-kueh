import { BUNDLE_CUSTOMIZER_COPY } from '@/constants/catalog.constant';
import type { BundleValidationResult } from '@/types/catalog';
import { cn, formatIdr } from '@/utils';

interface BundlePriceBreakdownProps {
  validationResult: BundleValidationResult;
  className?: string;
}

export function BundlePriceBreakdown({
  validationResult,
  className,
}: BundlePriceBreakdownProps) {
  return (
    <div
      className={cn(
        'border-burgundy/10 bg-warm-cream/30 space-y-2 rounded-lg border p-3.5',
        className,
      )}
    >
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">
          {BUNDLE_CUSTOMIZER_COPY.BASE_PRICE_LABEL}
        </span>
        <span className="text-foreground font-medium">
          {formatIdr(validationResult.baseOrOverrideIdr)}
        </span>
      </div>

      {validationResult.choiceDeltasTotalIdr > 0 ? (
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">
            {BUNDLE_CUSTOMIZER_COPY.OPTION_DELTA_LABEL}
          </span>
          <span className="text-burgundy font-medium">
            +{formatIdr(validationResult.choiceDeltasTotalIdr)}
          </span>
        </div>
      ) : null}

      <div className="border-burgundy/10 flex justify-between border-t pt-2 text-xs font-semibold">
        <span className="text-burgundy">
          {BUNDLE_CUSTOMIZER_COPY.TOTAL_UNIT_GROSS_LABEL}
        </span>
        <span className="text-burgundy font-serif text-sm font-bold">
          {formatIdr(validationResult.effectivePriceIdr)}
        </span>
      </div>
    </div>
  );
}
