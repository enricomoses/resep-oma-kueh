'use client';

import { FaFileAlt, FaQuestionCircle, FaShieldAlt } from 'react-icons/fa';

import { FooterBranchCard } from '@/components/common/layout/footer-branch-card';
import { FooterOfficialChannels } from '@/components/common/layout/footer-official-channels';
import { ActionLink } from '@/components/ui/action-link';
import { APP } from '@/constants';
import { SITE_COPY, SITE_HELP } from '@/constants/site.constant';
import { useBranches } from '@/hooks/use-branches';
import type { ApprovedContacts } from '@/types/branch';
import { cn } from '@/utils';
import { withBranch } from '@/utils/branch-url';

interface SiteFooterProps {
  contacts: ApprovedContacts;
  initialUnavailable: boolean;
  footerNote?: string | null;
  className?: string;
}

const HELP_ICONS = [FaQuestionCircle, FaShieldAlt, FaFileAlt] as const;

const BRANCH_MAPS_URL: Record<string, string> = {
  sby: 'https://maps.app.goo.gl/59F3GMc62EU6dBGt6?g_st=ic',
  surabaya: 'https://maps.app.goo.gl/59F3GMc62EU6dBGt6?g_st=ic',
  bintaro: 'https://maps.app.goo.gl/c3h7LB3Tt1hQfuN48?g_st=ic',
  btr: 'https://maps.app.goo.gl/c3h7LB3Tt1hQfuN48?g_st=ic',
};

const BRANCH_FALLBACK_ADDRESS: Record<string, string> = {
  bintaro: 'Jl. Bintaro Utama 3A.6, Sektor 3A, Blok DD15, Tangerang Selatan',
  btr: 'Jl. Bintaro Utama 3A.6, Sektor 3A, Blok DD15, Tangerang Selatan',
};

export function SiteFooter({
  contacts,
  initialUnavailable,
  footerNote,
  className,
}: SiteFooterProps) {
  const { selected, code, items, isError, isPending, pathname } = useBranches();
  const publicContacts = contacts.branches.map((fallback) => {
    const active = !isError
      ? items.find((branch) => branch.code === fallback.code)
      : undefined;
    const branchCodeLower = fallback.code.toLowerCase();
    const resolvedAddress =
      active?.address ??
      fallback.address ??
      BRANCH_FALLBACK_ADDRESS[branchCodeLower] ??
      null;

    return active
      ? {
          code: active.code,
          name: active.name,
          whatsappNumber: active.whatsappNumber,
          address: resolvedAddress,
        }
      : {
          ...fallback,
          address: resolvedAddress,
        };
  });
  const fallbackNotice =
    isError ||
    (initialUnavailable && isPending) ||
    (!isPending &&
      contacts.branches.some(
        (branch) => !items.some((item) => item.code === branch.code),
      ));

  return (
    <footer className={cn('site-footer', className)}>
      <div className="content-container">
        <div className="site-footer-heading">
          <h2>{SITE_COPY.CONTACTS}</h2>
        </div>
        {footerNote ? <p className="site-contact-note">{footerNote}</p> : null}
        {fallbackNotice ? (
          <p className="site-contact-note">{SITE_COPY.CONTACT_FALLBACK}</p>
        ) : null}
        <div className="site-contact-grid">
          {publicContacts.map((branch) => (
            <FooterBranchCard
              key={branch.code}
              name={branch.name}
              whatsappNumber={branch.whatsappNumber}
              address={branch.address}
              mapsUrl={BRANCH_MAPS_URL[branch.code.toLowerCase()]}
            />
          ))}
          <FooterOfficialChannels
            email={contacts.email}
            instagramUrl={contacts.instagramUrl}
          />
        </div>
        <div className="site-footer-bottom">
          <nav className="site-footer-links" aria-label="Bantuan dan kebijakan">
            {SITE_HELP.map((item, index) => {
              const Icon = HELP_ICONS[index % HELP_ICONS.length];
              return (
                <ActionLink
                  key={item.href}
                  href={withBranch(item.href, selected?.code ?? code)}
                  prefetch={false}
                  aria-current={pathname === item.href ? 'page' : undefined}
                  className="site-footer-help-link"
                >
                  <Icon className="site-footer-help-icon" aria-hidden="true" />
                  <span>{item.label}</span>
                </ActionLink>
              );
            })}
          </nav>
          <p className="site-footer-copyright">
            &copy; {new Date().getFullYear()} {APP.NAME}. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
