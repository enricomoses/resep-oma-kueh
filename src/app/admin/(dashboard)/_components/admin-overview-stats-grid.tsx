import {
  AlertCircle,
  CheckCircle2,
  FileEdit,
  GraduationCap,
  Megaphone,
  Package,
  Store,
  Tags,
} from 'lucide-react';

import { StatCard } from '@/components/common/cards/stat-card';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { ROUTES } from '@/constants/routes.constant';
import type { AdminOverviewResponse } from '@/types/admin-catalog';
import { cn } from '@/utils';

interface AdminOverviewStatsGridProps {
  overview: AdminOverviewResponse;
  className?: string;
}

export function AdminOverviewStatsGrid({
  overview,
  className,
}: AdminOverviewStatsGridProps) {
  const isOwner = overview.role === 'owner' && overview.ownerCounts !== null;
  const ownerCounts = overview.ownerCounts;
  const staffCounts = overview.staffCounts;

  if (isOwner && ownerCounts) {
    return (
      <div
        className={cn(
          'admin-overview-grid admin-overview-grid--owner',
          className,
        )}
      >
        <StatCard
          label={ADMIN_CATALOG_COPY.OVERVIEW.CARDS.PRODUCTS_PUBLISHED}
          value={ownerCounts.productsPublished}
          icon={<Package size={16} strokeWidth={1.75} />}
          badgeTone="success"
          badgeText="Tampil di katalog publik"
          metaItems={[
            { label: 'Draf', value: ownerCounts.productsDraft },
            { label: 'Arsip', value: ownerCounts.productsArchived },
          ]}
          href={ROUTES.ADMIN_PRODUCTS}
          linkLabel="Kelola Produk"
        />
        <StatCard
          label={ADMIN_CATALOG_COPY.OVERVIEW.CARDS.PRODUCTS_DRAFT}
          value={ownerCounts.productsDraft}
          icon={<FileEdit size={16} strokeWidth={1.75} />}
          badgeTone={ownerCounts.productsNeedsReview > 0 ? 'accent' : 'success'}
          badgeText={
            ownerCounts.productsNeedsReview > 0
              ? `${ADMIN_CATALOG_COPY.OVERVIEW.CARDS.PRODUCTS_NEEDS_REVIEW}: ${ownerCounts.productsNeedsReview}`
              : 'Semua draf telah ditinjau'
          }
          metaItems={[
            {
              label: 'Perlu Review',
              value: ownerCounts.productsNeedsReview,
            },
          ]}
          href={ROUTES.ADMIN_PRODUCTS}
          linkLabel="Tinjau Draf"
        />
        <StatCard
          label={ADMIN_CATALOG_COPY.OVERVIEW.CARDS.CATEGORIES_PUBLISHED}
          value={ownerCounts.categoriesPublished}
          icon={<Tags size={16} strokeWidth={1.75} />}
          badgeTone="neutral"
          badgeText="Hierarki menu aktif"
          metaItems={[
            { label: 'Draf', value: ownerCounts.categoriesDraft },
            { label: 'Arsip', value: ownerCounts.categoriesArchived },
          ]}
          href={ROUTES.ADMIN_CATEGORIES}
          linkLabel="Atur"
        />
        <StatCard
          label={ADMIN_CATALOG_COPY.OVERVIEW.CARDS.OFFERS_SOLD_OUT}
          value={ownerCounts.soldOutOffers}
          icon={<AlertCircle size={16} strokeWidth={1.75} />}
          badgeTone={ownerCounts.soldOutOffers > 0 ? 'accent' : 'success'}
          badgeText={
            ownerCounts.soldOutOffers > 0
              ? 'Perlu pantauan stok'
              : 'Semua SKU tersedia'
          }
          metaItems={[
            {
              label: ADMIN_CATALOG_COPY.OVERVIEW.CARDS.BRANCHES_ACTIVE,
              value: ownerCounts.activeBranches,
            },
          ]}
          href={ROUTES.ADMIN_AVAILABILITY}
          linkLabel="Cek Stok"
        />
        <StatCard
          label={ADMIN_CATALOG_COPY.OVERVIEW.CARDS.PROMOTIONS_ACTIVE}
          value={ownerCounts.activePromotions}
          icon={<Megaphone size={16} strokeWidth={1.75} />}
          badgeTone="neutral"
          badgeText="Promo & banner berjalan"
          metaItems={[
            {
              label: ADMIN_CATALOG_COPY.OVERVIEW.CARDS.SESSIONS_UPCOMING,
              value: ownerCounts.upcomingSessions,
            },
          ]}
          href={ROUTES.ADMIN_PROMOTIONS}
          linkLabel="Kelola"
        />
      </div>
    );
  }

  if (staffCounts) {
    return (
      <div
        className={cn(
          'admin-overview-grid admin-overview-grid--staff',
          className,
        )}
      >
        <StatCard
          label={ADMIN_CATALOG_COPY.OVERVIEW.CARDS.STAFF_AVAILABLE_OFFERS}
          value={staffCounts.availableOffers}
          icon={<CheckCircle2 size={16} strokeWidth={1.75} />}
          badgeTone="success"
          badgeText={overview.branchName ?? 'Cabang'}
          href={ROUTES.ADMIN_AVAILABILITY}
          linkLabel="Kelola Stok"
        />
        <StatCard
          label={ADMIN_CATALOG_COPY.OVERVIEW.CARDS.STAFF_SOLDOUT_OFFERS}
          value={staffCounts.soldOutOffers}
          icon={<Store size={16} strokeWidth={1.75} />}
          badgeTone={staffCounts.soldOutOffers > 0 ? 'accent' : 'success'}
          badgeText={
            staffCounts.soldOutOffers > 0
              ? 'Perlu pantauan stok'
              : 'Semua SKU tersedia'
          }
          href={ROUTES.ADMIN_AVAILABILITY}
          linkLabel="Perbarui"
        />
        <StatCard
          label={ADMIN_CATALOG_COPY.OVERVIEW.CARDS.STAFF_UPCOMING_SESSIONS}
          value={staffCounts.upcomingSessions}
          icon={<GraduationCap size={16} strokeWidth={1.75} />}
          badgeTone="neutral"
          badgeText="Status terjadwal"
          href={ROUTES.ADMIN_CLASSES}
          linkLabel="Lihat Jadwal"
        />
      </div>
    );
  }

  return null;
}
