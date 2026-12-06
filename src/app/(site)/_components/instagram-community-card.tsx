import Image from 'next/image';

import { MediaPlaceholder } from '@/components/common/media-placeholder';
import { Card } from '@/components/ui/card';
import { cn } from '@/utils';

interface InstagramCommunityCardProps {
  title: string;
  imageUrl: string | null;
  caption?: string;
  href?: string;
  unoptimized?: boolean;
  className?: string;
}

export function InstagramCommunityCard({
  title,
  imageUrl,
  caption,
  href,
  unoptimized = false,
  className,
}: InstagramCommunityCardProps) {
  return (
    <Card className={cn('home-community-card', className)}>
      {imageUrl ? (
        <div className="relative h-48 w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-sand)]">
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, 320px"
            unoptimized={unoptimized}
            className="object-cover"
          />
        </div>
      ) : (
        <MediaPlaceholder caption={title} className="home-card-media" />
      )}
      <h3>{title}</h3>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="ui-link text-xs"
        >
          Lihat di Instagram
        </a>
      ) : caption ? (
        <p>{caption}</p>
      ) : null}
    </Card>
  );
}
