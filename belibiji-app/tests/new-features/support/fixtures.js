import { test as base, expect } from '@playwright/test';

export { expect };
export const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jZ1kAAAAASUVORK5CYII=', 'base64');
export const categories = [
  { categoryId: 'cat-seed', slug: 'benih-biji', name: 'Cara Menanam Biji', label: 'Benih', icon: '🌱', _count: { articles: 1 } },
  { categoryId: 'cat-storage', slug: 'penyimpanan', name: 'Penyimpanan', label: 'Penyimpanan', icon: '🌾', _count: { articles: 1 } },
];
export const makeArticle = (id = 'edu-test-001', overrides = {}) => ({
  articleId: id, slug: id, title: 'Dormansi dan Penyemaian Cabai Uji', summary: 'Perlakuan awal benih cabai.', content: 'Rendam dan semai benih pada media yang bersih.', readTime: '5 mnt baca',
  categoryId: categories[0].categoryId, category: categories[0], imageUrl: '/asset/edukasi.png', authorName: 'Pakar Uji', authorRole: 'Penangkar', authorAvatar: '/asset/belibiji-logo.png', publishedAt: '2026-11-01T00:00:00.000Z', views: 10, likes: 2,
  tags: ['dormansi', 'cabai'], keyPoints: ['Periksa viabilitas', 'Gunakan media bersih'], steps: [{ stepNumber: 1, title: 'Perendaman', description: 'Rendam benih sesuai jenisnya.' }], references: [], ...overrides,
});
export const makeProduct = (id = 'product-test', overrides = {}) => ({ productId: id, productName: 'Benih Cabai Uji', category: 'vegetable', price: 15000, quantity: 10, status: 'ready', description: 'Benih cabai.', imageUrl: '/asset/edukasi.png', createdAt: '2026-11-01T00:00:00.000Z', supplier: { supplierId: 'supplier-test', farmName: 'Kebun Uji', farmLocation: 'Bandung' }, variety: { varietyId: 'variety-test', name: 'Cabai', plantType: 'Cabai' }, warehouse: { warehouseId: 'warehouse-test', name: 'Gudang Uji' }, images: [], reviews: [], certification: { number: 'BPSB-TEST-001', issuer: 'Balai Pengujian', seedClass: 'BR', status: 'pending', issuedAt: null, expiresAt: null, lotNumber: null, revision: 3, reviewNotes: null, documentName: 'sertifikat.png', documentMime: 'image/png' }, ...overrides });

export const test = base.extend({
  api: async ({ page, baseURL }, use) => {
    const state = {
      role: 'ADMIN', articles: [makeArticle(), makeArticle('edu-test-002', { title: 'Penyimpanan Benih Padi Uji', category: categories[1], categoryId: categories[1].categoryId, tags: ['padi'], views: 200 })],
      products: [makeProduct()], calls: [], unhandled: [], liked: false,
      campaign: { campaignId: 'campaign-test', title: 'Pemulihan Lahan Uji', description: 'Pemulihan lahan pertanian pascabanjir.', summary: 'Pendataan dan pemulihan sawah terdampak.', activityFocus: 'Restorasi lahan', status: 'active', targetAmount: 1000000, collectedAmount: 250000, image_url: '/asset/edukasi.png', endDate: '2099-12-31', updates: [{ updateId: 'update-test', title: 'Pendataan awal', content: 'Pendataan lahan telah dilakukan.', publishedAt: '2026-11-01T00:00:00.000Z' }] },
    };
    await page.context().addCookies([{ name: 'belibiji_token', value: 'new-features-test-token', url: baseURL }]);
    await page.addInitScript(() => localStorage.setItem('belibiji_user', JSON.stringify({ id: 'user-test', userId: 'user-test', name: 'Penguji', email: 'qa@example.test' })));
    await page.route('**/snap/snap.js', (route) => route.fulfill({ contentType: 'application/javascript', body: 'window.snap = {pay: (token) => { window.__snapToken = token; }};' }));
    // Keep UI tests independent from image/CDN connectivity.
    await page.route(/https:\/\/(images\.unsplash\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//, (route) => route.abort());
    await page.route('**/api/v1/**', async (route) => {
      const req = route.request(), path = new URL(req.url()).pathname, method = req.method();
      const json = (data, status = 200) => route.fulfill({ status, json: data, headers: { 'Access-Control-Allow-Origin': '*' } });
      if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Allow-Headers': '*' } });
      state.calls.push({ path, method, body: req.postData() || '', headers: req.headers() });
      if (path === '/api/v1/user') return json({ data: { userId: 'user-test', name: 'Penguji', email: 'qa@example.test', role: state.role } });
      if (path === '/api/v1/education/categories') return json({ data: categories });
      if (path === '/api/v1/education/articles') return json({ data: state.articles });
      if (path === '/api/v1/education/admin/stats') return json({ data: { totalArticles: state.articles.length, totalCategories: 2, totalViews: 210, totalLikes: 4 } });
      const edu = path.match(/^\/api\/v1\/education\/articles\/([^/]+)(?:\/(view|like))?$/);
      if (edu) {
        const article = state.articles.find((a) => a.articleId === edu[1] || a.slug === edu[1]);
        if (!article) return json({ message: 'Artikel tidak ditemukan' }, 404);
        if (edu[2] === 'view') return json({ data: { articleId: article.articleId, views: ++article.views } });
        if (edu[2] === 'like') { state.liked = !state.liked; article.likes += state.liked ? 1 : -1; }
        return json({ data: article });
      }
      if (path.startsWith('/api/v1/education/admin/articles')) {
        const id = path.split('/')[6];
        if (method === 'DELETE') { state.articles = state.articles.filter((a) => a.articleId !== id); return json({ message: 'Deleted' }); }
        const data = req.postDataJSON();
        const article = makeArticle(id || 'edu-created-test', { ...data, category: categories.find((c) => c.slug === data.categoryId || c.categoryId === data.categoryId) || categories[0] });
        state.articles = [article, ...state.articles.filter((a) => a.articleId !== article.articleId)];
        return json({ data: article }, method === 'POST' ? 201 : 200);
      }
      if (path.endsWith('/suppliers/me')) return json({ data: { supplierId: 'supplier-test', verificationStatus: 'verified' } });
      if (path.endsWith('/seed-varieties')) return json({ data: [{ varietyId: 'variety-test', name: 'Cabai', plantType: 'Cabai' }] });
      if (path.endsWith('/warehouses')) return json({ data: [{ warehouseId: 'warehouse-test', name: 'Gudang Uji' }] });
      if (path.endsWith('/certification/document')) return route.fulfill({ body: png, contentType: 'image/png' });
      if (path.endsWith('/certification/review')) {
        const product = state.products.find((p) => path.includes(p.productId)), data = req.postDataJSON();
        product.certification = { ...product.certification, status: data.status, reviewNotes: data.reviewNotes || null, revision: product.certification.revision + 1 };
        return json({ data: product.certification });
      }
      if (path.endsWith('/certification')) return json({ data: state.products.find((p) => path.includes(p.productId))?.certification });
      if (path === '/api/v1/supply/suppliers/supplier-test/products') {
        if (method === 'GET') return json({ data: state.products });
        const product = makeProduct('created-product', { status: 'requested' }); state.products.push(product);
        return json({ data: product }, 201);
      }
      if (path === '/api/v1/recommendations/agronomic') return json({ data: state.products.map((p) => ({ ...p, score: 91 })), model: 'ecocrop-synthetic-v1' });
      if (path === '/api/v1/product' || path === '/api/v1/product/admin/all') return json({ data: state.products });
      if (path === '/api/v1/product/popular' || path === '/api/v1/recommendations/me') return json({ data: [] });
      if (path === '/api/v1/product/review/admin/all' || /^\/api\/v1\/product\/[^/]+\/reviews$/.test(path) || path === '/api/v1/recommendations') return json({ data: [] });
      const product = state.products.find((p) => path === `/api/v1/product/${p.productId}` || path === `/api/v1/product/admin/${p.productId}`);
      if (product) return json({ data: product });
      if (path.startsWith('/api/v1/cart')) return json({ data: [], items: [] });
      if (path === '/api/v1/campaign/conservations') return json({ data: [state.campaign] });
      if (path === '/api/v1/campaign/conservations/campaign-test') return json({ data: state.campaign });
      if (path === '/api/v1/campaign/donations' && method === 'POST') return json({ data: { donationId: 'donation-test', paymentStatus: 'pending' }, payment: { token: 'sandbox-test-token' } }, 201);
      state.unhandled.push(`${method} ${path}`);
      return json({ message: `Unhandled fixture: ${method} ${path}` }, 501);
    });
    await use(state);
    expect(state.unhandled, 'Every API request must have an explicit fixture').toEqual([]);
  },
});

export async function fillEducationForm(page, title = 'Materi Benih Uji Baru') {
  await page.getByPlaceholder('Contoh: Panduan Menanam Benih Cabai...').fill(title);
  await page.getByPlaceholder('Penjelasan singkat mengenai materi ini...').fill('Panduan penanganan benih untuk pengujian.');
  await page.getByPlaceholder('Tuliskan isi panduan lengkap di sini...').fill('Pilih benih dan lakukan penyemaian pada media bersih.');
}

export function acceptNextDialog(page) {
  return new Promise((resolve) => page.once('dialog', async (dialog) => {
    const message = dialog.message(); await dialog.accept(); resolve(message);
  }));
}
