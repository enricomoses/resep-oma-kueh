import { Card } from '@/components/ui/card';
import { cn } from '@/utils';

interface NumberedCardItem {
  id: string;
  title: string;
  detail: string;
}

interface NumberedCardGridProps {
  items: readonly NumberedCardItem[];
  className?: string;
}

export function NumberedCardGrid({ items, className }: NumberedCardGridProps) {
  return (
    <div
      className={cn(
        'content-privacy-grid',
        items.length === 3 && 'content-privacy-grid--3',
        className,
      )}
    >
      {items.map((item, index) => (
        <Card key={item.id} className="content-privacy-card">
          <div className="content-privacy-card-header">
            <span className="content-privacy-card-index" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className="content-privacy-card-title">{item.title}</h3>
          </div>
          <p className="content-privacy-card-detail">{item.detail}</p>
        </Card>
      ))}
    </div>
  );
}
