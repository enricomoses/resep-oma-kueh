// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  cleanup();
});

import { AdminContentView } from '@/app/admin/(dashboard)/content/_components/admin-content-view';
import { AdminFaqsView } from '@/app/admin/(dashboard)/faqs/_components/admin-faqs-view';
import { AdminTestimonialsView } from '@/app/admin/(dashboard)/testimonials/_components/admin-testimonials-view';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { ReactQueryProvider } from '@/providers/react-query-provider';
import { adminCmsService } from '@/services/admin-cms.service';
import type {
  AdminCmsListResponse,
  AdminFaqListResponse,
  AdminTestimonialListResponse,
} from '@/types/admin-cms';
import type { AdminSessionProfile } from '@/types/auth';

const OWNER_PROFILE: AdminSessionProfile = {
  userId: 'f2000000-0000-4000-8000-000000000001',
  email: 'owner@resepoma.test',
  displayName: 'Owner Resep Oma',
  role: 'owner',
  branchId: null,
  branchCode: null,
  branchName: null,
};

const INITIAL_CMS: AdminCmsListResponse = {
  items: [
    {
      key: 'business.contacts',
      status: 'published',
      content: {
        email: 'resepoma.kueh2@gmail.com',
        instagram_url: 'https://www.instagram.com/resepoma.kueh/',
      },
      previewImageUrls: {},
      updatedBy: OWNER_PROFILE.userId,
      createdAt: '2026-11-13T08:00:00.000Z',
      updatedAt: '2026-11-13T08:00:00.000Z',
      isPersisted: true,
      releaseWarnings: [ADMIN_CATALOG_COPY.CMS.CONTACTS_SOURCE_NOTE],
    },
    {
      key: 'home.hero',
      status: 'draft',
      content: {
        headline: 'A little taste of home',
        subcopy: 'Resep klasik penuh kehangatan.',
        image_alt: 'Placeholder Hero',
      },
      previewImageUrls: {},
      updatedBy: null,
      createdAt: null,
      updatedAt: null,
      isPersisted: false,
      releaseWarnings: [],
    },
    {
      key: 'legal.ordering_policy',
      status: 'draft',
      content: {
        title: 'Kebijakan Pemesanan',
        body: 'Menunggu persetujuan owner.',
      },
      previewImageUrls: {},
      updatedBy: null,
      createdAt: null,
      updatedAt: null,
      isPersisted: false,
      releaseWarnings: [ADMIN_CATALOG_COPY.CMS.OWNER_SIGNOFF_GATE],
    },
  ],
};

const INITIAL_FAQS: AdminFaqListResponse = {
  items: [
    {
      id: 'f20f0000-0000-4000-8000-000000000001',
      category: 'Pemesanan',
      question: 'Bagaimana pesan?',
      answer: 'Melalui WhatsApp cabang.',
      sortOrder: 1,
      status: 'published',
      createdAt: '2026-11-13T08:00:00.000Z',
      updatedAt: '2026-11-13T08:00:00.000Z',
    },
  ],
};

const INITIAL_TESTIMONIALS: AdminTestimonialListResponse = {
  items: [
    {
      id: 'f20e0000-0000-4000-8000-000000000001',
      displayName: 'Pelanggan Resep Oma',
      quote: 'Hands down the best chiffon cake ever.',
      rating: null,
      sourceLabel: 'Referensi historis — menunggu izin',
      sourceUrl: null,
      consentReference: null,
      consentAt: null,
      status: 'draft',
      sortOrder: 0,
      createdAt: '2026-11-13T08:00:00.000Z',
      updatedAt: '2026-11-13T08:00:00.000Z',
    },
  ],
};

describe('F20 admin CMS, FAQ, and testimonial views', () => {
  it('renders CMS key switcher, shows release warnings for contacts and legal keys, and submits draft save', async () => {
    const saveSpy = vi.spyOn(adminCmsService, 'saveEntry').mockResolvedValue({
      ok: true,
      requestId: 'req-1',
      data: { item: INITIAL_CMS.items[2]! },
    });

    render(
      <ReactQueryProvider>
        <AdminContentView profile={OWNER_PROFILE} initialData={INITIAL_CMS} />
      </ReactQueryProvider>,
    );

    fireEvent.click(
      screen.getByRole('button', { name: /legal\.ordering_policy/i }),
    );
    expect(
      screen.getByText(ADMIN_CATALOG_COPY.CMS.OWNER_SIGNOFF_GATE),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: ADMIN_CATALOG_COPY.CMS.SAVE_DRAFT }),
    );
    expect(saveSpy).not.toHaveBeenCalled();

    const confirmDialog = screen.getByRole('dialog');
    expect(
      within(confirmDialog).getByText('Yakin ingin menyimpan sebagai draf?'),
    ).toBeInTheDocument();

    fireEvent.click(
      within(confirmDialog).getByRole('button', { name: 'Ya, Simpan' }),
    );
    await waitFor(() => expect(saveSpy).toHaveBeenCalled());
  });

  it('renders FAQ list and opens soft archive confirmation dialog', async () => {
    const archiveSpy = vi
      .spyOn(adminCmsService, 'archiveFaq')
      .mockResolvedValue({
        ok: true,
        requestId: 'req-2',
        data: {
          faq: { ...INITIAL_FAQS.items[0]!, status: 'archived' },
        },
      });

    render(
      <ReactQueryProvider>
        <AdminFaqsView profile={OWNER_PROFILE} initialData={INITIAL_FAQS} />
      </ReactQueryProvider>,
    );

    const faqTable = screen.getByRole('table');
    expect(
      within(faqTable)
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual([
      'Urutan',
      'Pertanyaan',
      'Jawaban',
      'Kategori',
      'Status',
      'Aksi',
    ]);
    expect(within(faqTable).getByText('Bagaimana pesan?')).toBeInTheDocument();
    expect(
      within(faqTable).getByText('Melalui WhatsApp cabang.'),
    ).toBeInTheDocument();

    const detailBtn = within(faqTable).getByRole('button', {
      name: 'Lihat Detail',
    });
    expect(detailBtn.textContent).toBe('');
    fireEvent.click(detailBtn);
    const detailDialog = screen.getByRole('dialog');
    expect(within(detailDialog).getByText('Detail FAQ')).toBeInTheDocument();
    expect(
      within(detailDialog).getByText('Melalui WhatsApp cabang.'),
    ).toBeInTheDocument();
    fireEvent.click(
      within(detailDialog).getAllByRole('button', { name: 'Tutup' })[0]!,
    );

    const archiveBtn = within(faqTable).getByRole('button', {
      name: 'Arsipkan',
    });
    expect(archiveBtn.textContent).toBe('');
    fireEvent.click(archiveBtn);
    expect(
      screen.getByText(ADMIN_CATALOG_COPY.FAQS.ARCHIVE_CONFIRM_TITLE),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: ADMIN_CATALOG_COPY.FAQS.ARCHIVE_CONFIRM_SUBMIT,
      }),
    );
    await waitFor(() => expect(archiveSpy).toHaveBeenCalled());
  });

  it('shows empty What They Say preview in owner admin while keeping unconsented drafts unpublished', () => {
    render(
      <ReactQueryProvider>
        <AdminTestimonialsView
          profile={OWNER_PROFILE}
          initialData={INITIAL_TESTIMONIALS}
        />
      </ReactQueryProvider>,
    );

    expect(
      screen.getByText(
        ADMIN_CATALOG_COPY.TESTIMONIALS.PREVIEW_PUBLIC_HIDDEN_NOTE,
      ),
    ).toBeInTheDocument();
    const testiTable = screen.getByRole('table');
    expect(
      within(testiTable)
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual([
      'Urutan',
      'Pelanggan',
      'Testimoni',
      'Rating',
      'Izin',
      'Status',
      'Aksi',
    ]);
    expect(
      within(testiTable).getByText('Pelanggan Resep Oma'),
    ).toBeInTheDocument();
    expect(
      within(testiTable).getByText('Tanpa Rating', { selector: '.ui-badge' }),
    ).toBeInTheDocument();
    expect(within(testiTable).getByText('Belum Ada Izin')).toBeInTheDocument();

    const detailBtn = within(testiTable).getByRole('button', {
      name: 'Lihat Detail',
    });
    expect(detailBtn.textContent).toBe('');
    fireEvent.click(detailBtn);
    const detailDialog = screen.getByRole('dialog');
    expect(
      within(detailDialog).getByText('Detail Testimoni'),
    ).toBeInTheDocument();
    expect(
      within(detailDialog).getByText('Referensi historis — menunggu izin'),
    ).toBeInTheDocument();
  });
});
