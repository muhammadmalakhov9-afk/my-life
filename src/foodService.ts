import { CookingMethod, FoodProduct } from './types';

export const COOKING_METHOD_LABELS: Record<CookingMethod, string> = {
  raw: 'Сырой / как на упаковке',
  boiled: 'Варёный',
  fried: 'Жареный',
  baked: 'Запечённый',
  stewed: 'Тушёный',
  grilled: 'На гриле',
};

/**
 * Проверенные справочные продукты с реальными значениями КБЖУ
 * для разных способов приготовления (на 100 г готового/указанного состояния).
 */
export const VERIFIED_BASE_PRODUCTS: FoodProduct[] = [
  {
    id: 'base_chicken_raw',
    name: 'Куриная грудка (филе)',
    brand: 'Базовый продукт',
    cookingMethod: 'raw',
    isVerifiedNutrition: true,
    caloriesPer100g: 113,
    proteinPer100g: 23.6,
    fatPer100g: 1.9,
    carbsPer100g: 0.4,
    source: 'builtin',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'base_chicken_boiled',
    name: 'Куриная грудка (филе)',
    brand: 'Базовый продукт',
    cookingMethod: 'boiled',
    isVerifiedNutrition: true,
    caloriesPer100g: 137,
    proteinPer100g: 29.8,
    fatPer100g: 1.8,
    carbsPer100g: 0.5,
    source: 'builtin',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'base_chicken_grilled',
    name: 'Куриная грудка (филе)',
    brand: 'Базовый продукт',
    cookingMethod: 'grilled',
    isVerifiedNutrition: true,
    caloriesPer100g: 151,
    proteinPer100g: 30.5,
    fatPer100g: 3.2,
    carbsPer100g: 0,
    source: 'builtin',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'base_buckwheat_raw',
    name: 'Гречневая крупа (ядрица)',
    brand: 'Базовый продукт',
    cookingMethod: 'raw',
    isVerifiedNutrition: true,
    caloriesPer100g: 308,
    proteinPer100g: 12.6,
    fatPer100g: 3.3,
    carbsPer100g: 57.1,
    source: 'builtin',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'base_buckwheat_boiled',
    name: 'Гречневая каша на воде',
    brand: 'Базовый продукт',
    cookingMethod: 'boiled',
    isVerifiedNutrition: true,
    caloriesPer100g: 101,
    proteinPer100g: 4.2,
    fatPer100g: 1.1,
    carbsPer100g: 18.7,
    source: 'builtin',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'base_rice_raw',
    name: 'Рис белый шлифованный',
    brand: 'Базовый продукт',
    cookingMethod: 'raw',
    isVerifiedNutrition: true,
    caloriesPer100g: 344,
    proteinPer100g: 6.7,
    fatPer100g: 0.7,
    carbsPer100g: 78.9,
    source: 'builtin',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'base_rice_boiled',
    name: 'Рис отварной на воде',
    brand: 'Базовый продукт',
    cookingMethod: 'boiled',
    isVerifiedNutrition: true,
    caloriesPer100g: 116,
    proteinPer100g: 2.2,
    fatPer100g: 0.2,
    carbsPer100g: 24.9,
    source: 'builtin',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'base_egg_raw',
    name: 'Яйцо куриное С1',
    brand: 'Базовый продукт',
    cookingMethod: 'raw',
    isVerifiedNutrition: true,
    caloriesPer100g: 157,
    proteinPer100g: 12.7,
    fatPer100g: 11.5,
    carbsPer100g: 0.7,
    source: 'builtin',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'base_egg_boiled',
    name: 'Яйцо куриное вкрутую',
    brand: 'Базовый продукт',
    cookingMethod: 'boiled',
    isVerifiedNutrition: true,
    caloriesPer100g: 160,
    proteinPer100g: 12.9,
    fatPer100g: 11.6,
    carbsPer100g: 0.8,
    source: 'builtin',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'base_egg_fried',
    name: 'Яичница-глазунья (на масле)',
    brand: 'Базовый продукт',
    cookingMethod: 'fried',
    isVerifiedNutrition: true,
    caloriesPer100g: 243,
    proteinPer100g: 13.6,
    fatPer100g: 20.4,
    carbsPer100g: 0.8,
    source: 'builtin',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'base_potato_raw',
    name: 'Картофель',
    brand: 'Базовый продукт',
    cookingMethod: 'raw',
    isVerifiedNutrition: true,
    caloriesPer100g: 77,
    proteinPer100g: 2.0,
    fatPer100g: 0.4,
    carbsPer100g: 16.3,
    source: 'builtin',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'base_potato_boiled',
    name: 'Картофель отварной',
    brand: 'Базовый продукт',
    cookingMethod: 'boiled',
    isVerifiedNutrition: true,
    caloriesPer100g: 82,
    proteinPer100g: 2.0,
    fatPer100g: 0.4,
    carbsPer100g: 16.7,
    source: 'builtin',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'base_potato_baked',
    name: 'Картофель запечённый',
    brand: 'Базовый продукт',
    cookingMethod: 'baked',
    isVerifiedNutrition: true,
    caloriesPer100g: 93,
    proteinPer100g: 2.5,
    fatPer100g: 0.1,
    carbsPer100g: 21.2,
    source: 'builtin',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'base_beef_stewed',
    name: 'Говядина тушёная',
    brand: 'Базовый продукт',
    cookingMethod: 'stewed',
    isVerifiedNutrition: true,
    caloriesPer100g: 232,
    proteinPer100g: 16.8,
    fatPer100g: 18.3,
    carbsPer100g: 0,
    source: 'builtin',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

export function calculateNutritionForGrams(product: FoodProduct, grams: number) {
  const ratio = Math.max(0, grams) / 100;
  return {
    calories: Math.round(product.caloriesPer100g * ratio),
    protein: Math.round(product.proteinPer100g * ratio * 10) / 10,
    fat: Math.round(product.fatPer100g * ratio * 10) / 10,
    carbs: Math.round(product.carbsPer100g * ratio * 10) / 10,
  };
}

interface OffRawProduct {
  code?: string;
  product_name?: string;
  product_name_ru?: string;
  brands?: string;
  nutriments?: {
    'energy-kcal_100g'?: number;
    'energy-kcal'?: number;
    proteins_100g?: number;
    fat_100g?: number;
    carbohydrates_100g?: number;
  };
}

function mapOffItemToProduct(item: OffRawProduct): FoodProduct | null {
  const name = (item.product_name_ru || item.product_name || '').trim();
  if (!name) return null;

  const n = item.nutriments || {};
  const kcal = Number(n['energy-kcal_100g'] ?? n['energy-kcal'] ?? 0);
  const protein = Number(n.proteins_100g ?? 0);
  const fat = Number(n.fat_100g ?? 0);
  const carbs = Number(n.carbohydrates_100g ?? 0);

  if (kcal === 0 && protein === 0 && fat === 0 && carbs === 0) {
    return null;
  }

  return {
    id: `off_${item.code || Math.random().toString(36).slice(2, 10)}`,
    name,
    brand: (item.brands || '').split(',')[0]?.trim() || undefined,
    barcode: item.code || undefined,
    cookingMethod: 'raw',
    isVerifiedNutrition: true,
    caloriesPer100g: Math.round(kcal * 10) / 10,
    proteinPer100g: Math.round(protein * 10) / 10,
    fatPer100g: Math.round(fat * 10) / 10,
    carbsPer100g: Math.round(carbs * 10) / 10,
    source: 'openfoodfacts',
    createdAt: new Date().toISOString(),
  };
}

async function fetchOffSearch(domain: string, query: string): Promise<FoodProduct[]> {
  const url = `https://${domain}/cgi/search.pl?search_terms=${encodeURIComponent(
    query
  )}&search_simple=1&action=process&json=1&page_size=20&fields=code,product_name,product_name_ru,brands,nutriments`;

  const response = await fetch(url);
  if (!response.ok) return [];
  const data = await response.json();
  const products: OffRawProduct[] = Array.isArray(data?.products) ? data.products : [];
  return products.map(mapOffItemToProduct).filter((p): p is FoodProduct => p !== null);
}

/**
 * Поиск продуктов в интернете с приоритетом российского каталога
 */
export async function searchOnlineProducts(query: string): Promise<FoodProduct[]> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return [];

  const ruResults = await fetchOffSearch('ru.openfoodfacts.org', cleanQuery);
  if (ruResults.length >= 8) {
    return ruResults;
  }

  const worldResults = await fetchOffSearch('world.openfoodfacts.org', cleanQuery);
  const seen = new Set(ruResults.map((p) => p.barcode || p.name.toLowerCase()));
  const merged = [...ruResults];

  for (const item of worldResults) {
    const key = item.barcode || item.name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(item);
    }
  }

  return merged;
}

/**
 * Поиск продукта по штрихкоду (российская + международная база)
 */
export async function lookupProductByBarcode(barcode: string): Promise<FoodProduct | null> {
  const cleanCode = barcode.replace(/\D/g, '');
  if (!cleanCode) return null;

  const endpoints = [
    `https://openfoodfacts.org{cleanCode}.json`,
    `https://openfoodfacts.org{cleanCode}.json`,
  ];

  for (const url of endpoints) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      if (data?.status === 1 && data?.product) {
        const mapped = mapOffItemToProduct({ ...data.product, code: cleanCode });
        if (mapped) return mapped;
      }
    } catch {
      // Пробуем следующий источник
    }
  }

  return null;
}
