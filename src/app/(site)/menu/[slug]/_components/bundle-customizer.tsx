import { Badge } from '@/components/ui/badge';
import { Feedback } from '@/components/ui/feedback';
import { BUNDLE_CUSTOMIZER_COPY } from '@/constants/catalog.constant';
import type {
  BundleValidationResult,
  FixedComponentDetail,
  ProductDetailVariant,
  SelectedChoiceDetail,
} from '@/types/catalog';
import { cn } from '@/utils';

import { BundleFixedComponents } from './bundle-fixed-components';
import { BundleOptionGroup } from './bundle-option-group';
import { BundlePriceBreakdown } from './bundle-price-breakdown';

export interface BundleCustomizerProps {
  variant: ProductDetailVariant;
  selectedChoiceIds: string[];
  onSelectChoice: (groupId: string, choiceId: string) => void;
  validationResult: BundleValidationResult | null;
  className?: string;
}

export function BundleCustomizer({
  variant,
  selectedChoiceIds,
  onSelectChoice,
  validationResult,
  className,
}: BundleCustomizerProps) {
  const selectedCount = validationResult?.selectedChoices.length ?? 0;
  const targetUnitsTotal = variant.bundleUnitsTotal ?? 12;
  const currentUnitsTotal =
    (validationResult?.fixedComponents.reduce(
      (acc: number, fc: FixedComponentDetail) => acc + fc.quantity,
      0,
    ) ?? 6) +
    (validationResult?.selectedChoices.reduce(
      (acc: number, sc: SelectedChoiceDetail) => acc + sc.quantity,
      0,
    ) ?? 0);

  const errors = validationResult?.errors ?? [];
  const visibleErrors =
    selectedCount >= 2
      ? errors
      : errors.filter(
          (e) =>
            e.code !== 'GROUP_SELECTION_COUNT_MISMATCH' &&
            e.code !== 'INVALID_TOTAL_UNITS',
        );
  const isGFVariant =
    variant.verifiedDietaryTags.some((t) => t.slug === 'gluten-free') ||
    variant.sku.includes('GF');

  return (
    <div className={cn('space-y-6', className)} data-testid="bundle-customizer">
      <div className="border-burgundy/10 rounded-lg border bg-cream/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-burgundy font-serif text-base font-bold">
              {BUNDLE_CUSTOMIZER_COPY.TITLE}
            </h3>
            <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
              {BUNDLE_CUSTOMIZER_COPY.SUBTITLE}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-xs font-medium">
              {BUNDLE_CUSTOMIZER_COPY.TOTAL_UNITS_LABEL}
            </span>
            <Badge
              tone={
                currentUnitsTotal === targetUnitsTotal ? 'success' : 'accent'
              }
              className="font-mono text-xs font-semibold"
            >
              {BUNDLE_CUSTOMIZER_COPY.TOTAL_UNITS_VALUE(
                currentUnitsTotal,
                targetUnitsTotal,
              )}
            </Badge>
          </div>
        </div>
      </div>

      <BundleFixedComponents components={variant.fixedComponents} />

      <div className="space-y-5">
        <h4 className="text-foreground text-xs font-bold tracking-wider uppercase">
          {BUNDLE_CUSTOMIZER_COPY.SELECTION_SECTION_TITLE}
        </h4>

        {variant.optionGroups.map((group) => (
          <BundleOptionGroup
            key={group.id}
            group={group}
            selectedChoiceIds={selectedChoiceIds}
            isGFVariant={isGFVariant}
            onSelectChoice={onSelectChoice}
          />
        ))}
      </div>

      {selectedCount < 2 ? (
        <Feedback
          tone="info"
          title={BUNDLE_CUSTOMIZER_COPY.MISSING_SELECTIONS_WARNING(
            2 - selectedCount,
          )}
        />
      ) : null}

      {visibleErrors.length > 0 ? (
        <Feedback tone="error" title="Perhatian Konfigurasi Paket:" announce>
          <ul className="list-inside list-disc space-y-0.5 text-xs">
            {visibleErrors.map((err, idx) => (
              <li key={idx}>{err.message}</li>
            ))}
          </ul>
        </Feedback>
      ) : null}

      {validationResult ? (
        <BundlePriceBreakdown validationResult={validationResult} />
      ) : null}
    </div>
  );
}
