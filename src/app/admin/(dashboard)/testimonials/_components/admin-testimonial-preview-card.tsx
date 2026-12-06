import { ShieldCheck } from 'lucide-react';

import { WhatTheySaySection } from '@/components/common/content/what-they-say-section';
import { StatusIndicator } from '@/components/common/status/status-indicator';
import { Card } from '@/components/ui/card';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import type { AdminTestimonialItem } from '@/types/admin-cms';
import { cn } from '@/utils';

interface AdminTestimonialPreviewCardProps {
  publishedConsented: readonly AdminTestimonialItem[];
  className?: string;
}

export function AdminTestimonialPreviewCard({
  publishedConsented,
  className,
}: AdminTestimonialPreviewCardProps) {
  return (
    <Card tone="surface" className={cn('admin-testi-preview-card', className)}>
      <div className="admin-testi-preview-head">
        <h3 className="admin-testi-preview-title">
          <ShieldCheck size={18} aria-hidden="true" />
          <span>{ADMIN_CATALOG_COPY.TESTIMONIALS.PREVIEW_HEADING}</span>
        </h3>
        <StatusIndicator
          tone={publishedConsented.length > 0 ? 'success' : 'neutral'}
          label={`${publishedConsented.length} Terpublikasi & Berizin`}
        />
      </div>
      {publishedConsented.length === 0 ? (
        <p className="admin-testi-preview-note">
          {ADMIN_CATALOG_COPY.TESTIMONIALS.PREVIEW_PUBLIC_HIDDEN_NOTE}
        </p>
      ) : null}
      <WhatTheySaySection
        allowEmptyPreview
        testimonials={{
          status: 'success',
          data: publishedConsented.map((item) => ({
            id: item.id,
            displayName: item.displayName,
            quote: item.quote,
            rating: item.rating,
            sourceLabel: item.sourceLabel ?? 'Pelanggan Resep Oma Kueh',
          })),
        }}
      />
    </Card>
  );
}
