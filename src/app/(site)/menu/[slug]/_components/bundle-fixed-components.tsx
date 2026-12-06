import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { BUNDLE_CUSTOMIZER_COPY } from '@/constants/catalog.constant';
import type { ProductDetailVariant } from '@/types/catalog';
import { cn } from '@/utils';

interface BundleFixedComponentsProps {
  components: ProductDetailVariant['fixedComponents'];
  className?: string;
}

export function BundleFixedComponents({
  components,
  className,
}: BundleFixedComponentsProps) {
  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-baseline justify-between">
        <h4 className="text-foreground text-xs font-bold tracking-wider uppercase">
          {BUNDLE_CUSTOMIZER_COPY.FIXED_SECTION_TITLE}
        </h4>
        <span className="text-muted-foreground text-[11px]">
          {BUNDLE_CUSTOMIZER_COPY.FIXED_SECTION_NOTE}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {components.map((fixed) => {
          const displayName =
            fixed.componentVariant?.name ||
            (fixed.componentSlot.toLowerCase() === 'cheese'
              ? 'Cheese Chiffon'
              : 'Choco Chiffon');

          return (
            <Card
              key={fixed.id}
              className="border-burgundy/15 bg-warm-cream/40 flex items-center justify-between p-3.5"
            >
              <div className="space-y-0.5">
                <span className="text-burgundy text-xs font-semibold">
                  {displayName}
                </span>
                <p className="text-muted-foreground text-[11px]">
                  {fixed.quantity} {BUNDLE_CUSTOMIZER_COPY.SLICES_SUFFIX} tetap
                </p>
              </div>
              <Badge tone="neutral" className="text-[10px]">
                Termasuk
              </Badge>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
