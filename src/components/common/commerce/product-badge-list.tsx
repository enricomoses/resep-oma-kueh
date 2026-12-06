import { Badge } from '@/components/ui/badge';
import type { ProductBadgeItem } from '@/components/common/commerce/product-badge-row';

interface ProductBadgeListProps {
  items: readonly ProductBadgeItem[];
  itemClassName?: string;
}

export function ProductBadgeList({
  items,
  itemClassName,
}: ProductBadgeListProps) {
  return (
    <>
      {items.map((item) => (
        <Badge key={item.id} tone={item.tone} className={itemClassName}>
          {item.icon}
          {item.label}
        </Badge>
      ))}
    </>
  );
}
