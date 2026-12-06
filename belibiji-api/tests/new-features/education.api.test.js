import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bearer, png, testApp, testUser } from './support/http.js';

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  educationCategory: { findMany: vi.fn(), count: vi.fn() },
  educationArticle: { findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn(), count: vi.fn(), aggregate: vi.fn() },
  articleLike: { findUnique: vi.fn(), create: vi.fn(), delete: vi.fn() },
  quickSeedGuide: { findMany: vi.fn() }, $transaction: vi.fn(),
}));
const storage = vi.hoisted(() => ({ upload: vi.fn(), getPublicUrl: vi.fn() }));
vi.mock('../../src/config/db.js', () => ({ default: db }));
vi.mock('../../src/config/supabase.js', () => ({ default: { storage: { from: () => storage } } }));
import router from '../../src/routes/education.routes.js';

const app = testApp({ education: router });
const base = '/api/v1/education';
const article = { articleId: 'article-test', slug: 'dormansi-benih', title: 'Dormansi benih', categoryId: 'category-test', summary: 'Perlakuan benih', content: 'Rendam benih sesuai karakteristiknya.', tags: ['benih'], keyPoints: ['Viabilitas'], imageUrl: '/asset/edukasi.png', readTime: '5 mnt baca', authorName: 'Penguji', authorRole: 'Pakar', authorAvatar: '', views: 0, likes: 0 };
const payload = () => ({ title: article.title, slug: article.slug, categoryId: article.categoryId, summary: article.summary, content: article.content });
const admin = (method, path) => request(app)[method](`${base}${path}`).set('Authorization', bearer());

beforeEach(() => {
  vi.resetAllMocks(); vi.stubEnv('JWT_SECRET', 'new-features-test-only');
  db.user.findUnique.mockResolvedValue(testUser());
  db.educationArticle.findFirst.mockResolvedValue({ ...article });
  db.educationArticle.create.mockImplementation(async ({ data }) => ({ ...article, ...data }));
  db.educationArticle.update.mockImplementation(async ({ data }) => ({ ...article, ...data }));
  db.educationArticle.count.mockResolvedValue(0); db.educationCategory.count.mockResolvedValue(0);
  db.educationArticle.aggregate.mockResolvedValue({ _sum: { views: 0, likes: 0 } });
  db.$transaction.mockImplementation(async (fn) => fn(db));
  storage.upload.mockResolvedValue({ error: null });
  storage.getPublicUrl.mockReturnValue({ data: { publicUrl: 'https://storage.example.test/education.png' } });
});
afterEach(() => vi.unstubAllEnvs());

describe('Edukasi API — best scenario', () => {
  it('menyajikan kategori beserta jumlah artikel dan quick guides', async () => {
    db.educationCategory.findMany.mockResolvedValue([{ slug: 'benih-biji', _count: { articles: 3 } }]);
    db.quickSeedGuide.findMany.mockResolvedValue([{ name: 'Cabai', article: { slug: article.slug } }]);
    expect((await request(app).get(`${base}/categories`)).body.data[0]._count.articles).toBe(3);
    expect((await request(app).get(`${base}/quick-guides`)).body.data[0].article.slug).toBe(article.slug);
  });
  it('menggabungkan pencarian, kategori dan urutan populer', async () => {
    db.educationArticle.findMany.mockResolvedValue([article]);
    const res = await request(app).get(`${base}/articles`).query({ category: 'benih-biji', q: '  Dormansi  ', sortBy: 'popular' });
    expect(res.status).toBe(200); expect(res.body.data[0].articleId).toBe(article.articleId);
    const query = db.educationArticle.findMany.mock.calls[0][0];
    expect(query.where.category).toEqual({ slug: 'benih-biji' });
    expect(query.where.OR).toContainEqual({ title: { contains: 'Dormansi', mode: 'insensitive' } });
    expect(query.orderBy).toEqual({ views: 'desc' });
  });
  it.each(['article-test', 'dormansi-benih'])('membaca detail berdasarkan ID atau slug %s', async (id) => {
    const res = await request(app).get(`${base}/articles/${id}`);
    expect(res.status).toBe(200); expect(res.body.data.title).toBe(article.title);
    expect(db.educationArticle.findFirst.mock.calls[0][0].where.OR).toEqual([{ articleId: id }, { slug: id }]);
  });
  it('admin membuat artikel JSON dengan langkah, rujukan dan parameter tumbuh', async () => {
    const res = await admin('post', '/admin/articles').send({ ...payload(), tags: ['benih'], keyPoints: ['Rendam'], growthParameters: { seedType: 'Cabai', temperature: '25 C' }, steps: [{ title: 'Rendam', description: 'Air bersih' }], references: [{ title: 'Panduan', source: 'BPSB', url: 'https://example.test' }] });
    expect(res.status).toBe(201);
    const saved = db.educationArticle.create.mock.calls[0][0].data;
    expect(saved.userId).toBe('user-test');
    expect(saved.steps.create).toEqual([{ stepNumber: 1, title: 'Rendam', description: 'Air bersih' }]);
    expect(saved.references.create[0].type).toBe('website');
    expect(saved.growthParameters.create.seedType).toBe('Cabai');
  });
  it('menerima multipart imageFile dan menormalisasi tags serta keyPoints', async () => {
    const res = await admin('post', '/admin/articles').field({ ...payload(), tags: 'benih, cabai, ,', keyPoints: ' Rendam\n\nSimpan ', steps: JSON.stringify([{ title: 'Semai', description: 'Satu per lubang' }]) }).attach('imageFile', png, { filename: 'benih.png', contentType: 'image/png' });
    expect(res.status).toBe(201); expect(storage.upload).toHaveBeenCalledOnce();
    expect(res.body.data).toMatchObject({ tags: ['benih', 'cabai'], keyPoints: ['Rendam', 'Simpan'], imageUrl: 'https://storage.example.test/education.png' });
  });
  it('memperbarui judul tanpa menghilangkan field yang tidak dikirim', async () => {
    const res = await admin('patch', '/admin/articles/article-test').send({ title: 'Panduan baru' });
    expect(res.status).toBe(200); expect(res.body.data).toMatchObject({ title: 'Panduan baru', slug: article.slug, summary: article.summary, tags: ['benih'] });
  });
  it('menghapus artikel yang ditemukan lewat slug menggunakan ID database', async () => {
    expect((await admin('delete', `/admin/articles/${article.slug}`)).status).toBe(200);
    expect(db.educationArticle.delete).toHaveBeenCalledWith({ where: { articleId: 'article-test' } });
  });
  it('mencatat view dan toggle like/unlike dalam transaksi', async () => {
    db.educationArticle.update.mockResolvedValue({ articleId: article.articleId, views: 1, likes: 1 });
    expect((await request(app).post(`${base}/articles/${article.slug}/view`)).body.data.views).toBe(1);
    db.articleLike.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ articleLikeId: 'like-test' });
    expect((await admin('post', '/articles/article-test/like')).body.message).toBe('Artikel disukai');
    expect((await admin('post', '/articles/article-test/like')).body.message).toBe('Batal menyukai artikel');
    expect(db.articleLike.create).toHaveBeenCalledWith({ data: { articleId: 'article-test', userId: 'user-test' } });
    expect(db.articleLike.delete).toHaveBeenCalledWith({ where: { articleLikeId: 'like-test' } });
    expect(db.$transaction).toHaveBeenCalledTimes(2);
  });
});

describe('Edukasi API — edge dan worst scenario', () => {
  it.each(['title', 'slug', 'categoryId', 'summary', 'content'])('menolak field wajib %s yang hilang', async (field) => {
    const body = payload(); delete body[field];
    expect((await admin('post', '/admin/articles').send(body)).status).toBe(400);
    expect(db.educationArticle.create).not.toHaveBeenCalled();
  });
  it.each(['ADMIN', 'CUSTOMER', 'PETANI'])('membatasi CRUD berdasarkan peran %s', async (role) => {
    db.user.findUnique.mockResolvedValue(testUser(role));
    for (const [method, path] of [['post', '/admin/articles'], ['patch', '/admin/articles/article-test'], ['delete', '/admin/articles/article-test'], ['get', '/admin/stats']]) {
      const res = await admin(method, path).send(method === 'post' ? payload() : {});
      expect(res.status).toBe(role === 'ADMIN' ? (method === 'post' ? 201 : 200) : 403);
    }
    if (role !== 'ADMIN') expect(db.educationArticle.create).not.toHaveBeenCalled();
  });
  it('menolak akses tanpa token dan JWT rusak sebelum membaca/menulis artikel', async () => {
    expect((await request(app).post(`${base}/admin/articles`).send(payload())).status).toBe(401);
    expect((await request(app).post(`${base}/articles/article-test/like`).set('Authorization', 'Bearer invalid')).status).toBe(401);
    expect(db.educationArticle.create).not.toHaveBeenCalled(); expect(db.articleLike.create).not.toHaveBeenCalled();
  });
  it('menangani koleksi kosong dan agregat statistik null', async () => {
    db.educationArticle.findMany.mockResolvedValue([]);
    expect((await request(app).get(`${base}/articles`)).body.data).toEqual([]);
    db.educationArticle.count.mockResolvedValue(0); db.educationCategory.count.mockResolvedValue(0);
    db.educationArticle.aggregate.mockResolvedValue({ _sum: { views: null, likes: null } });
    const res = await admin('get', '/admin/stats');
    expect(res.status).toBe(200); expect(res.body.data).toEqual({ totalArticles: 0, totalCategories: 0, totalViews: 0, totalLikes: 0 });
  });
  it('mengembalikan 404 untuk detail/view/like/edit/hapus artikel yang tidak ada', async () => {
    db.educationArticle.findFirst.mockResolvedValue(null);
    for (const [method, path] of [['get', '/articles/missing'], ['post', '/articles/missing/view'], ['post', '/articles/missing/like'], ['patch', '/admin/articles/missing'], ['delete', '/admin/articles/missing']]) expect((await admin(method, path).send({})).status).toBe(404);
    expect(db.educationArticle.update).not.toHaveBeenCalled(); expect(db.educationArticle.delete).not.toHaveBeenCalled();
  });
  it.each(['newest', 'likes'])('menangani sortBy %s dan keyword kosong', async (sortBy) => {
    db.educationArticle.findMany.mockResolvedValue([]);
    expect((await request(app).get(`${base}/articles`).query({ category: 'all', q: '   ', sortBy })).status).toBe(200);
    expect(db.educationArticle.findMany.mock.calls[0][0]).toMatchObject({ where: {}, orderBy: sortBy === 'likes' ? { likes: 'desc' } : { publishedAt: 'desc' } });
  });
  it('menolak unggahan executable dan dua nama field file yang tidak sesuai kontrak', async () => {
    expect((await admin('post', '/admin/articles').field(payload()).attach('imageFile', Buffer.from('MZ'), { filename: 'run.exe', contentType: 'application/octet-stream' })).status).toBeGreaterThanOrEqual(400);
    const res = await admin('post', '/admin/articles').field(payload()).attach('image', png, 'benih.png').attach('imageFile', png, 'benih.png');
    expect(res.status).toBeGreaterThanOrEqual(400); expect(res.body.code).toBe('LIMIT_UNEXPECTED_FILE');
    expect(db.educationArticle.create).not.toHaveBeenCalled();
  });
  it('meneruskan kegagalan database tanpa memberi respons sukses', async () => {
    db.educationArticle.create.mockRejectedValue(new Error('database unavailable'));
    expect((await admin('post', '/admin/articles').send(payload())).status).toBe(500);
  });
});
