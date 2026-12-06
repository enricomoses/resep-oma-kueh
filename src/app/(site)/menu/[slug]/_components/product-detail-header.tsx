import { Badge } from '@/components/ui/badge';
import { CATALOG_COPY } from '@/constants/catalog.constant';
import type { ProductDetail } from '@/types/catalog';
import { cn } from '@/utils';

interface ProductDetailHeaderProps {
  product: ProductDetail;
  className?: string;
}

export function ProductDetailHeader({
  product,
  className,
}: ProductDetailHeaderProps) {
  return (
    <div className={cn('product-detail-header', className)}>
      <span className="product-detail-category">
        {product.primaryCategory.name}
      </span>
      <h1 className="product-detail-title">{product.name}</h1>

      <div className="home-badge-row mt-2">
        {product.isFeatured ? (
          <Badge tone="accent">{CATALOG_COPY.BADGE_FEATURED}</Badge>
        ) : null}
        {product.isBestSeller ? (
          <Badge tone="success">{CATALOG_COPY.BADGE_BEST_SELLER}</Badge>
        ) : null}
        {product.isNew ? (
          <Badge tone="neutral">{CATALOG_COPY.BADGE_NEW}</Badge>
        ) : null}
        {product.productType === 'bundle' ? (
          <Badge tone="accent">{CATALOG_COPY.BADGE_BUNDLE}</Badge>
        ) : null}
      </div>

      {product.shortDescription || product.description ? (
        <p className="product-detail-desc">
          {product.shortDescription || product.description}
        </p>
      ) : null}
    </div>
  );
}
