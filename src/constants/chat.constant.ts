export const CHAT_DEFAULTS = {
  MODEL: 'gemini-3.6-flash',
  FALLBACK_MODELS: ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'] as const,
  DAILY_QUOTA_DEFAULT: 500,
} as const;

export const CHAT_LIMITS = {
  MAX_REQUEST_BYTES: 16 * 1024,
  MAX_MESSAGE_LENGTH: 1000,
  MAX_HISTORY_ENTRIES: 8,
  MAX_ANSWER_LENGTH: 4000,
  MAX_ITEMS: 10,
  MAX_SEARCH_CHARS: 100,
  QUERY_DEADLINE_MS: 5_000,
  TOTAL_CHAT_DEADLINE_MS: 25_000,
  GENERATIVE_TURN_TIMEOUT_MS: 10_000,
  GENERATIVE_MAX_OUTPUT_TOKENS: 2048,
  MAX_TOOL_ROUNDS: 3,
  MAX_TOOL_CALLS_PER_ROUND: 4,
  GENERATIVE_DEFAULT_RPM_LIMIT: 10,
  GENERATIVE_DEFAULT_GLOBAL_RPM_LIMIT: 30,
  GENERATIVE_DEFAULT_MAX_CONCURRENCY: 5,
  LIMITER_STORE_TIMEOUT_MS: 2_500,
  LIMITER_RPM_TTL_SECONDS: 120,
  LIMITER_DAILY_TTL_SECONDS: 172_800,
  LIMITER_CONCURRENCY_TTL_SECONDS: 60,
  RATE_LIMIT_WINDOW_MS: 60_000,
  RATE_LIMIT_MAX_REQUESTS: 15,
  MAX_RATE_LIMIT_BUCKETS: 2048,
} as const;

export const CHAT_TOOL_NAMES = [
  'get_categories',
  'search_menu',
  'get_product_detail',
  'get_active_promotions',
  'get_branches_and_contacts',
  'get_baking_classes',
  'get_brand_and_policies',
  'search_faqs',
] as const;

export const CHAT_OPERATIONS = [
  ...CHAT_TOOL_NAMES,
  'general_assistant',
  'multi_tool',
  'refuse',
] as const;

export const CHAT_SOURCE_TYPES = [
  'catalog',
  'categories',
  'promotions',
  'branches',
  'classes',
  'brand',
  'faqs',
  'general',
  'policy',
] as const;

export const CHAT_QUICK_PROMPTS = [
  'Di website ini bisa melakukan apa saja?',
  'Apa saja kategori menu yang tersedia?',
  'Ada promo aktif apa sekarang?',
  'Lokasi, jam buka & WhatsApp cabang Surabaya dan Bintaro?',
  'Jadwal Baking Class terdekat kapan?',
  'Ceritakan tentang Resep Oma Kueh!',
] as const;

export const CHAT_COPY = {
  TRIGGER_OPEN: 'Ask Oma',
  TRIGGER_CLOSE: 'Tutup Ask Oma',
  PANEL_LABEL: 'Asisten AI Ask Oma',
  MOBILE_TITLE: 'Ask Oma',
  MOBILE_DESCRIPTION:
    'Tanya menu, kategori, harga cabang, promo, alamat, kelas baking, cerita brand, atau FAQ.',
  SUBTITLE: 'Asisten AI resmi Resep Oma Kueh (read-only)',
  WELCOME:
    'Halo! Saya Ask Oma, asisten AI Resep Oma Kueh. Tanyakan tentang menu & kategori, rekomendasi sesuai budget, promo aktif, alamat & jam buka cabang, jadwal Baking Class, cerita brand kami, atau cara pemesanan di sini.',
  COMPOSER_LABEL: 'Tulis pertanyaan Anda untuk Ask Oma',
  COMPOSER_PLACEHOLDER: 'Tanyakan Pertanyaan Anda disini...',
  COMPOSER_HINT: 'AI can make mistakes. Verify important information.',
  SEND_CTA: 'Kirim',
  SENDING_CTA: 'Memproses…',
  STOP_CTA: 'Hentikan',
  RESET_CTA: 'Reset chat',
  RETRY_CTA: 'Coba lagi',
  NO_BRANCH_BADGE: 'Belum pilih cabang',
  NO_BRANCH_NOTICE:
    'Cabang belum dipilih. Pilih cabang Surabaya atau Bintaro untuk melihat harga dan ketersediaan cabang.',
  DEFAULT_CATALOG_NOTICE:
    'Informasi berasal dari database katalog publik Resep Oma Kueh; ketersediaan stok akhir dikonfirmasi admin via WhatsApp.',
  CATEGORIES_NOTICE:
    'Daftar kategori berasal dari katalog terpublikasi Resep Oma Kueh.',
  PROMO_NOTICE:
    'Promo aktif mengikuti tanggal dan jam Jakarta (WIB) saat ini pada cabang berlaku.',
  CLASSES_NOTICE:
    'Jadwal kelas menggunakan waktu Jakarta (WIB). Kuota dan pendaftaran final dikonfirmasi admin cabang via WhatsApp.',
  BRANCHES_NOTICE:
    'Alamat Bintaro dan jam operasional yang belum dikonfirmasi tetap mengikuti informasi admin cabang via WhatsApp.',
  BRAND_NOTICE:
    'Informasi brand dan kebijakan merujuk pada konten resmi Resep Oma Kueh.',
  FAQ_NOTICE: 'Jawaban merujuk pada FAQ terpublikasi Resep Oma Kueh.',
  GENERAL_NOTICE:
    'Ask Oma adalah asisten AI hanya-baca (read-only). Konfirmasi pesanan & stok akhir dilakukan manual via WhatsApp admin cabang.',
  AI_UNAVAILABLE_MESSAGE:
    'Layanan asisten AI Ask Oma sedang tidak tersedia saat ini. Silakan jelajahi katalog langsung atau hubungi admin cabang via WhatsApp.',
  AI_QUOTA_EXCEEDED_MESSAGE:
    'Kuota harian asisten AI Ask Oma telah terpenuhi hari ini. Silakan jelajahi menu atau hubungi admin cabang via WhatsApp.',
  REFUSE_NOTICE:
    'Ask Oma hanya melayani pencarian informasi publik (hanya-baca) tanpa akses transaksi, admin, atau perubahan database.',
  REFUSE_MESSAGE:
    'Maaf, Ask Oma hanya dapat membantu mencari informasi menu, kategori, harga katalog, promo aktif, lokasi cabang, jadwal Baking Class, cerita brand, dan FAQ publik (hanya-baca). Saya tidak dapat mengubah data/harga, mengakses akun admin, melacak status pesanan/pembayaran pribadi, atau membagikan resep dapur internal.',
  OUTAGE_MESSAGE:
    'Layanan asisten AI Ask Oma sedang mengalami gangguan sementara. Silakan coba lagi atau hubungi admin cabang langsung melalui WhatsApp.',
  TIMEOUT_MESSAGE:
    'Permintaan Ask Oma melebihi batas waktu. Coba perpendek pertanyaan atau hubungi admin cabang via WhatsApp.',
  RATE_LIMIT_MESSAGE:
    'Terlalu banyak pertanyaan dalam waktu singkat. Mohon tunggu sebentar lalu kirim ulang.',
  CANCELED_NOTE: 'Permintaan sebelumnya dihentikan.',
  BRANCH_CHANGED_NOTICE: (branchLabel: string) =>
    `Cabang beralih ke ${branchLabel}. Konteks percakapan cabang sebelumnya dibersihkan agar harga tetap akurat.`,
  BRANCH_CLEARED_NOTICE:
    'Pilihan cabang dihapus. Konteks percakapan cabang sebelumnya dibersihkan.',
} as const;
