import { ExternalLink } from 'lucide-react';
import { FaInstagram } from 'react-icons/fa';

import { SectionHeader } from '@/components/common/layout/section-header';
import { buttonStyles } from '@/components/ui/button';
import { HOME_COPY, HOME_SECTION_IDS } from '@/constants/home.constant';
import { cn } from '@/utils';

import { InstagramCommunityCard } from './instagram-community-card';

interface CuratedInstagramItem {
  imageUrl: string | null;
  alt: string;
  href: string;
}

interface InstagramCommunitySectionProps {
  instagramUrl: string;
  items?: readonly CuratedInstagramItem[];
  className?: string;
}

export function InstagramCommunitySection({
  instagramUrl,
  items,
  className,
}: InstagramCommunitySectionProps) {
  const curated = items && items.length > 0 ? items : null;

  return (
    <section
      id={HOME_SECTION_IDS.COMMUNITY}
      className={cn('home-section', className)}
      aria-labelledby="home-community-title"
    >
      <SectionHeader
        titleId="home-community-title"
        title={HOME_COPY.COMMUNITY_TITLE}
        subtitle={HOME_COPY.COMMUNITY_SUBTITLE}
        actions={
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles('secondary', 'md')}
          >
            <FaInstagram size={18} aria-hidden="true" />
            {HOME_COPY.COMMUNITY_CTA}
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        }
      />
      <div className="home-community-grid">
        {curated
          ? curated.map((item, idx) => (
              <InstagramCommunityCard
                key={`${item.href}-${idx}`}
                title={item.alt}
                imageUrl={item.imageUrl}
                href={item.href}
                unoptimized
              />
            ))
          : HOME_COPY.COMMUNITY_CARDS.map((card) => (
              <InstagramCommunityCard
                key={card.id}
                title={card.label}
                imageUrl={card.imageUrl}
                caption={card.caption}
              />
            ))}
      </div>
    </section>
  );
}
