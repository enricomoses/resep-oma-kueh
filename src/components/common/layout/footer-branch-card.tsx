import { FaMapMarkerAlt, FaStore, FaWhatsapp } from 'react-icons/fa';

import { cn } from '@/utils';

interface FooterBranchCardProps {
  name: string;
  whatsappNumber: string;
  address: string | null;
  mapsUrl?: string;
  className?: string;
}

function formatWhatsappDisplay(number: string): string {
  return number.replace(/^62/, '0');
}

export function FooterBranchCard({
  name,
  whatsappNumber,
  address,
  mapsUrl,
  className,
}: FooterBranchCardProps) {
  const addressContent = (
    <>
      <FaMapMarkerAlt className="site-contact-icon" aria-hidden="true" />
      <span>{address}</span>
    </>
  );

  return (
    <section
      className={cn('site-contact-card', className)}
      aria-label={`Kontak ${name}`}
    >
      <h3 className="site-contact-title">
        <FaStore className="site-contact-icon" aria-hidden="true" />
        <span>{name}</span>
      </h3>
      <a
        className="site-contact-link"
        href={`https://wa.me/${whatsappNumber}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <FaWhatsapp className="site-contact-icon" aria-hidden="true" />
        <span>{formatWhatsappDisplay(whatsappNumber)}</span>
      </a>
      {address ? (
        mapsUrl ? (
          <a
            className="site-contact-address site-contact-address-link"
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {addressContent}
          </a>
        ) : (
          <p className="site-contact-address">{addressContent}</p>
        )
      ) : null}
    </section>
  );
}
