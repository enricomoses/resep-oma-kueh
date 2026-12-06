import { FaEnvelope, FaInstagram, FaTiktok } from 'react-icons/fa';

import { SITE_COPY } from '@/constants/site.constant';
import { cn } from '@/utils';

interface FooterOfficialChannelsProps {
  email: string;
  instagramUrl: string;
  className?: string;
}

function formatInstagramHandle(url: string, fallback: string): string {
  const segment = url.split('?')[0]?.split('/').filter(Boolean).pop();
  return (segment || fallback).replace(/^@/, '');
}

export function FooterOfficialChannels({
  email,
  instagramUrl,
  className,
}: FooterOfficialChannelsProps) {
  return (
    <section
      className={cn('site-contact-card', className)}
      aria-label="Kontak resmi"
    >
      <h3 className="site-contact-title">
        <span>Kanal Resmi</span>
      </h3>
      <a className="site-contact-link" href={`mailto:${email}`}>
        <FaEnvelope className="site-contact-icon" aria-hidden="true" />
        <span>{email}</span>
      </a>
      <div className="site-contact-social-row">
        <a
          className="site-contact-link"
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <FaInstagram className="site-contact-icon" aria-hidden="true" />
          <span>
            {formatInstagramHandle(instagramUrl, SITE_COPY.INSTAGRAM)}
          </span>
        </a>
        <a
          className="site-contact-link"
          href="https://www.tiktok.com/@resepoma.kueh"
          target="_blank"
          rel="noopener noreferrer"
        >
          <FaTiktok className="site-contact-icon" aria-hidden="true" />
          <span>resepoma.kueh</span>
        </a>
      </div>
    </section>
  );
}
