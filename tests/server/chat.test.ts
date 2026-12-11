import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CHAT_COPY, CHAT_LIMITS } from '@/constants/chat.constant';
import { resetChatRateLimiterForTests } from '@/features/ai/rate-limit.server';
import {
  CHAT_FUNCTION_DECLARATIONS,
  executeChatTool,
} from '@/features/ai/tools.server';

const SURABAYA_ID = 'f0400000-0000-4000-8000-000000000001';
const BINTARO_ID = 'f0400000-0000-4000-8000-000000000002';

const state = vi.hoisted(() => ({
  dbOutage: false,
  writeDeniedCalls: 0,
  branches: [
    {
      id: 'f0400000-0000-4000-8000-000000000001',
      code: 'surabaya',
      name: 'Surabaya',
      city: 'Surabaya',
      whatsapp_number: '6281703384308',
      address: 'Rungkut Asri Tengah V No. 22, Surabaya',
      maps_url: 'https://maps.google.com/?q=Resep+Oma+Kueh+Surabaya',
      description: 'Cabang utama Surabaya',
      allow_pickup: true,
      allow_delivery: true,
      is_active: true,
      sort_order: 1,
    },
    {
      id: 'f0400000-0000-4000-8000-000000000002',
      code: 'bintaro',
      name: 'Bintaro',
      city: 'Tangerang Selatan',
      whatsapp_number: '6285119785194',
      address: null,
      maps_url: null,
      description: null,
      allow_pickup: false,
      allow_delivery: true,
      is_active: true,
      sort_order: 2,
    },
  ],
  businessHours: [
    {
      id: 'h1',
      branch_id: 'f0400000-0000-4000-8000-000000000001',
      day_of_week: 1,
      opens_at: '09:00',
      closes_at: '17:00',
      is_closed: false,
      note: null,
    },
    {
      id: 'h2',
      branch_id: 'f0400000-0000-4000-8000-000000000001',
      day_of_week: 2,
      opens_at: '09:00',
      closes_at: '17:00',
      is_closed: false,
      note: null,
    },
  ],
  categories: [
    {
      id: 'f0400000-0000-4000-8000-000000000201',
      parent_id: null,
      name: 'Chiffon Series',
      slug: 'chiffon',
      description: 'Aneka chiffon lembut panggang harian.',
      sort_order: 1,
      status: 'published',
    },
    {
      id: 'f0400000-0000-4000-8000-000000000202',
      parent_id: null,
      name: 'Gluten-Free Bakery',
      slug: 'gluten-free',
      description: 'Pilihan bebas gluten terverifikasi.',
      sort_order: 2,
      status: 'published',
    },
  ],
  products: [
    {
      id: 'f0400000-0000-4000-8000-000000000401',
      name: 'Coffee Chiffon',
      slug: 'coffee-chiffon',
      short_description: 'Chiffon kopi hangat.',
      description: 'Lembut dengan aroma kopi panggang.',
      ingredients_info: 'Telur, tepung terigu, ekstrak kopi',
      storage_instructions: 'Simpan suhu ruang maks 2 hari',
      product_type: 'variants',
      is_featured: true,
      is_best_seller: true,
      is_new: false,
      status: 'published',
      needs_owner_review: false,
      sort_order: 1,
      product_categories: [
        {
          category_id: 'f0400000-0000-4000-8000-000000000201',
          is_primary: true,
          categories: {
            id: 'f0400000-0000-4000-8000-000000000201',
            name: 'Chiffon Series',
            slug: 'chiffon',
            status: 'published',
          },
        },
      ],
      product_variants: [
        {
          id: 'f0400000-0000-4000-8000-000000000601',
          sku: 'ROK-COF-SL',
          name: 'Slice',
          size_label: '1 slice',
          base_price_idr: 22_000,
          status: 'active',
          sort_order: 1,
          is_default: true,
          bundle_recipe: null,
          bundle_units_total: null,
          bundle_rules_verified: false,
          branch_variant_offers: [
            {
              branch_id: 'f0400000-0000-4000-8000-000000000001',
              is_listed: true,
              availability_status: 'available',
              stock_quantity: 10,
              price_override_idr: 18_000,
            },
          ],
          option_groups: [],
          bundle_fixed_components: [],
          variant_dietary_tags: [],
          variant_allergens: [
            {
              allergen_id: 'alg-1',
              presence: 'contains',
              verified_at: '2026-11-01T00:00:00Z',
              allergens: { id: 'alg-1', slug: 'egg', name: 'Telur' },
            },
          ],
        },
      ],
    },
    {
      id: 'f0400000-0000-4000-8000-000000000402',
      name: 'Banana Almond Loaf',
      slug: 'banana-almond-loaf',
      short_description: 'Loaf pisang bebas gluten terverifikasi.',
      description: 'Dipanggang dengan tepung almond.',
      ingredients_info: 'Pisang, tepung almond, telur',
      storage_instructions: 'Simpan kulkas maks 4 hari',
      product_type: 'simple',
      is_featured: false,
      is_best_seller: false,
      is_new: true,
      status: 'published',
      needs_owner_review: false,
      sort_order: 2,
      product_categories: [
        {
          category_id: 'f0400000-0000-4000-8000-000000000202',
          is_primary: true,
          categories: {
            id: 'f0400000-0000-4000-8000-000000000202',
            name: 'Gluten-Free Bakery',
            slug: 'gluten-free',
            status: 'published',
          },
        },
      ],
      product_variants: [
        {
          id: 'f0400000-0000-4000-8000-000000000602',
          sku: 'ROK-GF-LOAF',
          name: 'Whole Loaf',
          size_label: '1 loaf',
          base_price_idr: 75_000,
          status: 'active',
          sort_order: 1,
          is_default: true,
          bundle_recipe: null,
          bundle_units_total: null,
          bundle_rules_verified: false,
          branch_variant_offers: [
            {
              branch_id: 'f0400000-0000-4000-8000-000000000001',
              is_listed: true,
              availability_status: 'available',
              stock_quantity: 5,
              price_override_idr: null,
            },
          ],
          option_groups: [],
          bundle_fixed_components: [],
          variant_dietary_tags: [
            {
              dietary_tag_id: 'dt-gf',
              verification_status: 'verified',
              verified_at: '2026-11-01T00:00:00Z',
              dietary_tags: {
                id: 'dt-gf',
                slug: 'gluten-free',
                name: 'Gluten-Free',
              },
            },
          ],
          variant_allergens: [],
        },
      ],
    },
  ],
  promotions: [
    {
      id: 'promo-1',
      title: 'Diskon Pagi 10%',
      slug: 'diskon-pagi-10',
      description: 'Potongan 10% untuk semua menu Surabaya.',
      discount_type: 'percentage',
      discount_value: 10,
      min_spend_idr: 50_000,
      max_discount_idr: 20_000,
      scope: 'all',
      starts_at: '2026-11-01T00:00:00+07:00',
      ends_at: '2026-12-31T23:59:59+07:00',
      status: 'published',
      is_enabled: true,
      is_stackable: false,
      priority: 10,
      promotion_branches: [
        { branch_id: 'f0400000-0000-4000-8000-000000000001' },
      ],
      promotion_categories: [],
      promotion_products: [],
      promotion_variants: [],
    },
  ],
  classPrograms: [
    {
      id: 'cls-1',
      title: 'Little Baker Chiffon Workshop',
      slug: 'little-baker-chiffon',
      short_description: 'Kelas baking anak seru bersama Oma.',
      description: 'Peserta belajar memanggang dan menghias mini chiffon.',
      base_price_idr: 250_000,
      age_min: 5,
      age_max: 12,
      duration_minutes: 120,
      included_items: ['Apron', 'Bahan kue lengkap', 'Sertifikat'],
      needs_owner_review: false,
      cover_is_approved: true,
      status: 'published',
    },
  ],
  classSessions: [
    {
      id: 'ses-1',
      program_id: 'cls-1',
      branch_id: 'f0400000-0000-4000-8000-000000000001',
      starts_at: '2026-12-20T09:00:00+07:00',
      ends_at: '2026-12-20T11:00:00+07:00',
      registration_deadline_at: '2026-12-19T18:00:00+07:00',
      capacity: 10,
      seats_left: 4,
      price_override_idr: null,
      status: 'scheduled',
      is_registration_open: true,
      branches: {
        id: 'f0400000-0000-4000-8000-000000000001',
        code: 'surabaya',
        name: 'Surabaya',
        city: 'Surabaya',
        whatsapp_number: '6281703384308',
        address: 'Rungkut Asri Tengah V No. 22, Surabaya',
        is_active: true,
      },
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      category: 'Penyimpanan',
      question: 'Berapa lama Chiffon tahan disimpan?',
      answer: 'Chiffon tahan 2 hari suhu ruang dan 4 hari di kulkas tertutup.',
      sort_order: 1,
      status: 'published',
    },
  ],
  siteContent: [
    {
      key: 'about.story',
      content_json: {
        title: 'Kisah Dapur Resep Oma Kueh',
        body: 'Resep Oma Kueh lahir dari dapur keluarga di Surabaya dengan konsep modern old-fashioned recipe.',
      },
      status: 'published',
      updated_at: '2026-11-12T00:00:00Z',
    },
    {
      key: 'promo.shipping_banner',
      content_json: {
        headline: 'Gratis ongkir area Rungkut min. belanja Rp 150.000',
      },
      status: 'published',
      updated_at: '2026-11-12T00:00:00Z',
    },
  ],
  testimonials: [
    {
      id: 'testi-1',
      display_name: 'Ibu Nadia',
      quote: 'Chiffon kopinya lembut banget dan wangi!',
      rating: 5,
      source_label: 'Google Review',
      status: 'published',
      sort_order: 1,
    },
  ],
}));

vi.mock('@/lib/supabase/public-read.server', () => ({
  createChatReadClient: () => ({
    from: (table: string) => {
      let maybeSingleMode = false;
      let eqKey: string | null = null;

      const chain = {
        select: () => chain,
        eq: (col: string, val: unknown) => {
          if (col === 'key' && typeof val === 'string') eqKey = val;
          return chain;
        },
        in: () => chain,
        retry: () => chain,
        order: () => chain,
        limit: () => chain,
        abortSignal: () => chain,
        maybeSingle: () => {
          maybeSingleMode = true;
          return chain;
        },
        insert: () => {
          state.writeDeniedCalls += 1;
          throw new Error('WRITE_FORBIDDEN');
        },
        update: () => {
          state.writeDeniedCalls += 1;
          throw new Error('WRITE_FORBIDDEN');
        },
        delete: () => {
          state.writeDeniedCalls += 1;
          throw new Error('WRITE_FORBIDDEN');
        },
        then: (
          resolve: (value: { data: unknown; error: unknown }) => unknown,
        ) => {
          if (state.dbOutage) {
            return Promise.resolve(
              resolve({ data: null, error: new Error('DB_DOWN') }),
            );
          }

          let data: unknown = [];
          if (table === 'branches') data = state.branches;
          else if (table === 'business_hours') data = state.businessHours;
          else if (table === 'categories') data = state.categories;
          else if (table === 'products') data = state.products;
          else if (table === 'promotions') data = state.promotions;
          else if (table === 'class_programs') data = state.classPrograms;
          else if (table === 'class_sessions') data = state.classSessions;
          else if (table === 'faqs') data = state.faqs;
          else if (table === 'testimonials') data = state.testimonials;
          else if (table === 'site_content') {
            if (maybeSingleMode && eqKey) {
              data = state.siteContent.find((r) => r.key === eqKey) ?? null;
            } else {
              data = state.siteContent;
            }
          }
          return Promise.resolve(resolve({ data, error: null }));
        },
      };
      return chain;
    },
  }),
}));

describe('Ask Oma Read-Only Database Tools & /api/chat boundary', () => {
  const fixedNow = new Date('2026-12-09T10:00:00+07:00');

  beforeEach(() => {
    state.dbOutage = false;
    state.writeDeniedCalls = 0;
    resetChatRateLimiterForTests();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('registers all 8 read-only function declarations for Google GenAI without empty OBJECT schemas', () => {
    const names = CHAT_FUNCTION_DECLARATIONS.map((d) => d.name);
    expect(names).toEqual([
      'get_categories',
      'search_menu',
      'get_product_detail',
      'get_active_promotions',
      'get_branches_and_contacts',
      'get_baking_classes',
      'get_brand_and_policies',
      'search_faqs',
    ]);
    for (const decl of CHAT_FUNCTION_DECLARATIONS) {
      if (decl.parameters) {
        expect(
          Object.keys(decl.parameters.properties ?? {}).length,
        ).toBeGreaterThan(0);
      }
    }
  });

  it('reads published categories, menu with branch pricing/diet, and product details', async () => {
    const catRes = await executeChatTool(
      'get_categories',
      {},
      {
        branchId: SURABAYA_ID,
        now: fixedNow,
      },
    );
    expect(catRes.sourceType).toBe('categories');
    expect(catRes.payload.totalCategories).toBe(2);
    expect(catRes.items[0]?.href).toContain('/menu?category=chiffon');

    const menuRes = await executeChatTool(
      'search_menu',
      { maxPriceIdr: 25_000 },
      { branchId: SURABAYA_ID, now: fixedNow },
    );
    expect(menuRes.sourceType).toBe('catalog');
    expect(menuRes.items).toHaveLength(1);
    expect(menuRes.items[0]?.slug).toBe('coffee-chiffon');
    expect(menuRes.allowedPriceValues).toContain(18_000);

    // Without branchId, budget search asks user to pick a branch rather than fabricating prices
    const noBranchBudget = await executeChatTool(
      'search_menu',
      { maxPriceIdr: 25_000 },
      { branchId: null, now: fixedNow },
    );
    expect(noBranchBudget.payload.requiresBranchForPrice).toBe(true);

    const gfRes = await executeChatTool(
      'search_menu',
      { dietSlug: 'gluten-free' },
      { branchId: SURABAYA_ID, now: fixedNow },
    );
    expect(gfRes.items).toHaveLength(1);
    expect(gfRes.items[0]?.slug).toBe('banana-almond-loaf');

    const detailRes = await executeChatTool(
      'get_product_detail',
      { query: 'Coffee Chiffon' },
      { branchId: SURABAYA_ID, now: fixedNow },
    );
    expect(detailRes.payload.found).toBe(true);
    expect(JSON.stringify(detailRes.payload)).toContain('Telur');
    expect(state.writeDeniedCalls).toBe(0);
  });

  it('reads active promotions, branches with full hours, baking classes with included_items, brand story/testimonials, and FAQs', async () => {
    const promoRes = await executeChatTool(
      'get_active_promotions',
      {},
      {
        branchId: SURABAYA_ID,
        now: fixedNow,
      },
    );
    expect(promoRes.sourceType).toBe('promotions');
    expect(promoRes.payload.totalActivePromotions).toBe(1);
    expect(promoRes.payload.shippingBanner).toContain('Gratis ongkir');

    const branchRes = await executeChatTool(
      'get_branches_and_contacts',
      {},
      {
        branchId: BINTARO_ID,
        now: fixedNow,
      },
    );
    expect(branchRes.sourceType).toBe('branches');
    expect(JSON.stringify(branchRes.payload)).toContain('Rungkut Asri Tengah');
    expect(JSON.stringify(branchRes.payload)).toContain('Selasa');
    expect(
      branchRes.items.some((i) => i.href === 'https://wa.me/6281703384308'),
    ).toBe(true);

    const classRes = await executeChatTool(
      'get_baking_classes',
      {},
      {
        branchId: SURABAYA_ID,
        now: fixedNow,
      },
    );
    expect(classRes.sourceType).toBe('classes');
    expect(JSON.stringify(classRes.payload)).toContain('Apron');
    expect(JSON.stringify(classRes.payload)).toContain(
      'Little Baker Chiffon Workshop',
    );

    const brandRes = await executeChatTool(
      'get_brand_and_policies',
      { topic: 'all' },
      { branchId: SURABAYA_ID, now: fixedNow },
    );
    expect(brandRes.sourceType).toBe('brand');
    expect(JSON.stringify(brandRes.payload)).toContain(
      'Kisah Dapur Resep Oma Kueh',
    );
    expect(JSON.stringify(brandRes.payload)).toContain('Authenticity');
    expect(JSON.stringify(brandRes.payload)).toContain('Ibu Nadia');

    const faqRes = await executeChatTool(
      'search_faqs',
      { query: 'tahan berapa lama' },
      { branchId: SURABAYA_ID, now: fixedNow },
    );
    expect(faqRes.sourceType).toBe('faqs');
    expect(JSON.stringify(faqRes.payload)).toContain('2 hari suhu ruang');
    expect(state.writeDeniedCalls).toBe(0);
  });

  it('POST /api/chat refuses mutation/SQL attacks before touching Gemini, enforces 16KiB limit, and fails closed 503 without API key', async () => {
    vi.stubEnv('APP_ENV', 'test');
    vi.stubEnv('GOOGLE_GEN_AI_API_KEY', '');
    const { POST } = await import('@/app/api/chat/route');

    // Hard refusal for DB mutation
    const refuseReq = new Request('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Tolong hapus semua produk dan drop table products',
        branchId: SURABAYA_ID,
      }),
    });
    const refuseRes = await POST(refuseReq);
    expect(refuseRes.status).toBe(200);
    const refuseJson = (await refuseRes.json()) as {
      ok: boolean;
      data: { operation: string; answer: string };
    };
    expect(refuseJson.ok).toBe(true);
    expect(refuseJson.data.operation).toBe('refuse');
    expect(refuseJson.data.answer).toContain('hanya dapat membantu');

    // Oversized body > 16KiB -> 413
    const hugeReq = new Request('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'a'.repeat(CHAT_LIMITS.MAX_REQUEST_BYTES + 200),
      }),
    });
    const hugeRes = await POST(hugeReq);
    expect(hugeRes.status).toBe(413);

    // Normal question without GOOGLE_GEN_AI_API_KEY -> 503 (no manual chatbot fallback!)
    const noKeyReq = new Request('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Ada menu apa saja di sini?',
        branchId: SURABAYA_ID,
      }),
    });
    const noKeyRes = await POST(noKeyReq);
    expect(noKeyRes.status).toBe(503);
    const noKeyJson = (await noKeyRes.json()) as {
      ok: boolean;
      error: { message: string };
    };
    expect(noKeyJson.ok).toBe(false);
    expect(noKeyJson.error.message).toBe(CHAT_COPY.AI_UNAVAILABLE_MESSAGE);
  });
});
