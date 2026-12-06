import { Info } from 'lucide-react';
import type { ReactNode } from 'react';

import { Card } from '@/components/ui/card';
import { cn } from '@/utils';

interface ProductPickerNoticeProps {
  title: string;
  body: string;
  action?: ReactNode;
  className?: string;
}

export function ProductPickerNotice({
  title,
  body,
  action,
  className,
}: ProductPickerNoticeProps) {
  return (
    <Card className={cn('product-picker-card', className)}>
      <div className="product-picker-notice" role="alert">
        <Info
          size={18}
          className="product-picker-notice-icon"
          aria-hidden="true"
        />
        <div className="product-picker-notice-body">
          <h3 className="product-picker-notice-title">{title}</h3>
          <p className="product-picker-notice-text">{body}</p>
        </div>
      </div>

      {action ?? null}
    </Card>
  );
}
