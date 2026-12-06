'use client';

import { Plus, Trash2 } from 'lucide-react';

import { ActionLink } from '@/components/ui/action-link';
import { Button } from '@/components/ui/button';
import { CART_COPY } from '@/constants/cart.constant';
import { ROUTES } from '@/constants/routes.constant';
import type { CartValidatedLine } from '@/types/cart';
import { cn } from '@/utils';
import { withBranch } from '@/utils/branch-url';

import { CartItemCard } from './cart-item-card';

interface CartItemsSectionProps {
  lines: readonly CartValidatedLine[];
  branchCode: string | null;
  onUpdateQuantity: (lineId: string, quantity: number) => void;
  onRemoveLine: (line: CartValidatedLine) => void;
  onClearRequest: () => void;
  className?: string;
}

export function CartItemsSection({
  lines,
  branchCode,
  onUpdateQuantity,
  onRemoveLine,
  onClearRequest,
  className,
}: CartItemsSectionProps) {
  return (
    <section
      className={cn('cart-items-section', className)}
      aria-label="Daftar Produk di Keranjang"
    >
      <div className="cart-items-toolbar">
        <h2 className="cart-items-toolbar-title">
          Daftar Produk ({lines.length})
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearRequest}
          className="cart-clear-btn"
        >
          <Trash2 size={14} aria-hidden="true" />
          {CART_COPY.CLEAR_CART}
        </Button>
      </div>

      <div className="cart-items-list">
        {lines.map((line) => (
          <CartItemCard
            key={line.lineId}
            line={line}
            branchCode={branchCode}
            onUpdateQuantity={onUpdateQuantity}
            onRemoveLine={() => onRemoveLine(line)}
          />
        ))}
      </div>

      <div className="cart-items-footer">
        <ActionLink
          href={withBranch(ROUTES.MENU, branchCode)}
          variant="secondary"
          size="sm"
          prefetch={false}
          className="cart-add-more-link"
        >
          <Plus size={15} aria-hidden="true" />
          Tambah Produk Lain
        </ActionLink>
      </div>
    </section>
  );
}
