-- Resep Oma Kueh — Official Catalog & Reference Seeder
-- Idempotent (ON CONFLICT DO NOTHING): re-running inserts missing rows only and never overwrites owner edits.
-- Product photos are intentionally omitted and will be uploaded & approved through the Admin panel.
begin;

-- ============================================================================
-- 1. BRANCHES (Surabaya & Bintaro)
-- ============================================================================
insert into public.branches (id, code, name, city, whatsapp_number, address, maps_url, sort_order) values
  ('a0000000-0000-4000-8000-000000000001', 'surabaya', 'Surabaya', 'Surabaya', '6281703384308', 'Rungkut Asri Tengah V No. 22, Surabaya', null, 0),
  ('a0000000-0000-4000-8000-000000000002', 'bintaro', 'Bintaro', 'Bintaro', '6285119785194', null, null, 1)
on conflict do nothing;

-- ============================================================================
-- 2. CATEGORIES (14 Active Series + 1 Seasonal Draft)
-- ============================================================================
insert into public.categories (id, name, slug, status, description, sort_order) values
  ('a0000000-0000-4000-8000-000000000101', 'Chiffon Series', 'chiffon-series', 'published', 'Chiffon cake klasik lembut dalam pilihan Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).', 0),
  ('a0000000-0000-4000-8000-000000000102', 'Gluten-Free Series', 'gluten-free-series', 'published', 'Pilihan Chiffon, kue tradisional, brownies, spikoe, dan muffin bebas gluten.', 1),
  ('a0000000-0000-4000-8000-000000000103', 'Chiffon Slice Mix', 'chiffon-slice-mix', 'published', 'Paket 12 potong Chiffon 4 rasa (3 potong per rasa, kemasan plastik per potong) — tersedia Regular dan Gluten Free.', 2),
  ('a0000000-0000-4000-8000-000000000104', 'ROK N ROLL Series', 'rok-n-roll-series', 'published', 'Bolu gulung spesial Resep Oma Kueh dalam pilihan Slice dan Whole.', 3),
  ('a0000000-0000-4000-8000-000000000105', 'Sekotak Chiffon', 'sekotak-chiffon', 'published', 'Dessert box chiffon lembut dengan lapisan krim spesial — nikmat disajikan dingin.', 4),
  ('a0000000-0000-4000-8000-000000000106', 'Pie & Canape', 'pie-canape', 'published', 'Mini Pie, Reguler 20 cm Pie, dan paket Canape isi 9 atau 18 pcs.', 5),
  ('a0000000-0000-4000-8000-000000000107', 'Roti Isi Series', 'roti-isi', 'published', 'Roti isi empuk dengan adonan dasar bebas telur dan bebas susu (egg-free & dairy-free).', 6),
  ('a0000000-0000-4000-8000-000000000108', 'Shokupan', 'shokupan', 'published', 'Roti tawar lembut bergaya Jepang berbahan dasar vegan (egg-free & dairy-free).', 7),
  ('a0000000-0000-4000-8000-000000000109', 'Bakpao', 'bakpao', 'published', 'Bakpao kukus lembut berbahan dasar vegan (egg-free & dairy-free) dengan aneka isian.', 8),
  ('a0000000-0000-4000-8000-000000000110', 'Bagel Series', 'bagel-series', 'published', 'Bagel panggang kenyal dengan adonan dasar bebas telur dan bebas susu.', 9),
  ('a0000000-0000-4000-8000-000000000111', 'Salt Bread Series', 'salt-bread', 'published', 'Salt bread gurih bertekstur renyah di luar dan lembut di dalam, berbahan dasar egg-free & dairy-free.', 10),
  ('a0000000-0000-4000-8000-000000000112', 'Rustic Bread & Donut', 'rustic-bread-donut', 'published', 'Vegan Rustic Whole Wheat Bun (bag of 6) dan Donat Butternut aneka topping.', 11),
  ('a0000000-0000-4000-8000-000000000113', 'Choco Mint Series', 'choco-mint-series', 'published', 'Kolaborasi spesial Resep Oma Kueh x Vicky Yuwono dengan perpaduan cokelat dan mint segar.', 12),
  ('a0000000-0000-4000-8000-000000000114', 'Others', 'others', 'published', 'Jajanan pasar, kue tradisional, gorengan gurih, soes, dan puding spesial Resep Oma Kueh.', 13),
  ('a0000000-0000-4000-8000-000000000115', 'Christmas Hampers', 'christmas-hampers', 'draft', 'Daftar harga musiman edisi Natal (disertai paper bag khusus Pie & Chiffon Mix, greeting card, dan cute bookmarks).', 14)
on conflict do nothing;

-- ============================================================================
-- 3. DIETARY TAGS & ALLERGENS TAXONOMY
-- ============================================================================
insert into public.dietary_tags (id, slug, name, description) values
  ('a0000000-0000-4000-8000-000000000901', 'gluten-free', 'Gluten-Free', 'Produk tanpa bahan tepung terigu/gluten sesuai daftar menu resmi Resep Oma Kueh.'),
  ('a0000000-0000-4000-8000-000000000902', 'vegan', 'Vegan', 'Produk berbasis nabati tanpa telur, produk susu, maupun olahan daging.'),
  ('a0000000-0000-4000-8000-000000000903', 'egg-free', 'Egg-Free', 'Adonan dan isian dibuat tanpa telur.'),
  ('a0000000-0000-4000-8000-000000000904', 'dairy-free', 'Dairy-Free', 'Dibuat tanpa susu, mentega, keju, maupun produk turunan susu lainnya.')
on conflict do nothing;

insert into public.allergens (id, slug, name) values
  ('a0000000-0000-4000-8000-000000000911', 'milk', 'Susu / Dairy'),
  ('a0000000-0000-4000-8000-000000000912', 'egg', 'Telur'),
  ('a0000000-0000-4000-8000-000000000913', 'wheat', 'Gandum / Gluten'),
  ('a0000000-0000-4000-8000-000000000914', 'peanut', 'Kacang Tanah'),
  ('a0000000-0000-4000-8000-000000000915', 'tree-nut', 'Kacang Pohon (Mete/Kenari)'),
  ('a0000000-0000-4000-8000-000000000916', 'soy', 'Kedelai')
on conflict do nothing;

-- ============================================================================
-- 4. PRODUCTS (97 Published Menu Items + 10 Seasonal Christmas Drafts)
-- ============================================================================
insert into public.products (
  id, name, slug, short_description, description, product_type, status,
  is_featured, is_best_seller, is_new, storage_instructions, ingredients_info,
  needs_owner_review, sort_order
) values
  -- Chiffon Series (15)
  ('a0000000-0000-4000-8000-000000001001', 'Blueberry Citroen Chiffon', 'blueberry-citroen-chiffon',
    'Chiffon lembut berpadu kesegaran citrus dan saus blueberry — Your New Favorite.',
    'Chiffon Series pilihan favorit baru dengan aroma jeruk segar dan topping blueberry. Tersedia ukuran Slice, Mini 14 cm, dan Whole 20 cm (Whole 20 cm dapat dipesan utuh atau pack per slice).',
    'variants', 'published', true, false, true,
    'Simpan di wadah tertutup pada suhu ruang atau kulkas sesuai anjuran admin.', null, false, 1),
  ('a0000000-0000-4000-8000-000000001002', 'Cheese Chiffon', 'cheese-chiffon',
    'Chiffon klasik dengan rasa keju gurih lembut. Juga tersedia varian Gluten Free.',
    'Chiffon Series klasik dengan cita rasa keju yang ringan dan lembut. Tersedia ukuran Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice). Untuk versi bebas gluten, lihat Gluten-Free Cheese Chiffon.',
    'variants', 'published', false, true, false,
    'Simpan di wadah tertutup; nikmati dalam 2-3 hari atau simpan di kulkas.', 'Mengandung susu/keju, telur, dan tepung terigu.', false, 2),
  ('a0000000-0000-4000-8000-000000001003', 'Choco Chiffon', 'choco-chiffon',
    'Chiffon cokelat klasik kaya rasa dan lembut. Juga tersedia varian Gluten Free.',
    'Chiffon Series rasa cokelat favorit keluarga. Tersedia ukuran Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice). Untuk versi bebas gluten, lihat Gluten-Free Choco Chiffon.',
    'variants', 'published', false, true, false,
    'Simpan di wadah tertutup; nikmati dalam 2-3 hari atau simpan di kulkas.', 'Mengandung telur dan tepung terigu.', false, 3),
  ('a0000000-0000-4000-8000-000000001004', 'Coffee Chiffon', 'coffee-chiffon',
    'Chiffon lembut beraroma kopi klasik (Blok Biru Chiffon Mix).',
    'Chiffon Series rasa kopi harum yang pas menemani waktu santai. Tersedia ukuran Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).',
    'variants', 'published', false, false, false, null, null, false, 4),
  ('a0000000-0000-4000-8000-000000001005', 'Taro Chiffon', 'taro-chiffon',
    'Chiffon lembut rasa talas manis ringan (Blok Biru Chiffon Mix).',
    'Chiffon Series rasa taro dengan tekstur empuk dan rasa manis seimbang. Tersedia ukuran Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).',
    'variants', 'published', false, false, false, null, null, false, 5),
  ('a0000000-0000-4000-8000-000000001006', 'Pandan Chiffon', 'pandan-chiffon',
    'Chiffon pandan harum klasik (Blok Biru). Juga tersedia varian Gluten Free.',
    'Chiffon Series rasa pandan klasik yang wangi dan empuk. Tersedia ukuran Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice). Untuk versi bebas gluten, lihat Gluten-Free Pandan Chiffon.',
    'variants', 'published', false, true, false, null, null, false, 6),
  ('a0000000-0000-4000-8000-000000001007', 'Vanilla Chiffon', 'vanilla-chiffon',
    'Chiffon vanila klasik lembut dan ringan (Blok Biru Chiffon Mix).',
    'Chiffon Series rasa vanila klasik yang lembut di setiap gigitan. Tersedia ukuran Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).',
    'variants', 'published', false, false, false, null, null, false, 7),
  ('a0000000-0000-4000-8000-000000001008', 'Vanilla Meses Chiffon', 'vanilla-meses-chiffon',
    'Chiffon vanila lembut dengan taburan meses cokelat (Blok Merah Chiffon Mix).',
    'Chiffon Series rasa vanila berpadu meses cokelat klasik. Tersedia ukuran Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).',
    'variants', 'published', false, false, false, null, null, false, 8),
  ('a0000000-0000-4000-8000-000000001009', 'Caramel Macchiato Chiffon', 'caramel-macchiato-chiffon',
    'Chiffon kopi lembut dengan sentuhan karamel manis (Blok Merah Chiffon Mix).',
    'Chiffon Series dengan perpaduan rasa kopi dan karamel yang harum. Tersedia ukuran Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).',
    'variants', 'published', false, false, false, null, null, false, 9),
  ('a0000000-0000-4000-8000-000000001010', 'Orange Chiffon', 'orange-chiffon',
    'Chiffon jeruk segar beraroma citrus alami (Blok Merah Chiffon Mix).',
    'Chiffon Series rasa jeruk yang segar dan ringan. Tersedia ukuran Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).',
    'variants', 'published', false, false, false, null, null, false, 10),
  ('a0000000-0000-4000-8000-000000001011', 'Earl Grey Chiffon', 'earl-grey-chiffon',
    'Chiffon harum teh Earl Grey bergamot elegan (Blok Merah Chiffon Mix).',
    'Chiffon Series dengan infusi teh Earl Grey yang wangi dan lembut. Tersedia ukuran Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).',
    'variants', 'published', false, false, false, null, null, false, 11),
  ('a0000000-0000-4000-8000-000000001012', 'Beef & Cheese Chiffon', 'beef-and-cheese-chiffon',
    'Chiffon gurih berpadu daging sapi dan keju (Blok Merah Chiffon Mix).',
    'Chiffon Series varian gurih dengan potongan daging sapi olahan dan keju. Tersedia ukuran Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).',
    'variants', 'published', false, false, false, null, 'Mengandung olahan daging sapi dan keju (dairy).', false, 12),
  ('a0000000-0000-4000-8000-000000001013', 'Matcha Chiffon', 'matcha-chiffon',
    'Chiffon teh hijau matcha autentik dengan rasa seimbang (Blok Merah Chiffon Mix).',
    'Chiffon Series rasa matcha yang lembut dan tidak terlalu manis. Tersedia ukuran Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).',
    'variants', 'published', false, false, false, null, null, false, 13),
  ('a0000000-0000-4000-8000-000000001014', 'Roseberry Chiffon', 'roseberry-chiffon',
    'Chiffon bernuansa floral mawar dan manis asam beri (Blok Merah Chiffon Mix).',
    'Chiffon Series rasa roseberry yang harum dan menyegarkan. Tersedia ukuran Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).',
    'variants', 'published', false, false, false, null, null, false, 14),
  ('a0000000-0000-4000-8000-000000001015', 'Mocca Nougat Cashew Chiffon', 'mocca-nougat-cashew-chiffon',
    'Chiffon moka lembut berpadu nougat dan kacang mete renyah (Blok Merah Chiffon Mix).',
    'Chiffon Series klasik dengan cita rasa moka, nougat, dan kacang mete. Tersedia ukuran Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).',
    'variants', 'published', false, false, false, null, 'Mengandung kacang mete (tree-nut).', false, 15),

  -- Gluten-Free Series (11)
  ('a0000000-0000-4000-8000-000000001016', 'Gluten-Free Pandan Chiffon', 'gluten-free-pandan-chiffon',
    'Chiffon Pandan bebas gluten, Dairy Free, dan Santan Free.',
    'Varian bebas gluten dari Chiffon Pandan yang lembut. Bebas susu (Dairy Free) dan bebas santan (Santan Free). Tersedia Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).',
    'variants', 'published', true, true, false, null, 'Gluten-Free, Dairy-Free, Santan-Free.', false, 16),
  ('a0000000-0000-4000-8000-000000001017', 'Gluten-Free Choco Chiffon', 'gluten-free-choco-chiffon',
    'Chiffon Choco bebas gluten, Dairy Free, dan Santan Free.',
    'Varian bebas gluten dari Chiffon Choco yang lembut. Bebas susu (Dairy Free) dan bebas santan (Santan Free). Tersedia Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).',
    'variants', 'published', false, false, false, null, 'Gluten-Free, Dairy-Free, Santan-Free.', false, 17),
  ('a0000000-0000-4000-8000-000000001018', 'Gluten-Free Cheese Chiffon', 'gluten-free-cheese-chiffon',
    'Chiffon Cheese bebas gluten dan Santan Free.',
    'Varian bebas gluten dari Chiffon Cheese yang gurih lembut. Bebas santan (Santan Free); mengandung keju (dairy). Tersedia Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).',
    'variants', 'published', false, false, false, null, 'Gluten-Free, Santan-Free. Mengandung keju (dairy).', false, 18),
  ('a0000000-0000-4000-8000-000000001019', 'Gluten-Free Multigrain Chiffon', 'gluten-free-multigrain-chiffon',
    'Chiffon Multigrain bebas gluten, Dairy Free, dan Santan Free.',
    'Chiffon bebas gluten dengan paduan biji-bijian multigrain. Bebas susu (Dairy Free) dan bebas santan (Santan Free). Tersedia Slice, Mini 14 cm, dan Whole 20 cm (utuh atau pack per slice).',
    'variants', 'published', false, false, false, null, 'Gluten-Free, Dairy-Free, Santan-Free.', false, 19),
  ('a0000000-0000-4000-8000-000000001020', 'Putu Ayu', 'putu-ayu',
    'Kue tradisional Putu Ayu lembut — Gluten Free & Dairy Free.',
    'Putu Ayu klasik versi bebas gluten dan bebas susu (Gluten-Free & Dairy-Free).',
    'simple', 'published', false, false, false, null, 'Gluten-Free, Dairy-Free.', false, 20),
  ('a0000000-0000-4000-8000-000000001021', 'Brownies Kukus', 'brownies-kukus',
    'Brownies kukus cokelat moist — Gluten Free & Santan Free.',
    'Brownies kukus lembut bebas gluten dan bebas santan (Gluten-Free & Santan-Free).',
    'simple', 'published', false, false, false, null, 'Gluten-Free, Santan-Free.', false, 21),
  ('a0000000-0000-4000-8000-000000001022', 'Spikoe', 'spikoe',
    'Spikoe klasik lembut pilihan Kenari, Cheese, atau Prune — Gluten Free & Santan Free.',
    'Kue Spikoe khas Surabaya versi bebas gluten dan bebas santan dengan tiga pilihan topping: Kenari, Cheese, dan Prune.',
    'variants', 'published', false, false, false, null, 'Gluten-Free, Santan-Free. Varian Cheese mengandung dairy; varian Kenari mengandung kacang kenari.', false, 22),
  ('a0000000-0000-4000-8000-000000001023', 'Kue Thok (Isi 2)', 'kue-thok-isi-2',
    'Kue Thok tradisional isi 2 pcs — Gluten Free & Dairy Free.',
    'Kue tradisional Kue Thok kenyal dengan isian manis klasik, isi 2 pcs per pack. Bebas gluten dan bebas susu (GFDF).',
    'simple', 'published', false, false, false, null, 'Gluten-Free, Dairy-Free.', false, 23),
  ('a0000000-0000-4000-8000-000000001024', 'Bugis / Putri Mandi (Isi 2)', 'bugis-putri-mandi-isi-2',
    'Kue Bugis / Putri Mandi isi 2 pcs — Gluten Free & Dairy Free.',
    'Kue tradisional Bugis / Putri Mandi isi 2 pcs per pack. Bebas gluten dan bebas susu (GFDF).',
    'simple', 'published', false, false, false, null, 'Gluten-Free, Dairy-Free.', false, 24),
  ('a0000000-0000-4000-8000-000000001025', 'Muffin', 'muffin',
    'Muffin bebas gluten dengan pilihan Choco Crumble, Strawberry Crumble, Blueberry Crumble, atau Cheese.',
    'Muffin panggang bebas gluten (Gluten-Free Series) dengan empat pilihan rasa favorit.',
    'variants', 'published', false, false, false, null, 'Gluten-Free. Varian Cheese mengandung dairy.', false, 25),
  ('a0000000-0000-4000-8000-000000001026', 'Onde-Onde (Isi 2)', 'onde-onde-isi-2',
    'Onde-onde wijen tradisional isi 2 pcs — Gluten Free & Dairy Free.',
    'Onde-onde renyah di luar dan lembut di dalam, isi 2 pcs per pack. Bebas gluten dan bebas susu (GFDF).',
    'simple', 'published', false, false, false, null, 'Gluten-Free, Dairy-Free.', false, 26),

  -- Chiffon Slice Mix Bundle (1)
  ('a0000000-0000-4000-8000-000000001027', 'Chiffon Slice Mix (4 Rasa)', 'chiffon-slice-mix',
    'Paket 12 slice (3 slice per rasa, pack plastik per slice) — Regular 180K & Gluten Free 190K.',
    'Paket Chiffon Mix berisi 12 potong dari 4 varian rasa (3 potong per rasa, dikemas plastik per potong). Terdiri dari 2 rasa tetap (Cheese & Choco) serta 2 rasa pilihan (Blok Biru dan Blok Merah untuk Regular, atau Pandan & Multigrain untuk Gluten Free).',
    'bundle', 'published', true, true, false,
    'Simpan di wadah tertutup; kemasan plastik per slice memudahkan penyajian.', null, false, 27),

  -- ROK N ROLL Series (6)
  ('a0000000-0000-4000-8000-000000001028', 'Matcha Berry ROK N ROLL', 'matcha-berry-rok-n-roll',
    'Bolu gulung Matcha lembut dengan isian krim dan beri segar (Slice & Whole).',
    'ROK N ROLL Series varian Matcha Berry dengan keseimbangan rasa matcha dan manis segar beri. Tersedia pilihan Slice dan Whole.',
    'variants', 'published', true, false, false, 'Simpan di dalam kulkas agar krim tetap segar.', null, false, 28),
  ('a0000000-0000-4000-8000-000000001029', 'Valencia Velvet ROK N ROLL', 'valencia-velvet-rok-n-roll',
    'Bolu gulung lembut dengan sentuhan jeruk Valencia dan krim velvet (Slice & Whole).',
    'ROK N ROLL Series varian Valencia Velvet yang harum dan segar. Tersedia pilihan Slice dan Whole.',
    'variants', 'published', false, false, false, 'Simpan di dalam kulkas agar krim tetap segar.', null, false, 29),
  ('a0000000-0000-4000-8000-000000001030', 'Choco Devil ROK N ROLL', 'choco-devil-rok-n-roll',
    'Bolu gulung cokelat pekat untuk pencinta cokelat sejati (Slice & Whole).',
    'ROK N ROLL Series varian Choco Devil dengan rasa cokelat intens dan lembut. Tersedia pilihan Slice dan Whole.',
    'variants', 'published', false, false, false, 'Simpan di dalam kulkas agar krim tetap segar.', null, false, 30),
  ('a0000000-0000-4000-8000-000000001031', 'Choco Berry ROK N ROLL', 'choco-berry-rok-n-roll',
    'Bolu gulung cokelat berpadu krim beri segar (Slice & Whole).',
    'ROK N ROLL Series varian Choco Berry yang memadukan cokelat lembut dengan kesegaran beri. Tersedia pilihan Slice dan Whole.',
    'variants', 'published', false, false, false, 'Simpan di dalam kulkas agar krim tetap segar.', null, false, 31),
  ('a0000000-0000-4000-8000-000000001032', 'Ispahan ROK N ROLL', 'ispahan-rok-n-roll',
    'Bolu gulung bergaya Ispahan dengan aroma mawar, leci, dan raspberi (Slice & Whole).',
    'ROK N ROLL Series varian Ispahan yang lembut dan aromatik. Tersedia pilihan Slice dan Whole.',
    'variants', 'published', false, false, false, 'Simpan di dalam kulkas agar krim tetap segar.', null, false, 32),
  ('a0000000-0000-4000-8000-000000001033', 'Nastar ROK N ROLL', 'nastar-rok-n-roll',
    'Bolu gulung rasa klasik nastar dengan selai nanas harum (Slice & Whole).',
    'ROK N ROLL Series varian Nastar yang menghadirkan nostalgia kue nastar dalam bolu gulung lembut. Tersedia pilihan Slice dan Whole.',
    'variants', 'published', false, false, false, 'Simpan di dalam kulkas agar krim tetap segar.', null, false, 33),

  -- Sekotak Chiffon Dessert Box (8)
  ('a0000000-0000-4000-8000-000000001034', 'Sekotak Chiffon Strawberry Shortcake', 'sekotak-chiffon-strawberry-shortcake',
    'Dessert box chiffon lembut dengan krim dan stroberi segar.',
    'Sekotak Chiffon Dessert Box rasa Strawberry Shortcake. Nikmat disajikan dingin.',
    'simple', 'published', false, false, false, 'Keep it cold — simpan di dalam kulkas.', null, false, 34),
  ('a0000000-0000-4000-8000-000000001035', 'Sekotak Chiffon Triple Choco', 'sekotak-chiffon-triple-choco',
    'Dessert box chiffon cokelat berlapis krim dan ganache cokelat.',
    'Sekotak Chiffon Dessert Box rasa Triple Choco untuk pencinta cokelat. Nikmat disajikan dingin.',
    'simple', 'published', false, false, false, 'Keep it cold — simpan di dalam kulkas.', null, false, 35),
  ('a0000000-0000-4000-8000-000000001036', 'Sekotak Chiffon Tiramisu', 'sekotak-chiffon-tiramisu',
    'Dessert box chiffon dengan sentuhan kopi dan krim tiramisu.',
    'Sekotak Chiffon Dessert Box rasa Tiramisu yang lembut dan aromatik. Nikmat disajikan dingin.',
    'simple', 'published', false, false, false, 'Keep it cold — simpan di dalam kulkas.', null, false, 36),
  ('a0000000-0000-4000-8000-000000001037', 'Sekotak Chiffon Black Forest', 'sekotak-chiffon-black-forest',
    'Dessert box chiffon cokelat klasik Black Forest dengan lapisan krim.',
    'Sekotak Chiffon Dessert Box rasa Black Forest yang kaya rasa. Nikmat disajikan dingin.',
    'simple', 'published', true, true, false, 'Keep it cold — simpan di dalam kulkas.', null, false, 37),
  ('a0000000-0000-4000-8000-000000001038', 'Sekotak Chiffon Mocca Nougat', 'sekotak-chiffon-mocca-nougat',
    'Dessert box chiffon moka klasik dengan taburan nougat renyah.',
    'Sekotak Chiffon Dessert Box rasa Mocca Nougat. Nikmat disajikan dingin.',
    'simple', 'published', false, false, false, 'Keep it cold — simpan di dalam kulkas.', null, false, 38),
  ('a0000000-0000-4000-8000-000000001039', 'Sekotak Chiffon Apple Crumble', 'sekotak-chiffon-apple-crumble',
    'Dessert box chiffon dengan isian apel manis dan crumble renyah.',
    'Sekotak Chiffon Dessert Box rasa Apple Crumble. Nikmat disajikan dingin.',
    'simple', 'published', false, false, false, 'Keep it cold — simpan di dalam kulkas.', null, false, 39),
  ('a0000000-0000-4000-8000-000000001040', 'Sekotak Chiffon Matcha Mizu', 'sekotak-chiffon-matcha-mizu',
    'Dessert box chiffon matcha spesial dengan tekstur lembut menyegarkan.',
    'Sekotak Chiffon Dessert Box rasa Matcha Mizu. Nikmat disajikan dingin.',
    'simple', 'published', false, false, false, 'Keep it cold — simpan di dalam kulkas.', null, false, 40),
  ('a0000000-0000-4000-8000-000000001041', 'Sekotak Chiffon Choco Orange', 'sekotak-chiffon-choco-orange',
    'Dessert box chiffon cokelat berpadu kesegaran rasa jeruk.',
    'Sekotak Chiffon Dessert Box rasa Choco Orange. Nikmat disajikan dingin.',
    'simple', 'published', false, false, false, 'Keep it cold — simpan di dalam kulkas.', null, false, 41),

  -- Pie & Canape (8 multi-variant & simple products)
  ('a0000000-0000-4000-8000-000000001042', 'Pie Susu', 'pie-susu',
    'Pie Susu kulit renyah dan vla lembut — tersedia Mini (Original, Coffee, Pandan, Choco) & Reguler 20 cm.',
    'Pie Susu klasik Resep Oma Kueh dengan kulit pie renyah dan isian lembut yang manisnya pas. Pilih ukuran Mini (4 pilihan rasa) atau Reguler 20 cm.',
    'variants', 'published', false, true, false, null, null, false, 42),
  ('a0000000-0000-4000-8000-000000001043', 'Apple Pie', 'apple-pie',
    'Apple Pie kulit renyah dengan isian apel rempah hangat — tersedia Mini & Reguler 20 cm.',
    'Apple Pie klasik dengan potongan apel manis harum dan kulit pie renyah. Tersedia ukuran Mini dan Reguler 20 cm.',
    'variants', 'published', true, true, false, null, null, false, 43),
  ('a0000000-0000-4000-8000-000000001044', 'Quiche Mushroom', 'quiche-mushroom',
    'Quiche gurih berisian jamur lembut — tersedia Mini & Reguler 20 cm.',
    'Quiche Mushroom gurih panggang dengan kulit pie renyah dan isian jamur lembut. Tersedia ukuran Mini dan Reguler 20 cm.',
    'variants', 'published', false, false, false, null, null, false, 44),
  ('a0000000-0000-4000-8000-000000001045', 'Mini Fruit Pie', 'mini-fruit-pie',
    'Mini pie renyah dengan vla lembut dan topping buah segar.',
    'Mini Fruit Pie dengan kulit renyah, vla manis seimbang, dan potongan buah segar pilihan.',
    'simple', 'published', false, true, false, 'Simpan di dalam kulkas agar buah dan vla tetap segar.', null, false, 45),
  ('a0000000-0000-4000-8000-000000001046', 'Mini Pie Cheese Berry', 'mini-pie-cheese-berry',
    'Mini pie keju lembut dengan sentuhan saus beri segar.',
    'Mini Pie Series varian Cheese Berry dengan kulit renyah dan lapisan krim keju berpadu beri.',
    'simple', 'published', false, false, false, 'Simpan di dalam kulkas.', 'Mengandung keju (dairy).', false, 46),
  ('a0000000-0000-4000-8000-000000001047', 'Mini Pie Cheese Matcha', 'mini-pie-cheese-matcha',
    'Mini pie keju lembut dengan rasa teh hijau matcha.',
    'Mini Pie Series varian Cheese Matcha dengan kulit renyah dan lapisan keju matcha.',
    'simple', 'published', false, false, false, 'Simpan di dalam kulkas.', 'Mengandung keju (dairy).', false, 47),
  ('a0000000-0000-4000-8000-000000001048', 'Mini Pie Cheese Ori', 'mini-pie-cheese-ori',
    'Mini pie keju klasik lembut dengan kulit pie renyah.',
    'Mini Pie Series varian Cheese Original dengan kulit renyah dan lapisan keju creamy.',
    'simple', 'published', false, false, false, 'Simpan di dalam kulkas.', 'Mengandung keju (dairy).', false, 48),
  ('a0000000-0000-4000-8000-000000001049', 'Canape Mini Pie', 'canape-mini-pie',
    'Paket Canape Mini Pie untuk acara & hampers — pilihan isi 9 pcs dan isi 18 pcs.',
    'CANAPE Series berisi pilihan Mini Pie dalam kemasan kotak rapi, cocok untuk suguhan acara maupun bingkisan. Tersedia isi 9 pcs dan isi 18 pcs.',
    'variants', 'published', false, false, false, null, null, false, 49),

  -- Roti Isi Series (13) — All bread base is Egg-free and Dairy-free
  ('a0000000-0000-4000-8000-000000001050', 'Roti Isi Cheese', 'roti-isi-cheese',
    'Roti empuk adonan egg-free dengan isian keju gurih (mengandung dairy).',
    'Roti Isi Series dengan adonan dasar bebas telur & bebas susu serta isian keju (mengandung dairy).',
    'simple', 'published', false, false, false, null, 'Adonan roti egg-free & dairy-free. Isian mengandung dairy (keju).', false, 50),
  ('a0000000-0000-4000-8000-000000001051', 'Roti Isi Choco', 'roti-isi-choco',
    'Roti empuk dengan isian cokelat — Egg-Free & Dairy-Free.',
    'Roti Isi Series dengan adonan dasar bebas telur & bebas susu serta isian cokelat.',
    'simple', 'published', false, false, false, null, 'Egg-Free & Dairy-Free.', false, 51),
  ('a0000000-0000-4000-8000-000000001052', 'Roti Isi Strawberry', 'roti-isi-strawberry',
    'Roti empuk dengan selai stroberi — Egg-Free & Dairy-Free.',
    'Roti Isi Series dengan adonan dasar bebas telur & bebas susu serta isian stroberi.',
    'simple', 'published', false, false, false, null, 'Egg-Free & Dairy-Free.', false, 52),
  ('a0000000-0000-4000-8000-000000001053', 'Roti Isi Ubee', 'roti-isi-ubee',
    'Roti empuk dengan isian ubi lembut — Egg-Free & Dairy-Free.',
    'Roti Isi Series dengan adonan dasar bebas telur & bebas susu serta isian ubee.',
    'simple', 'published', false, false, false, null, 'Egg-Free & Dairy-Free.', false, 53),
  ('a0000000-0000-4000-8000-000000001054', 'Roti Isi Kacang Merah', 'roti-isi-kacang-merah',
    'Roti empuk dengan pasta kacang merah klasik — Egg-Free & Dairy-Free.',
    'Roti Isi Series dengan adonan dasar bebas telur & bebas susu serta isian kacang merah lembut.',
    'simple', 'published', false, false, false, null, 'Egg-Free & Dairy-Free.', false, 54),
  ('a0000000-0000-4000-8000-000000001055', 'Roti Isi Mix Cheese Choco', 'roti-isi-mix-cheese-choco',
    'Roti empuk adonan egg-free dengan isian keju dan cokelat (mengandung dairy).',
    'Roti Isi Series perpaduan isian keju dan cokelat. Adonan dasar egg-free & dairy-free; isian mengandung dairy.',
    'simple', 'published', false, false, false, null, 'Adonan roti egg-free & dairy-free. Isian mengandung dairy (keju).', false, 55),
  ('a0000000-0000-4000-8000-000000001056', 'Roti Isi Smeer Keju', 'roti-isi-smeer-keju',
    'Roti smeer lembut dengan taburan keju parut (mengandung dairy).',
    'Roti Isi Series dengan olesan smeer dan keju. Adonan dasar egg-free & dairy-free; topping mengandung dairy.',
    'simple', 'published', false, false, false, null, 'Adonan roti egg-free & dairy-free. Isian/topping mengandung dairy (keju).', false, 56),
  ('a0000000-0000-4000-8000-000000001057', 'Roti Isi Smeer Meses', 'roti-isi-smeer-meses',
    'Roti smeer klasik dengan taburan meses cokelat — Egg-Free & Dairy-Free.',
    'Roti Isi Series dengan olesan smeer dan taburan meses klasik. Berbahan dasar egg-free & dairy-free.',
    'simple', 'published', false, false, false, null, 'Egg-Free & Dairy-Free.', false, 57),
  ('a0000000-0000-4000-8000-000000001058', 'Roti Isi Smeer Mocca Nougat Cashew', 'roti-isi-smeer-mocca-nougat-cashew',
    'Roti smeer moka klasik dengan nougat kacang mete — Egg-Free & Dairy-Free.',
    'Roti Isi Series dengan smeer moka dan taburan nougat kacang mete renyah. Berbahan dasar egg-free & dairy-free.',
    'simple', 'published', false, false, false, null, 'Egg-Free & Dairy-Free. Mengandung kacang mete (tree-nut).', false, 58),
  ('a0000000-0000-4000-8000-000000001059', 'Roti Isi Smeer Oreo', 'roti-isi-smeer-oreo',
    'Roti smeer lembut dengan remahan Oreo — Egg-Free & Dairy-Free.',
    'Roti Isi Series dengan smeer dan taburan Oreo. Berbahan dasar egg-free & dairy-free.',
    'simple', 'published', false, false, false, null, 'Egg-Free & Dairy-Free.', false, 59),
  ('a0000000-0000-4000-8000-000000001060', 'Coffee Bun', 'coffee-bun',
    'Roti kopi harum dengan lapisan luar renyah — Egg-Free & Dairy-Free.',
    'Coffee Bun lembut dengan aroma kopi khas. Berbahan dasar egg-free & dairy-free.',
    'simple', 'published', false, false, false, null, 'Egg-Free & Dairy-Free.', false, 60),
  ('a0000000-0000-4000-8000-000000001061', 'Roti Isi Ayam Kecap', 'roti-isi-ayam-kecap',
    'Roti empuk adonan egg-free & dairy-free dengan isian ayam kecap gurih.',
    'Roti Isi Series dengan isian daging ayam kecap gurih manis. Adonan dasar egg-free & dairy-free; mengandung olahan daging.',
    'simple', 'published', false, false, false, null, 'Adonan roti egg-free & dairy-free. Isian mengandung olahan daging ayam.', false, 61),
  ('a0000000-0000-4000-8000-000000001062', 'Roti Isi Abon', 'roti-isi-abon',
    'Roti empuk adonan egg-free & dairy-free dengan topping abon gurih.',
    'Roti Isi Series dengan abon gurih melimpah. Adonan dasar egg-free & dairy-free; mengandung olahan daging.',
    'simple', 'published', false, false, false, null, 'Adonan roti egg-free & dairy-free. Topping mengandung olahan daging (abon).', false, 62),

  -- Shokupan (6) — Vegan base
  ('a0000000-0000-4000-8000-000000001063', 'Shokupan Basic (Plain)', 'shokupan-basic-plain',
    'Roti tawar Shokupan lembut bergaya Jepang — Vegan, Egg-Free & Dairy-Free.',
    'Shokupan Basic polos dengan serat lembut dan empuk, nikmat dimakan polosan maupun dipanggang. Berbahan dasar vegan (egg-free & dairy-free).',
    'simple', 'published', true, true, false, null, 'Vegan, Egg-Free & Dairy-Free.', false, 63),
  ('a0000000-0000-4000-8000-000000001064', 'Shokupan Butternut', 'shokupan-butternut',
    'Shokupan labu butternut lembut — pilihan Polos (Vegan) atau Cheese (mengandung dairy).',
    'Shokupan Butternut dengan warna alami dan tekstur empuk. Pilih varian Polos (Vegan, Egg-Free & Dairy-Free) atau varian Cheese (mengandung dairy).',
    'variants', 'published', false, false, false, null, 'Varian Polos: Vegan, Egg-Free & Dairy-Free. Varian Cheese: adonan egg-free, isian mengandung dairy (keju).', false, 64),
  ('a0000000-0000-4000-8000-000000001065', 'Shokupan Multi-grain', 'shokupan-multi-grain',
    'Shokupan lembut dengan paduan biji-bijian multigrain — Vegan, Egg-Free & Dairy-Free.',
    'Shokupan Multi-grain yang kaya serat dan harum biji-bijian. Berbahan dasar vegan (egg-free & dairy-free).',
    'simple', 'published', false, false, false, null, 'Vegan, Egg-Free & Dairy-Free.', false, 65),
  ('a0000000-0000-4000-8000-000000001066', 'Shokupan Choco', 'shokupan-choco',
    'Shokupan lembut dengan isian cokelat — Vegan, Egg-Free & Dairy-Free.',
    'Shokupan Choco lembut dengan sentuhan cokelat manis seimbang. Berbahan dasar vegan (egg-free & dairy-free).',
    'simple', 'published', false, false, false, null, 'Vegan, Egg-Free & Dairy-Free.', false, 66),
  ('a0000000-0000-4000-8000-000000001067', 'Shokupan Ubee Ungu', 'shokupan-ubee-ungu',
    'Shokupan ubi ungu alami yang empuk — Vegan, Egg-Free & Dairy-Free.',
    'Shokupan Ubee Ungu dengan rasa manis alami dari ubi ungu. Berbahan dasar vegan (egg-free & dairy-free).',
    'simple', 'published', false, false, false, null, 'Vegan, Egg-Free & Dairy-Free.', false, 67),
  ('a0000000-0000-4000-8000-000000001068', 'Shokupan Ubee Cilembu', 'shokupan-ubee-cilembu',
    'Shokupan ubi cilembu madu lembut — pilihan Polos atau Cinnamon (Vegan).',
    'Shokupan Ubee Cilembu lembut dengan pilihan Polos atau Cinnamon. Berbahan dasar vegan (egg-free & dairy-free).',
    'variants', 'published', false, false, false, null, 'Vegan, Egg-Free & Dairy-Free.', false, 68),

  -- Bakpao (6) — Vegan base
  ('a0000000-0000-4000-8000-000000001069', 'Bakpao Ayam Kecap', 'bakpao-ayam-kecap',
    'Bakpao kukus lembut adonan egg-free & dairy-free dengan isian ayam kecap.',
    'Bakpao kukus empuk dengan isian daging ayam kecap gurih. Adonan dasar egg-free & dairy-free; isian mengandung olahan daging.',
    'simple', 'published', false, false, false, null, 'Adonan bakpao egg-free & dairy-free. Isian mengandung olahan daging ayam.', false, 69),
  ('a0000000-0000-4000-8000-000000001070', 'Bakpao Kacang Merah', 'bakpao-kacang-merah',
    'Bakpao kukus lembut isi pasta kacang merah — Vegan, Egg-Free & Dairy-Free.',
    'Bakpao kukus empuk dengan isian kacang merah klasik. Berbahan dasar vegan (egg-free & dairy-free).',
    'simple', 'published', false, false, false, null, 'Vegan, Egg-Free & Dairy-Free.', false, 70),
  ('a0000000-0000-4000-8000-000000001071', 'Bakpao Kacang Hijau', 'bakpao-kacang-hijau',
    'Bakpao kukus lembut isi kacang hijau halus — Vegan, Egg-Free & Dairy-Free.',
    'Bakpao kukus empuk dengan isian pasta kacang hijau manis lembut. Berbahan dasar vegan (egg-free & dairy-free).',
    'simple', 'published', false, false, false, null, 'Vegan, Egg-Free & Dairy-Free.', false, 71),
  ('a0000000-0000-4000-8000-000000001072', 'Bakpao Kacang Mente', 'bakpao-kacang-mente',
    'Bakpao kukus lembut isi kacang mente gurih manis — Vegan, Egg-Free & Dairy-Free.',
    'Bakpao kukus empuk dengan isian kacang mente. Berbahan dasar vegan (egg-free & dairy-free).',
    'simple', 'published', false, false, false, null, 'Vegan, Egg-Free & Dairy-Free. Mengandung kacang mente (tree-nut).', false, 72),
  ('a0000000-0000-4000-8000-000000001073', 'Bakpao Strawberry', 'bakpao-strawberry',
    'Bakpao kukus lembut isi selai stroberi — Vegan, Egg-Free & Dairy-Free.',
    'Bakpao kukus empuk dengan isian stroberi manis segar. Berbahan dasar vegan (egg-free & dairy-free).',
    'simple', 'published', false, false, false, null, 'Vegan, Egg-Free & Dairy-Free.', false, 73),
  ('a0000000-0000-4000-8000-000000001074', 'Bakpao Choco', 'bakpao-choco',
    'Bakpao kukus lembut isi cokelat — Vegan, Egg-Free & Dairy-Free.',
    'Bakpao kukus empuk dengan isian cokelat lembut. Berbahan dasar vegan (egg-free & dairy-free).',
    'simple', 'published', false, false, false, null, 'Vegan, Egg-Free & Dairy-Free.', false, 74),

  -- Bagel Series (6)
  ('a0000000-0000-4000-8000-000000001075', 'Bagel Original', 'bagel-original',
    'Bagel klasik kenyal — Egg-Free & Dairy-Free.',
    'Bagel panggang Original bertekstur chewy lembut. Adonan dasar bebas telur & bebas susu (egg-free & dairy-free).',
    'simple', 'published', false, false, false, null, 'Egg-Free & Dairy-Free.', false, 75),
  ('a0000000-0000-4000-8000-000000001076', 'Bagel Cranberry Creamcheese', 'bagel-cranberry-creamcheese',
    'Bagel dengan cranberry dan isian creamcheese lembut (mengandung dairy).',
    'Bagel Series dengan paduan cranberry manis asam dan creamcheese. Adonan dasar egg-free & dairy-free; isian mengandung dairy.',
    'simple', 'published', false, false, false, null, 'Adonan bagel egg-free & dairy-free. Isian mengandung dairy (creamcheese).', false, 76),
  ('a0000000-0000-4000-8000-000000001077', 'Bagel Choco', 'bagel-choco',
    'Bagel cokelat kenyal — Egg-Free & Dairy-Free.',
    'Bagel Series rasa cokelat. Berbahan dasar egg-free & dairy-free.',
    'simple', 'published', false, false, false, null, 'Egg-Free & Dairy-Free.', false, 77),
  ('a0000000-0000-4000-8000-000000001078', 'Bagel Apple Crumble', 'bagel-apple-crumble',
    'Bagel dengan isian apel manis dan crumble renyah — Egg-Free & Dairy-Free.',
    'Bagel Series rasa Apple Crumble. Berbahan dasar egg-free & dairy-free.',
    'simple', 'published', false, false, false, null, 'Egg-Free & Dairy-Free.', false, 78),
  ('a0000000-0000-4000-8000-000000001079', 'Bagel Beef Parmesan', 'bagel-beef-parmesan',
    'Bagel gurih dengan olahan daging sapi dan keju parmesan.',
    'Bagel Series varian gurih Beef Parmesan. Adonan dasar egg-free & dairy-free; isian mengandung olahan daging dan keju parmesan.',
    'simple', 'published', false, false, false, null, 'Adonan bagel egg-free & dairy-free. Mengandung olahan daging dan keju parmesan (dairy).', false, 79),
  ('a0000000-0000-4000-8000-000000001080', 'Bagel Creamcheese Cheddar', 'bagel-creamcheese-cheddar',
    'Bagel gurih dengan paduan creamcheese dan cheddar (mengandung dairy).',
    'Bagel Series dengan isian creamcheese dan keju cheddar. Adonan dasar egg-free & dairy-free; isian mengandung dairy.',
    'simple', 'published', false, false, false, null, 'Adonan bagel egg-free & dairy-free. Isian mengandung dairy (creamcheese & cheddar).', false, 80),

  -- Salt Bread Series (3)
  ('a0000000-0000-4000-8000-000000001081', 'Salt Bread Original', 'salt-bread-original',
    'Salt bread gurih renyah di luar, lembut di dalam — Egg-Free & Dairy-Free.',
    'Salt Bread Series Original berbahan dasar egg-free & dairy-free.',
    'simple', 'published', false, false, false, null, 'Egg-Free & Dairy-Free.', false, 81),
  ('a0000000-0000-4000-8000-000000001082', 'Salt Bread Cheese', 'salt-bread-cheese',
    'Salt bread gurih dengan isian keju (mengandung dairy).',
    'Salt Bread Series varian Cheese. Adonan dasar egg-free & dairy-free; isian mengandung dairy.',
    'simple', 'published', false, false, false, null, 'Adonan egg-free & dairy-free. Isian mengandung dairy (keju).', false, 82),
  ('a0000000-0000-4000-8000-000000001083', 'Salt Bread Choco', 'salt-bread-choco',
    'Salt bread lembut dengan isian cokelat — Egg-Free & Dairy-Free.',
    'Salt Bread Series varian Choco. Berbahan dasar egg-free & dairy-free.',
    'simple', 'published', false, false, false, null, 'Egg-Free & Dairy-Free.', false, 83),

  -- Rustic Bread & Donut (3)
  ('a0000000-0000-4000-8000-000000001084', 'Vegan Rustic Whole Wheat Bun — Raisin Cranberry (Bag of 6)', 'vegan-rustic-whole-wheat-bun-raisin-cranberry',
    'Roti gandum utuh rustic isi 6 pcs dengan kismis dan cranberry — Vegan, Egg-Free & Dairy-Free.',
    'Vegan Rustic Whole Wheat Bun Series (bag of 6) varian Raisin Cranberry. Berbahan dasar gandum utuh, vegan, egg-free & dairy-free.',
    'simple', 'published', false, false, false, null, 'Vegan, Egg-Free & Dairy-Free. Mengandung gandum utuh.', false, 84),
  ('a0000000-0000-4000-8000-000000001085', 'Vegan Rustic Whole Wheat Bun — Multigrain (Bag of 6)', 'vegan-rustic-whole-wheat-bun-multigrain',
    'Roti gandum utuh rustic isi 6 pcs dengan multigrain — Vegan, Egg-Free & Dairy-Free.',
    'Vegan Rustic Whole Wheat Bun Series (bag of 6) varian Multigrain. Berbahan dasar gandum utuh, vegan, egg-free & dairy-free.',
    'simple', 'published', false, false, false, null, 'Vegan, Egg-Free & Dairy-Free. Mengandung gandum utuh.', false, 85),
  ('a0000000-0000-4000-8000-000000001086', 'Donat Butternut', 'donat-butternut',
    'Donat labu butternut empuk dengan 5 pilihan topping: Meses, Cheese, Mix Meses Cheese, Oreo, Klasik.',
    'Donat Butternut empuk berbahan dasar egg-free & dairy-free dengan lima pilihan topping favorit. Varian dengan Cheese mengandung dairy.',
    'variants', 'published', false, false, false, null, 'Adonan donat egg-free & dairy-free. Varian Cheese dan Mix Meses Cheese mengandung dairy.', false, 86),

  -- Choco Mint Series (Resep Oma Kueh x Vicky Yuwono) (4)
  ('a0000000-0000-4000-8000-000000001087', 'Choco-Mint Chiffon', 'choco-mint-chiffon',
    'Kolaborasi Resep Oma Kueh x Vicky Yuwono — Chiffon Choco-Mint (Slice & Whole 20 cm).',
    'Choco Mint Series hasil kolaborasi Resep Oma Kueh x Vicky Yuwono. Chiffon lembut dengan perpaduan cokelat dan kesegaran mint dalam pilihan Slice dan Whole 20 cm.',
    'variants', 'published', true, false, true, null, null, false, 87),
  ('a0000000-0000-4000-8000-000000001088', 'Mint-Eclair', 'mint-eclair',
    'Eclair cokelat dengan krim mint segar — tersedia Per Pcs, Box of 3, dan Box of 6.',
    'Choco Mint Series kolaborasi Resep Oma Kueh x Vicky Yuwono. Eclair lembut berisian krim mint dengan balutan cokelat. Tersedia satuan, isi 3, dan isi 6.',
    'variants', 'published', false, false, true, 'Simpan di dalam kulkas agar krim tetap segar.', null, false, 88),
  ('a0000000-0000-4000-8000-000000001089', 'Mint-a-Mizzu', 'mint-a-mizzu',
    'Dessert box Choco-Mint lembut kolaborasi Resep Oma Kueh x Vicky Yuwono.',
    'Choco Mint Series varian Mint-a-Mizzu dengan lapisan lembut cokelat dan mint segar.',
    'simple', 'published', false, false, true, 'Simpan di dalam kulkas.', null, false, 89),
  ('a0000000-0000-4000-8000-000000001090', 'Chocomint Shokupan', 'chocomint-shokupan',
    'Roti Shokupan lembut rasa Choco-Mint kolaborasi Resep Oma Kueh x Vicky Yuwono.',
    'Choco Mint Series varian Chocomint Shokupan dengan tekstur empuk dan bintik cokelat beraroma mint segar.',
    'simple', 'published', false, false, true, null, null, false, 90),

  -- Others (7 additional products; Onde-Onde, Kue Thok, Bugis linked via product_categories)
  ('a0000000-0000-4000-8000-000000001091', 'Risoles Rogut', 'risoles-rogut',
    'Risoles goreng renyah dengan isian ragout gurih lembut.',
    'Risoles Rogut gurih dengan kulit tipis renyah dan isian ragout klasik Resep Oma Kueh.',
    'simple', 'published', false, false, false, null, null, false, 91),
  ('a0000000-0000-4000-8000-000000001092', 'Risoles Beef Cheese Mayo', 'risoles-beef-cheese-mayo',
    'Risoles renyah berisi daging sapi olahan, keju, dan saus mayo creamy.',
    'Risoles gurih dengan kombinasi smoked beef, keju, dan mayones lembut.',
    'simple', 'published', false, false, false, null, 'Mengandung olahan daging sapi, keju (dairy), dan mayones (telur).', false, 92),
  ('a0000000-0000-4000-8000-000000001093', 'Lemper', 'lemper',
    'Lemper ketan pulen gurih dengan isian ayam suwir berbumbu klasik.',
    'Jajanan tradisional Lemper ketan lembut dengan isian gurih khas rumahan.',
    'simple', 'published', false, false, false, null, null, false, 93),
  ('a0000000-0000-4000-8000-000000001094', 'Pastel Bihun Goreng', 'pastel-bihun-goreng',
    'Pastel goreng kulit renyah dengan isian bihun dan sayuran gurih.',
    'Pastel klasik dengan kulit renyah dan isian bihun goreng berbumbu gurih.',
    'simple', 'published', false, false, false, null, null, false, 94),
  ('a0000000-0000-4000-8000-000000001095', 'Arem-Arem', 'arem-arem',
    'Arem-arem nasi lembut gurih berbungkus daun dengan isian klasik.',
    'Jajanan tradisional Arem-Arem lembut gurih yang mengenyangkan.',
    'simple', 'published', false, false, false, null, null, false, 95),
  ('a0000000-0000-4000-8000-000000001096', 'Soes', 'soes',
    'Kue Soes lembut dengan 4 pilihan vla: Vanilla, Choco, Strawberry, dan Matcha.',
    'Kue Soes panggang dengan isian vla creamy pilihan Vanilla, Choco, Strawberry, atau Matcha.',
    'variants', 'published', false, false, false, 'Simpan di dalam kulkas agar vla tetap segar.', null, false, 96),
  ('a0000000-0000-4000-8000-000000001097', 'Japanese Caramel Puding', 'japanese-caramel-puding',
    'Puding karamel lembut ala Jepang — Gluten Free.',
    'Japanese Caramel Puding bertekstur silky lembut dengan saus karamel harum. Bebas gluten (Gluten-Free).',
    'simple', 'published', false, false, false, 'Simpan di dalam kulkas.', 'Gluten-Free.', false, 97),

  -- Christmas Hampers (10 Seasonal Draft Products — ready to activate in Admin)
  ('a0000000-0000-4000-8000-000000001101', 'Christmas Chiffon Mix', 'christmas-chiffon-mix',
    'Edisi Natal — Chiffon Mix dengan paper bag, greeting card, dan cute bookmarks.',
    'Paket Christmas Pricelist Chiffon Mix. Harga per box tersedia untuk pembelian 1-4 Box dan 5+ Box. Setiap pembelian disertai Paper bag + Greeting card + Cute Bookmarks.',
    'variants', 'draft', false, false, false, null, null, true, 101),
  ('a0000000-0000-4000-8000-000000001102', 'Christmas Chiffon Mix Gluten Free', 'christmas-chiffon-mix-gluten-free',
    'Edisi Natal — Chiffon Mix Gluten Free dengan paper bag, greeting card, dan cute bookmarks.',
    'Paket Christmas Pricelist Chiffon Gluten Free. Harga per box tersedia untuk pembelian 1-4 Box dan 5+ Box. Setiap pembelian disertai Paper bag + Greeting card + Cute Bookmarks.',
    'variants', 'draft', false, false, false, null, 'Gluten-Free.', true, 102),
  ('a0000000-0000-4000-8000-000000001103', 'Christmas Apple Pie', 'christmas-apple-pie',
    'Edisi Natal — Apple Pie dengan paper bag, greeting card, dan cute bookmarks.',
    'Paket Christmas Pricelist Apple Pie. Harga per box tersedia untuk pembelian 1-4 Box dan 5+ Box. Setiap pembelian disertai Paper bag + Greeting card + Cute Bookmarks.',
    'variants', 'draft', false, false, false, null, null, true, 103),
  ('a0000000-0000-4000-8000-000000001104', 'Christmas Quiche', 'christmas-quiche',
    'Edisi Natal — Quiche dengan paper bag, greeting card, dan cute bookmarks.',
    'Paket Christmas Pricelist Quiche. Harga per box tersedia untuk pembelian 1-4 Box dan 5+ Box. Setiap pembelian disertai Paper bag + Greeting card + Cute Bookmarks.',
    'variants', 'draft', false, false, false, null, null, true, 104),
  ('a0000000-0000-4000-8000-000000001105', 'Christmas Pie Susu', 'christmas-pie-susu',
    'Edisi Natal — Pie Susu dengan paper bag, greeting card, dan cute bookmarks.',
    'Paket Christmas Pricelist Pie Susu. Harga per box tersedia untuk pembelian 1-4 Box dan 5+ Box. Setiap pembelian disertai Paper bag + Greeting card + Cute Bookmarks.',
    'variants', 'draft', false, false, false, null, null, true, 105),
  ('a0000000-0000-4000-8000-000000001106', 'Christmas Mini Apple Pie (9 Pcs)', 'christmas-mini-apple-pie-9-pcs',
    'Edisi Natal — Mini Apple Pie isi 9 pcs dengan paper bag, greeting card, dan cute bookmarks.',
    'Paket Christmas Pricelist Mini Apple Pie (9 Pcs). Harga per box tersedia untuk pembelian 1-4 Box dan 5+ Box. Setiap pembelian disertai Paper bag + Greeting card + Cute Bookmarks.',
    'variants', 'draft', false, false, false, null, null, true, 106),
  ('a0000000-0000-4000-8000-000000001107', 'Christmas Mini Quiche (9 Pcs)', 'christmas-mini-quiche-9-pcs',
    'Edisi Natal — Mini Quiche isi 9 pcs dengan paper bag, greeting card, dan cute bookmarks.',
    'Paket Christmas Pricelist Mini Quiche (9 Pcs). Harga per box tersedia untuk pembelian 1-4 Box dan 5+ Box. Setiap pembelian disertai Paper bag + Greeting card + Cute Bookmarks.',
    'variants', 'draft', false, false, false, null, null, true, 107),
  ('a0000000-0000-4000-8000-000000001108', 'Christmas Mini Pie Susu (9 Pcs)', 'christmas-mini-pie-susu-9-pcs',
    'Edisi Natal — Mini Pie Susu isi 9 pcs dengan paper bag, greeting card, dan cute bookmarks.',
    'Paket Christmas Pricelist Mini Pie Susu (9 Pcs). Harga per box tersedia untuk pembelian 1-4 Box dan 5+ Box. Setiap pembelian disertai Paper bag + Greeting card + Cute Bookmarks.',
    'variants', 'draft', false, false, false, null, null, true, 108),
  ('a0000000-0000-4000-8000-000000001109', 'Christmas ROK N ROLL (Valencia Velvet / Choco Devil / Ispahan / Choco Berry / Nastar)', 'christmas-rok-n-roll-classic',
    'Edisi Natal — ROK N ROLL pilihan rasa klasik dengan greeting card dan cute bookmarks.',
    'Paket Christmas Pricelist ROK N ROLL (pilihan Valencia Velvet, Choco Devil, Ispahan, Choco Berry, atau Nastar). Harga per box tersedia untuk pembelian 1-4 Box dan 5+ Box. Disertai Greeting card + Cute Bookmarks.',
    'variants', 'draft', false, false, false, null, null, true, 109),
  ('a0000000-0000-4000-8000-000000001110', 'Christmas ROK N ROLL Matcha Berry', 'christmas-rok-n-roll-matcha-berry',
    'Edisi Natal — ROK N ROLL Matcha Berry dengan greeting card dan cute bookmarks.',
    'Paket Christmas Pricelist ROK N ROLL Matcha Berry. Harga per box tersedia untuk pembelian 1-4 Box dan 5+ Box. Disertai Greeting card + Cute Bookmarks.',
    'variants', 'draft', false, false, false, null, null, true, 110)
on conflict do nothing;

-- ============================================================================
-- 5. PRODUCT <-> CATEGORY MAPPINGS (including shared Gluten-Free + Others)
-- ============================================================================
insert into public.product_categories (product_id, category_id, is_primary) values
  -- Chiffon Series
  ('a0000000-0000-4000-8000-000000001001', 'a0000000-0000-4000-8000-000000000101', true),
  ('a0000000-0000-4000-8000-000000001002', 'a0000000-0000-4000-8000-000000000101', true),
  ('a0000000-0000-4000-8000-000000001003', 'a0000000-0000-4000-8000-000000000101', true),
  ('a0000000-0000-4000-8000-000000001004', 'a0000000-0000-4000-8000-000000000101', true),
  ('a0000000-0000-4000-8000-000000001005', 'a0000000-0000-4000-8000-000000000101', true),
  ('a0000000-0000-4000-8000-000000001006', 'a0000000-0000-4000-8000-000000000101', true),
  ('a0000000-0000-4000-8000-000000001007', 'a0000000-0000-4000-8000-000000000101', true),
  ('a0000000-0000-4000-8000-000000001008', 'a0000000-0000-4000-8000-000000000101', true),
  ('a0000000-0000-4000-8000-000000001009', 'a0000000-0000-4000-8000-000000000101', true),
  ('a0000000-0000-4000-8000-000000001010', 'a0000000-0000-4000-8000-000000000101', true),
  ('a0000000-0000-4000-8000-000000001011', 'a0000000-0000-4000-8000-000000000101', true),
  ('a0000000-0000-4000-8000-000000001012', 'a0000000-0000-4000-8000-000000000101', true),
  ('a0000000-0000-4000-8000-000000001013', 'a0000000-0000-4000-8000-000000000101', true),
  ('a0000000-0000-4000-8000-000000001014', 'a0000000-0000-4000-8000-000000000101', true),
  ('a0000000-0000-4000-8000-000000001015', 'a0000000-0000-4000-8000-000000000101', true),

  -- Gluten-Free Series (+ cross-links to Others for Kue Thok, Bugis, Onde-Onde)
  ('a0000000-0000-4000-8000-000000001016', 'a0000000-0000-4000-8000-000000000102', true),
  ('a0000000-0000-4000-8000-000000001017', 'a0000000-0000-4000-8000-000000000102', true),
  ('a0000000-0000-4000-8000-000000001018', 'a0000000-0000-4000-8000-000000000102', true),
  ('a0000000-0000-4000-8000-000000001019', 'a0000000-0000-4000-8000-000000000102', true),
  ('a0000000-0000-4000-8000-000000001020', 'a0000000-0000-4000-8000-000000000102', true),
  ('a0000000-0000-4000-8000-000000001021', 'a0000000-0000-4000-8000-000000000102', true),
  ('a0000000-0000-4000-8000-000000001022', 'a0000000-0000-4000-8000-000000000102', true),
  ('a0000000-0000-4000-8000-000000001023', 'a0000000-0000-4000-8000-000000000102', true),
  ('a0000000-0000-4000-8000-000000001023', 'a0000000-0000-4000-8000-000000000114', false),
  ('a0000000-0000-4000-8000-000000001024', 'a0000000-0000-4000-8000-000000000102', true),
  ('a0000000-0000-4000-8000-000000001024', 'a0000000-0000-4000-8000-000000000114', false),
  ('a0000000-0000-4000-8000-000000001025', 'a0000000-0000-4000-8000-000000000102', true),
  ('a0000000-0000-4000-8000-000000001026', 'a0000000-0000-4000-8000-000000000102', true),
  ('a0000000-0000-4000-8000-000000001026', 'a0000000-0000-4000-8000-000000000114', false),

  -- Chiffon Slice Mix
  ('a0000000-0000-4000-8000-000000001027', 'a0000000-0000-4000-8000-000000000103', true),

  -- ROK N ROLL Series
  ('a0000000-0000-4000-8000-000000001028', 'a0000000-0000-4000-8000-000000000104', true),
  ('a0000000-0000-4000-8000-000000001029', 'a0000000-0000-4000-8000-000000000104', true),
  ('a0000000-0000-4000-8000-000000001030', 'a0000000-0000-4000-8000-000000000104', true),
  ('a0000000-0000-4000-8000-000000001031', 'a0000000-0000-4000-8000-000000000104', true),
  ('a0000000-0000-4000-8000-000000001032', 'a0000000-0000-4000-8000-000000000104', true),
  ('a0000000-0000-4000-8000-000000001033', 'a0000000-0000-4000-8000-000000000104', true),

  -- Sekotak Chiffon
  ('a0000000-0000-4000-8000-000000001034', 'a0000000-0000-4000-8000-000000000105', true),
  ('a0000000-0000-4000-8000-000000001035', 'a0000000-0000-4000-8000-000000000105', true),
  ('a0000000-0000-4000-8000-000000001036', 'a0000000-0000-4000-8000-000000000105', true),
  ('a0000000-0000-4000-8000-000000001037', 'a0000000-0000-4000-8000-000000000105', true),
  ('a0000000-0000-4000-8000-000000001038', 'a0000000-0000-4000-8000-000000000105', true),
  ('a0000000-0000-4000-8000-000000001039', 'a0000000-0000-4000-8000-000000000105', true),
  ('a0000000-0000-4000-8000-000000001040', 'a0000000-0000-4000-8000-000000000105', true),
  ('a0000000-0000-4000-8000-000000001041', 'a0000000-0000-4000-8000-000000000105', true),

  -- Pie & Canape
  ('a0000000-0000-4000-8000-000000001042', 'a0000000-0000-4000-8000-000000000106', true),
  ('a0000000-0000-4000-8000-000000001043', 'a0000000-0000-4000-8000-000000000106', true),
  ('a0000000-0000-4000-8000-000000001044', 'a0000000-0000-4000-8000-000000000106', true),
  ('a0000000-0000-4000-8000-000000001045', 'a0000000-0000-4000-8000-000000000106', true),
  ('a0000000-0000-4000-8000-000000001046', 'a0000000-0000-4000-8000-000000000106', true),
  ('a0000000-0000-4000-8000-000000001047', 'a0000000-0000-4000-8000-000000000106', true),
  ('a0000000-0000-4000-8000-000000001048', 'a0000000-0000-4000-8000-000000000106', true),
  ('a0000000-0000-4000-8000-000000001049', 'a0000000-0000-4000-8000-000000000106', true),

  -- Roti Isi Series
  ('a0000000-0000-4000-8000-000000001050', 'a0000000-0000-4000-8000-000000000107', true),
  ('a0000000-0000-4000-8000-000000001051', 'a0000000-0000-4000-8000-000000000107', true),
  ('a0000000-0000-4000-8000-000000001052', 'a0000000-0000-4000-8000-000000000107', true),
  ('a0000000-0000-4000-8000-000000001053', 'a0000000-0000-4000-8000-000000000107', true),
  ('a0000000-0000-4000-8000-000000001054', 'a0000000-0000-4000-8000-000000000107', true),
  ('a0000000-0000-4000-8000-000000001055', 'a0000000-0000-4000-8000-000000000107', true),
  ('a0000000-0000-4000-8000-000000001056', 'a0000000-0000-4000-8000-000000000107', true),
  ('a0000000-0000-4000-8000-000000001057', 'a0000000-0000-4000-8000-000000000107', true),
  ('a0000000-0000-4000-8000-000000001058', 'a0000000-0000-4000-8000-000000000107', true),
  ('a0000000-0000-4000-8000-000000001059', 'a0000000-0000-4000-8000-000000000107', true),
  ('a0000000-0000-4000-8000-000000001060', 'a0000000-0000-4000-8000-000000000107', true),
  ('a0000000-0000-4000-8000-000000001061', 'a0000000-0000-4000-8000-000000000107', true),
  ('a0000000-0000-4000-8000-000000001062', 'a0000000-0000-4000-8000-000000000107', true),

  -- Shokupan
  ('a0000000-0000-4000-8000-000000001063', 'a0000000-0000-4000-8000-000000000108', true),
  ('a0000000-0000-4000-8000-000000001064', 'a0000000-0000-4000-8000-000000000108', true),
  ('a0000000-0000-4000-8000-000000001065', 'a0000000-0000-4000-8000-000000000108', true),
  ('a0000000-0000-4000-8000-000000001066', 'a0000000-0000-4000-8000-000000000108', true),
  ('a0000000-0000-4000-8000-000000001067', 'a0000000-0000-4000-8000-000000000108', true),
  ('a0000000-0000-4000-8000-000000001068', 'a0000000-0000-4000-8000-000000000108', true),

  -- Bakpao
  ('a0000000-0000-4000-8000-000000001069', 'a0000000-0000-4000-8000-000000000109', true),
  ('a0000000-0000-4000-8000-000000001070', 'a0000000-0000-4000-8000-000000000109', true),
  ('a0000000-0000-4000-8000-000000001071', 'a0000000-0000-4000-8000-000000000109', true),
  ('a0000000-0000-4000-8000-000000001072', 'a0000000-0000-4000-8000-000000000109', true),
  ('a0000000-0000-4000-8000-000000001073', 'a0000000-0000-4000-8000-000000000109', true),
  ('a0000000-0000-4000-8000-000000001074', 'a0000000-0000-4000-8000-000000000109', true),

  -- Bagel Series
  ('a0000000-0000-4000-8000-000000001075', 'a0000000-0000-4000-8000-000000000110', true),
  ('a0000000-0000-4000-8000-000000001076', 'a0000000-0000-4000-8000-000000000110', true),
  ('a0000000-0000-4000-8000-000000001077', 'a0000000-0000-4000-8000-000000000110', true),
  ('a0000000-0000-4000-8000-000000001078', 'a0000000-0000-4000-8000-000000000110', true),
  ('a0000000-0000-4000-8000-000000001079', 'a0000000-0000-4000-8000-000000000110', true),
  ('a0000000-0000-4000-8000-000000001080', 'a0000000-0000-4000-8000-000000000110', true),

  -- Salt Bread Series
  ('a0000000-0000-4000-8000-000000001081', 'a0000000-0000-4000-8000-000000000111', true),
  ('a0000000-0000-4000-8000-000000001082', 'a0000000-0000-4000-8000-000000000111', true),
  ('a0000000-0000-4000-8000-000000001083', 'a0000000-0000-4000-8000-000000000111', true),

  -- Rustic Bread & Donut
  ('a0000000-0000-4000-8000-000000001084', 'a0000000-0000-4000-8000-000000000112', true),
  ('a0000000-0000-4000-8000-000000001085', 'a0000000-0000-4000-8000-000000000112', true),
  ('a0000000-0000-4000-8000-000000001086', 'a0000000-0000-4000-8000-000000000112', true),

  -- Choco Mint Series
  ('a0000000-0000-4000-8000-000000001087', 'a0000000-0000-4000-8000-000000000113', true),
  ('a0000000-0000-4000-8000-000000001088', 'a0000000-0000-4000-8000-000000000113', true),
  ('a0000000-0000-4000-8000-000000001089', 'a0000000-0000-4000-8000-000000000113', true),
  ('a0000000-0000-4000-8000-000000001090', 'a0000000-0000-4000-8000-000000000113', true),

  -- Others (+ Japanese Caramel Puding also in Gluten-Free Series)
  ('a0000000-0000-4000-8000-000000001091', 'a0000000-0000-4000-8000-000000000114', true),
  ('a0000000-0000-4000-8000-000000001092', 'a0000000-0000-4000-8000-000000000114', true),
  ('a0000000-0000-4000-8000-000000001093', 'a0000000-0000-4000-8000-000000000114', true),
  ('a0000000-0000-4000-8000-000000001094', 'a0000000-0000-4000-8000-000000000114', true),
  ('a0000000-0000-4000-8000-000000001095', 'a0000000-0000-4000-8000-000000000114', true),
  ('a0000000-0000-4000-8000-000000001096', 'a0000000-0000-4000-8000-000000000114', true),
  ('a0000000-0000-4000-8000-000000001097', 'a0000000-0000-4000-8000-000000000114', true),
  ('a0000000-0000-4000-8000-000000001097', 'a0000000-0000-4000-8000-000000000102', false),

  -- Christmas Hampers (Draft)
  ('a0000000-0000-4000-8000-000000001101', 'a0000000-0000-4000-8000-000000000115', true),
  ('a0000000-0000-4000-8000-000000001102', 'a0000000-0000-4000-8000-000000000115', true),
  ('a0000000-0000-4000-8000-000000001103', 'a0000000-0000-4000-8000-000000000115', true),
  ('a0000000-0000-4000-8000-000000001104', 'a0000000-0000-4000-8000-000000000115', true),
  ('a0000000-0000-4000-8000-000000001105', 'a0000000-0000-4000-8000-000000000115', true),
  ('a0000000-0000-4000-8000-000000001106', 'a0000000-0000-4000-8000-000000000115', true),
  ('a0000000-0000-4000-8000-000000001107', 'a0000000-0000-4000-8000-000000000115', true),
  ('a0000000-0000-4000-8000-000000001108', 'a0000000-0000-4000-8000-000000000115', true),
  ('a0000000-0000-4000-8000-000000001109', 'a0000000-0000-4000-8000-000000000115', true),
  ('a0000000-0000-4000-8000-000000001110', 'a0000000-0000-4000-8000-000000000115', true)
on conflict do nothing;

-- ============================================================================
-- 6. PRODUCT VARIANTS (166 Active SKUs + 20 Draft Christmas SKUs)
-- ============================================================================
insert into public.product_variants (
  id, product_id, sku, name, size_label, base_price_idr, status, sort_order,
  is_default, bundle_recipe, bundle_units_total, bundle_rules_verified
) values
  -- Chiffon Series (15 x 3 = 45)
  ('a0000000-0000-4000-8000-000000002001', 'a0000000-0000-4000-8000-000000001001', 'ROK-CHF-BLUCIT-SLICE', 'Slice', 'Slice', 25000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002002', 'a0000000-0000-4000-8000-000000001001', 'ROK-CHF-BLUCIT-MINI', 'Mini 14 cm', 'Mini 14 cm', 125000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002003', 'a0000000-0000-4000-8000-000000001001', 'ROK-CHF-BLUCIT-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 250000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002004', 'a0000000-0000-4000-8000-000000001002', 'ROK-CHF-CHEESE-SLICE', 'Slice', 'Slice', 17000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002005', 'a0000000-0000-4000-8000-000000001002', 'ROK-CHF-CHEESE-MINI', 'Mini 14 cm', 'Mini 14 cm', 85000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002006', 'a0000000-0000-4000-8000-000000001002', 'ROK-CHF-CHEESE-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 170000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002007', 'a0000000-0000-4000-8000-000000001003', 'ROK-CHF-CHOCO-SLICE', 'Slice', 'Slice', 17000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002008', 'a0000000-0000-4000-8000-000000001003', 'ROK-CHF-CHOCO-MINI', 'Mini 14 cm', 'Mini 14 cm', 85000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002009', 'a0000000-0000-4000-8000-000000001003', 'ROK-CHF-CHOCO-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 170000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002010', 'a0000000-0000-4000-8000-000000001004', 'ROK-CHF-COFFEE-SLICE', 'Slice', 'Slice', 15000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002011', 'a0000000-0000-4000-8000-000000001004', 'ROK-CHF-COFFEE-MINI', 'Mini 14 cm', 'Mini 14 cm', 70000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002012', 'a0000000-0000-4000-8000-000000001004', 'ROK-CHF-COFFEE-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 140000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002013', 'a0000000-0000-4000-8000-000000001005', 'ROK-CHF-TARO-SLICE', 'Slice', 'Slice', 15000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002014', 'a0000000-0000-4000-8000-000000001005', 'ROK-CHF-TARO-MINI', 'Mini 14 cm', 'Mini 14 cm', 70000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002015', 'a0000000-0000-4000-8000-000000001005', 'ROK-CHF-TARO-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 140000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002016', 'a0000000-0000-4000-8000-000000001006', 'ROK-CHF-PANDAN-SLICE', 'Slice', 'Slice', 15000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002017', 'a0000000-0000-4000-8000-000000001006', 'ROK-CHF-PANDAN-MINI', 'Mini 14 cm', 'Mini 14 cm', 70000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002018', 'a0000000-0000-4000-8000-000000001006', 'ROK-CHF-PANDAN-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 140000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002019', 'a0000000-0000-4000-8000-000000001007', 'ROK-CHF-VANILLA-SLICE', 'Slice', 'Slice', 15000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002020', 'a0000000-0000-4000-8000-000000001007', 'ROK-CHF-VANILLA-MINI', 'Mini 14 cm', 'Mini 14 cm', 70000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002021', 'a0000000-0000-4000-8000-000000001007', 'ROK-CHF-VANILLA-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 140000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002022', 'a0000000-0000-4000-8000-000000001008', 'ROK-CHF-VANMES-SLICE', 'Slice', 'Slice', 17000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002023', 'a0000000-0000-4000-8000-000000001008', 'ROK-CHF-VANMES-MINI', 'Mini 14 cm', 'Mini 14 cm', 85000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002024', 'a0000000-0000-4000-8000-000000001008', 'ROK-CHF-VANMES-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 170000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002025', 'a0000000-0000-4000-8000-000000001009', 'ROK-CHF-CARMAC-SLICE', 'Slice', 'Slice', 19000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002026', 'a0000000-0000-4000-8000-000000001009', 'ROK-CHF-CARMAC-MINI', 'Mini 14 cm', 'Mini 14 cm', 95000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002027', 'a0000000-0000-4000-8000-000000001009', 'ROK-CHF-CARMAC-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 190000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002028', 'a0000000-0000-4000-8000-000000001010', 'ROK-CHF-ORANGE-SLICE', 'Slice', 'Slice', 20000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002029', 'a0000000-0000-4000-8000-000000001010', 'ROK-CHF-ORANGE-MINI', 'Mini 14 cm', 'Mini 14 cm', 100000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002030', 'a0000000-0000-4000-8000-000000001010', 'ROK-CHF-ORANGE-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 200000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002031', 'a0000000-0000-4000-8000-000000001011', 'ROK-CHF-EARLGREY-SLICE', 'Slice', 'Slice', 23000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002032', 'a0000000-0000-4000-8000-000000001011', 'ROK-CHF-EARLGREY-MINI', 'Mini 14 cm', 'Mini 14 cm', 115000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002033', 'a0000000-0000-4000-8000-000000001011', 'ROK-CHF-EARLGREY-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 230000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002034', 'a0000000-0000-4000-8000-000000001012', 'ROK-CHF-BEEFCHEESE-SLICE', 'Slice', 'Slice', 19000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002035', 'a0000000-0000-4000-8000-000000001012', 'ROK-CHF-BEEFCHEESE-MINI', 'Mini 14 cm', 'Mini 14 cm', 95000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002036', 'a0000000-0000-4000-8000-000000001012', 'ROK-CHF-BEEFCHEESE-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 190000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002037', 'a0000000-0000-4000-8000-000000001013', 'ROK-CHF-MATCHA-SLICE', 'Slice', 'Slice', 23000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002038', 'a0000000-0000-4000-8000-000000001013', 'ROK-CHF-MATCHA-MINI', 'Mini 14 cm', 'Mini 14 cm', 115000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002039', 'a0000000-0000-4000-8000-000000001013', 'ROK-CHF-MATCHA-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 230000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002040', 'a0000000-0000-4000-8000-000000001014', 'ROK-CHF-ROSEBERRY-SLICE', 'Slice', 'Slice', 23000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002041', 'a0000000-0000-4000-8000-000000001014', 'ROK-CHF-ROSEBERRY-MINI', 'Mini 14 cm', 'Mini 14 cm', 115000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002042', 'a0000000-0000-4000-8000-000000001014', 'ROK-CHF-ROSEBERRY-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 230000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002043', 'a0000000-0000-4000-8000-000000001015', 'ROK-CHF-MOCCANOUGAT-SLICE', 'Slice', 'Slice', 23000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002044', 'a0000000-0000-4000-8000-000000001015', 'ROK-CHF-MOCCANOUGAT-MINI', 'Mini 14 cm', 'Mini 14 cm', 115000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002045', 'a0000000-0000-4000-8000-000000001015', 'ROK-CHF-MOCCANOUGAT-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 230000, 'active', 2, false, null, null, false),

  -- Gluten-Free Chiffon (4 x 3 = 12)
  ('a0000000-0000-4000-8000-000000002046', 'a0000000-0000-4000-8000-000000001016', 'ROK-GFC-PANDAN-SLICE', 'Slice', 'Slice', 19000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002047', 'a0000000-0000-4000-8000-000000001016', 'ROK-GFC-PANDAN-MINI', 'Mini 14 cm', 'Mini 14 cm', 95000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002048', 'a0000000-0000-4000-8000-000000001016', 'ROK-GFC-PANDAN-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 190000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002049', 'a0000000-0000-4000-8000-000000001017', 'ROK-GFC-CHOCO-SLICE', 'Slice', 'Slice', 19000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002050', 'a0000000-0000-4000-8000-000000001017', 'ROK-GFC-CHOCO-MINI', 'Mini 14 cm', 'Mini 14 cm', 95000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002051', 'a0000000-0000-4000-8000-000000001017', 'ROK-GFC-CHOCO-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 190000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002052', 'a0000000-0000-4000-8000-000000001018', 'ROK-GFC-CHEESE-SLICE', 'Slice', 'Slice', 19000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002053', 'a0000000-0000-4000-8000-000000001018', 'ROK-GFC-CHEESE-MINI', 'Mini 14 cm', 'Mini 14 cm', 95000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002054', 'a0000000-0000-4000-8000-000000001018', 'ROK-GFC-CHEESE-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 190000, 'active', 2, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002055', 'a0000000-0000-4000-8000-000000001019', 'ROK-GFC-MULTIGRAIN-SLICE', 'Slice', 'Slice', 19000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002056', 'a0000000-0000-4000-8000-000000001019', 'ROK-GFC-MULTIGRAIN-MINI', 'Mini 14 cm', 'Mini 14 cm', 95000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002057', 'a0000000-0000-4000-8000-000000001019', 'ROK-GFC-MULTIGRAIN-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 190000, 'active', 2, false, null, null, false),

  -- Gluten-Free Traditional & Cakes (12)
  ('a0000000-0000-4000-8000-000000002058', 'a0000000-0000-4000-8000-000000001020', 'ROK-GF-PUTUAYU', 'Per Pcs', '1 pcs', 12000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002059', 'a0000000-0000-4000-8000-000000001021', 'ROK-GF-BROWNIES', 'Per Pcs', '1 pcs', 20000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002060', 'a0000000-0000-4000-8000-000000001022', 'ROK-GF-SPIKOE-KENARI', 'Kenari', 'Slice', 23000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002061', 'a0000000-0000-4000-8000-000000001022', 'ROK-GF-SPIKOE-CHEESE', 'Cheese', 'Slice', 23000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002062', 'a0000000-0000-4000-8000-000000001022', 'ROK-GF-SPIKOE-PRUNE', 'Prune', 'Slice', 23000, 'active', 2, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002063', 'a0000000-0000-4000-8000-000000001023', 'ROK-GF-KUETHOK', 'Isi 2 Pcs', '2 pcs', 16000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002064', 'a0000000-0000-4000-8000-000000001024', 'ROK-GF-BUGIS', 'Isi 2 Pcs', '2 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002065', 'a0000000-0000-4000-8000-000000001025', 'ROK-GF-MUFFIN-CHOCO', 'Choco Crumble', '1 pcs', 18000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002066', 'a0000000-0000-4000-8000-000000001025', 'ROK-GF-MUFFIN-STRAWBERRY', 'Strawberry Crumble', '1 pcs', 18000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002067', 'a0000000-0000-4000-8000-000000001025', 'ROK-GF-MUFFIN-BLUEBERRY', 'Blueberry Crumble', '1 pcs', 18000, 'active', 2, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002068', 'a0000000-0000-4000-8000-000000001025', 'ROK-GF-MUFFIN-CHEESE', 'Cheese', '1 pcs', 18000, 'active', 3, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002069', 'a0000000-0000-4000-8000-000000001026', 'ROK-GF-ONDEONDE', 'Isi 2 Pcs', '2 pcs', 8000, 'active', 0, true, null, null, false),

  -- Chiffon Slice Mix Bundle (2)
  ('a0000000-0000-4000-8000-000000002070', 'a0000000-0000-4000-8000-000000001027', 'ROK-MIX-REG', 'Regular (12 Slice)', '12 slice', 180000, 'active', 0, true, 'chiffon_mix', 12, true),
  ('a0000000-0000-4000-8000-000000002071', 'a0000000-0000-4000-8000-000000001027', 'ROK-MIX-GF', 'Mix Gluten Free (12 Slice)', '12 slice', 190000, 'active', 1, false, 'chiffon_mix', 12, true),

  -- ROK N ROLL Series (6 x 2 = 12)
  ('a0000000-0000-4000-8000-000000002072', 'a0000000-0000-4000-8000-000000001028', 'ROK-RNR-MATCHABERRY-SLICE', 'Slice', 'Slice', 30000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002073', 'a0000000-0000-4000-8000-000000001028', 'ROK-RNR-MATCHABERRY-WHOLE', 'Whole', 'Whole', 145000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002074', 'a0000000-0000-4000-8000-000000001029', 'ROK-RNR-VALENCIA-SLICE', 'Slice', 'Slice', 25000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002075', 'a0000000-0000-4000-8000-000000001029', 'ROK-RNR-VALENCIA-WHOLE', 'Whole', 'Whole', 130000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002076', 'a0000000-0000-4000-8000-000000001030', 'ROK-RNR-CHOCODEVIL-SLICE', 'Slice', 'Slice', 25000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002077', 'a0000000-0000-4000-8000-000000001030', 'ROK-RNR-CHOCODEVIL-WHOLE', 'Whole', 'Whole', 130000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002078', 'a0000000-0000-4000-8000-000000001031', 'ROK-RNR-CHOCOBERRY-SLICE', 'Slice', 'Slice', 25000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002079', 'a0000000-0000-4000-8000-000000001031', 'ROK-RNR-CHOCOBERRY-WHOLE', 'Whole', 'Whole', 130000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002080', 'a0000000-0000-4000-8000-000000001032', 'ROK-RNR-ISPAHAN-SLICE', 'Slice', 'Slice', 25000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002081', 'a0000000-0000-4000-8000-000000001032', 'ROK-RNR-ISPAHAN-WHOLE', 'Whole', 'Whole', 130000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002082', 'a0000000-0000-4000-8000-000000001033', 'ROK-RNR-NASTAR-SLICE', 'Slice', 'Slice', 25000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002083', 'a0000000-0000-4000-8000-000000001033', 'ROK-RNR-NASTAR-WHOLE', 'Whole', 'Whole', 130000, 'active', 1, false, null, null, false),

  -- Sekotak Chiffon Dessert Box (8)
  ('a0000000-0000-4000-8000-000000002084', 'a0000000-0000-4000-8000-000000001034', 'ROK-BOX-STRAWBERRY', '1 Box', 'Dessert Box', 30000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002085', 'a0000000-0000-4000-8000-000000001035', 'ROK-BOX-TRIPLECHOCO', '1 Box', 'Dessert Box', 30000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002086', 'a0000000-0000-4000-8000-000000001036', 'ROK-BOX-TIRAMISU', '1 Box', 'Dessert Box', 30000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002087', 'a0000000-0000-4000-8000-000000001037', 'ROK-BOX-BLACKFOREST', '1 Box', 'Dessert Box', 30000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002088', 'a0000000-0000-4000-8000-000000001038', 'ROK-BOX-MOCCANOUGAT', '1 Box', 'Dessert Box', 30000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002089', 'a0000000-0000-4000-8000-000000001039', 'ROK-BOX-APPLECRUMBLE', '1 Box', 'Dessert Box', 30000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002090', 'a0000000-0000-4000-8000-000000001040', 'ROK-BOX-MATCHAMIZU', '1 Box', 'Dessert Box', 35000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002091', 'a0000000-0000-4000-8000-000000001041', 'ROK-BOX-CHOCOORANGE', '1 Box', 'Dessert Box', 30000, 'active', 0, true, null, null, false),

  -- Pie & Canape (15)
  ('a0000000-0000-4000-8000-000000002092', 'a0000000-0000-4000-8000-000000001042', 'ROK-PIE-SUSU-MINI-ORI', 'Mini — Original', 'Mini', 15000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002093', 'a0000000-0000-4000-8000-000000001042', 'ROK-PIE-SUSU-MINI-COFFEE', 'Mini — Coffee', 'Mini', 15000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002094', 'a0000000-0000-4000-8000-000000001042', 'ROK-PIE-SUSU-MINI-PANDAN', 'Mini — Pandan', 'Mini', 15000, 'active', 2, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002095', 'a0000000-0000-4000-8000-000000001042', 'ROK-PIE-SUSU-MINI-CHOCO', 'Mini — Choco', 'Mini', 15000, 'active', 3, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002096', 'a0000000-0000-4000-8000-000000001042', 'ROK-PIE-SUSU-REG-20', 'Reguler 20 cm', '20 cm', 155000, 'active', 4, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002097', 'a0000000-0000-4000-8000-000000001043', 'ROK-PIE-APPLE-MINI', 'Mini', 'Mini', 18000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002098', 'a0000000-0000-4000-8000-000000001043', 'ROK-PIE-APPLE-REG-20', 'Reguler 20 cm', '20 cm', 220000, 'active', 1, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002099', 'a0000000-0000-4000-8000-000000001044', 'ROK-PIE-QUICHE-MINI', 'Mini', 'Mini', 18000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002100', 'a0000000-0000-4000-8000-000000001044', 'ROK-PIE-QUICHE-REG-20', 'Reguler 20 cm', '20 cm', 220000, 'active', 1, false, null, null, false),

  ('a0000000-0000-4000-8000-000000002101', 'a0000000-0000-4000-8000-000000001045', 'ROK-PIE-FRUIT-MINI', 'Mini', 'Mini', 18000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002102', 'a0000000-0000-4000-8000-000000001046', 'ROK-PIE-CHSBERRY-MINI', 'Mini', 'Mini', 24000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002103', 'a0000000-0000-4000-8000-000000001047', 'ROK-PIE-CHSMATCHA-MINI', 'Mini', 'Mini', 24000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002104', 'a0000000-0000-4000-8000-000000001048', 'ROK-PIE-CHSORI-MINI', 'Mini', 'Mini', 24000, 'active', 0, true, null, null, false),

  ('a0000000-0000-4000-8000-000000002105', 'a0000000-0000-4000-8000-000000001049', 'ROK-CANAPE-9', 'Mini Pie Isi 9 Pcs', '9 pcs', 170000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002106', 'a0000000-0000-4000-8000-000000001049', 'ROK-CANAPE-18', 'Mini Pie Isi 18 Pcs', '18 pcs', 325000, 'active', 1, false, null, null, false),

  -- Roti Isi Series (13)
  ('a0000000-0000-4000-8000-000000002107', 'a0000000-0000-4000-8000-000000001050', 'ROK-ROTI-CHEESE', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002108', 'a0000000-0000-4000-8000-000000001051', 'ROK-ROTI-CHOCO', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002109', 'a0000000-0000-4000-8000-000000001052', 'ROK-ROTI-STRAWBERRY', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002110', 'a0000000-0000-4000-8000-000000001053', 'ROK-ROTI-UBEE', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002111', 'a0000000-0000-4000-8000-000000001054', 'ROK-ROTI-KACANGMERAH', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002112', 'a0000000-0000-4000-8000-000000001055', 'ROK-ROTI-MIXCHSCHOCO', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002113', 'a0000000-0000-4000-8000-000000001056', 'ROK-ROTI-SMEERKEJU', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002114', 'a0000000-0000-4000-8000-000000001057', 'ROK-ROTI-SMEERMESES', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002115', 'a0000000-0000-4000-8000-000000001058', 'ROK-ROTI-SMEERMOCCA', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002116', 'a0000000-0000-4000-8000-000000001059', 'ROK-ROTI-SMEEROREO', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002117', 'a0000000-0000-4000-8000-000000001060', 'ROK-ROTI-COFFEEBUN', 'Per Pcs', '1 pcs', 12000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002118', 'a0000000-0000-4000-8000-000000001061', 'ROK-ROTI-AYAMKECAP', 'Per Pcs', '1 pcs', 12000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002119', 'a0000000-0000-4000-8000-000000001062', 'ROK-ROTI-ABON', 'Per Pcs', '1 pcs', 12000, 'active', 0, true, null, null, false),

  -- Shokupan (8)
  ('a0000000-0000-4000-8000-000000002120', 'a0000000-0000-4000-8000-000000001063', 'ROK-SHK-BASIC', '1 Loaf', 'Loaf', 35000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002121', 'a0000000-0000-4000-8000-000000001064', 'ROK-SHK-BUTTERNUT-POLOS', 'Butternut Polos', 'Loaf', 38000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002122', 'a0000000-0000-4000-8000-000000001064', 'ROK-SHK-BUTTERNUT-CHEESE', 'Butternut Cheese', 'Loaf', 38000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002123', 'a0000000-0000-4000-8000-000000001065', 'ROK-SHK-MULTIGRAIN', '1 Loaf', 'Loaf', 38000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002124', 'a0000000-0000-4000-8000-000000001066', 'ROK-SHK-CHOCO', '1 Loaf', 'Loaf', 38000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002125', 'a0000000-0000-4000-8000-000000001067', 'ROK-SHK-UBEEUNGU', '1 Loaf', 'Loaf', 38000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002126', 'a0000000-0000-4000-8000-000000001068', 'ROK-SHK-CILEMBU-POLOS', 'Polos', 'Loaf', 38000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002127', 'a0000000-0000-4000-8000-000000001068', 'ROK-SHK-CILEMBU-CINNAMON', 'Cinnamon', 'Loaf', 38000, 'active', 1, false, null, null, false),

  -- Bakpao (6)
  ('a0000000-0000-4000-8000-000000002128', 'a0000000-0000-4000-8000-000000001069', 'ROK-PAO-AYAMKECAP', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002129', 'a0000000-0000-4000-8000-000000001070', 'ROK-PAO-KACANGMERAH', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002130', 'a0000000-0000-4000-8000-000000001071', 'ROK-PAO-KACANGHIJAU', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002131', 'a0000000-0000-4000-8000-000000001072', 'ROK-PAO-KACANGMENTE', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002132', 'a0000000-0000-4000-8000-000000001073', 'ROK-PAO-STRAWBERRY', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002133', 'a0000000-0000-4000-8000-000000001074', 'ROK-PAO-CHOCO', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),

  -- Bagel Series (6)
  ('a0000000-0000-4000-8000-000000002134', 'a0000000-0000-4000-8000-000000001075', 'ROK-BGL-ORI', 'Per Pcs', '1 pcs', 12000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002135', 'a0000000-0000-4000-8000-000000001076', 'ROK-BGL-CRANBERRYCC', 'Per Pcs', '1 pcs', 16000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002136', 'a0000000-0000-4000-8000-000000001077', 'ROK-BGL-CHOCO', 'Per Pcs', '1 pcs', 16000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002137', 'a0000000-0000-4000-8000-000000001078', 'ROK-BGL-APPLECRUMBLE', 'Per Pcs', '1 pcs', 16000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002138', 'a0000000-0000-4000-8000-000000001079', 'ROK-BGL-BEEFPARMESAN', 'Per Pcs', '1 pcs', 18000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002139', 'a0000000-0000-4000-8000-000000001080', 'ROK-BGL-CCCHEDDAR', 'Per Pcs', '1 pcs', 18000, 'active', 0, true, null, null, false),

  -- Salt Bread Series (3)
  ('a0000000-0000-4000-8000-000000002140', 'a0000000-0000-4000-8000-000000001081', 'ROK-SLB-ORI', 'Per Pcs', '1 pcs', 15000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002141', 'a0000000-0000-4000-8000-000000001082', 'ROK-SLB-CHEESE', 'Per Pcs', '1 pcs', 16000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002142', 'a0000000-0000-4000-8000-000000001083', 'ROK-SLB-CHOCO', 'Per Pcs', '1 pcs', 16000, 'active', 0, true, null, null, false),

  -- Rustic Bread & Donut (7)
  ('a0000000-0000-4000-8000-000000002143', 'a0000000-0000-4000-8000-000000001084', 'ROK-RST-RAISINCRAN', 'Bag of 6', '6 pcs', 80000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002144', 'a0000000-0000-4000-8000-000000001085', 'ROK-RST-MULTIGRAIN', 'Bag of 6', '6 pcs', 80000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002145', 'a0000000-0000-4000-8000-000000001086', 'ROK-DNT-MESES', 'Meses', '1 pcs', 13000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002146', 'a0000000-0000-4000-8000-000000001086', 'ROK-DNT-CHEESE', 'Cheese', '1 pcs', 13000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002147', 'a0000000-0000-4000-8000-000000001086', 'ROK-DNT-MIXMESESCHS', 'Mix Meses Cheese', '1 pcs', 13000, 'active', 2, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002148', 'a0000000-0000-4000-8000-000000001086', 'ROK-DNT-OREO', 'Oreo', '1 pcs', 13000, 'active', 3, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002149', 'a0000000-0000-4000-8000-000000001086', 'ROK-DNT-KLASIK', 'Klasik', '1 pcs', 13000, 'active', 4, false, null, null, false),

  -- Choco Mint Series (7)
  ('a0000000-0000-4000-8000-000000002150', 'a0000000-0000-4000-8000-000000001087', 'ROK-CMT-CHF-SLICE', 'Slice', 'Slice', 20000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002151', 'a0000000-0000-4000-8000-000000001087', 'ROK-CMT-CHF-WHOLE', 'Whole 20 cm', 'Whole 20 cm', 200000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002152', 'a0000000-0000-4000-8000-000000001088', 'ROK-CMT-ECLAIR-1', 'Per Pcs', '1 pcs', 20000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002153', 'a0000000-0000-4000-8000-000000001088', 'ROK-CMT-ECLAIR-3', 'Box of 3', '3 pcs', 50000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002154', 'a0000000-0000-4000-8000-000000001088', 'ROK-CMT-ECLAIR-6', 'Box of 6', '6 pcs', 90000, 'active', 2, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002155', 'a0000000-0000-4000-8000-000000001089', 'ROK-CMT-MINTAMIZZU', '1 Box', 'Box', 35000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002156', 'a0000000-0000-4000-8000-000000001090', 'ROK-CMT-SHOKUPAN', '1 Loaf', 'Loaf', 40000, 'active', 0, true, null, null, false),

  -- Others (10)
  ('a0000000-0000-4000-8000-000000002157', 'a0000000-0000-4000-8000-000000001091', 'ROK-OTH-RISOL-ROGUT', 'Per Pcs', '1 pcs', 13000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002158', 'a0000000-0000-4000-8000-000000001092', 'ROK-OTH-RISOL-BCM', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002159', 'a0000000-0000-4000-8000-000000001093', 'ROK-OTH-LEMPER', 'Per Pcs', '1 pcs', 10000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002160', 'a0000000-0000-4000-8000-000000001094', 'ROK-OTH-PASTEL', 'Per Pcs', '1 pcs', 8000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002161', 'a0000000-0000-4000-8000-000000001095', 'ROK-OTH-AREMAREM', 'Per Pcs', '1 pcs', 8000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002162', 'a0000000-0000-4000-8000-000000001096', 'ROK-OTH-SOES-VANILLA', 'Vanilla', '1 pcs', 18000, 'active', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002163', 'a0000000-0000-4000-8000-000000001096', 'ROK-OTH-SOES-CHOCO', 'Choco', '1 pcs', 18000, 'active', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002164', 'a0000000-0000-4000-8000-000000001096', 'ROK-OTH-SOES-STRAWBERRY', 'Strawberry', '1 pcs', 18000, 'active', 2, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002165', 'a0000000-0000-4000-8000-000000001096', 'ROK-OTH-SOES-MATCHA', 'Matcha', '1 pcs', 18000, 'active', 3, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002166', 'a0000000-0000-4000-8000-000000001097', 'ROK-OTH-PUDING-CARAMEL', 'Per Cup', '1 cup', 25000, 'active', 0, true, null, null, false),

  -- Christmas Hampers Draft Variants (10 x 2 = 20, status = 'draft')
  ('a0000000-0000-4000-8000-000000002201', 'a0000000-0000-4000-8000-000000001101', 'ROK-XMAS-CHFMX-1TO4', '1-4 Box', 'Per Box (1-4 Box)', 190000, 'draft', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002202', 'a0000000-0000-4000-8000-000000001101', 'ROK-XMAS-CHFMX-5PLUS', '5+ Box', 'Per Box (5+ Box)', 170000, 'draft', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002203', 'a0000000-0000-4000-8000-000000001102', 'ROK-XMAS-GFMX-1TO4', '1-4 Box', 'Per Box (1-4 Box)', 200000, 'draft', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002204', 'a0000000-0000-4000-8000-000000001102', 'ROK-XMAS-GFMX-5PLUS', '5+ Box', 'Per Box (5+ Box)', 180000, 'draft', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002205', 'a0000000-0000-4000-8000-000000001103', 'ROK-XMAS-APPLEPIE-1TO4', '1-4 Box', 'Per Box (1-4 Box)', 230000, 'draft', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002206', 'a0000000-0000-4000-8000-000000001103', 'ROK-XMAS-APPLEPIE-5PLUS', '5+ Box', 'Per Box (5+ Box)', 210000, 'draft', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002207', 'a0000000-0000-4000-8000-000000001104', 'ROK-XMAS-QUICHE-1TO4', '1-4 Box', 'Per Box (1-4 Box)', 230000, 'draft', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002208', 'a0000000-0000-4000-8000-000000001104', 'ROK-XMAS-QUICHE-5PLUS', '5+ Box', 'Per Box (5+ Box)', 210000, 'draft', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002209', 'a0000000-0000-4000-8000-000000001105', 'ROK-XMAS-PIESUSU-1TO4', '1-4 Box', 'Per Box (1-4 Box)', 165000, 'draft', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002210', 'a0000000-0000-4000-8000-000000001105', 'ROK-XMAS-PIESUSU-5PLUS', '5+ Box', 'Per Box (5+ Box)', 150000, 'draft', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002211', 'a0000000-0000-4000-8000-000000001106', 'ROK-XMAS-MNAPL-1TO4', '1-4 Box', 'Per Box (1-4 Box)', 170000, 'draft', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002212', 'a0000000-0000-4000-8000-000000001106', 'ROK-XMAS-MNAPL-5PLUS', '5+ Box', 'Per Box (5+ Box)', 150000, 'draft', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002213', 'a0000000-0000-4000-8000-000000001107', 'ROK-XMAS-MNQCH-1TO4', '1-4 Box', 'Per Box (1-4 Box)', 170000, 'draft', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002214', 'a0000000-0000-4000-8000-000000001107', 'ROK-XMAS-MNQCH-5PLUS', '5+ Box', 'Per Box (5+ Box)', 150000, 'draft', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002215', 'a0000000-0000-4000-8000-000000001108', 'ROK-XMAS-MNPSS-1TO4', '1-4 Box', 'Per Box (1-4 Box)', 145000, 'draft', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002216', 'a0000000-0000-4000-8000-000000001108', 'ROK-XMAS-MNPSS-5PLUS', '5+ Box', 'Per Box (5+ Box)', 130000, 'draft', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002217', 'a0000000-0000-4000-8000-000000001109', 'ROK-XMAS-RNRCLS-1TO4', '1-4 Box', 'Per Box (1-4 Box)', 130000, 'draft', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002218', 'a0000000-0000-4000-8000-000000001109', 'ROK-XMAS-RNRCLS-5PLUS', '5+ Box', 'Per Box (5+ Box)', 110000, 'draft', 1, false, null, null, false),
  ('a0000000-0000-4000-8000-000000002219', 'a0000000-0000-4000-8000-000000001110', 'ROK-XMAS-RNRMTC-1TO4', '1-4 Box', 'Per Box (1-4 Box)', 145000, 'draft', 0, true, null, null, false),
  ('a0000000-0000-4000-8000-000000002220', 'a0000000-0000-4000-8000-000000001110', 'ROK-XMAS-RNRMTC-5PLUS', '5+ Box', 'Per Box (5+ Box)', 130000, 'draft', 1, false, null, null, false)
on conflict do nothing;

-- ============================================================================
-- 7. BRANCH VARIANT OFFERS (All active SKUs listed & available in Surabaya & Bintaro)
-- ============================================================================
insert into public.branch_variant_offers (
  branch_id, variant_id, is_listed, availability_status, stock_quantity, price_override_idr
)
select b.id, v.id, true, 'available', null, null
from public.branches b
cross join public.product_variants v
where b.code in ('surabaya', 'bintaro')
  and v.status = 'active'
  and v.sku like 'ROK-%'
on conflict do nothing;

-- ============================================================================
-- 8. CHIFFON SLICE MIX BUNDLE CONFIGURATION (Regular 12 Slice & GF 12 Slice)
-- ============================================================================
insert into public.bundle_fixed_components (id, bundle_variant_id, component_variant_id, component_slot, quantity, sort_order) values
  -- Regular Mix: 3 Cheese + 3 Choco
  ('a0000000-0000-4000-8000-000000003001', 'a0000000-0000-4000-8000-000000002070', 'a0000000-0000-4000-8000-000000002004', 'cheese', 3, 0),
  ('a0000000-0000-4000-8000-000000003002', 'a0000000-0000-4000-8000-000000002070', 'a0000000-0000-4000-8000-000000002007', 'choco', 3, 1),
  -- Gluten-Free Mix: 3 GF Cheese + 3 GF Choco
  ('a0000000-0000-4000-8000-000000003003', 'a0000000-0000-4000-8000-000000002071', 'a0000000-0000-4000-8000-000000002052', 'cheese', 3, 0),
  ('a0000000-0000-4000-8000-000000003004', 'a0000000-0000-4000-8000-000000002071', 'a0000000-0000-4000-8000-000000002049', 'choco', 3, 1)
on conflict do nothing;

insert into public.option_groups (id, bundle_variant_id, name, min_select, max_select, quantity_per_selection, is_required, sort_order) values
  ('a0000000-0000-4000-8000-000000003101', 'a0000000-0000-4000-8000-000000002070', 'Rasa ke-3 (Blok Biru)', 1, 1, 3, true, 0),
  ('a0000000-0000-4000-8000-000000003102', 'a0000000-0000-4000-8000-000000002070', 'Rasa ke-4 (Blok Merah)', 1, 1, 3, true, 1),
  ('a0000000-0000-4000-8000-000000003103', 'a0000000-0000-4000-8000-000000002071', 'Rasa ke-3 (Gluten-Free)', 1, 1, 3, true, 0),
  ('a0000000-0000-4000-8000-000000003104', 'a0000000-0000-4000-8000-000000002071', 'Rasa ke-4 (Gluten-Free)', 1, 1, 3, true, 1)
on conflict do nothing;

insert into public.option_choices (id, group_id, label, component_variant_id, price_delta_idr, is_active, sort_order) values
  -- Regular Group 1: Blok Biru (Coffee, Taro, Pandan, Vanilla)
  ('a0000000-0000-4000-8000-000000003201', 'a0000000-0000-4000-8000-000000003101', 'Coffee', 'a0000000-0000-4000-8000-000000002010', 0, true, 0),
  ('a0000000-0000-4000-8000-000000003202', 'a0000000-0000-4000-8000-000000003101', 'Taro', 'a0000000-0000-4000-8000-000000002013', 0, true, 1),
  ('a0000000-0000-4000-8000-000000003203', 'a0000000-0000-4000-8000-000000003101', 'Pandan', 'a0000000-0000-4000-8000-000000002016', 0, true, 2),
  ('a0000000-0000-4000-8000-000000003204', 'a0000000-0000-4000-8000-000000003101', 'Vanilla', 'a0000000-0000-4000-8000-000000002019', 0, true, 3),

  -- Regular Group 2: Blok Merah (8 flavors)
  ('a0000000-0000-4000-8000-000000003205', 'a0000000-0000-4000-8000-000000003102', 'Vanilla Meses', 'a0000000-0000-4000-8000-000000002022', 0, true, 0),
  ('a0000000-0000-4000-8000-000000003206', 'a0000000-0000-4000-8000-000000003102', 'Caramel Macchiato', 'a0000000-0000-4000-8000-000000002025', 0, true, 1),
  ('a0000000-0000-4000-8000-000000003207', 'a0000000-0000-4000-8000-000000003102', 'Orange', 'a0000000-0000-4000-8000-000000002028', 0, true, 2),
  ('a0000000-0000-4000-8000-000000003208', 'a0000000-0000-4000-8000-000000003102', 'Earl Grey', 'a0000000-0000-4000-8000-000000002031', 0, true, 3),
  ('a0000000-0000-4000-8000-000000003209', 'a0000000-0000-4000-8000-000000003102', 'Beef & Cheese', 'a0000000-0000-4000-8000-000000002034', 0, true, 4),
  ('a0000000-0000-4000-8000-000000003210', 'a0000000-0000-4000-8000-000000003102', 'Matcha', 'a0000000-0000-4000-8000-000000002037', 0, true, 5),
  ('a0000000-0000-4000-8000-000000003211', 'a0000000-0000-4000-8000-000000003102', 'Roseberry', 'a0000000-0000-4000-8000-000000002040', 0, true, 6),
  ('a0000000-0000-4000-8000-000000003212', 'a0000000-0000-4000-8000-000000003102', 'Mocca Nougat Cashew', 'a0000000-0000-4000-8000-000000002043', 0, true, 7),

  -- Gluten-Free Group 1 & Group 2 (Pandan & Multigrain)
  ('a0000000-0000-4000-8000-000000003213', 'a0000000-0000-4000-8000-000000003103', 'Gluten-Free Pandan', 'a0000000-0000-4000-8000-000000002046', 0, true, 0),
  ('a0000000-0000-4000-8000-000000003214', 'a0000000-0000-4000-8000-000000003104', 'Gluten-Free Multigrain', 'a0000000-0000-4000-8000-000000002055', 0, true, 0)
on conflict do nothing;

-- ============================================================================
-- 9. VERIFIED DIETARY TAGS (Directly sourced from official menu cards)
-- ============================================================================
-- 9a. Gluten-Free variants
insert into public.variant_dietary_tags (variant_id, dietary_tag_id, verification_status, verified_at, note)
select v.id, 'a0000000-0000-4000-8000-000000000901', 'verified', '2026-12-11T00:00:00+07:00',
  'Tercantum resmi pada daftar menu Gluten-Free Series / label GF Resep Oma Kueh.'
from public.product_variants v
where v.sku in (
  'ROK-GFC-PANDAN-SLICE', 'ROK-GFC-PANDAN-MINI', 'ROK-GFC-PANDAN-WHOLE',
  'ROK-GFC-CHOCO-SLICE', 'ROK-GFC-CHOCO-MINI', 'ROK-GFC-CHOCO-WHOLE',
  'ROK-GFC-CHEESE-SLICE', 'ROK-GFC-CHEESE-MINI', 'ROK-GFC-CHEESE-WHOLE',
  'ROK-GFC-MULTIGRAIN-SLICE', 'ROK-GFC-MULTIGRAIN-MINI', 'ROK-GFC-MULTIGRAIN-WHOLE',
  'ROK-GF-PUTUAYU', 'ROK-GF-BROWNIES',
  'ROK-GF-SPIKOE-KENARI', 'ROK-GF-SPIKOE-CHEESE', 'ROK-GF-SPIKOE-PRUNE',
  'ROK-GF-KUETHOK', 'ROK-GF-BUGIS',
  'ROK-GF-MUFFIN-CHOCO', 'ROK-GF-MUFFIN-STRAWBERRY', 'ROK-GF-MUFFIN-BLUEBERRY', 'ROK-GF-MUFFIN-CHEESE',
  'ROK-GF-ONDEONDE', 'ROK-MIX-GF', 'ROK-OTH-PUDING-CARAMEL'
)
on conflict do nothing;

-- 9b. Dairy-Free variants (GF Dairy-Free + Egg-Free & Dairy-Free bread items without dairy filling)
insert into public.variant_dietary_tags (variant_id, dietary_tag_id, verification_status, verified_at, note)
select v.id, 'a0000000-0000-4000-8000-000000000904', 'verified', '2026-12-11T00:00:00+07:00',
  'Tercantum resmi sebagai Dairy-Free pada kartu menu Resep Oma Kueh.'
from public.product_variants v
where v.sku in (
  'ROK-GFC-PANDAN-SLICE', 'ROK-GFC-PANDAN-MINI', 'ROK-GFC-PANDAN-WHOLE',
  'ROK-GFC-CHOCO-SLICE', 'ROK-GFC-CHOCO-MINI', 'ROK-GFC-CHOCO-WHOLE',
  'ROK-GFC-MULTIGRAIN-SLICE', 'ROK-GFC-MULTIGRAIN-MINI', 'ROK-GFC-MULTIGRAIN-WHOLE',
  'ROK-GF-PUTUAYU', 'ROK-GF-KUETHOK', 'ROK-GF-BUGIS', 'ROK-GF-ONDEONDE',
  'ROK-ROTI-CHOCO', 'ROK-ROTI-STRAWBERRY', 'ROK-ROTI-UBEE', 'ROK-ROTI-KACANGMERAH',
  'ROK-ROTI-SMEERMESES', 'ROK-ROTI-SMEERMOCCA', 'ROK-ROTI-SMEEROREO',
  'ROK-ROTI-COFFEEBUN', 'ROK-ROTI-AYAMKECAP', 'ROK-ROTI-ABON',
  'ROK-SHK-BASIC', 'ROK-SHK-BUTTERNUT-POLOS', 'ROK-SHK-MULTIGRAIN', 'ROK-SHK-CHOCO',
  'ROK-SHK-UBEEUNGU', 'ROK-SHK-CILEMBU-POLOS', 'ROK-SHK-CILEMBU-CINNAMON',
  'ROK-PAO-AYAMKECAP', 'ROK-PAO-KACANGMERAH', 'ROK-PAO-KACANGHIJAU',
  'ROK-PAO-KACANGMENTE', 'ROK-PAO-STRAWBERRY', 'ROK-PAO-CHOCO',
  'ROK-BGL-ORI', 'ROK-BGL-CHOCO', 'ROK-BGL-APPLECRUMBLE',
  'ROK-SLB-ORI', 'ROK-SLB-CHOCO',
  'ROK-RST-RAISINCRAN', 'ROK-RST-MULTIGRAIN',
  'ROK-DNT-MESES', 'ROK-DNT-OREO', 'ROK-DNT-KLASIK'
)
on conflict do nothing;

-- 9c. Egg-Free variants (All Roti Isi, Shokupan, Bakpao, Bagel, Salt Bread, Rustic Bun, Donat Butternut)
insert into public.variant_dietary_tags (variant_id, dietary_tag_id, verification_status, verified_at, note)
select v.id, 'a0000000-0000-4000-8000-000000000903', 'verified', '2026-12-11T00:00:00+07:00',
  'Tercantum resmi: seluruh adonan dasar roti bebas telur (Egg-Free) pada kartu menu Resep Oma Kueh.'
from public.product_variants v
where v.sku in (
  'ROK-ROTI-CHEESE', 'ROK-ROTI-CHOCO', 'ROK-ROTI-STRAWBERRY', 'ROK-ROTI-UBEE',
  'ROK-ROTI-KACANGMERAH', 'ROK-ROTI-MIXCHSCHOCO', 'ROK-ROTI-SMEERKEJU',
  'ROK-ROTI-SMEERMESES', 'ROK-ROTI-SMEERMOCCA', 'ROK-ROTI-SMEEROREO',
  'ROK-ROTI-COFFEEBUN', 'ROK-ROTI-AYAMKECAP', 'ROK-ROTI-ABON',
  'ROK-SHK-BASIC', 'ROK-SHK-BUTTERNUT-POLOS', 'ROK-SHK-BUTTERNUT-CHEESE',
  'ROK-SHK-MULTIGRAIN', 'ROK-SHK-CHOCO', 'ROK-SHK-UBEEUNGU',
  'ROK-SHK-CILEMBU-POLOS', 'ROK-SHK-CILEMBU-CINNAMON',
  'ROK-PAO-AYAMKECAP', 'ROK-PAO-KACANGMERAH', 'ROK-PAO-KACANGHIJAU',
  'ROK-PAO-KACANGMENTE', 'ROK-PAO-STRAWBERRY', 'ROK-PAO-CHOCO',
  'ROK-BGL-ORI', 'ROK-BGL-CRANBERRYCC', 'ROK-BGL-CHOCO',
  'ROK-BGL-APPLECRUMBLE', 'ROK-BGL-BEEFPARMESAN', 'ROK-BGL-CCCHEDDAR',
  'ROK-SLB-ORI', 'ROK-SLB-CHEESE', 'ROK-SLB-CHOCO',
  'ROK-RST-RAISINCRAN', 'ROK-RST-MULTIGRAIN',
  'ROK-DNT-MESES', 'ROK-DNT-CHEESE', 'ROK-DNT-MIXMESESCHS', 'ROK-DNT-OREO', 'ROK-DNT-KLASIK'
)
on conflict do nothing;

-- 9d. Vegan variants (Explicitly labeled Vegan on menu without dairy or meat filling)
insert into public.variant_dietary_tags (variant_id, dietary_tag_id, verification_status, verified_at, note)
select v.id, 'a0000000-0000-4000-8000-000000000902', 'verified', '2026-12-11T00:00:00+07:00',
  'Tercantum resmi sebagai Vegan (tanpa telur, susu, dan olahan daging) pada kartu menu Resep Oma Kueh.'
from public.product_variants v
where v.sku in (
  'ROK-SHK-BASIC', 'ROK-SHK-BUTTERNUT-POLOS', 'ROK-SHK-MULTIGRAIN', 'ROK-SHK-CHOCO',
  'ROK-SHK-UBEEUNGU', 'ROK-SHK-CILEMBU-POLOS', 'ROK-SHK-CILEMBU-CINNAMON',
  'ROK-PAO-KACANGMERAH', 'ROK-PAO-KACANGHIJAU', 'ROK-PAO-KACANGMENTE',
  'ROK-PAO-STRAWBERRY', 'ROK-PAO-CHOCO',
  'ROK-RST-RAISINCRAN', 'ROK-RST-MULTIGRAIN'
)
on conflict do nothing;

-- ============================================================================
-- 10. VERIFIED ALLERGENS (Explicitly marked on official menu cards)
-- ============================================================================
-- 10a. Contains Milk / Dairy
insert into public.variant_allergens (variant_id, allergen_id, presence, verified_at, source_note)
select v.id, 'a0000000-0000-4000-8000-000000000911', 'contains', '2026-12-11T00:00:00+07:00',
  'Ditandai mengandung dairy/keju pada daftar menu resmi Resep Oma Kueh.'
from public.product_variants v
where v.sku in (
  'ROK-CHF-CHEESE-SLICE', 'ROK-CHF-CHEESE-MINI', 'ROK-CHF-CHEESE-WHOLE',
  'ROK-CHF-BEEFCHEESE-SLICE', 'ROK-CHF-BEEFCHEESE-MINI', 'ROK-CHF-BEEFCHEESE-WHOLE',
  'ROK-GFC-CHEESE-SLICE', 'ROK-GFC-CHEESE-MINI', 'ROK-GFC-CHEESE-WHOLE',
  'ROK-GF-SPIKOE-CHEESE', 'ROK-GF-MUFFIN-CHEESE',
  'ROK-PIE-CHSBERRY-MINI', 'ROK-PIE-CHSMATCHA-MINI', 'ROK-PIE-CHSORI-MINI',
  'ROK-ROTI-CHEESE', 'ROK-ROTI-MIXCHSCHOCO', 'ROK-ROTI-SMEERKEJU',
  'ROK-SHK-BUTTERNUT-CHEESE',
  'ROK-BGL-CRANBERRYCC', 'ROK-BGL-BEEFPARMESAN', 'ROK-BGL-CCCHEDDAR',
  'ROK-SLB-CHEESE',
  'ROK-DNT-CHEESE', 'ROK-DNT-MIXMESESCHS',
  'ROK-OTH-RISOL-BCM'
)
on conflict do nothing;

-- 10b. Contains Tree-Nut (Cashew / Kenari / Mente)
insert into public.variant_allergens (variant_id, allergen_id, presence, verified_at, source_note)
select v.id, 'a0000000-0000-4000-8000-000000000915', 'contains', '2026-12-11T00:00:00+07:00',
  'Mengandung kacang mete/kenari sesuai nama & deskripsi menu resmi Resep Oma Kueh.'
from public.product_variants v
where v.sku in (
  'ROK-CHF-MOCCANOUGAT-SLICE', 'ROK-CHF-MOCCANOUGAT-MINI', 'ROK-CHF-MOCCANOUGAT-WHOLE',
  'ROK-GF-SPIKOE-KENARI', 'ROK-ROTI-SMEERMOCCA', 'ROK-PAO-KACANGMENTE'
)
on conflict do nothing;

-- ============================================================================
-- 11. FAQS (Official Published Guidance)
-- ============================================================================
insert into public.faqs (id, category, question, answer, status, sort_order) values
  ('a0000000-0000-4000-8000-000000009601', 'Pemesanan', 'Bagaimana cara memesan dan mengonfirmasi pesanan?',
    'Pilih cabang Surabaya atau Bintaro, masukkan menu yang diinginkan ke keranjang, lalu lanjutkan ke WhatsApp cabang. Ketersediaan stok, jadwal pengiriman atau pengambilan, ongkos kirim, dan total akhir dikonfirmasi langsung oleh admin cabang melalui WhatsApp.', 'published', 0),
  ('a0000000-0000-4000-8000-000000009602', 'Produk', 'Apakah Chiffon Whole 20 cm bisa dipotong per slice?',
    'Ya. Untuk Chiffon Series dan Gluten-Free Chiffon ukuran Whole 20 cm, Anda dapat memesan dalam kondisi utuh atau dipotong dan dikemas plastik per slice. Cantumkan preferensi Anda pada catatan pesanan WhatsApp.', 'published', 1),
  ('a0000000-0000-4000-8000-000000009603', 'Diet & Alergen', 'Bagaimana pilihan menu Gluten-Free, Egg-Free, dan Dairy-Free?',
    'Kami menyediakan Gluten-Free Series (Chiffon, Putu Ayu, Brownies Kukus, Spikoe, Kue Thok, Bugis, Muffin, Onde-Onde, Japanese Caramel Puding) serta lini roti berbahan dasar Egg-Free & Dairy-Free (Roti Isi, Shokupan, Bakpao, Bagel, Salt Bread, Rustic Bun, Donat Butternut). Perhatikan keterangan isian pada tiap varian karena isian keju mengandung dairy dan isian daging mengandung olahan daging.', 'published', 2),
  ('a0000000-0000-4000-8000-000000009604', 'Penyimpanan', 'Bagaimana cara menyimpan produk Resep Oma Kueh?',
    'Untuk Sekotak Chiffon, ROK N ROLL, Mini Fruit/Cheese Pie, Mint-Eclair, Soes, dan Puding, simpan di dalam kulkas agar tetap segar. Untuk Chiffon dan roti, simpan dalam wadah tertutup rapat dan tanyakan saran penyimpanan spesifik kepada admin cabang.', 'published', 3)
on conflict do nothing;

-- ============================================================================
-- 12. TESTIMONIALS (Historical Quotes Kept Draft Until Owner Consent Verified)
-- ============================================================================
insert into public.testimonials (id, display_name, quote, source_label, rating, consent_reference, consent_at, status, sort_order) values
  ('a0000000-0000-4000-8000-000000009701', 'Pelanggan Resep Oma', 'Fruit pie-nya enak, crunchy pie crust-nya. Vla-nya pas, tidak kemanisan.', 'Menunggu verifikasi izin publikasi', null, null, null, 'draft', 0),
  ('a0000000-0000-4000-8000-000000009702', 'Pelanggan Resep Oma', 'Hands down the best chiffon cake ever.', 'Menunggu verifikasi izin publikasi', null, null, null, 'draft', 1),
  ('a0000000-0000-4000-8000-000000009703', 'Pelanggan Resep Oma', 'Kreatif, kemasannya rapi.', 'Menunggu verifikasi izin publikasi', null, null, null, 'draft', 2),
  ('a0000000-0000-4000-8000-000000009704', 'Pelanggan Resep Oma', 'Enak, benar-benar empuk. Dimakan polosan saja sudah enak.', 'Menunggu verifikasi izin publikasi', null, null, null, 'draft', 3)
on conflict do nothing;

-- ============================================================================
-- 13. SITE CONTENT (Official Brand Copy)
-- ============================================================================
insert into public.site_content (key, content_json, status) values
  ('business.contacts', '{"email":"resepoma.kueh2@gmail.com","instagram_url":"https://www.instagram.com/resepoma.kueh/"}', 'published'),
  ('home.hero', '{"headline":"A Little Taste of Home, in Every Bite.","subcopy":"Resep klasik penuh kehangatan, dipanggang segar untuk menemani momen manis bersama keluarga."}', 'draft'),
  ('home.story', '{"title":"Our Little Story","body":"Resep Oma Kueh adalah bisnis keluarga asal Surabaya di bidang kuliner kue dan roti dengan konsep modern old-fashioned recipe yang menghadirkan kehangatan rumah di setiap gigitan."}', 'published'),
  ('home.class_promo', '{"title":"Bake with Oma","body":"ROK Baking Class menghadirkan sesi membuat kue dan roti secara langsung di cabang pilihan. Hubungi admin cabang untuk informasi jadwal kelas berikutnya."}', 'published'),
  ('home.custom_business', '{"title":"Made for Your Business","body":"Tim Resep Oma Kueh terbuka untuk diskusi custom cake, hampers musiman, dan roti untuk kebutuhan kafe, kantor, maupun acara bisnis melalui WhatsApp cabang pilihan."}', 'published'),
  ('about.story', '{"title":"Resep Oma Kueh","body":"Berawal dari resep keluarga di Surabaya, Resep Oma Kueh meracik chiffon lembut, roti berbahan dasar bebas telur dan susu, pie klasik, hingga pilihan bebas gluten dengan mengutamakan keaslian rasa dan kehangatan rumah."}', 'published'),
  ('about.values', '{"items":["Authenticity","Craftsmanship","Warmth","Quality","Tradition"]}', 'published'),
  ('footer.note', '{"text":"Modern old-fashioned recipe · Pemesanan, ketersediaan stok, dan total akhir dikonfirmasi oleh admin cabang melalui WhatsApp."}', 'published'),
  ('legal.privacy', '{"title":"Kebijakan Privasi","body":"Daftar keranjang disimpan sementara di browser perangkat Anda untuk memudahkan pemesanan. Saat Anda melanjutkan checkout, ringkasan pesanan disiapkan untuk dikirim langsung ke WhatsApp resmi cabang Resep Oma Kueh yang Anda pilih."}', 'published'),
  ('legal.ordering_policy', '{"title":"Kebijakan Pemesanan","body":"Seluruh ketersediaan stok harian, opsi pengambilan atau pengiriman, ongkos kirim, metode pembayaran, serta total akhir akan dikonfirmasi kembali oleh admin cabang Resep Oma Kueh melalui WhatsApp resmi."}', 'published'),
  ('community.instagram', '{"url":"https://www.instagram.com/resepoma.kueh/","items":[]}', 'draft')
on conflict do nothing;

commit;
