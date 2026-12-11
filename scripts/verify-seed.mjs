import assert from 'node:assert/strict';

import { getLocalHarness, sql } from './db/local-harness.mjs';

if (process.argv.length > 2)
  throw new Error(
    'Seed verification is LOCAL and read-only; no extra target flags.',
  );

const local = await getLocalHarness();
const state = JSON.parse(
  sql(`select jsonb_build_object(
  'branches',(select count(*) from public.branches),
  'contacts',(select count(*) from public.branches where (code='surabaya' and whatsapp_number='6281703384308' and address='Rungkut Asri Tengah V No. 22, Surabaya') or (code='bintaro' and whatsapp_number='6285119785194' and address is null)),
  'maps_hours',(select count(*)=0 from public.business_hours) and (select bool_and(maps_url is null) from public.branches),
  'categories_total',(select count(*) from public.categories),
  'categories_published',(select count(*) from public.categories where status='published'),
  'categories_draft',(select count(*) from public.categories where status='draft'),
  'products_total',(select count(*) from public.products),
  'products_published',(select count(*) from public.products where status='published' and not needs_owner_review),
  'products_draft',(select count(*) from public.products where status='draft'),
  'products_featured',(select count(*) from public.products where status='published' and is_featured),
  'variants_total',(select count(*) from public.product_variants),
  'variants_active',(select count(*) from public.product_variants where status='active'),
  'product_images',(select count(*) from public.product_images),
  'offers_total',(select count(*) from public.branch_variant_offers where is_listed and availability_status='available'),
  'coffee_prices',(select array_agg(base_price_idr order by base_price_idr) from public.product_variants where sku in ('ROK-CHF-COFFEE-SLICE','ROK-CHF-COFFEE-MINI','ROK-CHF-COFFEE-WHOLE')),
  'bundles',(select count(*) from public.product_variants where sku in ('ROK-MIX-REG','ROK-MIX-GF') and bundle_units_total=12 and bundle_rules_verified),
  'option_groups',(select count(*) from public.option_groups where min_select=1 and max_select=1 and quantity_per_selection=3),
  'option_choices',(select count(*) from public.option_choices where is_active),
  'fixed_slices',(select sum(quantity) from public.bundle_fixed_components),
  'gf_verified',(select count(*) from public.variant_dietary_tags t join public.dietary_tags d on d.id=t.dietary_tag_id where d.slug='gluten-free' and t.verification_status='verified'),
  'faqs_published',(select count(*) from public.faqs where status='published'),
  'testimonials_draft',(select count(*)=4 and bool_and(status='draft' and rating is null and consent_at is null and consent_reference is null) from public.testimonials),
  'promotions',(select count(*) from public.promotions),
  'classes',(select count(*) from public.class_programs),
  'profiles',(select count(*) from public.admin_profiles),
  'zero_demo',(select not exists(select 1 from public.products where slug like 'demo-%' or lower(name) like '%demo%') and not exists(select 1 from public.categories where slug like 'demo-%' or lower(name) like '%demo%')),
  'fk',(select count(*)=0 from pg_constraint where contype='f' and connamespace='public'::regnamespace and not convalidated)
);`),
);

const expected = {
  branches: 2,
  contacts: 2,
  maps_hours: true,
  categories_total: 15,
  categories_published: 14,
  categories_draft: 1,
  products_total: 107,
  products_published: 97,
  products_draft: 10,
  products_featured: 8,
  variants_total: 186,
  variants_active: 166,
  product_images: 0,
  offers_total: 332,
  coffee_prices: [15000, 70000, 140000],
  bundles: 2,
  option_groups: 4,
  option_choices: 14,
  fixed_slices: 12,
  gf_verified: 26,
  faqs_published: 4,
  testimonials_draft: true,
  promotions: 0,
  classes: 0,
  profiles: 0,
  zero_demo: true,
  fk: true,
};

assert.deepEqual(state, expected, 'LOCAL catalog seed counts/integrity drift');

async function read(table, select) {
  const response = await fetch(
    `${local.url}/rest/v1/${table}?select=${select}`,
    {
      headers: {
        apikey: local.anonKey,
        Authorization: `Bearer ${local.anonKey}`,
      },
      signal: AbortSignal.timeout(15000),
    },
  );
  assert.ok(response.status === 200, `anon public query failed for ${table}`);
  return response.json();
}

const publicCategories = await read('categories', 'id,slug');
assert.equal(
  publicCategories.length,
  14,
  'anon must read only 14 published categories (draft christmas-hampers hidden)',
);

const publicProducts = await read('products', 'id,name,slug');
assert.equal(
  publicProducts.length,
  97,
  'anon must read all 97 published products without requiring photos',
);
assert.ok(
  publicProducts.every(
    (p) =>
      !p.slug.startsWith('demo-') && !p.name.toLowerCase().includes('demo'),
  ),
  'public catalog must contain zero demo entries',
);

assert.equal(
  (await read('product_variants', 'id')).length,
  166,
  'anon must read all 166 active SKUs',
);
assert.equal(
  (await read('testimonials', 'id,quote')).length,
  0,
  'unconsented draft testimonials must stay hidden from anon',
);
assert.equal(
  (await read('faqs', 'id')).length,
  4,
  'anon must read all 4 published FAQs',
);

const before = sql('select count(*) from public.products;');
const denied = await fetch(`${local.url}/rest/v1/products`, {
  method: 'POST',
  headers: {
    apikey: local.anonKey,
    Authorization: `Bearer ${local.anonKey}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'Unauthorized probe',
    slug: 'unauthorized-probe',
    product_type: 'simple',
  }),
});
assert.ok(
  denied.status === 401 || denied.status === 403,
  'seed must not grant anon writes',
);
assert.equal(
  sql('select count(*) from public.products;'),
  before,
  'anonymous negative probe must not mutate catalog',
);

console.log(
  'PASS: Official Resep Oma Kueh catalog seed verified (97 published products, 166 active SKUs, 14 published series + 1 Christmas draft, 2 bundles, photo-optional public reads, zero demo rows, strict anon RLS).',
);
