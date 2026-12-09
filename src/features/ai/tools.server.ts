import 'server-only';

import { Type, type FunctionDeclaration } from '@google/genai';

import { CHAT_COPY, CHAT_LIMITS } from '@/constants/chat.constant';
import { APPROVED_CONTACTS } from '@/constants/contacts.constant';
import { CONTENT_COPY, CONTENT_DEFAULTS } from '@/constants/content.constant';
import { ROUTES } from '@/constants/routes.constant';
import {
  readChatActiveBranches,
  readChatActivePromotionsData,
  readChatBrandAndPoliciesData,
  readChatPublishedCategories,
  readChatPublishedFaqsData,
  readChatPublishedProductsAndPromotions,
  readChatUpcomingClassesData,
} from '@/features/ai/retrieval.server';
import type { ChatItemLink, ChatSourceType, ChatToolName } from '@/types/chat';
import { formatJakartaDateTimeDisplay } from '@/utils/admin-promotions';
import {
  computeVariantEffectivePrice,
  type PricingPromotionInput,
} from '@/utils/catalog-pricing';
import {
  buildSearchTokens,
  extractChatMonetaryValues,
  normalizeChatMatchText,
  sanitizeChatDisplayText,
  sanitizeChatMultilineText,
} from '@/utils/chat';
import { formatWhatsappDigits } from '@/utils/checkout';
import {
  computeEffectiveClassPriceIdr,
  evaluateClassSessionAvailability,
  formatClassScheduleJakarta,
} from '@/utils/classes';
import { formatIdr } from '@/utils/currency';
import {
  bakingClassesToolArgsSchema,
  brandAndPoliciesToolArgsSchema,
  productDetailToolArgsSchema,
  promotionsToolArgsSchema,
  searchFaqsToolArgsSchema,
  searchMenuToolArgsSchema,
} from '@/validations/chat.schema';

const WEEKDAY_NAMES = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
] as const;

type ProductDataset = Awaited<
  ReturnType<typeof readChatPublishedProductsAndPromotions>
>;
type ProductRow = ProductDataset['products'][number];
type ComponentVariantRow = ProductDataset['componentVariants'][number];
type ActiveBranchRow = ProductDataset['branches'][number];

interface BranchLookupRow {
  id: string;
  code: string;
  name: string;
  is_active: boolean;
}

export interface ChatToolExecutionContext {
  branchId: string | null;
  now: Date;
  signal?: AbortSignal;
}

export interface ChatToolExecutionResult {
  toolName: ChatToolName;
  payload: Record<string, unknown>;
  items: ChatItemLink[];
  sourceType: ChatSourceType;
  notice: string;
  allowedPriceValues: number[];
  resolvedBranch: { id: string; code: string; name: string } | null;
  totalMatched: number;
  returned: number;
}

export const CHAT_FUNCTION_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: 'get_categories',
    description:
      'Membaca daftar seluruh kategori dan sub-kategori menu yang dipublikasikan di Resep Oma Kueh.',
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: 'search_menu',
    description:
      'Mencari menu/produk kue & roti, memfilter berdasarkan kata kunci, kategori, diet terverifikasi (gluten-free, vegan, egg-free, dairy-free), produk unggulan/best seller/baru, atau batas budget maksimal IDR pada cabang terpilih.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description:
            'Kata kunci nama menu, rasa, atau jenis produk (opsional).',
        },
        categorySlug: {
          type: Type.STRING,
          description: 'Slug kategori untuk memfilter menu (opsional).',
        },
        dietSlug: {
          type: Type.STRING,
          enum: ['gluten-free', 'vegan', 'egg-free', 'dairy-free'],
          description: 'Filter klaim diet yang sudah terverifikasi (opsional).',
        },
        maxPriceIdr: {
          type: Type.INTEGER,
          description:
            'Batas harga maksimal dalam Rupiah (contoh: 25000). Hanya berlaku bila cabang sudah dipilih.',
        },
        featuredOnly: {
          type: Type.BOOLEAN,
          description: 'Hanya tampilkan produk unggulan/featured.',
        },
        bestSellerOnly: {
          type: Type.BOOLEAN,
          description: 'Hanya tampilkan produk best seller.',
        },
        newOnly: {
          type: Type.BOOLEAN,
          description: 'Hanya tampilkan produk terbaru.',
        },
        limit: {
          type: Type.INTEGER,
          description: 'Jumlah maksimal hasil (1-10).',
        },
      },
    },
  },
  {
    name: 'get_product_detail',
    description:
      'Membaca detail lengkap satu produk: deskripsi, daftar varian/ukuran & harga cabang, ketersediaan, komposisi bahan, cara penyimpanan, klaim diet terverifikasi, alergen terverifikasi, dan aturan paket bundle.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: 'Nama atau slug produk yang ingin dilihat detailnya.',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_active_promotions',
    description:
      'Membaca daftar promo aktif saat ini (waktu Jakarta/WIB), nominal/persen diskon, minimum belanja, masa berlaku, dan informasi banner ongkir.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        limit: {
          type: Type.INTEGER,
          description: 'Jumlah maksimal promo (1-10).',
        },
      },
    },
  },
  {
    name: 'get_branches_and_contacts',
    description:
      'Membaca daftar cabang aktif (Surabaya & Bintaro), alamat, link Google Maps, jam operasional lengkap Senin–Minggu, layanan pickup/delivery, nomor WhatsApp cabang, email, dan Instagram resmi.',
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: 'get_baking_classes',
    description:
      'Membaca daftar program ROK Baking Class terpublikasi (deskripsi, rentang usia, durasi, fasilitas yang didapat) serta jadwal sesi mendatang yang sedang dibuka/penuh/batal (WIB), biaya, dan sisa kursi.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        limit: {
          type: Type.INTEGER,
          description: 'Jumlah maksimal sesi kelas (1-10).',
        },
      },
    },
  },
  {
    name: 'get_brand_and_policies',
    description:
      'Membaca cerita brand Resep Oma Kueh, 5 nilai utama, profil dapur, layanan custom cake/bread untuk bisnis (B2B/hampers/kafe), kebijakan privasi, kebijakan pemesanan, serta testimoni pelanggan yang sudah ber-consent.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        topic: {
          type: Type.STRING,
          enum: [
            'all',
            'story',
            'values',
            'custom_business',
            'policies',
            'testimonials',
          ],
          description:
            'Topik spesifik yang ingin dibaca (default "all" untuk ringkasan lengkap).',
        },
      },
    },
  },
  {
    name: 'search_faqs',
    description:
      'Membaca FAQ terpublikasi mengenai cara pemesanan, pembayaran via WhatsApp, konfirmasi stok cabang, pengiriman, penyimpanan produk, dan pendaftaran kelas.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: 'Kata kunci pencarian FAQ (opsional).',
        },
        limit: {
          type: Type.INTEGER,
          description: 'Jumlah maksimal FAQ (1-10).',
        },
      },
    },
  },
];

function resolveActiveBranch<T extends BranchLookupRow>(
  branches: readonly T[],
  branchId: string | null,
): T | null {
  if (!branchId) return null;
  return branches.find((b) => b.id === branchId && b.is_active) ?? null;
}

function buildBranchQuerySuffix(branch: BranchLookupRow | null): string {
  return branch ? `?branch=${encodeURIComponent(branch.code)}` : '';
}

function mapPromotionsForPricing(
  rows: ProductDataset['promotions'],
): PricingPromotionInput[] {
  return rows
    .filter(
      (row) =>
        (row.discount_type === 'percentage' || row.discount_type === 'fixed') &&
        (row.scope === 'all' ||
          row.scope === 'category' ||
          row.scope === 'product' ||
          row.scope === 'variant') &&
        (row.status === 'draft' ||
          row.status === 'published' ||
          row.status === 'archived'),
    )
    .map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      discountType: row.discount_type as 'percentage' | 'fixed',
      discountValue: Number(row.discount_value),
      minSpendIdr: row.min_spend_idr,
      maxDiscountIdr: row.max_discount_idr,
      scope: row.scope as 'all' | 'category' | 'product' | 'variant',
      startsAt: row.starts_at,
      endsAt: row.ends_at,
      status: row.status as 'draft' | 'published' | 'archived',
      isEnabled: row.is_enabled,
      isStackable: row.is_stackable,
      priority: row.priority,
      branchIds: Array.isArray(row.promotion_branches)
        ? row.promotion_branches.map((b) => b.branch_id)
        : [],
      categoryIds: Array.isArray(row.promotion_categories)
        ? row.promotion_categories.map((c) => c.category_id)
        : [],
      productIds: Array.isArray(row.promotion_products)
        ? row.promotion_products.map((p) => p.product_id)
        : [],
      variantIds: Array.isArray(row.promotion_variants)
        ? row.promotion_variants.map((v) => v.variant_id)
        : [],
    }));
}

function isVariantVerifiedForDiet(
  variant: NonNullable<ProductRow['product_variants']>[number],
  productType: string,
  dietSlug: string,
  componentMap: Map<string, ComponentVariantRow>,
): boolean {
  const tags = Array.isArray(variant.variant_dietary_tags)
    ? variant.variant_dietary_tags
    : [];
  const hasDirectTag = tags.some(
    (t) =>
      t.verification_status === 'verified' &&
      Boolean(t.verified_at) &&
      t.dietary_tags?.slug === dietSlug,
  );
  if (!hasDirectTag) return false;
  if (productType !== 'bundle') return true;
  if (!variant.bundle_rules_verified) return false;

  const hasVerifiedComponent = (componentId: string | null | undefined) => {
    if (!componentId) return false;
    const comp = componentMap.get(componentId);
    if (!comp || comp.status !== 'active') return false;
    const compTags = Array.isArray(comp.variant_dietary_tags)
      ? comp.variant_dietary_tags
      : [];
    return compTags.some(
      (t) =>
        t.verification_status === 'verified' &&
        Boolean(t.verified_at) &&
        t.dietary_tags?.slug === dietSlug,
    );
  };

  const fixed = Array.isArray(variant.bundle_fixed_components)
    ? variant.bundle_fixed_components
    : [];
  if (fixed.some((item) => !hasVerifiedComponent(item.component_variant_id))) {
    return false;
  }

  if (dietSlug === 'gluten-free') {
    const groups = Array.isArray(variant.option_groups)
      ? variant.option_groups
      : [];
    for (const group of groups) {
      const choices = Array.isArray(group.option_choices)
        ? group.option_choices
        : [];
      const activeComponentChoices = choices.filter(
        (c) => c.is_active && Boolean(c.component_variant_id),
      );
      if (
        activeComponentChoices.some(
          (c) => !hasVerifiedComponent(c.component_variant_id),
        )
      ) {
        return false;
      }
    }
  }

  return true;
}

function collectVerifiedProductDietNames(
  product: ProductRow,
  componentMap: Map<string, ComponentVariantRow>,
): string[] {
  const variants = Array.isArray(product.product_variants)
    ? product.product_variants.filter((v) => v.status === 'active')
    : [];
  const names = new Set<string>();
  for (const variant of variants) {
    const tags = Array.isArray(variant.variant_dietary_tags)
      ? variant.variant_dietary_tags
      : [];
    for (const t of tags) {
      if (
        t.verification_status === 'verified' &&
        Boolean(t.verified_at) &&
        t.dietary_tags?.slug &&
        t.dietary_tags?.name &&
        isVariantVerifiedForDiet(
          variant,
          product.product_type,
          t.dietary_tags.slug,
          componentMap,
        )
      ) {
        names.add(sanitizeChatDisplayText(t.dietary_tags.name, 60));
      }
    }
  }
  return [...names];
}

function computeProductMatchesForBranch(
  dataset: ProductDataset,
  branch: ActiveBranchRow | null,
  options: {
    tokens: readonly string[];
    categorySlug: string | null;
    dietSlug: string | null;
    maxPriceIdr: number | null;
    featuredOnly: boolean;
    bestSellerOnly: boolean;
    newOnly: boolean;
    now: Date;
  },
) {
  const promotions = mapPromotionsForPricing(dataset.promotions);
  const componentMap = new Map(
    dataset.componentVariants.map((comp) => [comp.id, comp] as const),
  );

  interface CandidateProduct {
    product: ProductRow;
    primaryCategoryName: string;
    categorySlugs: string[];
    verifiedDietLabels: string[];
    minEffectivePriceIdr: number | null;
    matchingVariants: Array<{
      id: string;
      name: string;
      sizeLabel: string | null;
      basePriceIdr: number;
      effectivePriceIdr: number;
      availabilityLabel: string;
      promoTitle: string | null;
    }>;
  }

  const results: CandidateProduct[] = [];

  for (const product of dataset.products) {
    if (product.status !== 'published' || product.needs_owner_review) {
      continue;
    }
    if (options.featuredOnly && !product.is_featured) continue;
    if (options.bestSellerOnly && !product.is_best_seller) continue;
    if (options.newOnly && !product.is_new) continue;

    const categories = Array.isArray(product.product_categories)
      ? product.product_categories.filter(
          (link) => link.categories?.status === 'published',
        )
      : [];
    if (categories.length === 0) continue;

    const categorySlugs = categories
      .map((link) => link.categories?.slug)
      .filter((s): s is string => Boolean(s));

    if (
      options.categorySlug &&
      !categorySlugs.some(
        (slug) => slug.toLowerCase() === options.categorySlug?.toLowerCase(),
      )
    ) {
      continue;
    }

    const categoryIds = categories
      .map((link) => link.categories?.id)
      .filter((id): id is string => Boolean(id));
    const primaryCategory =
      categories.find((c) => c.is_primary)?.categories?.name ??
      categories[0]?.categories?.name ??
      'Menu';

    const variants = Array.isArray(product.product_variants)
      ? product.product_variants.filter((v) => v.status === 'active')
      : [];
    if (variants.length === 0) continue;

    if (options.tokens.length > 0) {
      const corpus = normalizeChatMatchText(
        [
          product.name,
          product.slug,
          product.short_description ?? '',
          product.description ?? '',
          ...categories.map((c) => c.categories?.name ?? ''),
          ...variants.flatMap((v) => [v.name, v.sku, v.size_label ?? '']),
        ].join(' '),
      );
      if (!options.tokens.every((token) => corpus.includes(token))) {
        continue;
      }
    }

    const verifiedDietLabels = collectVerifiedProductDietNames(
      product,
      componentMap,
    );

    if (branch === null) {
      const matchingByDiet = variants.filter((variant) =>
        options.dietSlug
          ? isVariantVerifiedForDiet(
              variant,
              product.product_type,
              options.dietSlug,
              componentMap,
            )
          : true,
      );
      if (matchingByDiet.length === 0) continue;

      results.push({
        product,
        primaryCategoryName: sanitizeChatDisplayText(primaryCategory, 80),
        categorySlugs,
        verifiedDietLabels,
        minEffectivePriceIdr: null,
        matchingVariants: [],
      });
      continue;
    }

    const matchingVariants: CandidateProduct['matchingVariants'] = [];
    for (const variant of variants) {
      if (
        options.dietSlug &&
        !isVariantVerifiedForDiet(
          variant,
          product.product_type,
          options.dietSlug,
          componentMap,
        )
      ) {
        continue;
      }

      const offers = Array.isArray(variant.branch_variant_offers)
        ? variant.branch_variant_offers
        : [];
      const offer = offers.find(
        (o) => o.branch_id === branch.id && o.is_listed,
      );
      if (!offer) continue;

      const isSoldOut =
        offer.availability_status === 'sold_out' ||
        (offer.stock_quantity !== null && offer.stock_quantity <= 0);

      if (options.maxPriceIdr !== null && isSoldOut) {
        continue;
      }

      const optionGroups = Array.isArray(variant.option_groups)
        ? variant.option_groups.map((group) => ({
            id: group.id,
            minSelect: group.min_select,
            maxSelect: group.max_select,
            isRequired: group.is_required,
            choices: Array.isArray(group.option_choices)
              ? group.option_choices.map((c) => ({
                  id: c.id,
                  priceDeltaIdr: c.price_delta_idr,
                  isActive: c.is_active,
                }))
              : [],
          }))
        : [];

      const pricing = computeVariantEffectivePrice(
        {
          basePriceIdr: variant.base_price_idr,
          priceOverrideIdr: offer.price_override_idr,
          optionGroups,
        },
        {
          branchId: branch.id,
          productId: product.id,
          variantId: variant.id,
          categoryIds,
        },
        promotions,
        options.now,
      );

      if (!pricing) continue;
      if (
        options.maxPriceIdr !== null &&
        pricing.effectivePriceIdr > options.maxPriceIdr
      ) {
        continue;
      }

      const availabilityLabel = isSoldOut
        ? 'Habis sementara'
        : offer.availability_status === 'unconfirmed'
          ? 'Konfirmasi stok via WA'
          : 'Tersedia';

      matchingVariants.push({
        id: variant.id,
        name: sanitizeChatDisplayText(variant.name, 80),
        sizeLabel: variant.size_label
          ? sanitizeChatDisplayText(variant.size_label, 40)
          : null,
        basePriceIdr: pricing.baseOrOverrideIdr,
        effectivePriceIdr: pricing.effectivePriceIdr,
        availabilityLabel,
        promoTitle: pricing.appliedPromotion
          ? sanitizeChatDisplayText(pricing.appliedPromotion.title, 80)
          : null,
      });
    }

    if (matchingVariants.length === 0) continue;

    matchingVariants.sort((a, b) => a.effectivePriceIdr - b.effectivePriceIdr);
    results.push({
      product,
      primaryCategoryName: sanitizeChatDisplayText(primaryCategory, 80),
      categorySlugs,
      verifiedDietLabels,
      minEffectivePriceIdr: matchingVariants[0]?.effectivePriceIdr ?? null,
      matchingVariants,
    });
  }

  return results;
}

function readContentField(
  contentMap: Map<string, Record<string, unknown>>,
  key: string,
  field: string,
): string | null {
  const entry = contentMap.get(key);
  if (!entry) return null;
  const val = entry[field];
  return typeof val === 'string' && val.trim() ? val.trim() : null;
}

async function runGetCategories(
  context: ChatToolExecutionContext,
): Promise<ChatToolExecutionResult> {
  const { branches, categories } = await readChatPublishedCategories(
    context.signal,
  );
  const resolved = resolveActiveBranch(branches, context.branchId);
  const suffix = buildBranchQuerySuffix(resolved);

  const byId = new Map(categories.map((c) => [c.id, c] as const));
  const formatted = categories.map((cat) => ({
    name: sanitizeChatDisplayText(cat.name, 80),
    slug: cat.slug,
    parentName: cat.parent_id
      ? sanitizeChatDisplayText(byId.get(cat.parent_id)?.name ?? '', 80) || null
      : null,
    description: cat.description
      ? sanitizeChatDisplayText(cat.description, 160)
      : null,
  }));

  const items: ChatItemLink[] = categories
    .slice(0, CHAT_LIMITS.MAX_ITEMS)
    .map((cat) => ({
      type: 'route',
      href: `${ROUTES.MENU}?category=${encodeURIComponent(cat.slug)}${resolved ? `&branch=${encodeURIComponent(resolved.code)}` : ''}`,
      label: sanitizeChatDisplayText(cat.name, 80),
      subtitle: cat.description
        ? sanitizeChatDisplayText(cat.description, 120)
        : 'Lihat produk di kategori ini',
    }));

  if (items.length === 0) {
    items.push({
      type: 'route',
      href: `${ROUTES.MENU}${suffix}`,
      label: 'Lihat Katalog Menu',
      subtitle: 'Telusuri seluruh kue & roti',
    });
  }

  return {
    toolName: 'get_categories',
    payload: {
      totalCategories: formatted.length,
      categories: formatted,
    },
    items,
    sourceType: 'categories',
    notice: CHAT_COPY.CATEGORIES_NOTICE,
    allowedPriceValues: [],
    resolvedBranch: resolved
      ? { id: resolved.id, code: resolved.code, name: resolved.name }
      : null,
    totalMatched: formatted.length,
    returned: formatted.length,
  };
}

async function runSearchMenu(
  rawArgs: unknown,
  context: ChatToolExecutionContext,
): Promise<ChatToolExecutionResult> {
  const parsed = searchMenuToolArgsSchema.safeParse(rawArgs ?? {});
  const args = parsed.success ? parsed.data : {};
  const limit = args.limit ?? CHAT_LIMITS.MAX_ITEMS;

  const dataset = await readChatPublishedProductsAndPromotions(context.signal);
  const resolved = resolveActiveBranch(dataset.branches, context.branchId);
  const suffix = buildBranchQuerySuffix(resolved);

  const tokens = args.query ? buildSearchTokens(args.query) : [];
  const wantsBudgetFilter =
    typeof args.maxPriceIdr === 'number' && args.maxPriceIdr > 0;

  if (wantsBudgetFilter && !resolved) {
    return {
      toolName: 'search_menu',
      payload: {
        requiresBranchForPrice: true,
        message:
          'Cabang belum dipilih. Minta pengguna memilih cabang Surabaya atau Bintaro di pemilih cabang untuk melihat harga pasti atau rekomendasi budget.',
        availableBranches: dataset.branches.map((b) => ({
          code: b.code,
          name: sanitizeChatDisplayText(b.name, 60),
        })),
      },
      items: [
        {
          type: 'route',
          href: ROUTES.MENU,
          label: 'Lihat Katalog Menu',
          subtitle: 'Pilih cabang Surabaya atau Bintaro di bilah atas',
        },
      ],
      sourceType: 'catalog',
      notice: CHAT_COPY.NO_BRANCH_NOTICE,
      allowedPriceValues: args.maxPriceIdr ? [args.maxPriceIdr] : [],
      resolvedBranch: null,
      totalMatched: 0,
      returned: 0,
    };
  }

  let matches = computeProductMatchesForBranch(dataset, resolved, {
    tokens,
    categorySlug: args.categorySlug ?? null,
    dietSlug: args.dietSlug ?? null,
    maxPriceIdr:
      resolved && wantsBudgetFilter ? (args.maxPriceIdr ?? null) : null,
    featuredOnly: Boolean(args.featuredOnly),
    bestSellerOnly: Boolean(args.bestSellerOnly),
    newOnly: Boolean(args.newOnly),
    now: context.now,
  });

  if (matches.length === 0 && tokens.length > 0 && wantsBudgetFilter) {
    matches = computeProductMatchesForBranch(dataset, resolved, {
      tokens: [],
      categorySlug: args.categorySlug ?? null,
      dietSlug: args.dietSlug ?? null,
      maxPriceIdr: args.maxPriceIdr ?? null,
      featuredOnly: Boolean(args.featuredOnly),
      bestSellerOnly: Boolean(args.bestSellerOnly),
      newOnly: Boolean(args.newOnly),
      now: context.now,
    });
  }

  if (resolved) {
    matches.sort((a, b) => {
      if (wantsBudgetFilter) {
        const diff =
          (a.minEffectivePriceIdr ?? Number.MAX_SAFE_INTEGER) -
          (b.minEffectivePriceIdr ?? Number.MAX_SAFE_INTEGER);
        if (diff !== 0) return diff;
      }
      return a.product.name.localeCompare(b.product.name);
    });
  }

  const limited = matches.slice(0, limit);
  const allowedPriceValues: number[] = [];
  if (args.maxPriceIdr) allowedPriceValues.push(args.maxPriceIdr);

  const items: ChatItemLink[] = limited.map((entry) => {
    const best = entry.matchingVariants[0];
    if (best) {
      allowedPriceValues.push(best.effectivePriceIdr, best.basePriceIdr);
    }
    return {
      type: 'product',
      slug: entry.product.slug,
      href: `${ROUTES.MENU}/${encodeURIComponent(entry.product.slug)}${suffix}`,
      label: sanitizeChatDisplayText(entry.product.name, 100),
      subtitle: best
        ? `${best.sizeLabel ?? best.name} · ${best.availabilityLabel}`
        : `${entry.primaryCategoryName} · Pilih cabang untuk harga`,
      priceLabel: best ? formatIdr(best.effectivePriceIdr) : undefined,
      badge: best?.promoTitle ?? entry.verifiedDietLabels[0],
    };
  });

  const productsSummary = limited.map((entry) => ({
    name: sanitizeChatDisplayText(entry.product.name, 100),
    slug: entry.product.slug,
    category: entry.primaryCategoryName,
    type: entry.product.product_type,
    isFeatured: entry.product.is_featured,
    isBestSeller: entry.product.is_best_seller,
    isNew: entry.product.is_new,
    shortDescription: entry.product.short_description
      ? sanitizeChatDisplayText(entry.product.short_description, 160)
      : null,
    verifiedDiets: entry.verifiedDietLabels,
    variants: resolved
      ? entry.matchingVariants.slice(0, 4).map((v) => ({
          name: v.name,
          size: v.sizeLabel,
          priceIdr: v.effectivePriceIdr,
          priceFormatted: formatIdr(v.effectivePriceIdr),
          availability: v.availabilityLabel,
          promoTitle: v.promoTitle,
        }))
      : [],
  }));

  return {
    toolName: 'search_menu',
    payload: {
      branchSelected: resolved
        ? {
            code: resolved.code,
            name: sanitizeChatDisplayText(resolved.name, 60),
          }
        : null,
      totalMatched: matches.length,
      returned: productsSummary.length,
      products: productsSummary,
    },
    items,
    sourceType: 'catalog',
    notice: resolved
      ? CHAT_COPY.DEFAULT_CATALOG_NOTICE
      : CHAT_COPY.NO_BRANCH_NOTICE,
    allowedPriceValues,
    resolvedBranch: resolved
      ? { id: resolved.id, code: resolved.code, name: resolved.name }
      : null,
    totalMatched: matches.length,
    returned: limited.length,
  };
}

async function runGetProductDetail(
  rawArgs: unknown,
  context: ChatToolExecutionContext,
): Promise<ChatToolExecutionResult> {
  const parsed = productDetailToolArgsSchema.safeParse(rawArgs ?? {});
  if (!parsed.success) {
    return {
      toolName: 'get_product_detail',
      payload: { found: false, reason: 'Nama produk tidak valid.' },
      items: [],
      sourceType: 'catalog',
      notice: CHAT_COPY.DEFAULT_CATALOG_NOTICE,
      allowedPriceValues: [],
      resolvedBranch: null,
      totalMatched: 0,
      returned: 0,
    };
  }

  const dataset = await readChatPublishedProductsAndPromotions(context.signal);
  const resolved = resolveActiveBranch(dataset.branches, context.branchId);
  const suffix = buildBranchQuerySuffix(resolved);
  const tokens = buildSearchTokens(parsed.data.query);

  const matches = computeProductMatchesForBranch(dataset, resolved, {
    tokens,
    categorySlug: null,
    dietSlug: null,
    maxPriceIdr: null,
    featuredOnly: false,
    bestSellerOnly: false,
    newOnly: false,
    now: context.now,
  });

  const best = matches[0];
  if (!best) {
    return {
      toolName: 'get_product_detail',
      payload: {
        found: false,
        query: parsed.data.query,
        message: 'Produk tidak ditemukan di katalog publik.',
      },
      items: [
        {
          type: 'route',
          href: `${ROUTES.MENU}${suffix}`,
          label: 'Telusuri Semua Menu',
          subtitle: 'Lihat seluruh katalog produk Resep Oma Kueh',
        },
      ],
      sourceType: 'catalog',
      notice: resolved
        ? CHAT_COPY.DEFAULT_CATALOG_NOTICE
        : CHAT_COPY.NO_BRANCH_NOTICE,
      allowedPriceValues: [],
      resolvedBranch: resolved
        ? { id: resolved.id, code: resolved.code, name: resolved.name }
        : null,
      totalMatched: 0,
      returned: 0,
    };
  }

  const activeVariants = Array.isArray(best.product.product_variants)
    ? best.product.product_variants.filter((v) => v.status === 'active')
    : [];

  const allergenEntries: string[] = [];
  for (const v of activeVariants) {
    const list = Array.isArray(v.variant_allergens) ? v.variant_allergens : [];
    for (const a of list) {
      if (a.verified_at && a.allergens?.name) {
        const label = `${sanitizeChatDisplayText(a.allergens.name, 50)} (${a.presence})`;
        if (!allergenEntries.includes(label)) {
          allergenEntries.push(label);
        }
      }
    }
  }

  const bundleDetails = activeVariants
    .filter((v) => v.bundle_units_total || v.bundle_recipe)
    .map((v) => ({
      variantName: sanitizeChatDisplayText(v.name, 80),
      totalUnits: v.bundle_units_total,
      rulesVerified: v.bundle_rules_verified,
      fixedSlots: Array.isArray(v.bundle_fixed_components)
        ? v.bundle_fixed_components.map((f) => ({
            slot: f.component_slot,
            quantity: f.quantity,
          }))
        : [],
      optionGroups: Array.isArray(v.option_groups)
        ? v.option_groups.map((g) => ({
            name: sanitizeChatDisplayText(g.name, 80),
            minSelect: g.min_select,
            maxSelect: g.max_select,
            quantityPerSelection: g.quantity_per_selection,
            choices: Array.isArray(g.option_choices)
              ? g.option_choices
                  .filter((c) => c.is_active)
                  .map((c) => sanitizeChatDisplayText(c.label, 60))
              : [],
          }))
        : [],
    }));

  const allowedPriceValues: number[] = [];
  for (const v of best.matchingVariants) {
    allowedPriceValues.push(v.effectivePriceIdr, v.basePriceIdr);
  }

  const leadVariant = best.matchingVariants[0];
  const items: ChatItemLink[] = [
    {
      type: 'product',
      slug: best.product.slug,
      href: `${ROUTES.MENU}/${encodeURIComponent(best.product.slug)}${suffix}`,
      label: sanitizeChatDisplayText(best.product.name, 100),
      subtitle: leadVariant
        ? `${leadVariant.sizeLabel ?? leadVariant.name} · ${leadVariant.availabilityLabel}`
        : best.primaryCategoryName,
      priceLabel: leadVariant
        ? formatIdr(leadVariant.effectivePriceIdr)
        : undefined,
      badge: best.verifiedDietLabels[0],
    },
  ];

  return {
    toolName: 'get_product_detail',
    payload: {
      found: true,
      branchSelected: resolved
        ? {
            code: resolved.code,
            name: sanitizeChatDisplayText(resolved.name, 60),
          }
        : null,
      product: {
        name: sanitizeChatDisplayText(best.product.name, 100),
        slug: best.product.slug,
        category: best.primaryCategoryName,
        type: best.product.product_type,
        shortDescription: best.product.short_description
          ? sanitizeChatDisplayText(best.product.short_description, 240)
          : null,
        description: best.product.description
          ? sanitizeChatMultilineText(best.product.description, 600)
          : null,
        ingredientsInfo: best.product.ingredients_info
          ? sanitizeChatDisplayText(best.product.ingredients_info, 300)
          : null,
        storageInstructions: best.product.storage_instructions
          ? sanitizeChatDisplayText(best.product.storage_instructions, 240)
          : null,
        verifiedDiets: best.verifiedDietLabels,
        verifiedAllergens: allergenEntries,
        allergenDisclaimer:
          'Dapur memproses bahan mengandung alergen umum; konfirmasi alergi berat ke admin cabang sebelum memesan.',
        bundleDetails: bundleDetails.length > 0 ? bundleDetails : undefined,
        variants: resolved
          ? best.matchingVariants.map((v) => ({
              name: v.name,
              size: v.sizeLabel,
              basePriceIdr: v.basePriceIdr,
              effectivePriceIdr: v.effectivePriceIdr,
              priceFormatted: formatIdr(v.effectivePriceIdr),
              availability: v.availabilityLabel,
              promoTitle: v.promoTitle,
            }))
          : activeVariants.map((v) => ({
              name: sanitizeChatDisplayText(v.name, 80),
              size: v.size_label
                ? sanitizeChatDisplayText(v.size_label, 40)
                : null,
              note: 'Pilih cabang Surabaya atau Bintaro untuk melihat harga pasti.',
            })),
      },
    },
    items,
    sourceType: 'catalog',
    notice: resolved
      ? CHAT_COPY.DEFAULT_CATALOG_NOTICE
      : CHAT_COPY.NO_BRANCH_NOTICE,
    allowedPriceValues,
    resolvedBranch: resolved
      ? { id: resolved.id, code: resolved.code, name: resolved.name }
      : null,
    totalMatched: 1,
    returned: 1,
  };
}

async function runGetActivePromotions(
  rawArgs: unknown,
  context: ChatToolExecutionContext,
): Promise<ChatToolExecutionResult> {
  const parsed = promotionsToolArgsSchema.safeParse(rawArgs ?? {});
  const limit = parsed.success
    ? (parsed.data.limit ?? CHAT_LIMITS.MAX_ITEMS)
    : CHAT_LIMITS.MAX_ITEMS;

  const { branches, promotions, shippingBanner } =
    await readChatActivePromotionsData(context.signal);
  const resolved = resolveActiveBranch(branches, context.branchId);
  const suffix = buildBranchQuerySuffix(resolved);
  const nowMs = context.now.getTime();

  const activePromos = promotions.filter((promo) => {
    if (promo.status !== 'published' || !promo.is_enabled) return false;
    const starts = Date.parse(promo.starts_at);
    const ends = Date.parse(promo.ends_at);
    if (!Number.isFinite(starts) || !Number.isFinite(ends)) return false;
    if (nowMs < starts || nowMs >= ends) return false;

    const branchLinks = Array.isArray(promo.promotion_branches)
      ? promo.promotion_branches.map((b) => b.branch_id)
      : [];
    if (
      resolved &&
      branchLinks.length > 0 &&
      !branchLinks.includes(resolved.id)
    ) {
      return false;
    }
    return true;
  });

  const limited = activePromos.slice(0, limit);
  const allowedPriceValues: number[] = [];

  const formattedPromos = limited.map((p) => {
    if (p.discount_type === 'fixed') {
      allowedPriceValues.push(Number(p.discount_value));
    }
    if (p.min_spend_idr > 0) allowedPriceValues.push(p.min_spend_idr);
    if (p.max_discount_idr && p.max_discount_idr > 0) {
      allowedPriceValues.push(p.max_discount_idr);
    }

    const discountLabel =
      p.discount_type === 'percentage'
        ? `${Number(p.discount_value)}%`
        : formatIdr(Number(p.discount_value));

    return {
      title: sanitizeChatDisplayText(p.title, 100),
      description: p.description
        ? sanitizeChatDisplayText(p.description, 180)
        : null,
      discountLabel,
      scope: p.scope,
      minSpendFormatted:
        p.min_spend_idr > 0 ? formatIdr(p.min_spend_idr) : null,
      maxDiscountFormatted: p.max_discount_idr
        ? formatIdr(p.max_discount_idr)
        : null,
      validUntilJakarta: formatJakartaDateTimeDisplay(p.ends_at),
    };
  });

  const shippingBannerJson =
    shippingBanner?.content_json &&
    typeof shippingBanner.content_json === 'object'
      ? (shippingBanner.content_json as Record<string, unknown>)
      : null;
  const bannerHeadline =
    typeof shippingBannerJson?.headline === 'string'
      ? sanitizeChatDisplayText(shippingBannerJson.headline, 180)
      : typeof shippingBannerJson?.text === 'string'
        ? sanitizeChatDisplayText(shippingBannerJson.text, 180)
        : null;
  if (bannerHeadline) {
    allowedPriceValues.push(...extractChatMonetaryValues(bannerHeadline));
  }

  const items: ChatItemLink[] = [
    {
      type: 'route',
      href: `${ROUTES.MENU}${suffix}`,
      label: 'Lihat Menu & Promo Cabang',
      subtitle: resolved
        ? `Katalog cabang ${sanitizeChatDisplayText(resolved.name, 60)}`
        : 'Pilih cabang untuk melihat harga diskon',
    },
  ];

  return {
    toolName: 'get_active_promotions',
    payload: {
      branchSelected: resolved
        ? {
            code: resolved.code,
            name: sanitizeChatDisplayText(resolved.name, 60),
          }
        : null,
      totalActivePromotions: activePromos.length,
      promotions: formattedPromos,
      shippingBanner: bannerHeadline,
    },
    items,
    sourceType: 'promotions',
    notice: CHAT_COPY.PROMO_NOTICE,
    allowedPriceValues,
    resolvedBranch: resolved
      ? { id: resolved.id, code: resolved.code, name: resolved.name }
      : null,
    totalMatched: activePromos.length,
    returned: limited.length,
  };
}

async function runGetBranchesAndContacts(
  context: ChatToolExecutionContext,
): Promise<ChatToolExecutionResult> {
  const { branches, hours } = await readChatActiveBranches(context.signal);
  const resolved = resolveActiveBranch(branches, context.branchId);

  const formattedBranches = branches.map((b) => {
    const branchHours = hours
      .filter((h) => h.branch_id === b.id)
      .sort((a, c) => a.day_of_week - c.day_of_week)
      .map((h) => ({
        day: WEEKDAY_NAMES[h.day_of_week] ?? `Hari ${h.day_of_week}`,
        isClosed: h.is_closed,
        opensAt: h.opens_at,
        closesAt: h.closes_at,
        note: h.note ? sanitizeChatDisplayText(h.note, 100) : null,
      }));

    const waDigits = formatWhatsappDigits(b.whatsapp_number);
    return {
      code: b.code,
      name: sanitizeChatDisplayText(b.name, 60),
      city: sanitizeChatDisplayText(b.city, 60),
      address: b.address
        ? sanitizeChatDisplayText(b.address, 200)
        : 'Alamat lengkap belum dikonfirmasi untuk publikasi (konfirmasi via WhatsApp admin cabang)',
      mapsUrl: b.maps_url ?? null,
      whatsappFormatted: waDigits ? `+${waDigits}` : null,
      allowPickup: b.allow_pickup,
      allowDelivery: b.allow_delivery,
      description: b.description
        ? sanitizeChatDisplayText(b.description, 180)
        : null,
      businessHours:
        branchHours.length > 0
          ? branchHours
          : 'Jam operasional belum dipublikasikan; konfirmasi melalui WhatsApp cabang.',
    };
  });

  const items: ChatItemLink[] = [];
  for (const b of branches) {
    const waDigits = formatWhatsappDigits(b.whatsapp_number);
    if (waDigits.length >= 8 && items.length < CHAT_LIMITS.MAX_ITEMS - 1) {
      items.push({
        type: 'whatsapp',
        href: `https://wa.me/${waDigits}`,
        label: `WhatsApp ${sanitizeChatDisplayText(b.name, 60)}`,
        subtitle: b.address
          ? sanitizeChatDisplayText(b.address, 120)
          : 'Alamat belum dikonfirmasi',
      });
    }
  }
  items.push({
    type: 'route',
    href: `${ROUTES.CONTACT}${buildBranchQuerySuffix(resolved)}`,
    label: 'Halaman Kontak Lengkap',
    subtitle: 'Alamat, jam operasional, dan konsultasi B2B',
  });

  return {
    toolName: 'get_branches_and_contacts',
    payload: {
      branches: formattedBranches,
      officialChannels: {
        email: APPROVED_CONTACTS.email,
        instagramUrl: APPROVED_CONTACTS.instagramUrl,
      },
    },
    items: items.slice(0, CHAT_LIMITS.MAX_ITEMS),
    sourceType: 'branches',
    notice: CHAT_COPY.BRANCHES_NOTICE,
    allowedPriceValues: [],
    resolvedBranch: resolved
      ? { id: resolved.id, code: resolved.code, name: resolved.name }
      : null,
    totalMatched: branches.length,
    returned: branches.length,
  };
}

async function runGetBakingClasses(
  rawArgs: unknown,
  context: ChatToolExecutionContext,
): Promise<ChatToolExecutionResult> {
  const parsed = bakingClassesToolArgsSchema.safeParse(rawArgs ?? {});
  const limit = parsed.success
    ? (parsed.data.limit ?? CHAT_LIMITS.MAX_ITEMS)
    : CHAT_LIMITS.MAX_ITEMS;

  const { branches, programs, sessions } = await readChatUpcomingClassesData(
    context.signal,
  );
  const resolved = resolveActiveBranch(branches, context.branchId);
  const suffix = buildBranchQuerySuffix(resolved);

  const programMap = new Map(programs.map((p) => [p.id, p] as const));
  const nowMs = context.now.getTime();
  const allowedPriceValues: number[] = [];

  const upcomingSessions = sessions
    .filter((s) => {
      const startsMs = Date.parse(s.starts_at);
      if (!Number.isFinite(startsMs) || startsMs <= nowMs) return false;
      if (!programMap.has(s.program_id)) return false;
      if (resolved && s.branch_id !== resolved.id) return false;
      return true;
    })
    .slice(0, limit);

  const formattedPrograms = programs.map((p) => {
    allowedPriceValues.push(p.base_price_idr);
    const includedItems = Array.isArray(p.included_items)
      ? p.included_items
          .filter((item): item is string => typeof item === 'string')
          .map((item) => sanitizeChatDisplayText(item, 80))
          .slice(0, 12)
      : [];
    return {
      title: sanitizeChatDisplayText(p.title, 100),
      slug: p.slug,
      shortDescription: p.short_description
        ? sanitizeChatDisplayText(p.short_description, 180)
        : null,
      description: p.description
        ? sanitizeChatMultilineText(p.description, 400)
        : null,
      basePriceFormatted: formatIdr(p.base_price_idr),
      ageRange:
        p.age_min !== null && p.age_max !== null
          ? `${p.age_min}–${p.age_max} tahun`
          : null,
      durationMinutes: p.duration_minutes,
      includedItems,
    };
  });

  const formattedSessions = upcomingSessions.map((s) => {
    const program = programMap.get(s.program_id);
    const effectivePrice = computeEffectiveClassPriceIdr(
      program?.base_price_idr ?? 0,
      s.price_override_idr,
    );
    if (effectivePrice > 0) allowedPriceValues.push(effectivePrice);

    const availability = evaluateClassSessionAvailability(
      {
        startsAt: s.starts_at,
        endsAt: s.ends_at,
        registrationDeadlineAt: s.registration_deadline_at,
        capacity: s.capacity,
        seatsLeft: s.seats_left,
        status: s.status as 'scheduled' | 'full' | 'cancelled' | 'completed',
        isRegistrationOpen: s.is_registration_open,
        branchIsActive: Boolean(s.branches?.is_active),
        programIsPublic: true,
      },
      nowMs,
    );
    const scheduleLabel = formatClassScheduleJakarta(s.starts_at, s.ends_at);
    return {
      programTitle: program ? sanitizeChatDisplayText(program.title, 100) : '',
      programSlug: program?.slug ?? null,
      branchName: s.branches
        ? sanitizeChatDisplayText(s.branches.name, 60)
        : null,
      scheduleLabel,
      priceFormatted: formatIdr(effectivePrice),
      seatsLeft: s.seats_left,
      capacity: s.capacity,
      canRegister: availability.isRegisterable,
      availabilityStatus: availability.unavailableReason ?? 'open',
    };
  });

  const items: ChatItemLink[] = [];
  const seenSlugs = new Set<string>();
  for (const s of upcomingSessions) {
    const program = programMap.get(s.program_id);
    if (!program || seenSlugs.has(program.slug)) continue;
    seenSlugs.add(program.slug);
    const effectivePrice = computeEffectiveClassPriceIdr(
      program.base_price_idr,
      s.price_override_idr,
    );
    const scheduleLabel = formatClassScheduleJakarta(s.starts_at, s.ends_at);
    items.push({
      type: 'class',
      slug: program.slug,
      href: `${ROUTES.CLASSES}/${encodeURIComponent(program.slug)}${suffix}`,
      label: sanitizeChatDisplayText(program.title, 100),
      subtitle: `${scheduleLabel} · ${s.branches?.name ?? 'Cabang'}`,
      priceLabel: formatIdr(effectivePrice),
    });
  }
  if (items.length < CHAT_LIMITS.MAX_ITEMS) {
    items.push({
      type: 'route',
      href: `${ROUTES.CLASSES}${suffix}`,
      label: 'Lihat Semua ROK Baking Class',
      subtitle: 'Program, jadwal, & pendaftaran via WhatsApp',
    });
  }

  return {
    toolName: 'get_baking_classes',
    payload: {
      branchSelected: resolved
        ? {
            code: resolved.code,
            name: sanitizeChatDisplayText(resolved.name, 60),
          }
        : null,
      programs: formattedPrograms,
      upcomingSessions: formattedSessions,
    },
    items: items.slice(0, CHAT_LIMITS.MAX_ITEMS),
    sourceType: 'classes',
    notice: CHAT_COPY.CLASSES_NOTICE,
    allowedPriceValues,
    resolvedBranch: resolved
      ? { id: resolved.id, code: resolved.code, name: resolved.name }
      : null,
    totalMatched: upcomingSessions.length || programs.length,
    returned: upcomingSessions.length || programs.length,
  };
}

async function runGetBrandAndPolicies(
  rawArgs: unknown,
  context: ChatToolExecutionContext,
): Promise<ChatToolExecutionResult> {
  const parsed = brandAndPoliciesToolArgsSchema.safeParse(rawArgs ?? {});
  const topic = parsed.success ? parsed.data.topic : 'all';

  const { siteContent, testimonials } = await readChatBrandAndPoliciesData(
    context.signal,
  );
  const contentMap = new Map<string, Record<string, unknown>>();
  for (const row of siteContent) {
    if (row.content_json && typeof row.content_json === 'object') {
      contentMap.set(row.key, row.content_json as Record<string, unknown>);
    }
  }

  const storyTitle =
    readContentField(contentMap, 'about.story', 'title') ??
    readContentField(contentMap, 'home.story', 'title') ??
    CONTENT_DEFAULTS.ABOUT_STORY.title;
  const storyBody =
    readContentField(contentMap, 'about.story', 'body') ??
    readContentField(contentMap, 'home.story', 'body') ??
    CONTENT_DEFAULTS.ABOUT_STORY.body;

  const customBusinessTitle =
    readContentField(contentMap, 'home.custom_business', 'title') ??
    CONTENT_DEFAULTS.CUSTOM_BUSINESS.title;
  const customBusinessBody =
    readContentField(contentMap, 'home.custom_business', 'body') ??
    CONTENT_DEFAULTS.CUSTOM_BUSINESS.body;

  const privacyBody =
    readContentField(contentMap, 'legal.privacy', 'body') ??
    CONTENT_DEFAULTS.LEGAL_PRIVACY.body;
  const orderingPolicyBody =
    readContentField(contentMap, 'legal.ordering_policy', 'body') ??
    CONTENT_DEFAULTS.LEGAL_ORDERING_POLICY.body;

  const payload: Record<string, unknown> = {};

  if (topic === 'all' || topic === 'story') {
    payload.brandStory = {
      title: sanitizeChatDisplayText(storyTitle, 100),
      body: sanitizeChatMultilineText(storyBody, 800),
      teamProfile: sanitizeChatDisplayText(CONTENT_COPY.ABOUT_TEAM_BODY, 320),
      teamDisclaimer: sanitizeChatDisplayText(
        CONTENT_COPY.ABOUT_TEAM_DISCLAIMER,
        240,
      ),
    };
  }

  if (topic === 'all' || topic === 'values') {
    payload.brandValues = CONTENT_DEFAULTS.ABOUT_VALUES.map((val) => ({
      name: val,
      description: CONTENT_COPY.ABOUT_VALUE_DESCRIPTIONS[val],
    }));
  }

  if (topic === 'all' || topic === 'custom_business') {
    payload.customBusinessB2B = {
      title: sanitizeChatDisplayText(customBusinessTitle, 100),
      body: sanitizeChatDisplayText(customBusinessBody, 400),
    };
  }

  if (topic === 'all' || topic === 'policies') {
    payload.policies = {
      orderingPolicy: sanitizeChatMultilineText(orderingPolicyBody, 600),
      privacyPolicy: sanitizeChatMultilineText(privacyBody, 600),
    };
  }

  if (topic === 'all' || topic === 'testimonials') {
    payload.testimonials = testimonials.slice(0, 6).map((t) => ({
      displayName: sanitizeChatDisplayText(t.display_name, 80),
      quote: sanitizeChatDisplayText(t.quote, 220),
      rating: t.rating,
      sourceLabel: t.source_label
        ? sanitizeChatDisplayText(t.source_label, 60)
        : null,
    }));
  }

  const items: ChatItemLink[] = [
    {
      type: 'route',
      href: ROUTES.ABOUT,
      label: 'Tentang Resep Oma Kueh',
      subtitle: 'Kisah keluarga, nilai brand & dapur Oma',
    },
    {
      type: 'route',
      href: ROUTES.ORDERING_POLICY,
      label: 'Kebijakan Pemesanan',
      subtitle: 'Alur konfirmasi manual via WhatsApp cabang',
    },
  ];

  return {
    toolName: 'get_brand_and_policies',
    payload,
    items,
    sourceType: 'brand',
    notice: CHAT_COPY.BRAND_NOTICE,
    allowedPriceValues: [],
    resolvedBranch: null,
    totalMatched: siteContent.length + testimonials.length,
    returned: siteContent.length + Math.min(testimonials.length, 6),
  };
}

async function runSearchFaqs(
  rawArgs: unknown,
  context: ChatToolExecutionContext,
): Promise<ChatToolExecutionResult> {
  const parsed = searchFaqsToolArgsSchema.safeParse(rawArgs ?? {});
  const query = parsed.success ? (parsed.data.query ?? '') : '';
  const limit = parsed.success
    ? (parsed.data.limit ?? CHAT_LIMITS.MAX_ITEMS)
    : CHAT_LIMITS.MAX_ITEMS;

  const { branches, faqs } = await readChatPublishedFaqsData(context.signal);
  const resolved = resolveActiveBranch(branches, context.branchId);
  const suffix = buildBranchQuerySuffix(resolved);

  const combined = [
    ...faqs.map((f) => ({
      category: sanitizeChatDisplayText(f.category, 80),
      question: sanitizeChatDisplayText(f.question, 160),
      answer: sanitizeChatDisplayText(f.answer, 500),
    })),
    ...CONTENT_COPY.FAQ_BASELINE_ITEMS.map((b) => ({
      category: b.category,
      question: b.question,
      answer: b.answer,
    })),
  ];

  const tokens = query ? buildSearchTokens(query) : [];
  let matched = combined;
  if (tokens.length > 0) {
    const scored = combined
      .map((entry) => {
        const corpus = normalizeChatMatchText(
          `${entry.category} ${entry.question} ${entry.answer}`,
        );
        const score = tokens.reduce(
          (acc, token) => acc + (corpus.includes(token) ? 1 : 0),
          0,
        );
        return { entry, score };
      })
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score);

    if (scored.length > 0) {
      matched = scored.map((s) => s.entry);
    }
  }

  const limited = matched.slice(0, limit);
  const items: ChatItemLink[] = [
    {
      type: 'route',
      href: `${ROUTES.FAQ}${suffix}`,
      label: 'Halaman FAQ Lengkap',
      subtitle: 'Pertanyaan umum pemesanan, stok & kelas',
    },
  ];

  return {
    toolName: 'search_faqs',
    payload: {
      totalMatched: matched.length,
      faqs: limited,
    },
    items,
    sourceType: 'faqs',
    notice: CHAT_COPY.FAQ_NOTICE,
    allowedPriceValues: [],
    resolvedBranch: resolved
      ? { id: resolved.id, code: resolved.code, name: resolved.name }
      : null,
    totalMatched: matched.length,
    returned: limited.length,
  };
}

export async function executeChatTool(
  name: string,
  rawArgs: unknown,
  context: ChatToolExecutionContext,
): Promise<ChatToolExecutionResult> {
  switch (name) {
    case 'get_categories':
      return runGetCategories(context);
    case 'search_menu':
      return runSearchMenu(rawArgs, context);
    case 'get_product_detail':
      return runGetProductDetail(rawArgs, context);
    case 'get_active_promotions':
      return runGetActivePromotions(rawArgs, context);
    case 'get_branches_and_contacts':
      return runGetBranchesAndContacts(context);
    case 'get_baking_classes':
      return runGetBakingClasses(rawArgs, context);
    case 'get_brand_and_policies':
      return runGetBrandAndPolicies(rawArgs, context);
    case 'search_faqs':
      return runSearchFaqs(rawArgs, context);
    default:
      return {
        toolName: 'search_faqs',
        payload: {
          error: `Tool "${sanitizeChatDisplayText(name, 60)}" tidak tersedia.`,
        },
        items: [],
        sourceType: 'general',
        notice: CHAT_COPY.GENERAL_NOTICE,
        allowedPriceValues: [],
        resolvedBranch: null,
        totalMatched: 0,
        returned: 0,
      };
  }
}
