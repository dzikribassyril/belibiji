import { educationArticles, EducationArticle, quickSeedGuides } from '@/lib/data/educationData';

export interface MatchedEducationResult {
  article: EducationArticle;
  isSpecificMatch: boolean;
  plantKeyword: string;
  quickGuide?: {
    name: string;
    latinName: string;
    icon: string;
    temperature: string;
    moisture: string;
    ph: string;
    sunlight: string;
    depth: string;
    germination: string;
    soilDesc: string;
    keyTip: string;
  };
}

/**
 * Normalizes text for keyword comparison
 */
const normalize = (text?: string | null): string => {
  return (text || '').toLowerCase().trim();
};

/**
 * Matches a product to the most relevant education article and growth specs
 */
export const matchProductToEducation = (
  productName?: string | null,
  varietyName?: string | null,
  plantType?: string | null
): MatchedEducationResult | null => {
  const combinedText = `${normalize(productName)} ${normalize(varietyName)} ${normalize(plantType)}`;

  if (!combinedText.trim()) {
    const defaultArticle = educationArticles.find((a) => a.id === 'edu-7') || educationArticles[0];
    return defaultArticle
      ? { article: defaultArticle, isSpecificMatch: false, plantKeyword: 'Benih Tanaman' }
      : null;
  }

  // Specific keyword mapping rules
  const rules: { keywords: string[]; articleId: string; quickGuideKey: string; plantName: string }[] = [
    {
      keywords: ['cabai', 'cabe', 'chili', 'capsicum', 'rawit', 'keriting', 'habanero'],
      articleId: 'edu-1',
      quickGuideKey: 'cabai',
      plantName: 'Cabai',
    },
    {
      keywords: ['tomat', 'tomato', 'lycopersicum', 'ceri'],
      articleId: 'edu-2',
      quickGuideKey: 'tomat',
      plantName: 'Tomat',
    },
    {
      keywords: ['jagung', 'corn', 'maize', 'zea mays'],
      articleId: 'edu-3',
      quickGuideKey: 'jagung',
      plantName: 'Jagung',
    },
    {
      keywords: ['pakcoy', 'pak choy', 'bok choy', 'sawi', 'caisim', 'mustard', 'brassica', 'selada'],
      articleId: 'edu-4',
      quickGuideKey: 'pakcoy',
      plantName: 'Pakcoy & Sayuran Daun',
    },
    {
      keywords: ['padi', 'beras', 'rice', 'oryza'],
      articleId: 'edu-5',
      quickGuideKey: 'padi',
      plantName: 'Padi',
    },
    {
      keywords: ['semangka', 'watermelon', 'melon', 'citrullus', 'cucumis'],
      articleId: 'edu-6',
      quickGuideKey: 'semangka',
      plantName: 'Semangka & Melon',
    },
  ];

  for (const rule of rules) {
    const hasMatch = rule.keywords.some((kw) => combinedText.includes(kw));
    if (hasMatch) {
      const article = educationArticles.find((a) => a.id === rule.articleId);
      if (article) {
        return {
          article,
          isSpecificMatch: true,
          plantKeyword: rule.plantName,
          quickGuide: quickSeedGuides[rule.quickGuideKey],
        };
      }
    }
  }

  // Fallback to general seed science guide (edu-7)
  const generalArticle = educationArticles.find((a) => a.id === 'edu-7') || educationArticles[0];
  if (generalArticle) {
    return {
      article: generalArticle,
      isSpecificMatch: false,
      plantKeyword: 'Benih Umum',
    };
  }

  return null;
};
