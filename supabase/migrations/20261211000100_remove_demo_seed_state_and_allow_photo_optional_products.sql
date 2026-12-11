begin;

-- Remove legacy local-demo dataset marker table; database uses real catalog seed directly.
drop table if exists bakery_private.seed_state;

-- Allow published products without product_images so catalog items can launch
-- with brand placeholder media while photos are uploaded and approved via Admin.
-- Media security remains enforced whenever images are added (draft bucket private,
-- approved images must reside in product-images with non-empty alt_text).
create or replace function bakery_private.validate_integrity() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (
    with recursive ancestry as (
      select id, parent_id, array[id] as path, false as cycle from public.categories
      union all
      select a.id,c.parent_id,a.path || c.id,c.id = any(a.path)
      from ancestry a join public.categories c on c.id = a.parent_id where not a.cycle
    ) select 1 from ancestry where cycle
  ) then raise exception using errcode = '23514', message = 'category_cycle'; end if;
  if exists(select 1 from public.categories c join public.categories p on p.id = c.parent_id
    where c.status = 'published' and p.status <> 'published') then
    raise exception using errcode = '23514', message = 'category_parent_not_published'; end if;

  if exists(select 1 from public.product_variants v join public.products p on p.id = v.product_id
    where (p.product_type <> 'bundle' and (v.bundle_recipe is not null or v.bundle_units_total is not null or v.bundle_rules_verified))
      or (v.bundle_recipe = 'chiffon_mix' and v.bundle_units_total is distinct from 12)) then
    raise exception using errcode = '23514', message = 'variant_bundle_shape'; end if;
  if exists(select 1 from public.option_groups g join public.product_variants v on v.id = g.bundle_variant_id
    join public.products p on p.id = v.product_id where p.product_type <> 'bundle') then
    raise exception using errcode = '23514', message = 'option_parent_not_bundle'; end if;
  if exists(select 1 from public.product_variants v where
    greatest(v.base_price_idr,coalesce((select max(o.price_override_idr) from public.branch_variant_offers o where o.variant_id = v.id),0))
    + coalesce((select sum(prices.delta) from public.option_groups g cross join lateral (
      select coalesce(sum(top_choices.price_delta_idr),0) as delta from (
        select c.price_delta_idr from public.option_choices c where c.group_id = g.id and c.is_active
        order by c.price_delta_idr desc,c.id limit g.max_select
      ) top_choices
    ) prices where g.bundle_variant_id = v.id),0) > 1000000000) then
    raise exception using errcode = '23514', message = 'configured_unit_price_exceeds_cap'; end if;
  if exists(select 1 from public.bundle_fixed_components f
    join public.product_variants b on b.id = f.bundle_variant_id join public.products bp on bp.id = b.product_id
    join public.product_variants c on c.id = f.component_variant_id join public.products cp on cp.id = c.product_id
    where bp.product_type <> 'bundle' or cp.product_type = 'bundle' or bp.id = cp.id) or
    exists(select 1 from public.option_choices ch join public.option_groups g on g.id = ch.group_id
    join public.product_variants b on b.id = g.bundle_variant_id
    left join public.product_variants c on c.id = ch.component_variant_id left join public.products cp on cp.id = c.product_id
    where (b.bundle_recipe = 'chiffon_mix' and c.id is null) or cp.product_type = 'bundle' or b.product_id = c.product_id) then
    raise exception using errcode = '23514', message = 'invalid_bundle_component'; end if;

  -- Verified recipes and every active published bundle must satisfy the same complete recipe.
  if exists(select 1 from public.product_variants v join public.products p on p.id = v.product_id
    where p.product_type = 'bundle' and (v.bundle_rules_verified or (p.status = 'published' and v.status = 'active')) and (
      v.bundle_recipe is distinct from 'chiffon_mix' or v.bundle_units_total is distinct from 12 or not v.bundle_rules_verified
      or (select count(*) from public.bundle_fixed_components f where f.bundle_variant_id = v.id) <> 2
      or exists(select 1 from public.bundle_fixed_components f where f.bundle_variant_id = v.id and f.quantity <> 3)
      or (select count(distinct c.product_id) from public.bundle_fixed_components f
          join public.product_variants c on c.id = f.component_variant_id where f.bundle_variant_id = v.id) <> 2
      or (select count(*) from public.option_groups g where g.bundle_variant_id = v.id) <> 2
      or exists(select 1 from public.option_groups g where g.bundle_variant_id = v.id and
        (g.min_select <> 1 or g.max_select <> 1 or g.quantity_per_selection <> 3 or not g.is_required
         or not exists(select 1 from public.option_choices c where c.group_id = g.id and c.is_active)))
      or exists(select 1 from public.option_groups g join public.option_choices c on c.group_id = g.id and c.is_active
        join public.product_variants cv on cv.id = c.component_variant_id
        join public.bundle_fixed_components f on f.bundle_variant_id = g.bundle_variant_id
        join public.product_variants fv on fv.id = f.component_variant_id
        where g.bundle_variant_id = v.id and cv.product_id = fv.product_id)
      or not exists(select 1 from public.option_groups g1 join public.option_groups g2 on g2.bundle_variant_id = g1.bundle_variant_id and g2.id <> g1.id
        join public.option_choices c1 on c1.group_id = g1.id and c1.is_active
        join public.option_choices c2 on c2.group_id = g2.id and c2.is_active
        join public.product_variants v1 on v1.id = c1.component_variant_id
        join public.product_variants v2 on v2.id = c2.component_variant_id
        where g1.bundle_variant_id = v.id and v1.product_id <> v2.product_id)
    )) then raise exception using errcode = '23514', message = 'invalid_chiffon_recipe'; end if;

  if exists(select 1 from public.products p where p.status = 'published' and (
    p.needs_owner_review
    or not exists(select 1 from public.product_variants v where v.product_id = p.id and v.status = 'active')
    or (p.product_type = 'simple' and (select count(*) from public.product_variants v where v.product_id = p.id and v.status = 'active') <> 1)
    or not exists(select 1 from public.product_categories pc join public.categories c on c.id = pc.category_id
      where pc.product_id = p.id and c.status = 'published')
    or not exists(select 1 from public.product_variants v join public.branch_variant_offers o on o.variant_id = v.id
      join public.branches b on b.id = o.branch_id where v.product_id = p.id and v.status = 'active' and o.is_listed and b.is_active)
  )) then raise exception using errcode = '23514', message = 'product_not_publish_ready'; end if;

  -- Mapping 'pending' is private metadata, never a claim. Verified GF bundle claim
  -- additionally requires verified GF on every configured component (even if draft).
  if exists(
    with components as (
      select f.bundle_variant_id,f.component_variant_id from public.bundle_fixed_components f
      union
      select g.bundle_variant_id,c.component_variant_id from public.option_groups g
        join public.option_choices c on c.group_id = g.id where c.is_active
    ) select 1 from components x join public.variant_dietary_tags t on t.variant_id = x.bundle_variant_id
      join public.dietary_tags d on d.id = t.dietary_tag_id
      where d.slug = 'gluten-free' and t.verification_status = 'verified' and not exists(
        select 1 from public.variant_dietary_tags ct where ct.variant_id = x.component_variant_id
          and ct.dietary_tag_id = d.id and ct.verification_status = 'verified')
  ) then raise exception using errcode = '23514', message = 'bundle_component_gf_unverified'; end if;

  if exists(
    with components as (
      select f.bundle_variant_id,f.component_variant_id from public.bundle_fixed_components f
      union select g.bundle_variant_id,c.component_variant_id from public.option_groups g
        join public.option_choices c on c.group_id = g.id where c.is_active
    ) select 1 from components x join public.product_variants bv on bv.id = x.bundle_variant_id
      join public.products bp on bp.id = bv.product_id
      join public.product_variants cv on cv.id = x.component_variant_id join public.products cp on cp.id = cv.product_id
      where bp.status = 'published' and bv.status = 'active' and (
        cv.status <> 'active' or cp.status <> 'published' or exists(
          select 1 from public.branch_variant_offers bo join public.branches b on b.id = bo.branch_id
          where bo.variant_id = bv.id and bo.is_listed and b.is_active and not exists(
            select 1 from public.branch_variant_offers co where co.variant_id = cv.id and co.branch_id = bo.branch_id and co.is_listed))
      )
  ) then raise exception using errcode = '23514', message = 'bundle_component_not_offered'; end if;

  if exists(select 1 from public.promotions p where
    (p.scope <> 'category' and exists(select 1 from public.promotion_categories x where x.promotion_id = p.id)) or
    (p.scope <> 'product' and exists(select 1 from public.promotion_products x where x.promotion_id = p.id)) or
    (p.scope <> 'variant' and exists(select 1 from public.promotion_variants x where x.promotion_id = p.id)) or
    (p.status = 'published' and (
      (p.scope = 'category' and not exists(select 1 from public.promotion_categories x join public.categories c on c.id = x.category_id where x.promotion_id = p.id and c.status = 'published')) or
      (p.scope = 'product' and not exists(select 1 from public.promotion_products x join public.products c on c.id = x.product_id where x.promotion_id = p.id and c.status = 'published')) or
      (p.scope = 'variant' and not exists(select 1 from public.promotion_variants x join public.product_variants c on c.id = x.variant_id join public.products pr on pr.id = c.product_id where x.promotion_id = p.id and c.status = 'active' and pr.status = 'published'))
    ))) then raise exception using errcode = '23514', message = 'promotion_target_mismatch'; end if;
  if exists(select 1 from public.class_sessions s join public.class_programs p on p.id = s.program_id
    join public.branches b on b.id = s.branch_id where s.is_registration_open and (p.status <> 'published' or not b.is_active)) then
    raise exception using errcode = '23514', message = 'class_not_registration_ready'; end if;
  return null;
end;
$$;

create or replace function bakery_private.public_product(product_uuid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.products p where p.id = product_uuid and p.status = 'published'
    and not p.needs_owner_review
    and exists(select 1 from public.product_categories pc where pc.product_id = p.id and bakery_private.public_category(pc.category_id))
    and exists(select 1 from public.product_variants v join public.branch_variant_offers o on o.variant_id = v.id
      join public.branches b on b.id = o.branch_id where v.product_id = p.id and v.status = 'active' and o.is_listed and b.is_active));
$$;

revoke all on function bakery_private.validate_integrity() from public, anon, authenticated;
revoke all on function bakery_private.public_product(uuid) from public, anon, authenticated;
grant execute on function bakery_private.public_product(uuid) to anon, authenticated;

notify pgrst, 'reload schema';
commit;
