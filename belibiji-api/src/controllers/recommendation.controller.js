import prisma from '../config/db.js';

const productSelect = {
  productId: true,
  productName: true,
  category: true,
  price: true,
  imageUrl: true,
  description: true,
  variety: {
    select: {
      varietyId: true,
      name: true,
      plantType: true,
    },
  },
};

const cropProfiles = {
  grain: { temp: [22, 32], rain: [100, 300], altitude: [0, 1000], ph: [5.5, 7] },
  vegetable: { temp: [18, 30], rain: [100, 250], altitude: [0, 1500], ph: [5.5, 7] },
  fruit: { temp: [20, 32], rain: [120, 350], altitude: [0, 1500], ph: [5.5, 7.5] },
  herb: { temp: [18, 30], rain: [80, 250], altitude: [0, 1800], ph: [5.5, 7] },
  flower: { temp: [16, 28], rain: [80, 220], altitude: [0, 1600], ph: [5.5, 7] },
  other: { temp: [18, 32], rain: [80, 300], altitude: [0, 1800], ph: [5.5, 7.5] },
};

const scoreRange = (value, [min, max], tolerance) => {
  if (value >= min && value <= max) return 1;
  const distance = value < min ? min - value : value - max;
  return Math.max(0, 1 - distance / tolerance);
};

const toProductResponse = (product, score, reason) => ({
  productId: product.productId,
  productName: product.productName,
  category: product.category,
  price: Number(product.price),
  imageUrl: product.imageUrl,
  description: product.description,
  variety: product.variety,
  score: Math.round(score),
  reason,
});

const scoreCandidate = (candidate, preferences) => {
  const categoryScore = preferences.categories.get(candidate.category) ?? 0;
  const varietyScore = preferences.varieties.get(candidate.variety.varietyId) ?? 0;
  const plantTypeScore = preferences.plantTypes.get(candidate.variety.plantType) ?? 0;
  const score = categoryScore * 55 + varietyScore * 35 + plantTypeScore * 10;

  let reason = 'Dipilih berdasarkan produk yang tersedia di marketplace.';
  if (varietyScore > 0) reason = `Serupa dengan varietas yang pernah Anda beli: ${candidate.variety.name}.`;
  else if (categoryScore > 0) reason = `Sesuai dengan kategori yang sering Anda beli: ${candidate.category}.`;
  else if (plantTypeScore > 0) reason = `Sesuai dengan jenis tanaman yang pernah Anda beli: ${candidate.variety.plantType}.`;

  return { score, reason };
};

const buildPreferences = (orders) => {
  const categories = new Map();
  const varieties = new Map();
  const plantTypes = new Map();

  for (const order of orders) {
    for (const item of order.orderItems) {
      const weight = Math.max(1, item.quantity);
      const { category, variety } = item.product;
      categories.set(category, (categories.get(category) ?? 0) + weight);
      varieties.set(variety.varietyId, (varieties.get(variety.varietyId) ?? 0) + weight);
      plantTypes.set(variety.plantType, (plantTypes.get(variety.plantType) ?? 0) + weight);
    }
  }

  const normalize = (values) => {
    const max = Math.max(...values.values(), 1);
    return new Map([...values].map(([key, value]) => [key, value / max]));
  };

  return {
    categories: normalize(categories),
    varieties: normalize(varieties),
    plantTypes: normalize(plantTypes),
  };
};

export const getMyRecommendations = async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 6, 1), 20);
    const orders = await prisma.order.findMany({
      where: {
        customerId: req.user.userId,
        payment: { is: { paymentStatus: 'paid' } },
      },
      select: {
        orderItems: {
          select: {
            quantity: true,
            product: { select: productSelect },
          },
        },
      },
    });

    const purchasedIds = orders.flatMap((order) => order.orderItems.map((item) => item.product.productId));
    const preferences = buildPreferences(orders);
    const candidates = await prisma.product.findMany({
      where: {
        status: 'ready',
        quantity: { gt: 0 },
        ...(purchasedIds.length > 0 && { productId: { notIn: purchasedIds } }),
      },
      select: productSelect,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    const recommendations = candidates
      .map((candidate) => {
        const { score, reason } = scoreCandidate(candidate, preferences);
        return toProductResponse(candidate, score, reason);
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    return res.json({ data: recommendations, personalized: orders.length > 0 });
  } catch (error) {
    next(error);
  }
};

export const getSimilarProducts = async (req, res, next) => {
  try {
    if (!req.query.productId || typeof req.query.productId !== 'string') {
      return res.status(400).json({ message: 'productId is required' });
    }

    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 4, 1), 12);
    const source = await prisma.product.findUnique({
      where: { productId: req.query.productId },
      select: productSelect,
    });

    if (!source) return res.status(404).json({ message: 'product not found' });

    const candidates = await prisma.product.findMany({
      where: {
        productId: { not: source.productId },
        status: 'ready',
        quantity: { gt: 0 },
        OR: [
          { varietyId: source.variety.varietyId },
          { category: source.category },
        ],
      },
      select: productSelect,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const recommendations = candidates
      .map((candidate) => {
        const sameVariety = candidate.variety.varietyId === source.variety.varietyId;
        const sameCategory = candidate.category === source.category;
        return toProductResponse(candidate, (sameVariety ? 70 : 0) + (sameCategory ? 30 : 0), sameVariety
          ? `Varietas sama dengan ${source.productName}.`
          : `Kategori sama dengan ${source.productName}.`);
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    return res.json({ data: recommendations });
  } catch (error) {
    next(error);
  }
};

export const getAgronomicRecommendations = async (req, res, next) => {
  try {
    const { temperature, rainfall, altitude, soilPh, category } = req.body;
    const values = [temperature, rainfall, altitude, soilPh].map(Number);
    if (values.some((value) => !Number.isFinite(value))) {
      return res.status(400).json({ message: 'temperature, rainfall, altitude, and soilPh are required numbers' });
    }
    if (values[0] < -10 || values[0] > 60 || values[1] < 0 || values[1] > 5000 || values[2] < 0 || values[2] > 9000 || values[3] < 0 || values[3] > 14) {
      return res.status(400).json({ message: 'nilai iklim atau tanah berada di luar rentang yang valid' });
    }
    if (category && !cropProfiles[category]) {
      return res.status(400).json({ message: 'invalid category' });
    }

    const candidates = await prisma.product.findMany({
      where: {
        status: 'ready',
        quantity: { gt: 0 },
        ...(category && { category }),
      },
      select: productSelect,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    const recommendations = candidates.map((candidate) => {
      const profile = cropProfiles[candidate.category] ?? cropProfiles.other;
      const components = [
        scoreRange(values[0], profile.temp, 8),
        scoreRange(values[1], profile.rain, 200),
        scoreRange(values[2], profile.altitude, 600),
        scoreRange(values[3], profile.ph, 1.5),
      ];
      const score = components.reduce((sum, component) => sum + component, 0) / components.length * 100;
      return toProductResponse(candidate, score, `Kecocokan iklim ${Math.round(score)}% untuk kategori ${candidate.category}.`);
    }).sort((a, b) => b.score - a.score).slice(0, 12);

    return res.json({ data: recommendations, basedOn: { temperature: values[0], rainfall: values[1], altitude: values[2], soilPh: values[3], category: category ?? 'all' } });
  } catch (error) {
    next(error);
  }
};
