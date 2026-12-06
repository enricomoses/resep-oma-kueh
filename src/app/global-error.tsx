'use client';

import Link from 'next/link';

import { APPROVED_CONTACTS } from '@/constants/contacts.constant';
import { ROUTES } from '@/constants/routes.constant';
import { BOUNDARY_COPY } from '@/constants/seo.constant';
import { formatWhatsappDigits } from '@/utils/checkout';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="id">
      <body className="bg-[#fbf6ef] font-sans text-[#2d181e] antialiased">
        <main
          id="main-content"
          className="mx-auto flex min-h-screen max-w-2xl items-center px-6 py-16"
        >
          <section className="w-full space-y-6 rounded-2xl border border-[#2d181e]/10 bg-white p-8 shadow-sm">
            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-[#6c1d30]">
                {BOUNDARY_COPY.ERROR_TITLE}
              </h1>
              <p className="text-sm leading-relaxed text-[#2d181e]/80">
                {BOUNDARY_COPY.ERROR_BODY}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={reset}
                className="rounded-full bg-[#6c1d30] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#561625]"
              >
                {BOUNDARY_COPY.ERROR_RETRY_CTA}
              </button>
              <Link
                href={ROUTES.HOME}
                className="rounded-full border border-[#6c1d30]/30 px-5 py-2.5 text-sm font-semibold text-[#6c1d30] transition hover:bg-[#6c1d30]/5"
              >
                {BOUNDARY_COPY.ERROR_HOME_CTA}
              </Link>
            </div>

            <div className="border-t border-[#2d181e]/10 pt-4 text-sm">
              <p className="mb-2 font-semibold text-[#6c1d30]">
                {BOUNDARY_COPY.ERROR_CONTACTS_HEADING}
              </p>
              <ul className="space-y-2 text-[#2d181e]/85">
                {APPROVED_CONTACTS.branches.map((branch) => (
                  <li key={branch.code}>
                    <strong>{branch.name}:</strong>{' '}
                    <a
                      href={`https://wa.me/${formatWhatsappDigits(branch.whatsappNumber)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-[#6c1d30]"
                    >
                      WhatsApp +{branch.whatsappNumber}
                    </a>
                    {branch.address ? ` · ${branch.address}` : ''}
                  </li>
                ))}
                <li>
                  <strong>Email:</strong>{' '}
                  <a
                    href={`mailto:${APPROVED_CONTACTS.email}`}
                    className="underline hover:text-[#6c1d30]"
                  >
                    {APPROVED_CONTACTS.email}
                  </a>
                </li>
              </ul>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
