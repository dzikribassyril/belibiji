import prisma from '../config/db.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scoreAgronomicCandidates } from '../services/aiRecommendationService.js';
import { certificationPublicSelect } from '../services/certificationService.js';

const productSelect = {
  certification: { select: certificationPublicSelect },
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

// Category profiles are only used when an exact EcoCrop commodity cannot be
// identified. Their absolute bounds make them valid features for the ML model.
for (const profile of Object.values(cropProfiles)) {
  profile.tempAbs = [Math.max(-10, profile.temp[0] - 8), Math.min(60, profile.temp[1] + 8)];
  profile.rainAbs = [Math.max(0, profile.rain[0] - 200), profile.rain[1] + 200];
  profile.altitudeAbs = [Math.max(0, profile.altitude[0] - 600), profile.altitude[1] + 600];
  profile.phAbs = [Math.max(0, profile.ph[0] - 1.5), Math.min(14, profile.ph[1] + 1.5)];
}

const apiDir = path.dirname(fileURLToPath(import.meta.url));
const ecoCropPath = path.join(apiDir, '../data/ecocrop-products.csv');
let agronomyReferences;

const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];
    if (char === '"' && quoted && next === '"') {
      field += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      row.push(field);
      field = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') index += 1;
      row.push(field);
      if (row.some((value) => value !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }
  if (field || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
};

const mapCategory = (category) => {
  const value = category.toLowerCase();
  if (value.includes('sayuran')) return 'vegetable';
  if (value.includes('herbal')) return 'herb';
  if (value.includes('bunga')) return 'flower';
  if (value.includes('buah')) return 'fruit';
  if (value.includes('padi') || value.includes('serealia') || value.includes('kacang')) return 'grain';
  return 'vegetable';
};

const loadAgronomyReferences = () => {
  if (agronomyReferences) return agronomyReferences;
  try {
    const rows = parseCsv(fs.readFileSync(ecoCropPath, 'utf8'));
    const headers = rows.shift();
    const references = rows.map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index]])))
      .map((row) => ({
        ...row,
        category: mapCategory(row.category),
        temp: [Number(row.temp_opt_min), Number(row.temp_opt_max)],
        tempAbs: [Number(row.temp_abs_min), Number(row.temp_abs_max)],
        rain: [Number(row.rain_opt_min), Number(row.rain_opt_max)],
        rainAbs: [Number(row.rain_abs_min), Number(row.rain_abs_max)],
        altitude: [Number(row.alt_min), Number(row.alt_max)],
        altitudeAbs: [Number(row.alt_min), Number(row.alt_max)],
        ph: [Number(row.ph_opt_min), Number(row.ph_opt_max)],
        phAbs: [Number(row.ph_abs_min), Number(row.ph_abs_max)],
      }))
      .filter((row) => [row.temp, row.tempAbs, row.rain, row.rainAbs, row.altitude, row.altitudeAbs, row.ph, row.phAbs]
        .every(([min, max]) => Number.isFinite(min) && Number.isFinite(max)));
    agronomyReferences = references;
  } catch (error) {
    console.warn(`Agronomy reference data unavailable at ${ecoCropPath}; using fallback profiles.`, error.message);
    agronomyReferences = [];
  }
  return agronomyReferences;
};

const averageProfileByCategory = (references) => {
  const grouped = new Map();
  for (const reference of references) {
    const values = grouped.get(reference.category) ?? [];
    values.push(reference);
    grouped.set(reference.category, values);
  }
  return new Map([...grouped].map(([category, values]) => [category, ['temp', 'tempAbs', 'rain', 'rainAbs', 'altitude', 'altitudeAbs', 'ph', 'phAbs'].reduce((profile, key) => {
    profile[key] = [
      values.reduce((sum, value) => sum + value[key][0], 0) / values.length,
      values.reduce((sum, value) => sum + value[key][1], 0) / values.length,
    ];
    return profile;
  }, {})]));
};

const getAgronomyProfile = (candidate, references, profiles) => {
  const candidateText = `${candidate.productName} ${candidate.variety.name} ${candidate.variety.plantType}`.toLowerCase();
  const match = references.find((reference) => [reference.commodity, reference.variety, reference.plantType]
    .filter(Boolean)
    .some((value) => candidateText.includes(value.toLowerCase())));
  return match ?? profiles.get(candidate.category) ?? cropProfiles[candidate.category] ?? cropProfiles.other;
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
  certification: product.certification ?? null,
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

    const references = loadAgronomyReferences();
    const referenceProfiles = averageProfileByCategory(references);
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

    const rankedCandidates = candidates.map((candidate) => {
      const profile = getAgronomyProfile(candidate, references, referenceProfiles);
      const components = [
        scoreRange(values[0], profile.temp, 8),
        scoreRange(values[1], profile.rain, 200),
        scoreRange(values[2], profile.altitude, 600),
        scoreRange(values[3], profile.ph, 1.5),
      ];
      return {
        candidate,
        profile,
        fallbackScore: components.reduce((sum, component) => sum + component, 0) / components.length * 100,
      };
    });

    let mlScores = null;
    let model = 'rules-fallback';
    try {
      const result = await scoreAgronomicCandidates(
        { temperature: values[0], rainfall: values[1], altitude: values[2], soilPh: values[3] },
        rankedCandidates.map(({ candidate, profile }) => ({ productId: candidate.productId, profile })),
      );
      mlScores = new Map(result.scores.map(({ productId, score }) => [productId, score]));
      model = result.model ?? 'ecocrop-synthetic-v1';
    } catch (error) {
      // Recommendations remain available during an AI service restart or outage.
      console.warn('Agronomic ML scoring unavailable; using rule fallback:', error.message);
    }

    const recommendations = rankedCandidates.map(({ candidate, fallbackScore }) => {
      const score = mlScores?.has(candidate.productId) ? mlScores.get(candidate.productId) : fallbackScore;
      const reason = mlScores
        ? `Prediksi model kecocokan lahan ${Math.round(score)}% untuk kategori ${candidate.category}.`
        : `Kecocokan iklim ${Math.round(score)}% untuk kategori ${candidate.category}.`;
      return toProductResponse(candidate, score, reason);
    }).sort((a, b) => b.score - a.score).slice(0, 12);

    return res.json({ data: recommendations, model, basedOn: { temperature: values[0], rainfall: values[1], altitude: values[2], soilPh: values[3], category: category ?? 'all' } });
  } catch (error) {
    next(error);
  }
};
